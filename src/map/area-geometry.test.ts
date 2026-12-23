import { describe, expect, it } from "vitest";
import { areaProblem, cleanCorners, insertIndex, labelPoint, maxAreaCorners, roomyMiddles, sameShape, sideMiddle, withCorner } from "./area-geometry";
import { offsetByPixels, roundPoint } from "./geometry";
import type { LatLng } from "./types";

/** Points from [lng, lat] pairs in hundredths of a degree around a city, or around any other place. */
const shape = (corners: readonly (readonly [x: number, y: number])[], at: LatLng = { lat: 52, lng: 5 }): LatLng[] =>
  corners.map(([x, y]) => roundPoint({ lat: at.lat + y / 100, lng: ((at.lng + x / 100 + 540) % 360) - 180 }));
const SQUARE = [[0, 0], [4, 0], [4, 4], [0, 4]] as const;
/** A C, open on the right. */
const CONCAVE = [[0, 0], [6, 0], [6, 1], [1, 1], [1, 5], [6, 5], [6, 6], [0, 6]] as const;
const BOW_TIE = [[0, 0], [4, 4], [4, 0], [0, 4]] as const;
const PLACES = [["a city", { lat: 52, lng: 5 }], ["the 180th meridian", { lat: -17, lng: 179.98 }]] as const;

/** Even-odd test in degrees; the shapes here are small and stay on one side of the meridian after the shift. */
function contains(points: readonly LatLng[], { lat, lng }: LatLng): boolean {
  const x = (value: number) => (value < 0 && points.some((point) => point.lng > 90) ? value + 360 : value);
  return points.reduce((inside, a, index) => {
    const b = points[(index + 1) % points.length]!;
    return (a.lat > lat) !== (b.lat > lat) && x(lng) < x(a.lng) + ((lat - a.lat) / (b.lat - a.lat)) * (x(b.lng) - x(a.lng)) ? !inside : inside;
  }, false);
}

describe("areaProblem", () => {
  it.each([
    ["no points", []],
    ["one point", [[0, 0]]],
    ["two points", [[0, 0], [1, 1]]],
    ["two places, each given twice", [[0, 0], [1, 1], [0, 0], [1, 1]]],
    ["one place given five times", [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]],
  ] as const)("needs 3 different corners: %s", (_, corners) => expect(areaProblem(shape(corners))).toBe("too-few"));

  describe.each(PLACES)("around %s", (_, at) => {
    it.each([
      ["a triangle", [[0, 0], [4, 0], [0, 4]]],
      ["a square", SQUARE],
      ["a concave shape", CONCAVE],
      ["a corner given twice in a row", [[0, 0], [4, 0], [4, 0], [4, 4], [0, 4]]],
      ["a last corner that repeats the first", [...SQUARE, [0, 0]]],
      ["a corner in the middle of a straight side", [[0, 0], [2, 0], [4, 0], [4, 4], [0, 4]]],
    ] as const)("accepts %s, in both directions", (_, corners) => {
      expect(areaProblem(shape(corners, at))).toBeNull();
      expect(areaProblem(shape(corners, at).reverse())).toBeNull();
    });

    it.each([
      ["sides that cross", BOW_TIE],
      ["a corner on another side", [[0, 0], [4, 0], [4, 4], [2, 0], [0, 4]]],
      ["two parts that share one corner", [[0, 0], [2, 2], [4, 0], [4, 4], [2, 2], [0, 4]]],
      ["three corners on one line", [[0, 0], [2, 0], [4, 0]]],
      ["three corners on one slanted line", [[0, 0], [1, 1], [2, 2]]],
      ["a side that goes back over itself", [[0, 0], [4, 0], [2, 0], [2, 4]]],
      ["sides that lie on each other", [[0, 0], [6, 0], [6, 2], [4, 2], [4, 0], [2, 0], [2, 2], [0, 2]]],
    ] as const)("finds %s, whatever corner comes first", (_, corners) => {
      const points = shape(corners, at);
      for (let first = 0; first < points.length; first += 1) {
        const turned = [...points.slice(first), ...points.slice(0, first)];
        expect(areaProblem(turned), `from corner ${first + 1}`).toBe("crossing");
        expect(areaProblem(turned.reverse()), `backwards from corner ${first + 1}`).toBe("crossing");
      }
    });
  });

  it("takes 180 and -180 for the same line", () => {
    expect(areaProblem([{ lat: 0, lng: 180 }, { lat: 0, lng: -180 }, { lat: 1, lng: 179 }])).toBe("too-few");
    expect(areaProblem([{ lat: 0, lng: 180 }, { lat: 1, lng: -180 }, { lat: 1, lng: 179 }])).toBeNull();
  });

  it("takes corners a hair apart for one, as when a closing point is not exact", () => {
    const [first, ...rest] = shape(SQUARE) as [LatLng, ...LatLng[]];
    const near = [{ lat: first.lat, lng: first.lng + 4e-7 }, ...rest, { lat: first.lat, lng: first.lng + 6e-7 }];
    expect(areaProblem(near)).toBeNull();
    expect(cleanCorners(near)).toHaveLength(4);
  });

  it("does not change its input", () => {
    const points = Object.freeze(shape(BOW_TIE).map((point) => Object.freeze(point)));
    expect(areaProblem(points)).toBe("crossing");
  });

  it("is quick enough for every step of a drag at the most corners", () => {
    const circle = Array.from({ length: maxAreaCorners }, (_, index) => {
      const turn = (index / maxAreaCorners) * 2 * Math.PI;
      return roundPoint({ lat: 52 + Math.sin(turn) / 10, lng: 5 + Math.cos(turn) / 10 });
    });
    expect(maxAreaCorners).toBe(100);
    expect(areaProblem(circle)).toBeNull();
  });
});

