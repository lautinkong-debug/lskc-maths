import { tugOfWarCopy as words } from "@/lib/copy";
import type { GameQuestion } from "../questions";

/** Pure F1 HCF / LCM question generator. No Firebase, no React. */

export type Rng = () => number;
export type HcfLcmKind = "hcf" | "lcm";
export type HcfLcmSettings = {
  kinds: "both" | "hcf" | "lcm";
  counts: "both" | "two" | "three";
  wordProblems: boolean;
};
export type Level = 1 | 2 | 3 | 4 | 5;
export type Slot = {
  kind: HcfLcmKind;
  count: 2 | 3;
  word: boolean;
  level: Level;
  /** Which number range to use, from 0 (easiest) to 3 (hardest). */
  range: 0 | 1 | 2 | 3;
};
/** Each team moves up a level after this many questions. */
export const QUESTIONS_PER_LEVEL = 3;

/** HCF: list every factor; the common ones are the factors of the HCF. */
export type FactorWorking = {
  method: "factors";
  numbers: number[];
  lists: number[][];
  common: number[];
  answer: number;
};
/** LCM: count in multiples of the largest number until the others go in. */
export type MultipleWorking = {
  method: "multiples";
  numbers: number[];
  step: number;
  others: number[];
  values: number[];
  answer: number;
};
export type Working = FactorWorking | MultipleWorking;

export type TugQuestion = GameQuestion & {
  kind?: HcfLcmKind;
  word?: boolean;
  level?: Level;
  working?: Working;
};

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const hcfOf = (values: readonly number[]) => values.reduce(gcd);
export const lcmOf = (values: readonly number[]) => values.reduce(lcm);
export function factorsOf(n: number): number[] {
  const out: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d);
  return out;
}

const between = (rng: Rng, lo: number, hi: number) =>
  lo + Math.floor(rng() * (hi - lo + 1));
const ascending = (values: number[]) => [...values].sort((a, b) => a - b);

export function shuffle<T>(values: readonly T[], rng: Rng): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Number ranges from easy (0) to hard (3). `top` limits the largest number
 * of an HCF question; `answer` limits the LCM; `steps` is how many multiples
 * of the largest number a pupil counts before reaching the LCM. Every number
 * stays at or below 96, so a factor list never has more than 12 entries.
 */
export type Range = {
  top: [number, number];
  h: [number, number];
  lcmValues: number;
  answer: [number, number];
  steps: number;
};
export const RANGES: Record<2 | 3, readonly Range[]> = {
  2: [
    { top: [8, 30], h: [2, 6], lcmValues: 12, answer: [6, 36], steps: 4 },
    { top: [24, 60], h: [3, 10], lcmValues: 18, answer: [20, 72], steps: 5 },
    { top: [40, 96], h: [4, 12], lcmValues: 24, answer: [36, 144], steps: 6 },
    { top: [60, 96], h: [6, 16], lcmValues: 30, answer: [60, 180], steps: 8 },
  ],
  3: [
    { top: [8, 24], h: [2, 4], lcmValues: 6, answer: [6, 30], steps: 5 },
    { top: [18, 48], h: [2, 6], lcmValues: 10, answer: [12, 60], steps: 6 },
    { top: [30, 72], h: [3, 8], lcmValues: 12, answer: [24, 120], steps: 8 },
    { top: [48, 96], h: [4, 8], lcmValues: 15, answer: [36, 180], steps: 8 },
  ],
};

export function hcfNumbers(
  count: 2 | 3,
  rng: Rng,
  range = RANGES[count][2],
): number[] {
  for (let tries = 0; tries < 5000; tries++) {
    const h = between(rng, range.h[0], range.h[1]);
    const parts = Array.from({ length: count }, () => between(rng, 1, 9));
    if (new Set(parts).size !== count || hcfOf(parts) !== 1) continue;
    // One number dividing another is worth meeting, but not every time.
    if (parts.includes(1) && rng() < 0.75) continue;
    const values = parts.map((p) => p * h);
    const top = Math.max(...values);
    if (top < range.top[0] || top > range.top[1] || Math.min(...values) < 4)
      continue;
    return ascending(values);
  }
  return count === 2 ? [12, 18] : [12, 18, 30];
}

/** Small numbers whose LCM is reached in a few steps of the largest. */
export function lcmNumbers(
  count: 2 | 3,
  rng: Rng,
  range = RANGES[count][2],
): number[] {
  for (let tries = 0; tries < 5000; tries++) {
    const values = Array.from({ length: count }, () =>
      between(rng, 2, range.lcmValues),
    );
    if (new Set(values).size !== count) continue;
    const answer = lcmOf(values);
    const top = Math.max(...values);
    if (answer < range.answer[0] || answer > range.answer[1]) continue;
    if (answer / top > range.steps) continue;
    if (answer === top && rng() < 0.8) continue;
    if (Math.min(...values) === 2 && rng() < 0.7) continue;
    return ascending(values);
  }
  return count === 2 ? [4, 6] : [2, 3, 4];
}

/** Wrong answers that match real mistakes, then safe fillers. */
function hcfDistractors(values: number[], answer: number): number[] {
  const commonBelow = factorsOf(answer).filter((d) => d < answer);
  const partial: number[] = [];
  if (values.length === 3)
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) partial.push(gcd(values[i], values[j]));
  for (const k of [2, 3])
    if (values.some((v) => v % (answer * k) === 0)) partial.push(answer * k);
  partial.push(Math.min(...values));
  return [
    lcmOf(values), // mixed up HCF and LCM
    commonBelow[commonBelow.length - 1] ?? 1, // common, but not the highest
    ...partial, // a factor of some numbers only
    answer * 2,
    answer + 1,
    answer + 2,
  ];
}

