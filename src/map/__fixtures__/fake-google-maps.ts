import { fromWorld, toWorld } from "../geometry";
import type { LatLng } from "../types";

/**
 * A small stand-in for Google Maps, for unit and browser tests. It places real marker elements where Google would, and
 * counts what is alive, but it draws no roads and knows nothing about touch: check those against Google itself.
 */
type Listener = { event: string; run: (event: unknown) => void };

const toLatLng = (point: LatLng) => ({ lat: () => point.lat, lng: () => point.lng, toJSON: () => ({ ...point }) });
type Point = LatLng | { toJSON: () => LatLng };
const literal = (point: Point): LatLng => "toJSON" in point ? point.toJSON() : point;

export class FakeMap {
  static created: FakeMap[] = [];
  center: LatLng;
  zoom: number;
  options: Record<string, unknown>;
  listeners = new Set<Listener>();
  markers = new Set<FakeMarker>();
  lines = new Set<FakePolyline>();
  layers = new Set<FakeTrafficLayer>();
  /** Every camera move, so a test can prove the map stayed still. */
  moves: { center: LatLng; zoom: number }[] = [];

  constructor(readonly element: HTMLElement, options: Record<string, unknown>) {
    this.options = options;
    this.center = literal(options.center as Point);
    this.zoom = options.zoom as number;
    element.style.position = "relative";
    element.style.overflow = "hidden";
    element.addEventListener("click", (event) => {
      const box = element.getBoundingClientRect();
      this.press(this.pointAt(event.clientX - box.left, event.clientY - box.top));
    });
    // Google pans with the arrow keys for any key press that reaches the map, markers included.
    element.addEventListener("keydown", (event) => {
      const x = event.key === "ArrowLeft" ? -80 : event.key === "ArrowRight" ? 80 : 0;
      const y = event.key === "ArrowUp" ? -80 : event.key === "ArrowDown" ? 80 : 0;
      if (x || y) this.moveCamera({ center: this.pointAt(element.clientWidth / 2 + x, element.clientHeight / 2 + y) });
    });
    FakeMap.created.push(this);
  }
  private pointAt(x: number, y: number): LatLng {
    const world = toWorld(this.center), scale = 2 ** this.zoom;
    return fromWorld({ x: world.x + (x - this.element.clientWidth / 2) / scale, y: world.y + (y - this.element.clientHeight / 2) / scale });
  }
  press(point: LatLng) {
    for (const { event, run } of [...this.listeners]) if (event === "click") run({ latLng: toLatLng(point) });
  }
  addListener(event: string, run: (event: unknown) => void) {
    const listener = { event, run };
    this.listeners.add(listener);
    return { remove: () => this.listeners.delete(listener) };
  }
  setOptions({ center, zoom, ...options }: Record<string, unknown>) {
    Object.assign(this.options, options);
    if (center) this.center = literal(center as Point);
    if (typeof zoom === "number") this.zoom = zoom;
    this.layout();
  }
  moveCamera({ center, zoom }: { center?: Point; zoom?: number }) {
    if (center) this.center = literal(center);
    if (zoom !== undefined) this.zoom = zoom;
    this.moves.push({ center: this.center, zoom: this.zoom });
    this.layout();
  }
  getCenter() { return toLatLng(this.center); }
  getZoom() { return this.zoom; }
  setZoom(zoom: number) { this.moveCamera({ zoom }); }
  getDiv() { return this.element; }
  layout() { for (const marker of this.markers) marker.layout(); }
}

/**
 * A real element, like Google's: with `gmpClickable` it is a named button that fires `gmp-click` on a press, Enter or
 * Space and keeps that press away from the map. Google also moves between markers with the arrow keys; this does not.
 */
