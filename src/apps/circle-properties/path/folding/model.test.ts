import { describe, expect, it } from "vitest";
import { stations } from "../stations";
import { TOTAL, norm, pose, shapes, stagesDone, stopAt } from "./model";

describe("paper folding", () => {
  it("has two paper circles for each of the three groups", () => {
    expect(shapes.map((shape) => shape.g).join("")).toBe("AABBCC");
  });

  it.each(shapes)(
    "$id: the folded sector fits the angle at the circumference",
    (shape) => {
      const end = pose(shape, TOTAL);
      expect(
        Math.hypot(end.pos[0] - shape.Pw[0], end.pos[1] - shape.Pw[1]),
      ).toBeLessThan(1e-6);
      expect(norm(end.rot + shape.be - shape.dPB)).toBeCloseTo(0, 6);
      expect(norm(end.rot + shape.mu - shape.dPA)).toBeCloseTo(0, 6);
      // ∠APB is exactly half of the sector's angle at O.
      expect(Math.abs(norm(shape.dPA - shape.dPB))).toBeCloseTo(shape.h, 6);
      expect(end.theta).toBeCloseTo(Math.PI, 6);
    },
  );

  it("matches the worksheet's groups", () => {
    for (const shape of shapes) {
      expect(shape.h > Math.PI / 2, shape.id).toBe(shape.g === "B");
      expect(Boolean(shape.X || shape.Y), shape.id).toBe(shape.g === "C");
    }
  });

  it("stops each stage before the next one begins", () => {
    for (let i = 0; i < 5; i++) expect(stagesDone(stopAt(i))).toBe(i + 1);
    expect(stagesDone(stopAt(5))).toBe(6);
  });

  it("is part of Station 3's Discover, after the real paper", () => {
    const discover = stations[2].steps.discover.map((item) => item.kind);
    expect(discover).toEqual(["hands", "pick", "folding", "explore", "choice"]);
  });
});
