import type { LatLng } from "./types";

/** Google draws the whole world in one 256 px tile at zoom 0 and doubles it with every zoom step. */
const TILE = 256;
/** Web Mercator ends here; the poles would be infinitely far away. */
const MAX_LATITUDE = 85.05112878;

export interface Camera { center: LatLng; zoom: number }

/** Six decimals is about 10 cm: finer than any map tap, and stable to store and compare. */
export function roundPoint({ lat, lng }: LatLng): LatLng {
  return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
}

export function samePoint(a: LatLng | null | undefined, b: LatLng | null | undefined): boolean {
  if (!a || !b) return a === b;
  const first = roundPoint(a), second = roundPoint(b);
  return first.lat === second.lat && first.lng === second.lng;
}

/** Position on the zoom-0 world, in pixels from its top-left corner. */
export function toWorld({ lat, lng }: LatLng): { x: number; y: number } {
  const sin = Math.sin((Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, lat)) * Math.PI) / 180);
  return { x: TILE * (0.5 + lng / 360), y: TILE * (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) };
}

export function fromWorld({ x, y }: { x: number; y: number }): LatLng {
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / TILE))) * 180) / Math.PI;
  const lng = (x / TILE - 0.5) * 360;
  return { lat, lng: ((((lng + 180) % 360) + 360) % 360) - 180 };
}

/** The point `dx`, `dy` screen pixels to the right of and below `point` at a zoom level. */
export function offsetByPixels(point: LatLng, dx: number, dy: number, zoom: number): LatLng {
  const world = toWorld(point), scale = 2 ** zoom;
  return fromWorld({ x: world.x + dx / scale, y: Math.max(0, Math.min(TILE, world.y + dy / scale)) });
}

/** Whether a point is on the visible part of a map and at least `margin` px away from its edges. */
export function isInView(point: LatLng, camera: Camera, size: { width: number; height: number }, margin: number): boolean {
  const at = toWorld(point), center = toWorld(camera.center), scale = 2 ** camera.zoom;
  // The shorter way around the world: a map near the 180th meridian shows both sides of it.
  const across = Math.abs(at.x - center.x), x = Math.min(across, TILE - across) * scale, y = Math.abs(at.y - center.y) * scale;
  return x <= size.width / 2 - margin && y <= size.height / 2 - margin;
}

export interface Padding { top: number; bottom: number; side: number }

/**
 * The camera that shows every point inside a box, `padding` px clear of its edges. One point, or points almost on top
 * of each other, stop at `maxZoom` (street level) instead of zooming in until no street name is left.
 */
export function cameraFor(points: readonly LatLng[], size: { width: number; height: number }, padding: Padding, maxZoom = 15): Camera | null {
  if (!points.length) return null;
  const world = points.map(toWorld);
  const ys = world.map(({ y }) => y), top = Math.min(...ys), bottom = Math.max(...ys);
  // The world is round: start east of the widest empty stretch, so points on both sides of the 180th meridian stay together.
  const xs = world.map(({ x }) => x).sort((a, b) => a - b);
  let left = xs[0]!, right = xs[xs.length - 1]!, widest = TILE - (right - left);
  for (let index = 1; index < xs.length; index += 1) {
    const gap = xs[index]! - xs[index - 1]!;
    if (gap > widest) { widest = gap; left = xs[index]!; right = xs[index - 1]! + TILE; }
  }
  const zoomFor = (span: number, length: number, taken: number) => span > 0 ? Math.floor(Math.log2(Math.max(length - taken, length / 4, 1) / span)) : Infinity;
  const zoom = Math.max(0, Math.min(maxZoom, zoomFor(right - left, size.width, padding.side * 2), zoomFor(bottom - top, size.height, padding.top + padding.bottom)));
  const lift = (padding.top - padding.bottom) / 2 / 2 ** zoom;
  return { center: fromWorld({ x: (left + right) / 2, y: (top + bottom) / 2 - lift }), zoom };
}

/**
 * Reads Google's encoded polyline format, the compact string its routing services return.
 * https://developers.google.com/maps/documentation/utilities/polylinealgorithm
 */
export function decodePath(encoded: string): LatLng[] {
  const path: LatLng[] = [];
  let index = 0, lat = 0, lng = 0;
  const next = () => {
    let result = 0, shift = 0, byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (index < encoded.length) {
    lat += next();
    lng += next();
    path.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return path;
}
