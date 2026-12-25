import { describe, expect, it } from "vitest";
import { cameraFor, decodePath, isInView, offsetByPixels, roundPoint, samePoint, toWorld } from "./geometry";
import type { LatLng } from "./types";

const AMSTERDAM = { lat: 52.3702, lng: 4.8952 };
const ROTTERDAM = { lat: 51.9244, lng: 4.4777 };
const UTRECHT = { lat: 52.0907, lng: 5.1214 };

/** Pixels between a point and the middle of the box. */
function fromMiddle(point: LatLng, camera: { center: LatLng; zoom: number }) {
  const at = toWorld(point), center = toWorld(camera.center), scale = 2 ** camera.zoom;
  return { x: Math.abs(at.x - center.x) * scale, y: Math.abs(at.y - center.y) * scale };
}

describe("decodePath", () => {
  it("reads Google's own example", () => {
    const path = decodePath("_p~iF~ps|U_ulLnnqC_mqNvxq`@");
    expect(path).toEqual([{ lat: 38.5, lng: -120.2 }, { lat: 40.7, lng: -120.95 }, { lat: 43.252, lng: -126.453 }]);
  });
  it("gives no points for no text", () => expect(decodePath("")).toEqual([]));
});

describe("cameraFor", () => {
  const box = { width: 390, height: 600 };
  const pad = { top: 64, bottom: 64, side: 64 };

  it("has no camera for no points", () => expect(cameraFor([], box, pad)).toBeNull());

  it.each([["one point", [AMSTERDAM]], ["equal points", [AMSTERDAM, { ...AMSTERDAM }, { ...AMSTERDAM }]]])("shows %s at street level", (_, points) => {
    const camera = cameraFor(points, box, pad)!;
    expect(camera.zoom).toBe(15);
    expect(samePoint(camera.center, AMSTERDAM)).toBe(true);
  });

  it("stops at the given closest zoom", () => expect(cameraFor([AMSTERDAM], box, pad, 11)!.zoom).toBe(11));

  it("keeps every point clear of the edges, as close as whole zoom steps allow", () => {
    const points = [AMSTERDAM, ROTTERDAM, UTRECHT];
    const camera = cameraFor(points, box, pad)!;
    const fits = (zoom: number) => points.every((point) => {
      const { x, y } = fromMiddle(point, { ...camera, zoom });
      return x <= box.width / 2 - 64 + 1e-6 && y <= box.height / 2 - 64 + 1e-6;
    });
    expect(Number.isInteger(camera.zoom)).toBe(true);
    expect(fits(camera.zoom)).toBe(true);
    expect(fits(camera.zoom + 1)).toBe(false);
  });

  it.each([{ width: 1, height: 1 }, { width: 40, height: 20 }, { width: 128, height: 600 }])("gives a usable camera for a $width by $height box", (tiny) => {
    const camera = cameraFor([AMSTERDAM, ROTTERDAM], tiny, pad)!;
    expect(camera.zoom).toBeGreaterThanOrEqual(0);
    expect(camera.zoom).toBeLessThanOrEqual(15);
    expect(Number.isFinite(camera.center.lat) && Number.isFinite(camera.center.lng)).toBe(true);
  });

  it("centers points on both sides of the 180th meridian between them", () => {
    const camera = cameraFor([{ lat: -17, lng: 179 }, { lat: -17, lng: -179 }], box, pad)!;
    expect(Math.abs(camera.center.lng)).toBeCloseTo(180, 3);
    expect(camera.zoom).toBeGreaterThan(4);
  });

  it("leaves more room above a point when a pin with its name stands there", () => {
    const camera = cameraFor([AMSTERDAM], box, { top: 96, bottom: 32, side: 64 })!;
    const scale = 2 ** camera.zoom;
    expect((toWorld(AMSTERDAM).y - toWorld(camera.center).y) * scale).toBeCloseTo(32, 6);
  });
});

describe("isInView", () => {
  const size = { width: 400, height: 300 };
  it.each([[0, 0, true], [150, 0, true], [154, 0, false], [0, -100, true], [0, -104, false]])("knows whether %i, %i from the middle is 48 px clear of the edge", (dx, dy, expected) => {
    expect(isInView(offsetByPixels(AMSTERDAM, dx, dy, 12), { center: AMSTERDAM, zoom: 12 }, size, 48)).toBe(expected);
  });
  it("looks across the 180th meridian", () => expect(isInView({ lat: 0, lng: -179.99 }, { center: { lat: 0, lng: 179.99 }, zoom: 8 }, size, 48)).toBe(true));
});

describe("offsetByPixels", () => {
  it.each([[10, 0, 15], [0, -50, 15], [-10, 50, 3], [120, 80, 21]])("comes back after %i, %i at zoom %i", (dx, dy, zoom) => {
    const there = offsetByPixels(AMSTERDAM, dx, dy, zoom);
    expect(samePoint(there, AMSTERDAM)).toBe(false);
    expect(samePoint(offsetByPixels(there, -dx, -dy, zoom), AMSTERDAM)).toBe(true);
  });
  it("goes east for right and south for down", () => {
    const there = offsetByPixels(AMSTERDAM, 10, 10, 12);
    expect(there.lng).toBeGreaterThan(AMSTERDAM.lng);
    expect(there.lat).toBeLessThan(AMSTERDAM.lat);
  });
  it("wraps around the world sideways and stops at its top", () => {
    expect(offsetByPixels({ lat: 0, lng: 179.9 }, 10, 0, 4).lng).toBeLessThan(0);
    expect(offsetByPixels({ lat: 84, lng: 0 }, 0, -1000, 2).lat).toBeCloseTo(85.0511, 3);
  });
});

describe("points", () => {
  it("rounds to six decimals", () => expect(roundPoint({ lat: 1.23456789, lng: -1.23456789 })).toEqual({ lat: 1.234568, lng: -1.234568 }));
  it("compares by place, and knows a missing point", () => {
    expect(samePoint(AMSTERDAM, { lat: AMSTERDAM.lat + 1e-9, lng: AMSTERDAM.lng })).toBe(true);
    expect(samePoint(AMSTERDAM, ROTTERDAM)).toBe(false);
    expect(samePoint(null, null)).toBe(true);
    expect(samePoint(AMSTERDAM, null)).toBe(false);
  });
});
