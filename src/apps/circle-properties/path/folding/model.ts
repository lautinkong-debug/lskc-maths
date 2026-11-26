/**
 * The paper-folding activity for reason 16.6: six paper circles, the timeline
 * and where every piece of paper is at each moment. No drawing in this file.
 */
export type Vec = [number, number];
export type GroupId = "A" | "B" | "C";

/** Angles in degrees. The sector runs from A to B; `s` is its turning direction. */
const templates = [
  { id: "A1", g: "A", n: 1, a: 218, s: 1, c: 104, p: 97 },
  { id: "A2", g: "A", n: 2, a: 148, s: 1, c: 132, p: 26 },
  { id: "B1", g: "B", n: 1, a: 205, s: -1, c: 230, p: 264 },
  { id: "B2", g: "B", n: 2, a: 240, s: -1, c: 210, p: 330 },
  { id: "C1", g: "C", n: 1, a: 205, s: 1, c: 82, p: 350 },
  { id: "C2", g: "C", n: 2, a: 248, s: 1, c: 96, p: 184 },
] as const;

export const R = 212;
/** Centre of the template circle, and where the cut-out sector is folded. */
export const TC: Vec = [-290, 0];
export const WC: Vec = [300, 0];
const DEG = Math.PI / 180;

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export const turn = (p: Vec, a: number): Vec => [
  p[0] * Math.cos(a) - p[1] * Math.sin(a),
  p[0] * Math.sin(a) + p[1] * Math.cos(a),
];

/* ---------- Timeline: a stage is what one press of the main button plays ---------- */
const segments = [
  ["look", 0, 3.6],
  ["cutA", 1, 1.9],
  ["cutB", 1, 1.9],
  ["lift", 1, 1.9],
  ["tilt", 2, 0.9],
  ["fold", 2, 3.4],
  ["press", 2, 1.1],
  ["crease", 2, 2.0],
  ["move", 3, 2.1],
  ["turn", 3, 2.4],
  ["ask", 4, 5.0],
  ["answer", 5, 4.4],
] as const;
export type SegmentId = (typeof segments)[number][0];
export const STAGES = 6;

export const AT = {} as Record<SegmentId, { start: number; length: number }>;
let clock = 0;
for (const [id, , length] of segments) {
  AT[id] = { start: clock, length };
  clock += length;
}
export const TOTAL = clock;
export const stageEnd = Array.from({ length: STAGES }, (_, i) =>
  Math.max(
    ...segments
      .filter((q) => q[1] === i)
      .map((q) => AT[q[0]].start + AT[q[0]].length),
  ),
);
export const stageStart = stageEnd.map((_, i) => (i ? stageEnd[i - 1] : 0));
/** A stage stops on its own last picture, not on the first one of the next. */
export const stopAt = (i: number) => stageEnd[i] - (i < STAGES - 1 ? 0.002 : 0);
/** How many stages are finished at time t. */
export const stagesDone = (t: number) =>
  stageEnd.reduce((n, end, i) => (t >= end - 0.02 ? i + 1 : n), 0);

export const progress = (t: number, id: SegmentId) =>
  clamp((t - AT[id].start) / AT[id].length);
export const segmentAt = (t: number): SegmentId =>
  segments.reduce<SegmentId>(
    (now, q) => (t >= AT[q[0]].start - 1e-9 ? q[0] : now),
    "look",
  );
export type CaptionId = SegmentId | "lookCentre" | "lookEdge";
export function captionAt(t: number): CaptionId {
  const segment = segmentAt(t);
  if (segment !== "look" || t < 1.7) return segment;
  return t < 2.5 ? "lookCentre" : "lookEdge";
}

/* ---------- Geometry of one template, centre O at the origin ---------- */
function meet(a: Vec, b: Vec, c: Vec, d: Vec): Vec | null {
  const r = [b[0] - a[0], b[1] - a[1]],
    q = [d[0] - c[0], d[1] - c[1]],
    k = r[0] * q[1] - r[1] * q[0];
  const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / k,
    u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6
    ? [a[0] + r[0] * t, a[1] + r[1] * t]
    : null;
}

