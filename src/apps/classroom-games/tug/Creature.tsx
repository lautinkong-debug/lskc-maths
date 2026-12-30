import { useId, type ReactNode, type SVGProps } from "react";
import {
  creatures,
  facePaint as face,
  type CreatureId,
  type CreatureSpec,
} from "./creatures";

export type Pose = "wave" | "hold" | "cheer";
export type Mood = "idle" | "pull" | "cheer" | "sad";

/** Width and height of one creature in its own drawing units. */
export const CREATURE_BOX = { x: 0, y: -14, width: 120, height: 134 };
/** Where the hands hold the rope, in the creature's own units. */
export const HAND = { x: 96, y: 88 };

const MIRROR = "translate(120 0) scale(-1 1)";

function starPoints(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

function Ears({ s }: { s: CreatureSpec }) {
  const stroke = {
    stroke: s.line,
    strokeWidth: 2.2,
    strokeLinejoin: "round" as const,
  };
  const pair = (node: ReactNode) => (
    <>
      <g>{node}</g>
      <g transform={MIRROR}>{node}</g>
    </>
  );
  switch (s.ears) {
    case "pointy":
      return pair(
        <>
          <path d="M34 32 L30 2 L56 20 Z" fill={s.body} {...stroke} />
          <path d="M37 25 L34 9 L48 19 Z" fill={s.accent} />
        </>,
      );
    case "round":
      return pair(
        <>
          <circle cx="33" cy="22" r="11.5" fill={s.body} {...stroke} />
          <circle cx="33" cy="22" r="6" fill={s.belly} />
        </>,
      );
    case "leaf":
      return pair(
        <>
          <path
            d="M48 22 C34 14 28 -4 34 -12 C48 -6 55 8 48 22 Z"
            fill={s.accent}
            {...stroke}
          />
          <path
            d="M47 19 Q40 4 35 -8"
            fill="none"
            stroke={s.accent2}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>,
      );
    case "fins":
      return pair(
        <>
          <path
            d="M31 42 C20 30 8 28 2 32 C8 38 8 46 4 54 C12 55 22 53 31 50 Z"
            fill={s.accent2}
            {...stroke}
          />
          <path
            d="M8 35 L26 43 M7 45 L26 47 M9 53 L26 50"
            stroke={s.line}
            strokeWidth="1.3"
            opacity="0.5"
          />
        </>,
      );
    case "tuft":
      return pair(<path d="M38 26 L26 4 L54 18 Z" fill={s.body} {...stroke} />);
    case "bat":
      return pair(
        <>
          <path d="M36 32 L16 -2 L56 18 Z" fill={s.body} {...stroke} />
          <path d="M37 26 L24 6 L48 18 Z" fill={s.accent2} />
        </>,
      );
    case "crystal":
      return pair(
        <>
          <path
            d="M40 24 L28 10 L34 -4 L48 14 Z"
            fill={s.accent2}
            {...stroke}
          />
          <path
            d="M34 -1 L37 12"
            stroke={s.line}
            strokeWidth="1.4"
            opacity="0.6"
          />
        </>,
      );
    case "horns":
      return pair(
        <path
          d="M46 22 Q36 8 40 -2 Q46 8 56 18 Z"
          fill={s.accent}
          {...stroke}
        />,
      );
    default:
      return null;
  }
}

function Crest({ s }: { s: CreatureSpec }) {
  const stroke = {
    stroke: s.line,
    strokeWidth: 2.2,
    strokeLinejoin: "round" as const,
  };
  switch (s.crest) {
    case "flame":
      return (
        <>
          <path
            d="M60 26 C44 22 44 6 53 -6 C55 2 59 4 60 -6 C66 0 72 6 71 -2 C78 8 77 24 60 26 Z"
            fill={s.accent}
            {...stroke}
          />
          <path
            d="M60 22 C52 19 52 10 56 4 C58 9 61 10 62 5 C67 10 68 19 60 22 Z"
            fill={s.accent2}
          />
        </>
      );
    case "bolts":
      return (
        <g fill={s.accent} {...stroke}>
          <path d="M40 26 L32 8 L42 13 L40 0 L54 20 Z" />
          <path d="M53 20 L55 1 L61 8 L65 -8 L69 18 Z" />
          <path d="M67 20 L79 2 L78 11 L89 7 L81 27 Z" />
        </g>
      );
    case "snowflake":
      return (
        <g strokeLinecap="round">
          {[0, 60, 120].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 6)`}>
              <path d="M60 -6 V18" stroke={s.line} strokeWidth="5.5" />
              <path d="M60 -6 V18" stroke={s.accent} strokeWidth="3" />
              <path
                d="M56 -2 L60 1 L64 -2"
                fill="none"
                stroke={s.accent}
                strokeWidth="2"
              />
            </g>
          ))}
          <circle
            cx="60"
            cy="6"
            r="3.5"
            fill={s.accent}
            stroke={s.line}
            strokeWidth="1.5"
          />
        </g>
      );
    case "rocks":
      return (
        <g fill={s.accent} {...stroke}>
          <path d="M42 24 L40 12 L49 5 L56 12 L55 24 Z" />
          <path d="M70 24 L72 12 L81 11 L84 23 Z" />
          <path d="M54 20 L56 4 L65 -2 L73 7 L69 20 Z" />
          <path d="M59 4 L64 1" stroke={s.accent2} strokeWidth="2" />
        </g>
      );
    case "swirl":
      return (
        <>
          <path
            d="M58 22 C54 8 62 -2 72 0 C80 2 80 12 72 13 C67 14 66 8 70 7"
            fill="none"
            stroke={s.line}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M58 22 C54 8 62 -2 72 0 C80 2 80 12 72 13 C67 14 66 8 70 7"
            fill="none"
            stroke={s.body}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M84 4 Q92 2 98 6 M86 12 Q94 11 100 15"
            fill="none"
            stroke={s.accent}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      );
    case "star":
      return (
        <>
          <path
            d="M60 20 Q57 10 63 2"
            fill="none"
            stroke={s.line}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <polygon
            points={starPoints(63, -3, 9, 4)}
            fill={s.accent}
            stroke="#B98A12"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </>
      );
    case "drop":
      return (
        <>
          <path
            d="M60 24 C50 16 52 6 60 -8 C68 6 70 16 60 24 Z"
            fill={s.accent2}
            {...stroke}
          />
          <path
            d="M56.5 6 Q55 12 57.5 17"
            fill="none"
            stroke={s.accent}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      );
    case "cloud": {
      const puffs = [
        [48, 16, 7],
        [60, 10, 9.5],
        [72, 16, 7],
        [60, 19, 8],
      ];
      return (
        <>
          <g fill={s.accent} {...stroke}>
            {puffs.map(([cx, cy, r]) => (
              <circle key={cx * 100 + cy} cx={cx} cy={cy} r={r} />
            ))}
          </g>
          <g fill={s.accent}>
            {puffs.map(([cx, cy, r]) => (
              <circle key={cx * 100 + cy} cx={cx} cy={cy} r={r - 1.1} />
            ))}
          </g>
        </>
      );
    }
    case "spikes":
      return (
        <g fill={s.accent2} {...stroke}>
          <path d="M48 22 L52 6 L58 20 Z" />
          <path d="M56 19 L61 0 L66 19 Z" />
          <path d="M64 20 L69 6 L73 22 Z" />
        </g>
      );
    default:
      return null;
  }
}

function Tail({ s }: { s: CreatureSpec }) {
  const stroke = {
    stroke: s.line,
    strokeWidth: 2.2,
    strokeLinejoin: "round" as const,
  };
  switch (s.tail) {
    case "bushy":
      return (
        <>
          <path
            d="M40 98 C26 100 10 92 8 76 C7 66 12 58 18 56 C22 64 22 72 28 80 C32 86 38 88 42 88 Z"
            fill={s.body}
            {...stroke}
          />
          <path
            d="M8 76 C7 66 12 58 18 56 C20 62 20 66 18 70 C14 72 10 74 8 76 Z"
            fill={s.belly}
            {...stroke}
          />
        </>
      );
    case "fin":
      return (
        <path
          d="M38 92 C24 98 8 94 2 82 C12 84 18 80 22 74 C26 82 32 84 38 82 Z"
          fill={s.accent2}
          {...stroke}
        />
      );
    case "puff":
      return <circle cx="33" cy="97" r="9" fill={s.belly} {...stroke} />;
    case "star":
      return (
        <>
          <path
            d="M40 96 C26 100 16 94 16 82"
            fill="none"
            stroke={s.line}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <polygon
            points={starPoints(16, 77, 8, 3.6)}
            fill={s.accent}
            stroke="#B98A12"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </>
      );
    case "dragon":
      return (
        <path
          d="M40 90 C28 98 14 98 6 88 L15 86 L7 76 C18 84 28 84 38 79 Z"
          fill={s.body}
          {...stroke}
        />
      );
    case "stub":
      return (
        <ellipse cx="34" cy="98" rx="7" ry="5.5" fill={s.body} {...stroke} />
      );
    default:
      return null;
  }
}

function Wings({ s }: { s: CreatureSpec }) {
  if (!s.wings) return null;
  const stroke = {
    stroke: s.line,
    strokeWidth: 2.2,
    strokeLinejoin: "round" as const,
  };
  const wing =
    s.wings === "feather" ? (
      <path
        d="M36 70 C22 64 10 72 6 86 C14 82 20 84 26 82 C20 88 22 94 24 96 C32 90 38 82 38 76 Z"
        fill={s.body}
        {...stroke}
      />
    ) : (
      <path
        d="M36 70 L10 56 L16 68 L4 72 L16 80 L10 90 L36 82 Z"
        fill={s.accent2}
        {...stroke}
      />
    );
  return (
    <>
      <g>{wing}</g>
      <g transform={MIRROR}>{wing}</g>
    </>
  );
}

function Face({ s, mood }: { s: CreatureSpec; mood: Mood }) {
  const dark = {
    stroke: face.pupil,
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    fill: "none",
  };
  const openEye = (cx: number, dy = 0) => (
    <>
      <ellipse
        cx={cx}
        cy="50"
        rx="7.5"
        ry="8.5"
        fill="#FFFFFF"
        stroke={s.line}
        strokeWidth="1.2"
      />
      <circle cx={cx + 1} cy={51 + dy} r="5" fill={face.pupil} />
      <circle cx={cx + 3} cy={48.5 + dy} r="1.9" fill={face.shine} />
    </>
  );
  return (
    <>
      <ellipse
        cx="38"
        cy="61"
        rx="5.5"
        ry="3.2"
        fill={face.blush}
        opacity="0.6"
      />
      <ellipse
        cx="82"
        cy="61"
        rx="5.5"
        ry="3.2"
        fill={face.blush}
        opacity="0.6"
      />
      {mood === "idle" && (
        <>
          {openEye(47)}
          {openEye(73)}
          <path
            d="M54 62 Q60 68 66 62"
            {...dark}
            stroke={face.mouth}
            strokeWidth="2.6"
          />
        </>
      )}
      {mood === "pull" && (
        <>
          <path d="M42 45 L51 50 L42 55" {...dark} />
          <path d="M78 45 L69 50 L78 55" {...dark} />
          <rect
            x="52"
            y="59"
            width="16"
            height="8"
            rx="3.5"
            fill="#FFFFFF"
            stroke={face.mouth}
            strokeWidth="2"
          />
          <path d="M52.5 63 H67.5" stroke={face.mouth} strokeWidth="1.4" />
        </>
      )}
      {mood === "cheer" && (
        <>
          <path d="M42 52 Q47 44 52 52" {...dark} />
          <path d="M68 52 Q73 44 78 52" {...dark} />
          <path
            d="M52 59 Q60 73 68 59 Z"
            fill={face.mouth}
            stroke={face.mouth}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <ellipse cx="60" cy="66" rx="4" ry="2.4" fill={face.tongue} />
        </>
      )}
      {mood === "sad" && (
        <>
          {openEye(47, 2)}
          {openEye(73, 2)}
          <path d="M40 40 L52 43 M80 40 L68 43" {...dark} strokeWidth="2.4" />
          <path
            d="M54 67 Q60 61 66 67"
            {...dark}
            stroke={face.mouth}
            strokeWidth="2.6"
          />
        </>
      )}
    </>
  );
}

function Arms({ s, pose }: { s: CreatureSpec; pose: Pose }) {
  const paint = { fill: s.body, stroke: s.line, strokeWidth: 2.2 };
  if (pose === "hold")
    return (
      <>
        <ellipse
          cx="80"
          cy="91"
          rx="12"
          ry="7"
          transform="rotate(12 80 91)"
          {...paint}
        />
        <ellipse
          cx="89"
          cy="85"
          rx="11"
          ry="7"
          transform="rotate(-14 89 85)"
          {...paint}
        />
      </>
    );
  if (pose === "cheer")
    return (
      <>
        <ellipse
          cx="30"
          cy="64"
          rx="7"
          ry="12"
          transform="rotate(35 30 64)"
          {...paint}
        />
        <ellipse
          cx="90"
          cy="64"
          rx="7"
          ry="12"
          transform="rotate(-35 90 64)"
          {...paint}
        />
      </>
    );
  return (
    <>
      <ellipse
        cx="34"
        cy="86"
        rx="7"
        ry="11"
        transform="rotate(22 34 86)"
        {...paint}
      />
      <ellipse
        cx="90"
        cy="68"
        rx="7"
        ry="12"
        transform="rotate(-40 90 68)"
        {...paint}
      />
    </>
  );
}

type Props = Omit<SVGProps<SVGSVGElement>, "id"> & {
  id: CreatureId;
  pose?: Pose;
  mood?: Mood;
  /** Team headband colour, e.g. "var(--color-crimson)". */
  band?: string;
  label?: string;
};

export default function Creature({
  id,
  pose = "wave",
  mood = "idle",
  band,
  label,
  ...svg
}: Props) {
  const s = creatures[id];
  const clip = "head" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const line = { stroke: s.line, strokeWidth: 2.2 };
  return (
    <svg
      viewBox={`${CREATURE_BOX.x} ${CREATURE_BOX.y} ${CREATURE_BOX.width} ${CREATURE_BOX.height}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      overflow="visible"
      {...svg}
    >
      <defs>
        <clipPath id={clip}>
          <ellipse cx="60" cy="46" rx="33" ry="29" />
        </clipPath>
      </defs>
      <ellipse cx="60" cy="113" rx="32" ry="5" fill={face.shadow} />
      <Tail s={s} />
      <Wings s={s} />
      <Ears s={s} />
      <Crest s={s} />
      <ellipse cx="46" cy="106" rx="11" ry="6.5" fill={s.body} {...line} />
      <ellipse cx="74" cy="106" rx="11" ry="6.5" fill={s.body} {...line} />
      <ellipse cx="60" cy="82" rx="28" ry="25" fill={s.body} {...line} />
      <ellipse cx="60" cy="88" rx="18" ry="16" fill={s.belly} />
      {s.pattern === "stripes" && (
        <g
          fill="none"
          stroke={s.line}
          strokeWidth="1.6"
          opacity="0.4"
          strokeLinecap="round"
        >
          <path d="M47 82 Q60 86 73 82" />
          <path d="M44 90 Q60 94 76 90" />
          <path d="M47 98 Q60 102 73 98" />
        </g>
      )}
      {s.pattern === "spots" && (
        <g fill={s.line} opacity="0.28">
          <circle cx="37" cy="78" r="3" />
          <circle cx="84" cy="92" r="2.6" />
          <circle cx="40" cy="96" r="2" />
          <circle cx="40" cy="32" r="2.6" />
          <circle cx="82" cy="36" r="2" />
        </g>
      )}
      {pose !== "hold" && <Arms s={s} pose={pose} />}
      <ellipse cx="60" cy="46" rx="33" ry="29" fill={s.body} {...line} />
      {s.pattern === "spots" && (
        <g fill={s.line} opacity="0.28">
          <circle cx="39" cy="33" r="2.6" />
          <circle cx="83" cy="38" r="2" />
        </g>
      )}
      {band && (
        <g clipPath={`url(#${clip})`}>
          <path d="M20 35 Q60 15 100 35 L100 43 Q60 23 20 43 Z" fill={band} />
          <path
            d="M20 39 Q60 19 100 39"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            opacity="0.75"
          />
        </g>
      )}
      {band && (
        <g fill={band} stroke={s.line} strokeWidth="1" strokeLinejoin="round">
          <path d="M31 37 L13 29 L17 40 Z" />
          <path d="M31 41 L15 51 L22 41 Z" />
          <circle cx="30" cy="39.5" r="4" />
        </g>
      )}
      <Face s={s} mood={mood} />
      {pose === "hold" && <Arms s={s} pose={pose} />}
    </svg>
  );
}
