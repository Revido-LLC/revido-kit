import { fromWorld, roundPoint, toWorld } from "./geometry";
import type { LatLng } from "./types";

/** The most corners one area can have. More would be too many handles to tell apart on a phone. */
export const maxAreaCorners = 100;

/** Every handle answers a finger in a square of this many pixels. */
export const HANDLE_TARGET = 48;

/** Zoom-0 pixels in one degree along the equator. */
const DEGREE = 256 / 360;
/** Closer than this (in degrees, under 10 cm) counts as touching: corners are rounded to six decimals. */
const TOUCH = 7.5e-7;

type Flat = { x: number; y: number };

/** Degrees as the map draws them, where a straight side looks straight. */
const onMap = (point: LatLng): Flat => {
  const { x, y } = toWorld(point);
  return { x: x / DEGREE, y: y / DEGREE };
};
/** Plain degrees, the way databases and most services read an outline. */
const inDegrees = ({ lat, lng }: LatLng): Flat => ({ x: lng, y: lat });
const toPoint = ({ x, y }: Flat): LatLng => fromWorld({ x: x * DEGREE, y: y * DEGREE });

/** Flat corners in one piece: each one is placed on the side of the 180th meridian nearest to the corner before it. */
function flatten(points: readonly LatLng[], plane: (point: LatLng) => Flat = onMap): Flat[] {
  let last: number | undefined;
  return points.map((point) => {
    const { x, y } = plane(point);
    last = last === undefined ? x : x + 360 * Math.round((last - x) / 360);
    return { x: last, y };
  });
}

function distance(point: Flat, from: Flat, to: Flat): number {
  const dx = to.x - from.x, dy = to.y - from.y, length = dx * dx + dy * dy;
  const along = length ? Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / length)) : 0;
  return Math.hypot(point.x - from.x - along * dx, point.y - from.y - along * dy);
}

/** Positive when `c` lies on one side of the line from `a` to `b`, negative on the other. */
const side = (a: Flat, b: Flat, c: Flat) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function meets(a: Flat, b: Flat, c: Flat, d: Flat): boolean {
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
  return Math.min(distance(a, c, d), distance(b, c, d), distance(c, a, b), distance(d, a, b)) < TOUCH;
}

function crosses(corners: readonly Flat[]): boolean {
  const count = corners.length, at = (index: number) => corners[index % count]!;
  for (let first = 0; first < count; first += 1) {
    const a = at(first), b = at(first + 1), c = at(first + 2);
    // Neighbours always share a corner; they only go wrong when one goes back over the other.
    if (distance(c, a, b) < TOUCH || distance(a, b, c) < TOUCH) return true;
    for (let second = first + 2; second < count && second - first < count - 1; second += 1) {
      if (meets(a, b, at(second), at(second + 1))) return true;
    }
  }
  return false;
}

function isNear(a: LatLng, b: LatLng, room: number): boolean {
  const lng = Math.abs(a.lng - b.lng);
  return Math.abs(a.lat - b.lat) < room && Math.min(lng, 360 - lng) < room;
}

/** Equal once rounded, or so close that the difference is only noise. */
function samePlace(a: LatLng, b: LatLng, slack = 0): boolean {
  return isNear(a, b, slack + TOUCH) || isNear(roundPoint(a), roundPoint(b), slack + TOUCH);
}

/** The same corners in the same order. `slack`, in degrees, allows for a parent that rounds more than the Kit does. */
export function sameShape(a: readonly LatLng[], b: readonly LatLng[], slack = 0): boolean {
  return a.length === b.length && a.every((point, index) => samePlace(point, b[index]!, slack));
}

/** Leaves out every corner that repeats the one before it, and a last one that repeats the first, as GeoJSON does. */
export function cleanCorners(points: readonly LatLng[]): LatLng[] {
  const corners = points.filter((point, index) => index === 0 || !samePlace(point, points[index - 1]!));
  while (corners.length > 1 && samePlace(corners[0]!, corners[corners.length - 1]!)) corners.pop();
  return corners;
}

/** True while there are fewer than 3 different corners, so there is no shape yet. */
export function isTooFew(points: readonly LatLng[]): boolean {
  const different: LatLng[] = [];
  for (const point of points) {
    if (!different.some((other) => samePlace(point, other))) different.push(point);
    if (different.length === 3) return false;
  }
  return true;
}

/**
 * What stops these points from being an area, or null when they are fine. `too-few`: fewer than 3 different corners.
 * `crossing`: lines of the outline cross or touch each other. A corner that is given twice in a row, or a last corner
 * that repeats the first, is not a problem. The outline must hold both as the map draws it and in plain degrees.
 */