function lcmDistractors(values: number[], answer: number): number[] {
  const top = Math.max(...values);
  const product = values.reduce((a, b) => a * b, 1);
  const pairs: number[] = [];
  if (values.length === 3)
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) pairs.push(lcm(values[i], values[j]));
  const hcf = hcfOf(values);
  return [
    ...pairs, // the LCM of only two of the numbers
    product, // a common multiple, but not the least
    answer - top, // a multiple of the largest number only
    hcf > 1 ? hcf : 0, // mixed up LCM and HCF
    answer * 2,
    answer + top,
    answer * 3,
  ];
}

function pickThree(candidates: number[], answer: number): number[] {
  const out: number[] = [];
  for (const c of candidates) {
    if (out.length === 3) break;
    if (Number.isInteger(c) && c > 0 && c !== answer && !out.includes(c))
      out.push(c);
  }
  return out;
}

export function makeHcfLcmQuestion(slot: Slot, rng: Rng): TugQuestion {
  const { kind, count, word, level } = slot;
  const range = RANGES[count][slot.range];
  const values =
    kind === "hcf"
      ? hcfNumbers(count, rng, range)
      : lcmNumbers(count, rng, range);
  const answer = kind === "hcf" ? hcfOf(values) : lcmOf(values);
  const templates = words.questions.word[kind];
  const question = word
    ? templates[Math.floor(rng() * templates.length)](values)
    : words.questions.plain[kind](values);
  const wrong = pickThree(
    kind === "hcf"
      ? hcfDistractors(values, answer)
      : lcmDistractors(values, answer),
    answer,
  );
  const options = shuffle([answer, ...wrong], rng).map(String);
  let working: Working;
  let explanation: string;
  if (kind === "hcf") {
    const lists = values.map(factorsOf);
    working = {
      method: "factors",
      numbers: values,
      lists,
      common: factorsOf(answer),
      answer,
    };
    explanation = words.explainHcf(values, lists, answer);
  } else {
    const step = Math.max(...values);
    const others = values.filter((v) => v !== step);
    const multiples = Array.from(
      { length: answer / step },
      (_, i) => step * (i + 1),
    );
    working = {
      method: "multiples",
      numbers: values,
      step,
      others,
      values: multiples,
      answer,
    };
    explanation = words.explainLcm(step, multiples, others, answer);
  }
  return {
    question,
    options,
    correctIndex: options.indexOf(String(answer)),
    explanation,
    kind,
    word,
    level,
    working,
  };
}

/**
 * Level by level, for each setting: how many numbers, which range, and
 * whether word problems may appear. Two numbers come before three.
 */
const LADDER: Record<
  HcfLcmSettings["counts"],
  [2 | 3, Slot["range"], boolean][]
> = {
  both: [
    [2, 0, false],
    [2, 1, false],
    [2, 2, true],
    [3, 1, false],
    [3, 3, true],
  ],
  two: [
    [2, 0, false],
    [2, 1, false],
    [2, 2, false],
    [2, 2, true],
    [2, 3, true],
  ],
  three: [
    [3, 0, false],
    [3, 1, false],
    [3, 2, false],
    [3, 2, true],
    [3, 3, true],
  ],
};

export function levelFor(index: number): Level {
  return Math.min(5, 1 + Math.floor(index / QUESTIONS_PER_LEVEL)) as Level;
}

/**
 * The slot for a team's question number `index` (from 0). It depends only
 * on the index, so both teams meet the same kind and difficulty together:
 * easy first, then harder every few questions.
 */
export function slotFor(index: number, settings: HcfLcmSettings): Slot {
  const level = levelFor(index);
  const [count, range, wordLevel] = LADDER[settings.counts][level - 1];
  const kind: HcfLcmKind =
    settings.kinds === "both"
      ? Math.floor(index / 2) % 2
        ? "lcm"
        : "hcf"
      : settings.kinds;
  const word = settings.wordProblems && wordLevel && index % 2 === 1;
  return { kind, count, word, level, range };
}

export type QuestionStream = { next: () => TugQuestion };

export function hcfLcmStream(
  settings: HcfLcmSettings,
  rng: Rng,
): QuestionStream {
  let index = 0;
  const seen = new Set<string>();
  return {
    next() {
      const slot = slotFor(index++, settings);
      let question = makeHcfLcmQuestion(slot, rng);
      for (let tries = 0; tries < 30 && seen.has(question.question); tries++)
        question = makeHcfLcmQuestion(slot, rng);
      seen.add(question.question);
      return question;
    },
  };
}

/**
 * A fixed bank in the teacher's own order, so it can go from easy to hard.
 * With four or more questions the teams take turns down the list (team A
 * gets 1, 3, 5…, team B gets 2, 4, 6…), so neither can copy the other.
 */
export function bankStream(
  bank: readonly GameQuestion[],
  team: 0 | 1,
): QuestionStream {
  const step = bank.length >= 4 ? 2 : 1;
  let index = team;
  return {
    next() {
      const question = bank[index % bank.length];
      index += step;
      return question;
    },
  };
}
