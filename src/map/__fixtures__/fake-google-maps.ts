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
  polygons = new Set<FakePolygon>();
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
  pointAt(x: number, y: number): LatLng {
    const world = toWorld(this.center), scale = 2 ** this.zoom;
    return fromWorld({ x: world.x + (x - this.element.clientWidth / 2) / scale, y: world.y + (y - this.element.clientHeight / 2) / scale });
  }
  /** Screen pixels from the middle of the map, around the world the short way. */
  pixels(point: LatLng): { x: number; y: number } {
    const at = toWorld(point), center = toWorld(this.center), scale = 2 ** this.zoom;
    return { x: (at.x - center.x - 256 * Math.round((at.x - center.x) / 256)) * scale, y: (at.y - center.y) * scale };
  }
  fire(name: string, detail?: unknown) {
    for (const { event, run } of [...this.listeners]) if (event === name) run(detail);
  }
  press(point: LatLng) { this.fire("click", { latLng: toLatLng(point) }); }
  addListener(event: string, run: (event: unknown) => void) {
    const listener = { event, run };
    this.listeners.add(listener);
    return { remove: () => this.listeners.delete(listener) };
  }
  setOptions({ center, zoom, ...options }: Record<string, unknown>) {
    Object.assign(this.options, options);
    if (center) this.center = literal(center as Point);
    this.changeZoom(typeof zoom === "number" ? zoom : this.zoom);
    this.layout();
  }
  private changeZoom(zoom: number) {
    if (zoom === this.zoom) return;
    this.zoom = zoom;
    this.fire("zoom_changed");
  }
  moveCamera({ center, zoom }: { center?: Point; zoom?: number }) {
    if (center) this.center = literal(center);
    this.changeZoom(zoom ?? this.zoom);
    this.moves.push({ center: this.center, zoom: this.zoom });
    this.layout();
  }
  getCenter() { return toLatLng(this.center); }
  getZoom() { return this.zoom; }
  setZoom(zoom: number) { this.moveCamera({ zoom }); }
  getDiv() { return this.element; }
  layout() { for (const drawn of [...this.markers, ...this.polygons]) drawn.layout(); }
}

/**
 * A real element, like Google's: with `gmpClickable` it is a named button that fires `gmp-click` on a press, Enter or
 * Space and keeps that press away from the map. Google also moves between markers with the arrow keys; this does not.
 * With `gmpDraggable` a pointer drags it, its position following live, and the press at the end of a drag is no click.
 */