export function areaProblem(points: readonly LatLng[]): "too-few" | "crossing" | null {
  if (isTooFew(points)) return "too-few";
  const corners = cleanCorners(points);
  return crosses(flatten(corners)) || crosses(flatten(corners, inDegrees)) ? "crossing" : null;
}

/** The points with one more corner, which gets the number `index`. */
export function withCorner(points: readonly LatLng[], index: number, corner: LatLng): LatLng[] {
  return [...points.slice(0, index), corner, ...points.slice(index)];
}

/**
 * Where a new corner belongs: at the end while there is no shape yet, and after that in the nearest side. A side that
 * would leave the outline crossing itself is passed over for the next one, unless every side would.
 */
export function insertIndex(points: readonly LatLng[], corner: LatLng): number {
  if (isTooFew(points)) return points.length;
  const flat = flatten([...points, corner]);
  const at = flat.pop()!;
  const nearest = flat
    .map((from, index) => ({ index: index + 1, away: distance(at, from, flat[(index + 1) % flat.length]!) }))
    .sort((a, b) => a.away - b.away);
  const sound = nearest.find(({ index }) => !areaProblem(withCorner(points, index, corner)));
  return (sound ?? nearest[0]!).index;
}

/** The point halfway a side, as seen on the map. */
export function sideMiddle(from: LatLng, to: LatLng): LatLng {
  const [a, b] = flatten([from, to]) as [Flat, Flat];
  return toPoint({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
}

/** How many level lines are tried to find room for a name. */
const SCANS = 24;

/** The center of gravity, relative to the first corner so that small shapes far from zero stay exact. */
function centroid(corners: readonly Flat[]): Flat {
  const origin = corners[0]!;
  let area = 0, x = 0, y = 0;
  corners.forEach((corner, index) => {
    const to = corners[(index + 1) % corners.length]!;
    const ax = corner.x - origin.x, ay = corner.y - origin.y, bx = to.x - origin.x, by = to.y - origin.y, cross = ax * by - bx * ay;
    area += cross; x += (ax + bx) * cross; y += (ay + by) * cross;
  });
  return area ? { x: origin.x + x / (3 * area), y: origin.y + y / (3 * area) } : origin;
}

/** A point well inside the shape, for its name. For what is not a shape yet: the middle of its first side. */
export function labelPoint(points: readonly LatLng[]): LatLng | null {
  if (!points.length) return null;
  const corners = flatten(points), next = (index: number) => corners[(index + 1) % corners.length]!;
  /** Where the outline cuts a level line, from left to right: inside is between the 1st and 2nd, the 3rd and 4th, … */
  const cuts = (y: number) => corners.flatMap((from, index) => {
    const to = next(index);
    return (from.y > y) !== (to.y > y) ? [from.x + ((y - from.y) / (to.y - from.y)) * (to.x - from.x)] : [];
  }).sort((a, b) => a - b);
  const roomAt = (at: Flat) => Math.min(...corners.map((from, index) => distance(at, from, next(index))));
  const middle = centroid(corners);
  const isInside = cuts(middle.y).filter((x) => x < middle.x).length % 2 === 1;
  let best = isInside ? middle : null, room = isInside ? roomAt(middle) : 0;
  const ys = corners.map(({ y }) => y), top = Math.min(...ys), height = Math.max(...ys) - top;
  for (let scan = 0; scan < SCANS; scan += 1) {
    const y = top + (height * (scan + 0.5)) / SCANS, xs = cuts(y);
    for (let index = 0; index + 1 < xs.length; index += 2) {
      const at = { x: (xs[index]! + xs[index + 1]!) / 2, y }, free = roomAt(at);
      // Clearly better, or the name would jump about while a corner is dragged.
      if (free > room * 1.25) { best = at; room = free; }
    }
  }
  return best ? toPoint(best) : sideMiddle(points[0]!, points[1] ?? points[0]!);
}

/** For every side, whether a handle in its middle has its own room on the screen, clear of all corners and earlier middles. */
export function roomyMiddles(points: readonly LatLng[], zoom: number): boolean[] {
  const scale = DEGREE * 2 ** zoom;
  const corners = flatten(points).map(({ x, y }) => ({ x: x * scale, y: y * scale }));
  const taken = [...corners];
  return corners.map((from, index) => {
    const to = corners[(index + 1) % corners.length]!;
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    // A tenth of a pixel of play, so rounding does not decide.
    const isFree = taken.every(({ x, y }) => Math.max(Math.abs(x - middle.x), Math.abs(y - middle.y)) >= HANDLE_TARGET - 0.1);
    if (isFree) taken.push(middle);
    return isFree;
  });
}
