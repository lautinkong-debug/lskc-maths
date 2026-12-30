import { useId, type CSSProperties } from "react";
import { tugOfWarCopy as words } from "@/lib/copy";
import Creature, { CREATURE_BOX, HAND, type Mood, type Pose } from "./Creature";
import { ropePaint, type CreatureId } from "./creatures";
import styles from "./tug.module.css";

/** Team colours, as theme tokens. Index 0 is the left team. */
export const teamColour = [
  "var(--color-crimson)",
  "var(--color-navy)",
] as const;

const SCALE = 1.45;
const WIDTH = CREATURE_BOX.width * SCALE;
const HEIGHT = CREATURE_BOX.height * SCALE;
const GROUND = 288;
const TOP = GROUND - (112.5 - CREATURE_BOX.y) * SCALE;
const ROPE_Y = TOP + (HAND.y - CREATURE_BOX.y) * SCALE;
/** Where the grass meets the sky. */
const HORIZON = 206;
/** Distance from the centre line to each team's winning line. */
const REACH = 200;
const SPOTS = [380, 265, 150];

export type TeamLook = {
  id: CreatureId;
  pose: Pose;
  mood: Mood;
  /** Right answers so far: each one makes the team heave and shows "+1". */
  pulls: number;
  /** The other team's right answers: each one makes this team stumble. */
  jolts: number;
};

/** Two classes with the same animation, so a new pull restarts it. */
const again = (count: number, a: string, b: string) =>
  count ? (count % 2 ? a : b) : undefined;

const DUST = [
  { dx: -30, r: 7 },
  { dx: -18, r: 9 },
  { dx: -42, r: 5 },
];