describe("cleanCorners", () => {
  it("drops corners that repeat the one before, also around the end", () => {
    const [a, b, c] = shape([[0, 0], [1, 0], [1, 1]]) as [LatLng, LatLng, LatLng];
    expect(cleanCorners([a, a, b, c, c, a])).toEqual([a, b, c]);
    expect(cleanCorners([a, b, a, c])).toEqual([a, b, a, c]);
    expect(cleanCorners([a, a])).toEqual([a]);
    expect(cleanCorners([])).toEqual([]);
  });
});

describe("sameShape", () => {
  const points = shape(SQUARE);
  it("compares places in order", () => {
    expect(sameShape(points, points.map((point) => ({ lat: point.lat + 1e-8, lng: point.lng })))).toBe(true);
    expect(sameShape(points, points.slice(1))).toBe(false);
    expect(sameShape(points, [...points].reverse())).toBe(false);
    expect(sameShape([], [])).toBe(true);
  });
  it("can allow for a parent that rounds", () => {
    const rounded = points.map((point) => ({ lat: point.lat + 4e-5, lng: point.lng - 4e-5 }));
    expect(sameShape(points, rounded)).toBe(false);
    expect(sameShape(points, rounded, 1e-4)).toBe(true);
  });
});

describe("insertIndex", () => {
  it("adds at the end until there is a shape", () => {
    expect(insertIndex([], shape([[1, 1]])[0]!)).toBe(0);
    expect(insertIndex(shape([[0, 0], [4, 0]]), shape([[2, 0]])[0]!)).toBe(2);
  });

  describe.each(PLACES)("around %s", (_, at) => {
    it.each([
      ["below", [2, -1], 1], ["right of", [5, 2], 2], ["above", [2, 5], 3], ["left of", [-1, 2], 4], ["inside, near the bottom of", [2, 1], 1],
    ] as const)("picks the nearest side for a point %s a square", (_, corner, index) => {
      expect(insertIndex(shape(SQUARE, at), shape([corner], at)[0]!)).toBe(index);
    });

    it.each([["a square", SQUARE], ["a concave shape", CONCAVE], ["a triangle", [[0, 0], [6, 1], [1, 6]]]] as const)("never makes %s cross itself", (_, corners) => {
      const points = shape(corners, at);
      for (let x = -2.13; x < 9; x += 0.71) {
        for (let y = -2.07; y < 9; y += 0.73) {
          const point = shape([[x, y]], at)[0]!;
          expect(areaProblem(withCorner(points, insertIndex(points, point), point)), `${x}, ${y}`).toBeNull();
        }
      }
    });
  });

  it("makes a sound shape out of corners in one line when it can", () => {
    const points = shape([[0, 0], [2, 0], [4, 0]]), tap = shape([[1, 1]])[0]!;
    expect(areaProblem(points)).toBe("crossing");
    expect(areaProblem(withCorner(points, insertIndex(points, tap), tap))).toBeNull();
  });

  it("skips the nearest side when a spike stands in between", () => {
    // The tap is nearest to the long bottom side, but the way to its left end goes through the spike.
    const points = shape([[0, 0], [20, 0], [20, 10], [2.2, 10], [2, 0.5], [1.8, 10], [0, 10]]);
    const tap = shape([[10, 4]])[0]!;
    const index = insertIndex(points, tap);
    expect(index).not.toBe(1);
    expect(areaProblem(withCorner(points, index, tap))).toBeNull();
  });
});

