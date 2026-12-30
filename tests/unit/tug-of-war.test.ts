import { describe, expect, it } from "vitest";
import {
  bankStream,
  factorsOf,
  gcd,
  hcfLcmStream,
  hcfNumbers,
  hcfOf,
  lcmNumbers,
  lcmOf,
  levelFor,
  makeHcfLcmQuestion,
  RANGES,
  slotFor,
  type HcfLcmSettings,
  type Slot,
} from "@/apps/classroom-games/tug/hcfLcm";
import {
  creatureIds,
  creatures,
  isCreatureId,
} from "@/apps/classroom-games/tug/creatures";
import { matchReducer } from "@/apps/classroom-games/tug/TugOfWar";
import { tugOfWarCopy } from "@/lib/copy";

/** A small seeded generator so failures can be replayed. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const slots: Slot[] = [];
for (const kind of ["hcf", "lcm"] as const)
  for (const count of [2, 3] as const)
    for (const word of [false, true])
      for (const range of [0, 1, 2, 3] as const)
        slots.push({ kind, count, word, range, level: 1 });

const everything: HcfLcmSettings = {
  kinds: "both",
  counts: "both",
  wordProblems: true,
};

describe("HCF and LCM helpers", () => {
  it("computes HCF, LCM and factor lists", () => {
    expect(gcd(12, 18)).toBe(6);
    expect(hcfOf([12, 18, 30])).toBe(6);
    expect(lcmOf([4, 6, 9])).toBe(36);
    expect(factorsOf(18)).toEqual([1, 2, 3, 6, 9, 18]);
  });

  it.each([1, 2, 3, 4, 5])(
    "keeps every range's numbers inside its limits (seed %i)",
    (seed) => {
      const rng = seeded(seed);
      for (const count of [2, 3] as const)
        for (const range of RANGES[count])
          for (let i = 0; i < 150; i++) {
            const h = hcfNumbers(count, rng, range);
            const top = Math.max(...h);
            expect(new Set(h).size).toBe(count);
            expect(top).toBeGreaterThanOrEqual(range.top[0]);
            expect(top).toBeLessThanOrEqual(Math.min(96, range.top[1]));
            expect(hcfOf(h)).toBeGreaterThan(1);
            h.forEach((n) =>
              expect(factorsOf(n).length).toBeLessThanOrEqual(12),
            );
            const l = lcmNumbers(count, rng, range);
            const answer = lcmOf(l);
            expect(new Set(l).size).toBe(count);
            expect(answer).toBeGreaterThanOrEqual(range.answer[0]);
            expect(answer).toBeLessThanOrEqual(range.answer[1]);
            expect(answer / Math.max(...l)).toBeLessThanOrEqual(range.steps);
          }
    },
  );
});

describe("HCF and LCM questions", () => {
  it.each(
    slots.map(
      (s) =>
        [
          `${s.kind} · ${s.count} numbers · range ${s.range}${s.word ? " · word" : ""}`,
          s,
        ] as const,
    ),
  )(
    "%s: four different whole-number choices with one correct answer",
    (_, slot) => {
      const rng = seeded(
        slot.count * 7 +
          slot.range * 13 +
          (slot.word ? 1 : 0) +
          (slot.kind === "lcm" ? 50 : 0),
      );
      for (let i = 0; i < 100; i++) {
        const q = makeHcfLcmQuestion(slot, rng);
        const w = q.working!;
        const expected =
          slot.kind === "hcf" ? hcfOf(w.numbers) : lcmOf(w.numbers);
        expect(w.numbers).toHaveLength(slot.count);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        q.options.forEach((o) => expect(Number(o)).toBeGreaterThan(0));
        q.options.forEach((o) =>
          expect(Number.isInteger(Number(o))).toBe(true),
        );
        expect(q.options[q.correctIndex]).toBe(String(expected));
        expect(q.kind).toBe(slot.kind);
        expect(q.explanation).toContain(String(expected));
        w.numbers.forEach((n) => expect(q.question).toContain(String(n)));
        if (w.method === "factors") {
          expect(w.common).toEqual(factorsOf(expected));
          w.common.forEach((c) =>
            w.numbers.forEach((n) => expect(n % c).toBe(0)),
          );
        } else {
          expect(w.values[w.values.length - 1]).toBe(expected);
          // Every earlier multiple of the largest number misses one of the others.
          w.values
            .slice(0, -1)
            .forEach((v) =>
              expect(w.others.every((o) => v % o === 0)).toBe(false),
            );
        }
      }
    },
  );

  it("offers the classic mistakes as wrong answers", () => {
    const rng = seeded(11);
    let lcmForHcf = 0;
    let productForLcm = 0;
    let notCoprime = 0;
    for (let i = 0; i < 200; i++) {
      const h = makeHcfLcmQuestion(
        { kind: "hcf", count: 2, word: false, level: 3, range: 2 },
        rng,
      );
      if (h.options.includes(String(lcmOf(h.working!.numbers)))) lcmForHcf++;
      const l = makeHcfLcmQuestion(
        { kind: "lcm", count: 2, word: false, level: 3, range: 2 },
        rng,
      );
      const [a, b] = l.working!.numbers;
      if (a * b === lcmOf([a, b])) continue;
      notCoprime++;
      if (l.options.includes(String(a * b))) productForLcm++;
    }
    expect(lcmForHcf).toBe(200);
    expect(notCoprime).toBeGreaterThan(50);
    expect(productForLcm).toBe(notCoprime);
  });

  it("starts easy and climbs a level every three questions, up to Level 5", () => {
    expect(Array.from({ length: 18 }, (_, i) => levelFor(i))).toEqual([
      1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 5,
    ]);
    const first = slotFor(0, everything);
    expect(first).toMatchObject({ level: 1, count: 2, range: 0, word: false });
    // Two numbers first, three numbers from Level 4; word problems from Level 3.
    const slotsOfLevel = (level: number) =>
      Array.from({ length: 18 }, (_, i) => slotFor(i, everything)).filter(
        (s) => s.level === level,
      );
    [1, 2, 3].forEach((l) =>
      slotsOfLevel(l).forEach((s) => expect(s.count).toBe(2)),
    );
    [4, 5].forEach((l) =>
      slotsOfLevel(l).forEach((s) => expect(s.count).toBe(3)),
    );
    [1, 2, 4].forEach((l) =>
      slotsOfLevel(l).forEach((s) => expect(s.word).toBe(false)),
    );
    expect(slotsOfLevel(3).some((s) => s.word)).toBe(true);
    expect(slotsOfLevel(5).some((s) => s.word)).toBe(true);
    // Ranges never go down as the levels go up.
    const ranges = Array.from(
      { length: 15 },
      (_, i) => slotFor(i, { ...everything, counts: "two" }).range,
    );
    ranges
      .slice(1)
      .forEach((r, i) => expect(r).toBeGreaterThanOrEqual(ranges[i]));
  });

  it("asks bigger numbers at higher levels", () => {
    const rng = seeded(21);
    const average = (level: 1 | 5, kind: "hcf" | "lcm") => {
      let total = 0;
      for (let i = 0; i < 200; i++) {
        const index = (level - 1) * 3 + (kind === "hcf" ? 0 : 2);
        const q = makeHcfLcmQuestion(
          {
            ...slotFor(index, {
              ...everything,
              counts: "two",
              wordProblems: false,
            }),
            kind,
          },
          rng,
        );
        total += Math.max(...q.working!.numbers);
      }
      return total / 200;
    };
    expect(average(5, "hcf")).toBeGreaterThan(average(1, "hcf") * 2);
    expect(average(5, "lcm")).toBeGreaterThan(average(1, "lcm") * 1.5);
  });

  it("gives both teams the same kind and level at each question", () => {
    const a = hcfLcmStream(everything, seeded(3));
    const b = hcfLcmStream(everything, seeded(4));
    for (let i = 0; i < 24; i++) {
      const qa = a.next();
      const qb = b.next();
      expect(qa.kind).toBe(qb.kind);
      expect(qa.word).toBe(qb.word);
      expect(qa.level).toBe(qb.level);
      expect(qa.working!.numbers.length).toBe(qb.working!.numbers.length);
    }
  });

  it("respects the teacher's settings", () => {
    const hcfOnly = Array.from({ length: 20 }, (_, i) =>
      slotFor(i, { kinds: "hcf", counts: "three", wordProblems: false }),
    );
    expect(
      hcfOnly.every((s) => s.kind === "hcf" && s.count === 3 && !s.word),
    ).toBe(true);
    const lcmTwo = Array.from({ length: 20 }, (_, i) =>
      slotFor(i, { kinds: "lcm", counts: "two", wordProblems: true }),
    );
    expect(lcmTwo.every((s) => s.kind === "lcm" && s.count === 2)).toBe(true);
    expect(lcmTwo.some((s) => s.word)).toBe(true);
    const both = Array.from(
      { length: 8 },
      (_, i) => slotFor(i, everything).kind,
    );
    expect(both).toEqual([
      "hcf",
      "hcf",
      "lcm",
      "lcm",
      "hcf",
      "hcf",
      "lcm",
      "lcm",
    ]);
  });

  it("does not repeat a question within one team", () => {
    const stream = hcfLcmStream(everything, seeded(9));
    const seen = new Set(
      Array.from({ length: 60 }, () => stream.next().question),
    );
    expect(seen.size).toBe(60);
  });

  it("keeps a teacher's bank in order, with the teams taking turns down the list", () => {
    const bank = ["A", "B", "C", "D", "E"].map((question) => ({
      question,
      options: ["1", "2", "3", "4"],
      correctIndex: 0,
    }));
    const take = (team: 0 | 1, n: number) => {
      const stream = bankStream(bank, team);
      return Array.from({ length: n }, () => stream.next().question).join("");
    };
    expect(take(0, 5)).toBe("ACEBD");
    expect(take(1, 5)).toBe("BDACE");
    const short = bankStream(bank.slice(0, 2), 1);
    expect(
      [short.next(), short.next(), short.next()]
        .map((q) => q.question)
        .join(""),
    ).toBe("BAB");
  });
});

describe("Tug of War creatures", () => {
  it("has ten creatures, each with a name, a type and a line", () => {
    expect(creatureIds).toHaveLength(10);
    const names = creatureIds.map((id) => tugOfWarCopy.creatures[id].name);
    expect(new Set(names).size).toBe(10);
    creatureIds.forEach((id) => {
      expect(creatures[id].badge).toMatch(/^#[0-9A-F]{6}$/);
      expect(tugOfWarCopy.creatures[id].type).toBeTruthy();
      expect(tugOfWarCopy.creatures[id].line).toBeTruthy();
    });
    expect(isCreatureId("primo")).toBe(true);
    expect(isCreatureId("pikachu")).toBe(false);
  });

  it("uses type badges dark enough for white text (WCAG AA)", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    creatureIds.forEach((id) => {
      const ratio = 1.05 / (luminance(creatures[id].badge) + 0.05);
      expect(ratio, id).toBeGreaterThanOrEqual(4.5);
    });
  });
});

describe("Tug of War match", () => {
  const question = {
    question: "Find the HCF of 4 and 6.",
    options: ["2", "1", "12", "24"],
    correctIndex: 0,
    kind: "hcf" as const,
  };
  const team = () => ({
    questions: [question],
    index: 0,
    status: "answer" as const,
    chosen: null,
    right: 0,
    total: 0,
    tally: { hcf: { right: 0, total: 0 }, lcm: { right: 0, total: 0 } },
    missed: [],
    pulls: 0,
    streak: 0,
  });
  type Match = Parameters<typeof matchReducer>[0];
  const start = (): Match => ({
    pos: 0,
    lead: 9,
    winner: null,
    teams: [team(), team()],
  });
  const answer = (match: Match, side: 0 | 1, index: number) =>
    matchReducer(
      matchReducer(match, { type: "press", side, index }),
      index === 0 ? { type: "advance", side } : { type: "review", side },
    );

  it("counts right answers in a row and resets the streak after a mistake", () => {
    let match = start();
    for (let i = 0; i < 3; i++) match = answer(match, 0, 0);
    expect(match.teams[0].streak).toBe(3);
    expect(match.teams[0].pulls).toBe(3);
    expect(match.pos).toBe(-3);
    match = answer(match, 0, 2);
    expect(match.teams[0].streak).toBe(0);
    expect(match.teams[0].pulls).toBe(3);
    expect(match.teams[0].missed).toHaveLength(1);
    expect(match.teams[1].streak).toBe(0);
  });

  it("ends the match at the winning lead and ignores later presses", () => {
    let match = { ...start(), lead: 2 };
    match = answer(match, 1, 0);
    match = matchReducer(match, { type: "press", side: 1, index: 0 });
    expect(match.winner).toBe(1);
    expect(matchReducer(match, { type: "press", side: 0, index: 0 })).toBe(
      match,
    );
  });
});