class FakeMarker extends HTMLElement {
  private owner: FakeMap | null = null;
  private point: LatLng | null = null;
  private layer: number | null = null;
  constructor({ map, content, gmpClickable }: { map: FakeMap; content: HTMLElement; gmpClickable?: boolean }) {
    super();
    this.style.cssText = "position:absolute;transform:translate(-50%,-100%)";
    this.append(content);
    this.setAttribute("role", gmpClickable ? "button" : "img");
    if (gmpClickable) {
      this.tabIndex = 0;
      this.style.cursor = "pointer";
      this.addEventListener("click", (event) => { event.stopPropagation(); this.dispatchEvent(new Event("gmp-click")); });
      this.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); this.dispatchEvent(new Event("gmp-click")); } });
    }
    this.map = map;
  }
  get title() { return this.getAttribute("title") ?? ""; }
  set title(title: string) { this.setAttribute("title", title); this.setAttribute("aria-label", title); }
  get zIndex() { return this.layer; }
  set zIndex(layer: number | null) { this.layer = layer; this.layout(); }
  get map() { return this.owner; }
  set map(map: FakeMap | null) {
    this.owner?.markers.delete(this);
    this.owner = map;
    if (!map) { this.remove(); return; }
    map.markers.add(this);
    map.element.append(this);
    this.layout();
  }
  get position() { return this.point; }
  set position(point: LatLng | null) { this.point = point; this.layout(); }
  layout() {
    if (!this.owner || !this.point) return;
    const at = toWorld(this.point), center = toWorld(this.owner.center), scale = 2 ** this.owner.zoom;
    this.style.left = `calc(50% + ${(at.x - center.x) * scale}px)`;
    this.style.top = `calc(50% + ${(at.y - center.y) * scale}px)`;
    this.style.zIndex = String(this.layer ?? 0);
  }
}

class FakePolyline {
  private owner: FakeMap | null = null;
  constructor(readonly options: { map: FakeMap; path: LatLng[]; strokeColor: string }) { this.setMap(options.map); }
  setMap(map: FakeMap | null) {
    this.owner?.lines.delete(this);
    this.owner = map;
    map?.lines.add(this);
  }
}

class FakeTrafficLayer {
  private owner: FakeMap | null = null;
  constructor({ map }: { map: FakeMap }) { this.setMap(map); }
  setMap(map: FakeMap | null) {
    this.owner?.layers.delete(this);
    this.owner = map;
    map?.layers.add(this);
  }
}

/** Puts the stand-in where Google's code would be. Returns a function that takes it away again. */
export function installFakeGoogleMaps(): () => void {
  const host = globalThis as unknown as { google?: unknown };
  const before = host.google;
  FakeMap.created = [];
  if (!customElements.get("gmp-advanced-marker")) customElements.define("gmp-advanced-marker", FakeMarker as unknown as CustomElementConstructor);
  const maps = { Map: FakeMap, Polyline: FakePolyline, TrafficLayer: FakeTrafficLayer, marker: { AdvancedMarkerElement: FakeMarker } };
  host.google = { maps: { ...maps, importLibrary: async () => maps } };
  return () => { host.google = before; };
}

/**
 * Gives every element a size and takes the canvas away, as jsdom has neither. Pass zeros for a closed tab. Returns a
 * function that undoes it. Unit tests only.
 */
export function stubLayout(width = 400, height = 300): () => void {
  const undo = ([
    [HTMLElement.prototype, "clientWidth", { configurable: true, get: () => width }],
    [HTMLElement.prototype, "clientHeight", { configurable: true, get: () => height }],
    [HTMLCanvasElement.prototype, "getContext", { configurable: true, writable: true, value: () => null }],
  ] as [object, string, PropertyDescriptor][]).map(([target, name, stub]) => {
    const before = Object.getOwnPropertyDescriptor(target, name);
    Object.defineProperty(target, name, stub);
    return () => {
      if (before) Object.defineProperty(target, name, before);
      else Reflect.deleteProperty(target, name);
    };
  });
  return () => { for (const restore of undo) restore(); };
}