function Team({ side, look }: { side: 0 | 1; look: TeamLook }) {
  return (
    <g>
      {[...SPOTS].reverse().map((spot, order) => {
        const cx = side === 0 ? spot : 1000 - spot;
        return (
          <g key={spot}>
            <ellipse
              cx={cx}
              cy={GROUND + 1}
              rx={WIDTH * 0.27}
              ry={7}
              className={styles.shadow}
            />
            {/* The right team is drawn mirrored, so "back" is always -x. */}
            <g
              transform={
                side === 1 ? `translate(${2 * cx} 0) scale(-1 1)` : undefined
              }
            >
              <g
                className={again(look.jolts, styles.stumbleA, styles.stumbleB)}
              >
                <g className={again(look.pulls, styles.heaveA, styles.heaveB)}>
                  <g
                    className={look.pose === "cheer" ? styles.jump : styles.bob}
                    style={{ animationDelay: `${order * -0.35}s` }}
                  >
                    <Creature
                      id={look.id}
                      pose={look.pose}
                      mood={look.mood}
                      band={teamColour[side]}
                      x={cx - WIDTH / 2}
                      y={TOP}
                      width={WIDTH}
                      height={HEIGHT}
                    />
                  </g>
                </g>
              </g>
              {look.pulls > 0 && (
                <g key={look.pulls} className={styles.dust}>
                  {DUST.map((puff, i) => (
                    <circle
                      key={i}
                      cx={cx - 14}
                      cy={GROUND - 5}
                      r={puff.r}
                      style={
                        {
                          "--dx": `${puff.dx}px`,
                          animationDelay: `${i * 70}ms`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </g>
              )}
            </g>
          </g>
        );
      })}
      {look.pulls > 0 && (
        <text
          key={look.pulls}
          x={side === 0 ? 265 : 735}
          y={TOP - 4}
          textAnchor="middle"
          className={styles.rise}
          style={{ fill: teamColour[side] }}
        >
          {words.plusOne}
        </text>
      )}
    </g>
  );
}

function Cloud({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className={styles.cloud}>
        <ellipse cx="0" cy="10" rx="48" ry="14" />
        <circle cx="-20" cy="3" r="16" />
        <circle cx="6" cy="-5" r="22" />
        <circle cx="30" cy="5" r="14" />
      </g>
    </g>
  );
}

/** The sunny field behind the match. It reaches far past the frame, so wide and tall screens never show an edge. */
function Field({ skyId }: { skyId: string }) {
  return (
    <g>
      <defs>
        <linearGradient
          id={skyId}
          x1="0"
          y1="-300"
          x2="0"
          y2={HORIZON}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" className={styles.skyTop} />
          <stop offset="1" className={styles.skyLow} />
        </linearGradient>
      </defs>
      <rect
        x="-2000"
        y="-2000"
        width="5000"
        height={2000 + HORIZON + 20}
        fill={`url(#${skyId})`}
      />
      <circle cx="190" cy="62" r="46" className={styles.sunHalo} />
      <circle cx="190" cy="62" r="29" className={styles.sun} />
      <g className={styles.drift}>
        <Cloud x={-190} y={84} size={1} />
        <Cloud x={70} y={150} size={0.75} />
        <Cloud x={880} y={80} size={1} />
        <Cloud x={1190} y={138} size={0.8} />
      </g>
      <g className={styles.hillFar}>
        <ellipse cx="-320" cy={HORIZON + 30} rx="430" ry="96" />
        <ellipse cx="250" cy={HORIZON + 26} rx="300" ry="68" />
        <ellipse cx="770" cy={HORIZON + 28} rx="340" ry="80" />
        <ellipse cx="1360" cy={HORIZON + 30} rx="430" ry="100" />
      </g>
      <g className={styles.hillNear}>
        <ellipse cx="-10" cy={HORIZON + 40} rx="360" ry="58" />
        <ellipse cx="1010" cy={HORIZON + 40} rx="380" ry="60" />
      </g>
      <rect
        x="-2000"
        y={HORIZON}
        width="5000"
        height="3000"
        className={styles.grass}
      />
      <rect
        x="-2000"
        y={HORIZON + 22}
        width="5000"
        height="20"
        className={styles.grassLight}
      />
      <rect
        x="-2000"
        y="268"
        width="5000"
        height="3000"
        className={styles.grassNear}
      />
    </g>
  );
}

export default function Arena({
  left,
  right,
  pos,
  lead,
  label,
  viewBox = "0 0 1000 300",
  className,
}: {
  left: TeamLook;
  right: TeamLook;
  /** Negative: the ribbon is on the left team's side. */
  pos: number;
  lead: number;
  label?: string;
  viewBox?: string;
  className?: string;
}) {
  const skyId = "sky" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const step = REACH / lead;
  const marker =
    pos < 0
      ? teamColour[0]
      : pos > 0
        ? teamColour[1]
        : "var(--color-highlight)";
  const numbers = Array.from({ length: lead }, (_, i) => i + 1);
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      overflow="visible"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Field skyId={skyId} />

      {/* Chalk lines on the grass, a mud pit in the middle, and a flag at each winning line. */}
      <path d={`M500 ${HORIZON + 4} V300`} className={styles.centreLine} />
      <ellipse cx="500" cy="291" rx="74" ry="11" className={styles.mud} />
      <ellipse cx="500" cy="292" rx="48" ry="6" className={styles.mudWet} />
      {[0, 1].map((side) => {
        const x = side === 0 ? 500 - REACH : 500 + REACH;
        const out = side === 0 ? -1 : 1;
        return (
          <g key={side}>
            <path d={`M${x} ${HORIZON + 4} V300`} className={styles.chalk} />
            <path d={`M${x} ${HORIZON + 8} V92`} className={styles.pole} />
            <path
              d={`M${x} 94 h${out * 38} l${-out * 9} 10 l${out * 9} 10 h${-out * 38} Z`}
              style={{ fill: teamColour[side] }}
            />
            <circle cx={x} cy="90" r="5" className={styles.poleTop} />
          </g>
        );
      })}

      {/* Score track, like a scoreboard over the field. */}
      <rect
        x={500 - REACH - 34}
        y="16"
        width={2 * REACH + 68}
        height="40"
        rx="20"
        className={styles.trackShadow}
      />
      <rect
        x={500 - REACH - 34}
        y="12"
        width={2 * REACH + 68}
        height="40"
        rx="20"
        className={styles.track}
      />
      {numbers.map((n) =>
        [-1, 1].map((sign) => (
          <text
            key={`${n}${sign}`}
            x={500 + sign * n * step}
            y="39"
            textAnchor="middle"
            className={styles.trackNumber}
            style={{ fontSize: Math.min(22, step * 0.9) }}
          >
            {n}
          </text>
        )),
      )}
      <g
        className={styles.slide}
        style={{ transform: `translateX(${pos * step}px)` }}
      >
        <circle
          cx="500"
          cy="32"
          r="16"
          style={{ fill: marker }}
          stroke="white"
          strokeWidth="3"
        />
        <path
          d="M495 41 V22 L507 26 L495 31"
          fill="none"
          stroke="white"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </g>

      {/* Rope, ribbon and both teams move together. */}
      <g
        className={styles.slide}
        style={{ transform: `translateX(${pos * step}px)` }}
      >
        <path
          d={`M-600 ${ROPE_Y} H1600`}
          stroke={ropePaint.rope}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={`M-600 ${ROPE_Y} H1600`}
          stroke={ropePaint.twist}
          strokeWidth="8"
          strokeDasharray="3 9"
          opacity="0.5"
        />
        <Team side={0} look={left} />
        <Team side={1} look={right} />
        <g
          style={{
            fill: "var(--color-crimson)",
            stroke: "var(--color-crimson-deep)",
          }}
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d={`M500 ${ROPE_Y} l-13 -11 v22 Z`} />
          <path d={`M500 ${ROPE_Y} l13 -11 v22 Z`} />
          <path
            d={`M500 ${ROPE_Y} l-7 24 l5 -1 Z M500 ${ROPE_Y} l7 24 l-5 -1 Z`}
          />
          <circle cx="500" cy={ROPE_Y} r="4.5" />
        </g>
      </g>
    </svg>
  );
}