class FakeMarker extends HTMLElement {
  private owner: FakeMap | null = null;
  private point: LatLng | null = null;
  private layer: number | null = null;
  private wasDragged = false;
  constructor({ map, content, gmpClickable, gmpDraggable, anchorTop = "-100%" }: { map: FakeMap; content: HTMLElement; gmpClickable?: boolean; gmpDraggable?: boolean; anchorTop?: string }) {
    super();
    this.style.cssText = `position:absolute;transform:translate(-50%,${anchorTop})`;
    this.append(content);
    this.setAttribute("role", gmpClickable ? "button" : "img");
    if (gmpClickable) {
      this.tabIndex = 0;
      this.style.cursor = "pointer";
      this.addEventListener("click", (event) => {
        event.stopPropagation();
        if (!this.wasDragged) this.dispatchEvent(new Event("gmp-click"));
        this.wasDragged = false;
      });
      this.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); this.dispatchEvent(new Event("gmp-click")); } });
    }
    if (gmpDraggable) this.addEventListener("pointerdown", (event) => this.follow(event));
    this.map = map;
  }
  /** Drags through these places and lets go at the last one, for tests without a pointer. */
  drag(...places: LatLng[]) {
    this.dispatchEvent(new Event("gmp-dragstart"));
    for (const place of places) this.dragTo(place);
    this.dispatchEvent(new Event("gmp-dragend"));
  }
  dragTo(place: LatLng) {
    this.position = place;
    this.dispatchEvent(new Event("gmp-drag"));
  }
  private follow(down: PointerEvent) {
    const map = this.owner, start = this.point;
    if (!map || !start) return;
    this.wasDragged = false;
    this.style.touchAction = "none";
    this.setPointerCapture(down.pointerId);
    const from = map.pixels(start), { clientWidth, clientHeight } = map.element;
    const move = (event: PointerEvent) => {
      const x = event.clientX - down.clientX, y = event.clientY - down.clientY;
      if (!this.wasDragged) {
        if (Math.hypot(x, y) < 4) return;
        this.wasDragged = true;
        this.dispatchEvent(new Event("gmp-dragstart"));
      }
      this.dragTo(map.pointAt(clientWidth / 2 + from.x + x, clientHeight / 2 + from.y + y));
    };
    const stop = () => {
      this.removeEventListener("pointermove", move);
      this.removeEventListener("pointerup", stop);
      this.removeEventListener("pointercancel", stop);
      if (this.wasDragged) this.dispatchEvent(new Event("gmp-dragend"));
    };
    this.addEventListener("pointermove", move);
    this.addEventListener("pointerup", stop);
    this.addEventListener("pointercancel", stop);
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
    const { x, y } = this.owner.pixels(this.point);
    this.style.left = `calc(50% + ${x}px)`;
    this.style.top = `calc(50% + ${y}px)`;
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

interface FakePolygonOptions { map: FakeMap; paths: LatLng[]; clickable?: boolean; fillColor?: string; fillOpacity?: number; strokeColor?: string; strokeOpacity?: number; strokeWeight?: number; zIndex?: number }

/** Drawn as an SVG shape under the markers. A clickable one keeps the press from the map, as Google does. */
class FakePolygon {
  private owner: FakeMap | null = null;
  private readonly svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  private readonly shape = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  private readonly listeners = new Set<Listener>();
  constructor(readonly options: FakePolygonOptions) {
    this.svg.append(this.shape);
    this.svg.setAttribute("aria-hidden", "true");
    // The corner of the drawing lies in the middle of the map, where pixels are counted from.
    this.svg.style.cssText = "position:absolute;left:50%;top:50%;width:1px;height:1px;overflow:visible;pointer-events:none";
    this.shape.addEventListener("click", (event) => {
      if (this.options.clickable === false) return;
      event.stopPropagation();
      this.press();
    });
    this.setMap(options.map);
  }
  press() { for (const { event, run } of [...this.listeners]) if (event === "click") run({}); }
  addListener(event: string, run: (event: unknown) => void) {
    const listener = { event, run };
    this.listeners.add(listener);
    return { remove: () => this.listeners.delete(listener) };
  }
  setOptions(options: Partial<FakePolygonOptions>) {
    Object.assign(this.options, options);
    this.layout();
  }
  setPaths(paths: LatLng[]) { this.setOptions({ paths }); }
  setMap(map: FakeMap | null) {
    this.owner?.polygons.delete(this);
    this.owner = map;
    this.svg.remove();
    if (!map) return;
    map.polygons.add(this);
    map.element.prepend(this.svg);
    this.layout();
  }
  layout() {
    if (!this.owner) return;
    const { paths, fillColor = "none", fillOpacity = 0, strokeColor = "none", strokeOpacity = 1, strokeWeight = 3, zIndex = 0, clickable = true } = this.options;
    const attributes = { points: paths.map((point) => { const { x, y } = this.owner!.pixels(point); return `${x},${y}`; }).join(" "), fill: fillColor, "fill-opacity": fillOpacity, stroke: strokeColor, "stroke-opacity": strokeOpacity, "stroke-width": strokeWeight };
    for (const [name, value] of Object.entries(attributes)) this.shape.setAttribute(name, String(value));
    this.shape.style.pointerEvents = clickable ? "all" : "none";
    // Below every marker, whose order starts at 0; the map itself keeps its layers to itself.
    this.owner.element.style.isolation = "isolate";
    this.svg.style.zIndex = String(zIndex - 1_000);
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
  const maps = { Map: FakeMap, Polyline: FakePolyline, Polygon: FakePolygon, TrafficLayer: FakeTrafficLayer, marker: { AdvancedMarkerElement: FakeMarker } };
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
