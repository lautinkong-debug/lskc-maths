/**
 * Draws the paper folding on a canvas, as seen by a small camera above the
 * table. The picture is 1280 units wide on a wide screen. On a narrow one the
 * view is 660 units wide and follows the part that is moving.
 */
import {
  AT,
  R,
  TC,
  WC,
  clamp,
  ease,
  mix,
  norm,
  pose,
  progress,
  turn,
  type FoldShape,
  type GroupId,
  type Pose,
  type Vec,
} from "./model";

/** Words drawn on the paper picture. `_…_` marks letters to set as maths. */
export type StageWords = {
  centreAngle: string;
  reflexCentreAngle: string;
  edgeAngle: string;
  half: string;
  halfReflex: string;
  fits: string;
  fitsReflex: string;
  crease: string;
  askLines: readonly [string, string];
  askThink: string;
  columns: readonly [string, string, string, string];
  kinds: Record<GroupId, string>;
  yes: string;
  yesNo: string;
  double: string;
  centre: string;
  edge: string;
  reflexNote: string;
};

const WIDE = { width: 1280, height: 628, left: 0 };
const NARROW = { width: 660, height: 628 };
/** The caption lives in the page, so the top band of the picture is cut off. */
const TOP = 92;

const C = {
  paper: "#fbfcf8",
  grid: "#d6e2ec",
  ink: "#262a2e",
  soft: "#49617c",
  pale: "#7d8fa3",
  navy: "#0f4574",
  blue: "#2454c6",
  red: "#c81e3a",
  green: "#18764b",
  amber: "#e0a100",
  front: [255, 231, 163],
  back: [245, 196, 104],
};
const MATH = 'Cambria,"Times New Roman",serif';
const DIST = 1900,
  CX = 640,
  CY = 408;

type P3 = [number, number, number?];
type Seg = [[P3, P3], string, number];

