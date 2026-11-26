import { useCallback, useEffect, useRef, useState } from "react";
import { circleFoldingCopy as c } from "@/lib/copy";
import MathText from "../../MathText";
import {
  STAGES,
  TOTAL,
  R,
  captionAt,
  shapes,
  stagesDone,
  stageStart,
  stopAt,
  type FoldShape,
  type GroupId,
} from "./model";
import { createStage, type Stage } from "./stage";
import s from "./folding.module.css";

const groups: GroupId[] = ["A", "B", "C"];
const speeds = [0.5, 1, 1.6];
/** Maths letters are marked `_…_` for the canvas; MathText finds them itself. */
const plain = (text: string) => text.replaceAll("_", "");

/** A small drawing of one paper circle, with its sector shaded. */
function Preview({ shape }: { shape: FoldShape }) {
  const at = ([x, y]: readonly [number, number]) =>
    `${(48 + (x * 40) / R).toFixed(1)},${(48 - (y * 40) / R).toFixed(1)}`;
  const sector = Array.from({ length: 41 }, (_, i) => {
    const a = shape.al + (shape.s * 2 * shape.h * i) / 40;
    return at([R * Math.cos(a), R * Math.sin(a)]);
  });
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <polygon points={`48,48 ${sector.join(" ")}`} fill="#ffe7a3" />
      <circle cx="48" cy="48" r="40" fill="none" />
      <polygon
        points={[shape.O, shape.A, shape.P, shape.B].map(at).join(" ")}
        fill="none"
      />
    </svg>
  );
}

/**
 * The worksheet's paper folding, as an animation: cut out the sector, fold it
 * in half, and lay it on the angle at the circumference.
 */
export default function FoldingTask() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const seen = useRef(new Set<GroupId>());
  const frame = useRef(0);
  const time = useRef(0);
  const [which, setWhich] = useState(0);
  const [view, setView] = useState({ time: 0, playing: false });
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  const whichRef = useRef(0);
  const shape = shapes[which];

  const paint = useCallback(() => {
    stageRef.current?.draw(
      shapes[whichRef.current],
      time.current,
      seen.current,
    );
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stage = createStage(canvas, c.stage);
    stageRef.current = stage;
    const fit = () => {
      if (!canvas.clientWidth) return;
      stage?.resize(canvas.clientWidth, window.devicePixelRatio || 1);
      paint();
    };
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    fit();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [paint]);

  function show(t: number, playing: boolean) {
    time.current = t;
    paint();
    if (stagesDone(t) >= STAGES) seen.current.add(shapes[whichRef.current].g);
    setView({ time: t, playing });
  }
  function stop() {
    cancelAnimationFrame(frame.current);
    show(time.current, false);
  }
  function play(end: number) {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(end, false);
      return;
    }
    let last: number | undefined;
    const tick = (now: number) => {
      const passed =
        last === undefined ? 0 : Math.min(0.06, (now - last) / 1000);
      last = now;
      const next = Math.min(end, time.current + passed * speedRef.current);
      show(next, next < end);
      if (next < end) frame.current = requestAnimationFrame(tick);
    };
    show(time.current, true);
    frame.current = requestAnimationFrame(tick);
  }
  function pick(index: number) {
    cancelAnimationFrame(frame.current);
    whichRef.current = index;
    setWhich(index);
    show(0, false);
  }

  const done = stagesDone(view.time);
  const current = Math.min(done, STAGES - 1);
  // A finished stage stays lit until the next one starts.
  const lit =
    view.playing || (done < STAGES && view.time > stageStart[current] + 0.05)
      ? current
      : Math.max(0, done - 1);
  const caption = c.captions(captionAt(view.time), shape.g === "B");

  function back() {
    cancelAnimationFrame(frame.current);
    const start = stageStart[current];
    show(
      view.time > start + 0.1 ? start : stageStart[Math.max(0, current - 1)],
      false,
    );
  }

  return (
    <div className={s.folding}>
      <div className={s.top}>
        <h3>{c.title}</h3>
        <div className={s.groups}>
          {groups.map((group) => (
            <div key={group} role="group" aria-label={c.group(group)}>
              <span aria-hidden="true">{group}</span>
              {shapes.map((item, index) =>
                item.g === group ? (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={c.template(group, item.n)}
                    aria-pressed={which === index}
                    onClick={() => pick(index)}
                  >
                    <Preview shape={item} />
                  </button>
                ) : null,
              )}
            </div>
          ))}
        </div>
      </div>
      <div className={s.picture}>
        <p className={s.caption} role="status">
          <span>{c.worksheetStep(caption.step)}</span>
          <strong>
            <MathText>{plain(caption.text)}</MathText>
          </strong>
          <small>{c.shapeName(shape.g, shape.n)}</small>
        </p>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={c.pictureLabel}
          data-time={view.time.toFixed(2)}
        />
      </div>
      <div className={s.stages} role="group" aria-label={c.stagesLabel}>
        {c.stages.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-current={lit === i ? "step" : undefined}
            onClick={() => {
              show(stageStart[i], false);
              play(stopAt(i));
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className={s.controls}>
        <button
          type="button"
          className={s.main}
          disabled={view.playing}
          onClick={() =>
            done >= STAGES
              ? pick((which + 1) % shapes.length)
              : play(stopAt(done))
          }
        >
          {done >= STAGES ? c.nextShape : c.actions[done]}
        </button>
        <button
          type="button"
          disabled={view.time < 0.05 && !view.playing}
          onClick={back}
        >
          {c.back}
        </button>
        <button
          type="button"
          onClick={() => {
            if (view.playing) {
              stop();
              return;
            }
            if (view.time >= TOTAL - 0.05) time.current = 0;
            // Stops at the question, so the class can decide before the answer.
            play(time.current < stopAt(4) - 0.05 ? stopAt(4) : TOTAL);
          }}
        >
          {view.playing ? c.pause : c.playAll}
        </button>
        <button type="button" onClick={() => pick(which)}>
          {c.again}
        </button>
        <div className={s.speed} role="group" aria-label={c.speed}>
          {speeds.map((value, i) => (
            <button
              key={value}
              type="button"
              aria-pressed={speed === value}
              onClick={() => {
                speedRef.current = value;
                setSpeed(value);
              }}
            >
              {c.speeds[i]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