describe("labelPoint", () => {
  describe.each(PLACES)("around %s", (_, at) => {
    it.each([
      ["a square", SQUARE], ["a concave shape", CONCAVE], ["a triangle", [[0, 0], [6, 1], [1, 6]]],
      ["an L", [[0, 0], [10, 0], [10, 0.5], [0.5, 0.5], [0.5, 10], [0, 10]]],
    ] as const)("lies inside %s", (_, corners) => {
      const points = shape(corners, at);
      const point = labelPoint(points)!;
      expect(contains(points, point)).toBe(true);
      expect(Math.abs(point.lng)).toBeLessThanOrEqual(180);
    });
  });
  it("is the middle of a square", () => {
    const { lat, lng } = labelPoint(shape(SQUARE))!;
    expect(lat).toBeCloseTo(52.02, 3);
    expect(lng).toBeCloseTo(5.02, 3);
  });
  it("still has a place for what is not a shape yet", () => {
    expect(labelPoint([])).toBeNull();
    const [point] = shape([[1, 1]]);
    expect(roundPoint(labelPoint([point!])!)).toEqual(point);
    expect(labelPoint(shape([[0, 0], [2, 0]]))!.lng).toBeCloseTo(5.01, 6);
    expect(labelPoint(shape([[0, 0], [2, 0], [4, 0]]))).not.toBeNull();
  });
});

describe("sideMiddle", () => {
  it("lies halfway on the screen, also over the 180th meridian", () => {
    const from = { lat: 52, lng: 5 }, to = offsetByPixels(from, 200, 100, 12);
    expect(roundPoint(sideMiddle(from, to))).toEqual(roundPoint(offsetByPixels(from, 100, 50, 12)));
    expect(Math.abs(sideMiddle({ lat: 0, lng: 179 }, { lat: 0, lng: -179 }).lng)).toBeCloseTo(180, 6);
  });
  it("does not make the outline cross itself", () => {
    const points = shape(CONCAVE);
    points.forEach((from, index) => {
      const middle = roundPoint(sideMiddle(from, points[(index + 1) % points.length]!));
      expect(areaProblem(withCorner(points, index + 1, middle))).toBeNull();
    });
  });
});

describe("roomyMiddles", () => {
  const box = (width: number, height: number, zoom = 14) => {
    const at = { lat: 52, lng: 5 };
    return [at, offsetByPixels(at, width, 0, zoom), offsetByPixels(at, width, height, zoom), offsetByPixels(at, 0, height, zoom)];
  };
  it("keeps middles whose 48 px target is free", () => expect(roomyMiddles(box(120, 120), 14)).toEqual([true, true, true, true]));
  it("hides them on sides that are too short", () => {
    expect(roomyMiddles(box(200, 90), 14)).toEqual([true, false, true, false]);
    expect(roomyMiddles(box(120, 120), 13)).toEqual([false, false, false, false]);
  });
  it("hides a middle that lies on another side's corner or middle", () => {
    expect(roomyMiddles(box(200, 40), 14)).toEqual([true, false, false, false]);
  });
});