export function createStage(canvas: HTMLCanvasElement, words: StageWords) {
  const context = canvas.getContext("2d");
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 320;
  shadowCanvas.height = 180;
  const shadowContext = shadowCanvas.getContext("2d");
  const measureContext = document.createElement("canvas").getContext("2d");
  if (!context || !shadowContext || !measureContext) return null;
  const ctx = context,
    sctx = shadowContext,
    meter = measureContext;
  const cam = { x: 0, y: 0, zoom: 1, tilt: 0 };
  let narrow = false;

  function pr(x: number, y: number, z = 0): Vec {
    const X = x - cam.x,
      Y = y - cam.y,
      ct = Math.cos(cam.tilt),
      st = Math.sin(cam.tilt);
    const k = (cam.zoom * DIST) / (DIST - (-Y * st + z * ct) * cam.zoom);
    return [CX + X * k, CY - (Y * ct + z * st) * k];
  }
  function path(pts: P3[], c: CanvasRenderingContext2D = ctx) {
    c.beginPath();
    pts.forEach((p, i) => {
      const q = pr(p[0], p[1], p[2] ?? 0);
      if (i) c.lineTo(q[0], q[1]);
      else c.moveTo(q[0], q[1]);
    });
  }
  function box(x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  const rgb = (c: number[], k = 1) =>
    `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(",")})`;
  function line(pts: P3[], color: string, width: number, dash: number[] = []) {
    path(pts);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function fade(alpha: number, draw: () => void) {
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    draw();
    ctx.restore();
  }
  function shadow(polys: P3[][], alpha: number, lift = 0, scale = 1) {
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, 320, 180);
    sctx.setTransform(0.25, 0, 0, 0.25, 0, 0);
    sctx.fillStyle = "#0a2038";
    sctx.strokeStyle = "#0a2038";
    sctx.lineWidth = 3;
    for (const poly of polys) {
      path(
        poly.map(([x, y, z = 0]): P3 => [
          x + 4 + 0.34 * z,
          y - 5 - 0.42 * z,
          0,
        ]),
        sctx,
      );
      sctx.fill();
      sctx.stroke();
    }
    // The shadow picture covers the whole table, so it moves with the view.
    const m = ctx.getTransform();
    const b = (2 + lift * 0.06) * scale;
    for (const [dx, dy] of [
      [0, 0],
      [b, 0],
      [-b, 0],
      [0, b],
      [0, -b],
    ])
      fade(alpha / 5, () => {
        ctx.setTransform(m);
        ctx.drawImage(shadowCanvas, dx, dy, 1280, 720);
      });
  }

  const pieces = (text: string, size: number, weight: number) =>
    text.split("_").map((w, i) => ({
      w,
      font:
        i % 2
          ? `italic 700 ${size * 1.06}px ${MATH}`
          : `${weight} ${size}px Arial,sans-serif`,
    }));
  const widthOf = (parts: { w: string; font: string }[]) =>
    parts.reduce((sum, part) => {
      meter.font = part.font;
      return sum + meter.measureText(part.w).width;
    }, 0);
  function rich(
    text: string,
    x: number,
    y: number,
    size: number,
    color: string,
    {
      center = false,
      weight = 700,
      max = 0,
    }: { center?: boolean; weight?: number; max?: number } = {},
  ) {
    let parts = pieces(text, size, weight),
      width = widthOf(parts);
    if (max && width > max) {
      parts = pieces(text, (size * max) / width, weight);
      width = max;
    }
    let px = center ? x - width / 2 : x;
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    for (const part of parts) {
      ctx.font = part.font;
      ctx.fillText(part.w, px, y);
      px += ctx.measureText(part.w).width;
    }
  }
  function label(
    text: string,
    p: P3,
    dx: number,
    dy: number,
    color: string = C.navy,
  ) {
    const q = pr(p[0], p[1], p[2] ?? 0);
    ctx.font = `italic 700 32px ${MATH}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(255,255,255,.9)";
    ctx.strokeText(text, q[0] + dx, q[1] - dy);
    ctx.fillStyle = color;
    ctx.fillText(text, q[0] + dx, q[1] - dy);
  }
  function dot(p: P3, r = 4.6) {
    const q = pr(p[0], p[1], p[2] ?? 0);
    ctx.beginPath();
    ctx.arc(q[0], q[1], r, 0, 7);
    ctx.fillStyle = C.navy;
    ctx.fill();
  }
  const onTable = (p: Vec): P3 => [TC[0] + p[0], TC[1] + p[1], 0];
  const arcPoints = (
    o: Vec | P3,
    r: number,
    a: number,
    b: number,
    n = 40,
    z = 0,
  ): P3[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const x = a + ((b - a) * i) / n;
      return [o[0] + r * Math.cos(x), o[1] + r * Math.sin(x), z];
    });
  function angleMark(
    o: P3,
    r: number,
    a: number,
    b: number,
    color: string,
    alpha: number,
    z = 0,
  ) {
    const arc = arcPoints(o, r, a, b, 30, z);
    fade(alpha * 0.26, () => {
      path([[o[0], o[1], z], ...arc]);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    });
    fade(alpha, () => line(arc, color, 3.5));
  }
  function chip(text: string, q: Vec, color: string, alpha = 1, size = 25) {
    fade(alpha, () => {
      const w = widthOf(pieces(text, size, 700)) + 22,
        h = size + 16;
      box(q[0] - w / 2, q[1] - h / 2, w, h, 10);
      ctx.fillStyle = "rgba(255,255,255,.93)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = color;
      ctx.stroke();
      rich(text, q[0], q[1] + size * 0.35, size, color, { center: true });
    });
  }
  const outward = (p: Vec, r = 24): Vec => {
    const length = Math.hypot(p[0], p[1]);
    return [(p[0] / length) * r, (p[1] / length) * r];
  };
  const bisector = (a: number, b: number) => a + norm(b - a) / 2;

  /* ---------- The piece of paper: the A-half rolls over onto the B-half ---------- */
  function bendOf(g: FoldShape, theta: number, w: number) {
    const N = 44,
      v: number[] = [],
      a: number[] = [],
      z: number[] = [],
      angle: number[] = [];
    let A = 0,
      Z = 0;
    for (let i = 0; i <= N; i++) {
      const vi = (g.vmax * i) / N,
        psi = theta * (w <= 0 ? (i ? 1 : 0) : ease(vi / w));
      if (i) {
        const step = g.vmax / N,
          middle = w <= 0 ? theta : (angle[i - 1] + psi) / 2;
        A += Math.cos(middle) * step;
        Z += Math.sin(middle) * step;
      }
      v.push(vi);
      a.push(A);
      z.push(Z);
      angle.push(psi);
    }
    const at = (x: number) => {
      const i = Math.min(N - 1, Math.max(0, Math.floor((x / g.vmax) * N))),
        k = (x - v[i]) / (g.vmax / N);
      return [
        mix(a[i], a[i + 1], k),
        mix(z[i], z[i + 1], k),
        w <= 0 ? theta : mix(angle[i], angle[i + 1], k),
      ];
    };
    return { N, v, at };
  }
  function uRange(g: FoldShape, v: number): Vec {
    const top = Math.sqrt(Math.max(0, R * R - v * v));
    if (g.h > Math.PI / 2 && v > R * Math.sin(g.h)) return [-top, top];
    return [Math.min(v / Math.tan(g.h), top), top];
  }
  function drawPiece(g: FoldShape, ps: Pose, scale: number) {
    const bend = bendOf(g, ps.theta, ps.w),
      eu = turn(g.eu, ps.rot),
      ev = turn(g.ev, ps.rot);
    const flat = (u: number, v: number, dz = 0): P3 => [
      ps.pos[0] + u * eu[0] + v * ev[0],
      ps.pos[1] + u * eu[1] + v * ev[1],
      ps.z + dz,
    ];
    const flap = (u: number, v: number): P3 => {
      const [along, up] = bend.at(v);
      return flat(u, along, up + (ps.theta > 0 ? 0.6 : 0));
    };
    const local = (p: Vec): Vec => [
      p[0] * g.eu[0] + p[1] * g.eu[1],
      p[0] * g.ev[0] + p[1] * g.ev[1],
    ];
    const any = (p: Vec | P3): P3 => {
      const [u, v] = local([p[0], p[1]]);
      return v > 1e-9 ? flap(u, v) : flat(u, v);
    };
    const base: P3[] = [flat(0, 0)];
    for (let i = 0; i <= 36; i++) {
      const x = (g.h * i) / 36;
      base.push(flat(R * Math.cos(x), -R * Math.sin(x)));
    }
    const strips = Array.from({ length: bend.N }, (_, i) => {
      const v0 = bend.v[i],
        v1 = bend.v[i + 1],
        m = 4,
        [a0, a1] = uRange(g, v0),
        [c0, c1] = uRange(g, v1),
        poly: P3[] = [];
      for (let k = 0; k <= m; k++) poly.push(flap(mix(a0, a1, k / m), v0));
      for (let k = m; k >= 0; k--) poly.push(flap(mix(c0, c1, k / m), v1));
      const psi = bend.at((v0 + v1) / 2)[2],
        n = [-Math.sin(psi) * ev[0], -Math.sin(psi) * ev[1], Math.cos(psi)];
      return {
        poly,
        front: n[1] * -Math.sin(cam.tilt) + n[2] * Math.cos(cam.tilt) > 0,
        light: Math.abs(-0.28 * n[0] + 0.42 * n[1] + 0.86 * n[2]),
        lines: [] as Seg[],
      };
    });
    shadow(
      [base, ...strips.map((q) => q.poly)],
      ps.z > 0 || ps.theta > 0 ? 0.3 : 0.2,
      ps.z,
      scale,
    );
    ctx.save();
    ctx.globalAlpha = ps.alpha;
    // Once folded flat, the inside of the paper is hidden.
    const shut = ps.theta > 3.13 && ps.w < 1;
    if (!shut) {
      path(base);
      ctx.closePath();
      ctx.fillStyle = rgb(C.front, 0.972);
      ctx.fill();
    }
    // Anything printed on the front of the paper bends with it.
    const print = (pts: (Vec | P3)[], color: string, width: number) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const v = local([
          (pts[i][0] + pts[i + 1][0]) / 2,
          (pts[i][1] + pts[i + 1][1]) / 2,
        ])[1];
        const seg: [P3, P3] = [any(pts[i]), any(pts[i + 1])];
        if (v <= 0) line(seg, color, width);
        else
          strips[
            Math.min(bend.N - 1, Math.floor((v / g.vmax) * bend.N))
          ].lines.push([seg, color, width]);
      }
    };
    const between = (p: Vec, q: Vec, n = 24): Vec[] =>
      Array.from({ length: n + 1 }, (_, i) => [
        mix(p[0], q[0], i / n),
        mix(p[1], q[1], i / n),
      ]);
    const shade = (a: number, b: number) => {
      path([
        any([0, 0]),
        ...arcPoints([0, 0], 50, a, b, 24).map((p) => any(p)),
      ]);
      ctx.closePath();
      ctx.fillStyle = C.blue;
      ctx.fill();
    };
    if (g.X && !shut) print(between(g.A, g.X), C.navy, 2.6);
    if (g.Y && !shut) print(between(g.B, g.Y), C.navy, 2.6);
    if (ps.mark > 0) {
      fade(ps.mark * 0.28, () => shade(g.mu, g.be));
      print(
        arcPoints([0, 0], 50, g.al, g.be, 40),
        `rgba(36,84,198,${ps.mark})`,
        3.5,
      );
    }
    line(
      arcPoints([0, 0], R, g.mu, g.be, 36).map((p) => any(p)),
      C.navy,
      2.6,
    );
    line([any([0, 0]), any(g.B)], C.navy, 3);
    // Printed lines are drawn one strip late, so the next strip cannot cut them.
    strips.forEach((q, i) => {
      const color = rgb(q.front ? C.front : C.back, 0.8 + 0.2 * q.light),
        before = strips[i - 1];
      path(q.poly);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = color;
      ctx.stroke();
      if (before?.front) for (const l of before.lines) line(...l);
      if (i === strips.length - 1 && q.front)
        for (const l of q.lines) line(...l);
    });
    if (ps.mark > 0 && ps.theta < 0.9)
      fade(ps.mark * 0.28, () => shade(g.al, g.mu));
    line(
      Array.from({ length: 37 }, (_, i) => {
        const x = (g.h * i) / 36;
        return flap(R * Math.cos(x), Math.max(0, R * Math.sin(x)));
      }),
      C.navy,
      2.6,
    );
    line(
      [
        flap(0, 0),
        ...Array.from({ length: 12 }, (_, i) => {
          const k = (i + 1) / 12;
          return flap(k * R * Math.cos(g.h), k * R * Math.sin(g.h));
        }),
      ],
      C.navy,
      3,
    );
    if (ps.crease > 0)
      fade(ps.crease, () =>
        line([flat(0, 0, 1), flat(R, 0, 1)], "#8a5200", 3.4, [11, 8]),
      );
    ctx.restore();
    return {
      flat,
      any,
      Oat: flat(0, 0),
      Bat: any(g.B),
      Aat: any(g.A),
    };
  }

  /* ---------- The table, the template and the tools ---------- */
  function moveCamera(g: FoldShape, t: number) {
    const k =
        ease(progress(t, "tilt")) * (1 - ease((t - AT.crease.start) / 1.2)),
      zoom = Math.max(1.02, Math.min(1.75, 540 / g.size));
    const hop = Math.max(
      Math.sin(Math.PI * ease(progress(t, "move"))) * 0.5,
      Math.sin(Math.PI * ease(progress(t, "lift"))) * 0.42,
    );
    cam.tilt = ((k + hop * (1 - k)) * 44 * Math.PI) / 180;
    cam.x = mix(0, WC[0] * 0.86, k);
    cam.y = mix(0, WC[1], k);
    cam.zoom = mix(1, zoom, k);
  }
  function drawGrid() {
    fade(0.75, () => {
      for (let x = -1400; x <= 1400; x += 40)
        line(
          [
            [x, -1000],
            [x, 1000],
          ],
          C.grid,
          1,
        );
      for (let y = -1000; y <= 1000; y += 40)
        line(
          [
            [-1400, y],
            [1400, y],
          ],
          C.grid,
          1,
        );
    });
  }
  function drawTemplate(g: FoldShape, t: number, scale: number) {
    const far = g.be + g.s * (2 * Math.PI - 2 * g.h),
      rest = [onTable([0, 0]), ...arcPoints(TC, R, g.be, far, 72)];
    shadow([rest], 0.2, 0, scale);
    path(rest);
    ctx.closePath();
    ctx.fillStyle = "#fff";
    ctx.fill();
    line(arcPoints(TC, R, g.be, far, 72), C.navy, 2.6);
    line([onTable(g.A), onTable([0, 0]), onTable(g.B)], C.navy, 2.6);
    line([onTable(g.P), onTable(g.X ?? g.A)], C.navy, 2.6);
    line([onTable(g.P), onTable(g.Y ?? g.B)], C.navy, 2.6);
    const shown = ease((t - 2.5) / 0.7);
    if (shown > 0)
      angleMark(
        onTable(g.P),
        46,
        g.dPA,
        g.dPA + norm(g.dPB - g.dPA),
        C.red,
        shown,
      );
    return shown;
  }
  function templateLabels(g: FoldShape, ps: Pose) {
    for (const [name, p] of [
      ["A", g.A],
      ["B", g.B],
      ["P", g.P],
    ] as const) {
      const o = outward(p);
      label(name, onTable(p), o[0], o[1]);
    }
    label(
      "O",
      onTable([0, 0]),
      -g.eu[0] * 22,
      -g.eu[1] * 22,
      ps.lifted > 0.05 ? C.pale : C.navy,
    );
    for (const p of [g.A, g.B, g.P, g.O]) dot(onTable(p));
  }
  function scissors(tip: P3, d: Vec, phase: number) {
    const q = pr(tip[0], tip[1]),
      e = pr(tip[0] + d[0] * 10, tip[1] + d[1] * 10),
      open = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(phase));
    ctx.save();
    ctx.translate(q[0], q[1]);
    ctx.rotate(Math.atan2(e[1] - q[1], e[0] - q[0]));
    ctx.translate(-30, 0);
    for (const k of [1, -1]) {
      ctx.save();
      ctx.rotate((k * open) / 2);
      ctx.beginPath();
      ctx.moveTo(56, 0);
      ctx.quadraticCurveTo(30, k * -9, 0, k * -7);
      ctx.lineTo(-14, k * 5);
      ctx.lineTo(0, k * 4);
      ctx.closePath();
      ctx.fillStyle = "#b9c4d0";
      ctx.strokeStyle = "#4d5d6e";
      ctx.lineWidth = 1.6;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, k * 3);
      ctx.lineTo(-30, k * 14);
      ctx.lineWidth = 8;
      ctx.strokeStyle = C.navy;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-46, k * 20, 17, 12, k * 0.35, 0, 7);
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(-3, 0, 4, 0, 7);
    ctx.fillStyle = "#4d5d6e";
    ctx.fill();
    ctx.restore();
  }
  function recordTable(g: FoldShape, done: ReadonlySet<GroupId>, k: number) {
    fade(k, () => {
      const x = 676,
        y = 176,
        w = 578,
        cols = [70, 150, 158, 200],
        rowHeight = 84;
      box(x, y, w, 64 + rowHeight * 3, 16);
      ctx.fillStyle = "rgba(255,255,255,.96)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = C.grid;
      ctx.stroke();
      let left = x;
      words.columns.forEach((heading, i) => {
        rich(heading, left + cols[i] / 2, y + 37, 19, C.soft, {
          center: true,
          max: cols[i] - 10,
        });
        left += cols[i];
      });
      (["A", "B", "C"] as const).forEach((group, row) => {
        const top = y + 58 + row * rowHeight,
          filled = done.has(group) || group === g.g,
          middle = top + rowHeight / 2 + 9;
        if (group === g.g) {
          ctx.fillStyle = "#e9f5ee";
          ctx.fillRect(x + 4, top, w - 8, rowHeight - 2);
        }
        ctx.fillStyle = C.grid;
        ctx.fillRect(x + 10, top - 1, w - 20, 1.5);
        let c = x;
        rich(group, c + cols[0] / 2, middle, 28, C.navy, { center: true });
        c += cols[0];
        rich(words.kinds[group], c + cols[1] / 2, middle - 1, 23, C.ink, {
          center: true,
          weight: 400,
        });
        c += cols[1];
        rich(
          filled ? words.yes : words.yesNo,
          c + cols[2] / 2,
          middle - 1,
          24,
          filled ? C.green : C.pale,
          { center: true, weight: filled ? 700 : 400 },
        );
        c += cols[2];
        if (filled)
          rich(words.double, c + cols[3] / 2, middle, 25, C.green, {
            center: true,
          });
        else {
          rich(words.centre, c + 10, middle, 22, C.pale);
          ctx.fillStyle = C.pale;
          ctx.fillRect(c + 98, middle + 2, 30, 2);
          rich(words.edge, c + 134, middle, 22, C.pale);
        }
      });
      if (g.g === "B")
        rich(words.reflexNote, x + w / 2, y + 98 + rowHeight * 3, 20, C.soft, {
          center: true,
          weight: 400,
        });
    });
  }

  /* ---------- One frame ---------- */
  function draw(g: FoldShape, t: number, done: ReadonlySet<GroupId>) {
    moveCamera(g, t);
    const ps = pose(g, t),
      reflex = g.g === "B";
    const view = narrow ? NARROW : WIDE;
    const scale = canvas.width / view.width;
    // On a narrow screen the view follows the paper that is being worked on.
    let left = 0;
    if (narrow) {
      const lift = ease(progress(t, "lift")),
        move = ease(progress(t, "move"));
      const fx = mix(mix(TC[0], WC[0], lift), TC[0], move);
      left = pr(fx, 0)[0] - NARROW.width / 2;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, -left * scale, -TOP * scale);
    drawGrid();
    const edgeShown = drawTemplate(g, t, scale);
    if (ps.lifted >= 0.02) templateLabels(g, ps);
    // In Group C the cut takes away part of a ray. Dashes show where it goes.
    const ghost = ease((t - AT.move.start - 1) / 0.8);
    if (ghost > 0)
      fade(ghost, () => {
        if (g.X) line([onTable(g.X), onTable(g.A)], C.pale, 2.4, [8, 8]);
        if (g.Y) line([onTable(g.Y), onTable(g.B)], C.pale, 2.4, [8, 8]);
      });
    const piece = drawPiece(g, ps, scale);

    // Observe: trace the quadrilateral OAPB.
    const trace = ease((t - 0.2) / 1.3);
    if (t < 3.2 && trace > 0) {
      const corners = [g.O, g.A, g.P, g.B, g.O],
        lengths = corners
          .slice(1)
          .map((p, i) =>
            Math.hypot(p[0] - corners[i][0], p[1] - corners[i][1]),
          ),
        pts: P3[] = [onTable(g.O)];
      let remaining = lengths.reduce((a, b) => a + b) * trace;
      for (let i = 0; i < 4 && remaining > 0; i++) {
        const k = Math.min(1, remaining / lengths[i]);
        pts.push(
          onTable([
            mix(corners[i][0], corners[i + 1][0], k),
            mix(corners[i][1], corners[i + 1][1], k),
          ]),
        );
        remaining -= lengths[i];
      }
      fade(1 - ease((t - 2.4) / 0.7), () => line(pts, C.amber, 7));
    }

    const cutting = t >= AT.cutA.start && t < AT.lift.start;
    if (cutting)
      for (const [end, k] of [
        [g.A, ease(progress(t, "cutA"))],
        [g.B, ease(progress(t, "cutB"))],
      ] as const)
        if (k > 0) {
          const tip: Vec = [mix(end[0], 0, k), mix(end[1], 0, k)];
          line([onTable(end), onTable(tip)], "#5b6b7c", 6);
          line([onTable(end), onTable(tip)], C.paper, 3.4);
        }
    if (ps.lifted < 0.02) templateLabels(g, ps);
    if (cutting) {
      const first = t < AT.cutB.start,
        end = first ? g.A : g.B,
        k = ease(progress(t, first ? "cutA" : "cutB"));
      const gone = first ? 1 : 1 - ease((progress(t, "cutB") - 0.9) / 0.1);
      fade(gone, () =>
        scissors(
          onTable([mix(end[0], 0, k), mix(end[1], 0, k)]),
          [-end[0] / R, -end[1] / R],
          t * 15,
        ),
      );
    }
    if (edgeShown > 0 && t < AT.move.start + 0.9) {
      const b = bisector(g.dPA, g.dPB),
        r = g.h > 1.3 ? 86 : 104;
      const at = onTable([g.P[0] + Math.cos(b) * r, g.P[1] + Math.sin(b) * r]);
      chip(words.edgeAngle, pr(at[0], at[1]), C.red, edgeShown);
    }
    if (ps.mark > 0.02 && ps.theta < 0.3) {
      const at = piece.any([g.eu[0] * 112, g.eu[1] * 112]);
      chip(
        reflex ? words.reflexCentreAngle : words.centreAngle,
        pr(at[0], at[1], at[2]),
        C.blue,
        ps.mark,
      );
    }

    // Names that travel with the paper.
    if (ps.lifted > 0.05) {
      const together = ease(progress(t, "press")),
        oA = turn(outward(g.A), ps.rot),
        oB = turn(outward(g.B), ps.rot),
        oO = turn([-g.eu[0] * 24, -g.eu[1] * 24], ps.rot);
      fade(1 - ease((t - AT.move.start - 1.2) / 0.6), () => {
        if (together < 0.5) {
          const folded = ps.theta > 1.2;
          label(
            "A",
            piece.Aat,
            folded ? oB[0] : oA[0],
            folded ? oB[1] + 22 : oA[1],
          );
          label("B", piece.Bat, oB[0], oB[1]);
        } else label("A, B", piece.Bat, oB[0] * 1.35, oB[1] * 1.2);
        label("O", piece.Oat, oO[0], oO[1]);
      });
    }

    const halved = ease((t - AT.crease.start - 0.5) / 0.7);
    if (halved > 0) {
      const a0 = ps.rot + g.mu,
        a1 = ps.rot + g.be,
        o = piece.Oat;
      angleMark(o, 52, a0, a1, C.blue, halved, ps.z + 1);
      if (t < AT.ask.start) {
        const b = (a0 + a1) / 2,
          r = g.h > 1.3 ? 98 : 122;
        chip(
          reflex ? words.halfReflex : words.half,
          pr(o[0] + Math.cos(b) * r, o[1] + Math.sin(b) * r, ps.z + 1),
          C.blue,
          halved,
        );
      }
      if (t < AT.move.start + 0.6) {
        const at = piece.flat(R * 0.7, 24, 1),
          q = pr(at[0], at[1], at[2]);
        rich(words.crease, q[0], q[1] + 6, 21, "#7a4700", { center: true });
      }
    }

    // Overlap: one side on PB, then the question, then the answer.
    const side = ease((t - AT.turn.start - 1.9) / 0.5);
    if (side <= 0) return;
    const Pat = onTable(g.P);
    const along = (a: number, k = 1): P3 => [
      Pat[0] + Math.cos(a) * R * k,
      Pat[1] + Math.sin(a) * R * k,
      2,
    ];
    const asking = t >= AT.ask.start && t < AT.answer.start,
      answered = ease((t - AT.answer.start - 0.2) / 0.6);
    const badge = (
      at: P3,
      radius: number,
      fill: string,
      mark: string,
      text: string,
      edge?: string,
    ) => {
      const q = pr(at[0], at[1], at[2]);
      ctx.beginPath();
      ctx.arc(q[0], q[1], radius, 0, 7);
      ctx.fillStyle = fill;
      ctx.fill();
      if (edge) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = edge;
        ctx.stroke();
      }
      rich(mark, q[0], q[1] + 10, 27, text, { center: true });
    };
    fade(side, () => line([Pat, along(g.dPB)], C.green, 7));
    if (asking) {
      fade(0.5 + 0.4 * Math.sin((t - AT.ask.start) * 4.2), () =>
        line([Pat, along(g.dPA)], C.amber, 8),
      );
      badge(along(g.dPA, 0.8), 21, "#fff", "?", "#8a5f00", "#b07d00");
    }
    if (answered > 0) {
      fade(answered, () => {
        line([Pat, along(g.dPA)], C.green, 7);
        for (const a of [g.dPA, g.dPB])
          badge(along(a, 0.8), 18, C.green, "✓", "#fff");
      });
      const at = onTable(reflex ? [-30, 150] : [0, -R - 66]);
      chip(
        reflex ? words.fitsReflex : words.fits,
        pr(at[0], at[1]),
        C.green,
        answered,
        28,
      );
    }
    const o = outward(g.P);
    label("P", Pat, o[0], o[1]);
    dot(Pat, 5);
    // A narrow screen has no room beside the circle: the caption asks instead.
    if (narrow) return;
    if (asking) {
      const k = progress(t, "ask");
      fade(ease(k * 6), () => {
        box(720, 250, 490, 210, 18);
        ctx.fillStyle = "rgba(255,255,255,.95)";
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = C.grid;
        ctx.stroke();
        rich(words.askLines[0], 965, 312, 30, C.ink, { center: true });
        rich(words.askLines[1], 965, 354, 30, C.ink, { center: true });
        rich(words.askThink, 965, 402, 23, C.soft, {
          center: true,
          weight: 400,
        });
        ctx.fillStyle = C.grid;
        ctx.fillRect(770, 428, 390, 8);
        ctx.fillStyle = C.amber;
        ctx.fillRect(770, 428, 390 * k, 8);
      });
    }
    if (answered > 0)
      recordTable(g, done, ease((t - AT.answer.start - 1) / 0.9));
  }

  return {
    draw,
    /** Match the canvas to the width it has on the page. */
    resize(cssWidth: number, ratio: number) {
      narrow = cssWidth < 600;
      const view = narrow ? NARROW : WIDE;
      const width = Math.round(
        Math.min(2400, Math.max(320, cssWidth * Math.min(2, ratio))),
      );
      canvas.width = width;
      canvas.height = Math.round((width * view.height) / view.width);
      canvas.style.aspectRatio = `${view.width} / ${view.height}`;
    },
  };
}
export type Stage = NonNullable<ReturnType<typeof createStage>>;