function geometry(template: (typeof templates)[number]) {
  const al = template.a * DEG,
    h = (template.c / 2) * DEG,
    s: number = template.s,
    mu = al + s * h,
    be = al + 2 * s * h;
  const pt = (x: number): Vec => [R * Math.cos(x), R * Math.sin(x)];
  const dir = (p: Vec, q: Vec) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const A = pt(al),
    B = pt(be),
    P = pt(template.p * DEG),
    O: Vec = [0, 0],
    dPA = dir(P, A),
    dPB = dir(P, B);
  const eu: Vec = [Math.cos(mu), Math.sin(mu)],
    ev: Vec = [
      Math.cos(mu - (s * Math.PI) / 2),
      Math.sin(mu - (s * Math.PI) / 2),
    ];
  const vmax = h < Math.PI / 2 ? R * Math.sin(h) : R;
  // On the table the crease points sideways and the A-half lies nearest the
  // viewer, so the fold is easy to see.
  const rotW = norm((s > 0 ? -12 : 192) * DEG - mu);
  const lo = [1e9, 1e9],
    hi = [-1e9, -1e9];
  const outline = [
    O,
    ...Array.from({ length: 41 }, (_, i) => pt(al + (2 * s * h * i) / 40)),
  ];
  for (const point of outline) {
    const w = turn(point, rotW);
    for (const i of [0, 1]) {
      lo[i] = Math.min(lo[i], w[i]);
      hi[i] = Math.max(hi[i], w[i]);
    }
  }
  const Ow: Vec = [WC[0] - (lo[0] + hi[0]) / 2, WC[1] - (lo[1] + hi[1]) / 2];
  const rotT = rotW + norm(dPB - be - rotW),
    off = (rotT > rotW ? -1 : 1) * 38 * DEG;
  return {
    id: template.id,
    g: template.g as GroupId,
    n: template.n,
    s,
    al,
    be,
    mu,
    h,
    O,
    A,
    B,
    P,
    dPA,
    dPB,
    eu,
    ev,
    vmax,
    rotW,
    rotT,
    rotM: rotT + off,
    Ow,
    Pw: [TC[0] + P[0], TC[1] + P[1]] as Vec,
    /** Where AP meets OB, or BP meets OA: only in Group C. */
    X: meet(A, P, O, B),
    Y: meet(B, P, O, A),
    size: Math.max(hi[0] - lo[0], hi[1] - lo[1]),
  };
}
export type FoldShape = ReturnType<typeof geometry>;
export const shapes: FoldShape[] = templates.map(geometry);

/** Where the cut-out sector is, and how far it is folded, at time t. */
export function pose(g: FoldShape, t: number) {
  const lift = ease(progress(t, "lift")),
    move = ease(progress(t, "move")),
    turned = ease(progress(t, "turn") / 0.8),
    nudge = 7 * ease(progress(t, "cutB"));
  const start = [TC[0] + nudge * g.eu[0], TC[1] + nudge * g.eu[1]];
  let pos: Vec = [mix(start[0], g.Ow[0], lift), mix(start[1], g.Ow[1], lift)];
  let rot = mix(0, g.rotW, lift),
    z = 70 * Math.sin(Math.PI * lift);
  if (move > 0) {
    pos = [mix(g.Ow[0], g.Pw[0], move), mix(g.Ow[1], g.Pw[1], move)];
    rot = mix(g.rotW, g.rotM, move);
    z = move >= 1 ? 0 : 80 * Math.sin(Math.PI * move);
  }
  if (turned > 0) rot = mix(g.rotM, g.rotT, turned);
  if (lift >= 1 && move <= 0) z = 0;
  const f = progress(t, "fold"),
    pressed = ease(progress(t, "press")),
    theta = Math.PI * ease(f);
  const w =
    f > 0
      ? g.vmax * (pressed > 0 ? mix(0.2, 0, pressed) : mix(0.62, 0.2, ease(f)))
      : 0;
  return {
    pos,
    rot,
    z,
    theta,
    w,
    alpha: t >= AT.ask.start ? mix(1, 0.8, ease(progress(t, "ask") * 4)) : 1,
    mark: ease((t - 1.7) / 0.7) * (f > 0 ? 1 - ease(f * 1.4) : 1),
    crease: pressed,
    lifted: lift,
  };
}
export type Pose = ReturnType<typeof pose>;
