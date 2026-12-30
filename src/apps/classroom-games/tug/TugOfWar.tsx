"use client";

import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  classroomGamePlayerCopy as menu,
  tugOfWarCopy as words,
} from "@/lib/copy";
import { makeMathsBank, parseBank, type GameQuestion } from "../questions";
import CustomBank from "../CustomBank";
import { useFullscreen } from "../useFullscreen";
import gameStyles from "../games.module.css";
import Arena, { teamColour, type TeamLook } from "./Arena";
import Creature from "./Creature";
import {
  creatureIds,
  creatures,
  isCreatureId,
  type CreatureId,
} from "./creatures";
import {
  bankStream,
  hcfLcmStream,
  QUESTIONS_PER_LEVEL,
  type HcfLcmKind,
  type HcfLcmSettings,
  type QuestionStream,
  type TugQuestion,
} from "./hcfLcm";
import { playCorrect, playWin, playWrong, unlockSound } from "./sound";
import styles from "./tug.module.css";

type Side = 0 | 1;
const SIDES: readonly Side[] = [0, 1];
const KEYS = [
  ["a", "s", "d", "f"],
  ["h", "j", "k", "l"],
] as const;
const QUESTIONS_PER_TEAM = 150;

/* ------------------------------------------------------------------ */
/* Saved settings                                                      */
/* ------------------------------------------------------------------ */

type Draft = HcfLcmSettings & {
  bank: "hcfLcm" | "sample" | "custom";
  raw: string;
  left: string;
  right: string;
  lead: string;
  picks: [CreatureId | null, CreatureId | null];
  /** Off until the teacher turns it on. */
  sound: boolean;
};
const STORAGE = "lskc.classroom-games.tug";
const defaultDraft: Draft = {
  bank: "hcfLcm",
  kinds: "both",
  counts: "both",
  wordProblems: true,
  raw: "",
  left: "",
  right: "",
  lead: "4",
  picks: [null, null],
  sound: false,
};

function oneOf<T extends string>(
  value: unknown,
  options: readonly T[],
  fallback: T,
): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

export function readDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) || "{}") ?? {};
    const text = (key: string) =>
      typeof saved[key] === "string" ? (saved[key] as string) : "";
    const picks = Array.isArray(saved.picks) ? saved.picks : [];
    return {
      // Drafts saved for the old StudyBot game only had `custom: true`.
      bank: oneOf(
        saved.bank,
        ["hcfLcm", "sample", "custom"],
        saved.custom === true ? "custom" : "hcfLcm",
      ),
      kinds: oneOf(saved.kinds, ["both", "hcf", "lcm"], "both"),
      counts: oneOf(saved.counts, ["both", "two", "three"], "both"),
      wordProblems: saved.wordProblems !== false,
      raw: text("raw"),
      left: text("left"),
      right: text("right"),
      lead: text("lead") || defaultDraft.lead,
      picks: [
        isCreatureId(picks[0]) ? picks[0] : null,
        isCreatureId(picks[1]) ? picks[1] : null,
      ],
      sound: saved.sound === true,
    };
  } catch {
    return { ...defaultDraft };
  }
}

function saveDraft(draft: Draft) {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(draft));
  } catch {
    /* Storage is optional. */
  }
}

function teamNames(draft: Draft): [string, string] {
  return [
    draft.left.trim() || menu.leftDefault,
    draft.right.trim() || menu.rightDefault,
  ];
}

function makeQuestionLists(draft: Draft): [TugQuestion[], TugQuestion[]] {
  let streams: [QuestionStream, QuestionStream];
  if (draft.bank === "hcfLcm") {
    streams = [
      hcfLcmStream(draft, Math.random),
      hcfLcmStream(draft, Math.random),
    ];
  } else {
    // The sample bank already grows harder; a teacher's bank keeps its order.
    const bank: GameQuestion[] =
      draft.bank === "custom" ? parseBank(draft.raw, 4) : makeMathsBank(80);
    streams = [bankStream(bank, 0), bankStream(bank, 1)];
  }
  const list = (s: QuestionStream) =>
    Array.from({ length: QUESTIONS_PER_TEAM }, () => s.next());
  return [list(streams[0]), list(streams[1])];
}

/* ------------------------------------------------------------------ */
/* Match state: a pure reducer over pre-made question lists            */
/* ------------------------------------------------------------------ */

type Tally = Record<HcfLcmKind, { right: number; total: number }>;
type Team = {
  questions: TugQuestion[];
  index: number;
  status: "answer" | "right" | "wrong" | "review";
  chosen: number | null;
  right: number;
  total: number;
  tally: Tally;
  missed: TugQuestion[];
  pulls: number;
  /** Right answers in a row. */
  streak: number;
};
type Match = {
  pos: number;
  lead: number;
  winner: Side | null;
  teams: [Team, Team];
};
type Action =
  | { type: "press"; side: Side; index: number }
  | { type: "advance"; side: Side }
  | { type: "review"; side: Side };

function newTeam(questions: TugQuestion[]): Team {
  return {
    questions,
    index: 0,
    status: "answer",
    chosen: null,
    right: 0,
    total: 0,
    tally: { hcf: { right: 0, total: 0 }, lcm: { right: 0, total: 0 } },
    missed: [],
    pulls: 0,
    streak: 0,
  };
}

const current = (team: Team) =>
  team.questions[team.index % team.questions.length];

function update(match: Match, side: Side, patch: (team: Team) => Team): Match {
  const teams: [Team, Team] = [...match.teams];
  teams[side] = patch(match.teams[side]);
  return { ...match, teams };
}

export function matchReducer(match: Match, action: Action): Match {
  const team = match.teams[action.side];
  if (match.winner !== null) return match;
  switch (action.type) {
    case "press": {
      if (team.status === "review")
        return matchReducer(match, { type: "advance", side: action.side });
      if (team.status !== "answer") return match;
      const question = current(team);
      if (action.index >= question.options.length) return match;
      const right = action.index === question.correctIndex;
      const tally = { ...team.tally };
      if (question.kind)
        tally[question.kind] = {
          right: tally[question.kind].right + (right ? 1 : 0),
          total: tally[question.kind].total + 1,
        };
      const next = update(match, action.side, (t) => ({
        ...t,
        status: right ? "right" : "wrong",
        chosen: action.index,
        right: t.right + (right ? 1 : 0),
        total: t.total + 1,
        tally,
        missed: right ? t.missed : [...t.missed, question],
        pulls: t.pulls + (right ? 1 : 0),
        streak: right ? t.streak + 1 : 0,
      }));
      if (!right) return next;
      const pos = match.pos + (action.side === 0 ? -1 : 1);
      return {
        ...next,
        pos,
        winner: Math.abs(pos) >= match.lead ? action.side : null,
      };
    }
    case "advance":
      if (team.status !== "right" && team.status !== "review") return match;
      return update(match, action.side, (t) => ({
        ...t,
        status: "answer",
        chosen: null,
        index: t.index + 1,
      }));
    case "review":
      if (team.status !== "wrong") return match;
      return update(match, action.side, (t) => ({ ...t, status: "review" }));
  }
}

/** After a right answer the next question comes by itself; after a wrong one, the team reads first. */
function useTeamTimer(
  team: Team,
  side: Side,
  over: boolean,
  dispatch: (a: Action) => void,
) {
  const { status, index } = team;
  useEffect(() => {
    if (over) return;
    if (status === "right") {
      const id = window.setTimeout(
        () => dispatch({ type: "advance", side }),
        1100,
      );
      return () => window.clearTimeout(id);
    }
    if (status === "wrong") {
      const id = window.setTimeout(
        () => dispatch({ type: "review", side }),
        1800,
      );
      return () => window.clearTimeout(id);
    }
  }, [status, index, over, side, dispatch]);
}

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */

/** Touch answers on pointer up, so two pupils can tap the board at once. */
function useTap(action: () => void) {
  const touched = useRef(0);
  return {
    onPointerUp(event: ReactPointerEvent) {
      if (event.pointerType === "mouse") return;
      touched.current = Date.now();
      action();
    },
    onClick() {
      if (Date.now() - touched.current < 1500) return;
      action();
    },
  };
}

/**
 * Shrinks an element's text, one pixel at a time, until it fits its box.
 * It starts from the size the stylesheet gives, so short questions stay big.
 */
function useFitText<T extends HTMLElement>(minimum: number, content: unknown) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    const fit = () => {
      element.style.fontSize = "";
      let size = parseFloat(getComputedStyle(element).fontSize);
      while (
        size > minimum &&
        (element.scrollHeight > element.clientHeight + 1 ||
          element.scrollWidth > element.clientWidth + 1)
      ) {
        size -= 1;
        element.style.fontSize = `${size}px`;
      }
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [minimum, content]);
  return ref;
}

/* ------------------------------------------------------------------ */
/* Celebrations                                                        */
/* ------------------------------------------------------------------ */

const PARTY = [
  "var(--color-highlight)",
  "var(--color-crimson)",
  "var(--color-navy)",
  "var(--color-gold)",
  "var(--color-navy-soft)",
];

/** Confetti bursting out of the right answer. Fixed angles, so every render is the same. */
function Burst({ at, big }: { at: number; big: boolean }) {
  const count = big ? 26 : 16;
  const reach = big ? 150 : 100;
  return (
    <span
      className={styles.burst}
      style={{ left: at % 2 ? "75%" : "25%", top: at < 2 ? "25%" : "75%" }}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + ((i * 7) % 5) * 0.09;
        const distance = reach * (0.55 + ((i * 37) % 10) / 22);
        return (
          <i
            key={i}
            data-round={i % 3 === 0 || undefined}
            style={
              {
                "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
                "--dy": `${Math.round(Math.sin(angle) * distance * 0.8 + 30)}px`,
                "--spin": `${((i * 97) % 360) + 180}deg`,
                "--c": PARTY[i % PARTY.length],
                animationDelay: `${(i % 4) * 25}ms`,
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

const RAIN = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 37 + 3) % 100,
  delay: ((i * 13) % 24) / 10,
  duration: 2.4 + ((i * 7) % 10) / 8,
  colour: [...PARTY, "white"][i % (PARTY.length + 1)],
  round: i % 3 === 0,
}));

/** Confetti falling over the field when a team wins. */
function Rain() {
  return (
    <div className={styles.rain} aria-hidden="true">
      {RAIN.map((piece, i) => (
        <i
          key={i}
          data-round={piece.round || undefined}
          style={
            {
              left: `${piece.left}%`,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              "--c": piece.colour,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** One sound for each new answer, if the teacher turned sound on. */
function useAnswerSound(team: Team, on: boolean) {
  const { total, status, streak } = team;
  const heard = useRef(total);
  useEffect(() => {
    if (heard.current === total) return;
    heard.current = total;
    if (!on) return;
    if (status === "right") playCorrect(streak);
    else if (status === "wrong") playWrong();
  }, [total, status, streak, on]);
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {on ? (
        <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
      ) : (
        <path d="M17 9.5l5 5M22 9.5l-5 5" />
      )}
    </svg>
  );
}

function Choice({
  side,
  index,
  label,
  state,
  disabled,
  dispatch,
}: {
  side: Side;
  index: number;
  label: string;
  state?: "right" | "chosen";
  disabled: boolean;
  dispatch: (a: Action) => void;
}) {
  const tap = useTap(() => dispatch({ type: "press", side, index }));
  const key = KEYS[side][index].toUpperCase();
  return (
    <button
      type="button"
      className={styles.choice}
      data-state={state}
      disabled={disabled}
      aria-keyshortcuts={key}
      {...tap}
    >
      <kbd aria-hidden="true">{key}</kbd>
      <span>{label}</span>
    </button>
  );
}

function NextButton({
  side,
  ready,
  dispatch,
}: {
  side: Side;
  ready: boolean;
  dispatch: (a: Action) => void;
}) {
  const tap = useTap(() => dispatch({ type: "advance", side }));
  return (
    <button
      type="button"
      className={gameStyles.primary}
      disabled={!ready}
      {...tap}
    >
      {words.nextQuestion}
    </button>
  );
}

function WorkingView({ question }: { question: TugQuestion }) {
  const w = question.working;
  if (!w || !question.kind)
    return question.explanation ? (
      <p className={styles.how}>{question.explanation}</p>
    ) : null;
  return (
    <div className={styles.working}>
      <p className="sr-only">{question.explanation}</p>
      {question.word && (
        <p className={styles.reason}>{words.reason[question.kind]}</p>
      )}
      <div aria-hidden="true">
        {w.method === "factors" ? (
          <>
            <p className={styles.how}>{words.factorsHow}</p>
            {w.numbers.map((n, i) => (
              <div key={n} className={styles.row}>
                <span className={styles.rowLabel}>{n}</span>
                <ul className={styles.chips}>
                  {w.lists[i].map((f) => (
                    <li
                      key={f}
                      data-common={w.common.includes(f) || undefined}
                      data-answer={f === w.answer || undefined}
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        ) : (
          <>
            <p className={styles.how}>{words.multiplesHow(w.step, w.others)}</p>
            <div className={styles.row}>
              <span className={styles.rowLabel}>{words.countIn(w.step)}</span>
              <ul className={styles.chips}>
                {w.values.map((v) => (
                  <li
                    key={v}
                    data-answer={v === w.answer || undefined}
                    data-no={v !== w.answer || undefined}
                  >
                    {v} <b>{v === w.answer ? "✓" : "✗"}</b>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
        <p className={styles.result}>
          {words.result(question.kind, w.numbers, w.answer)}
        </p>
      </div>
    </div>
  );
}

function Panel({
  side,
  name,
  creature,
  team,
  dispatch,
}: {
  side: Side;
  name: string;
  creature: CreatureId;
  team: Team;
  dispatch: (a: Action) => void;
}) {
  const question = current(team);
  const answer = question.options[question.correctIndex];
  const reviewing = team.status === "wrong" || team.status === "review";
  const askText = useFitText<HTMLParagraphElement>(
    14,
    `${team.index}-${reviewing}`,
  );
  const reviewBox = useFitText<HTMLDivElement>(
    11,
    `${team.index}-${reviewing}`,
  );
  return (
    <section
      className={styles.panel}
      data-side={side}
      data-flash={team.status === "right" || undefined}
      style={{ "--team": teamColour[side] } as CSSProperties}
      aria-label={words.teamQuestion(name)}
    >
      <header className={styles.panelHead}>
        <span className={styles.avatar}>
          <Creature
            id={creature}
            band={teamColour[side]}
            mood={team.status === "right" ? "cheer" : "idle"}
            className={styles.mini}
          />
        </span>
        <h3>{name}</h3>
        {question.level && (
          <span className={styles.level}>
            {words.levelChip(question.level)}
          </span>
        )}
        <span className={styles.score}>
          <span
            key={team.right}
            className={team.right ? styles.pop : undefined}
          >
            {words.score(team.right)}
          </span>
        </span>
      </header>
      {reviewing ? (
        <>
          <div ref={reviewBox} className={styles.feedback}>
            <p className={styles.question} data-small>
              {question.question}
            </p>
            <p className={styles.wrongLine}>
              {words.wrong(answer)}{" "}
              {team.chosen !== null && (
                <span>{words.chosen(question.options[team.chosen])}</span>
              )}
            </p>
            <WorkingView question={question} />
          </div>
          <div className={styles.nextRow}>
            <NextButton
              side={side}
              ready={team.status === "review"}
              dispatch={dispatch}
            />
          </div>
        </>
      ) : (
        <>
          <p ref={askText} className={styles.question}>
            {question.question}
          </p>
          <div className={styles.choices}>
            {question.options.map((option, index) => (
              <Choice
                key={`${team.index}-${index}`}
                side={side}
                index={index}
                label={option}
                state={
                  team.status === "right" && index === team.chosen
                    ? "right"
                    : undefined
                }
                disabled={team.status !== "answer"}
                dispatch={dispatch}
              />
            ))}
            {team.status === "right" && team.chosen !== null && (
              <>
                <Burst at={team.chosen} big={team.streak >= 3} />
                <p className={styles.stampRight} aria-hidden="true">
                  ✓ {words.correct}
                  {team.streak >= 3 && (
                    <span className={styles.streak}>
                      ★ {words.streak(team.streak)}
                    </span>
                  )}
                </p>
              </>
            )}
          </div>
        </>
      )}
      <p className="sr-only" role="status">
        {team.status === "right"
          ? team.streak >= 3
            ? `${words.correct} ${words.streak(team.streak)}`
            : words.correct
          : reviewing
            ? words.wrong(answer)
            : ""}
      </p>
    </section>
  );
}

function Results({
  match,
  names,
  picks,
  onAgain,
  onCreatures,
  onSettings,
}: {
  match: Match;
  names: [string, string];
  picks: [CreatureId, CreatureId];
  onAgain: () => void;
  onCreatures: () => void;
  onSettings: () => void;
}) {
  const winner = match.winner ?? 0;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className={styles.results} aria-labelledby="tug-winner">
      <div
        className={styles.winner}
        style={{ "--team": teamColour[winner] } as CSSProperties}
      >
        <Creature
          id={picks[winner]}
          pose="cheer"
          mood="cheer"
          band={teamColour[winner]}
          className={styles.winnerArt}
        />
        <div>
          <p className={styles.stamp}>{words.stamp}</p>
          <h3 id="tug-winner" ref={heading} tabIndex={-1}>
            {words.wins(names[winner])}
          </h3>
          {/* The buttons sit in the winner card, so they never scroll out of sight. */}
          <div className={styles.actions}>
            <button
              type="button"
              className={gameStyles.primary}
              onClick={onAgain}
            >
              {words.again}
            </button>
            <button
              type="button"
              className={gameStyles.action}
              onClick={onCreatures}
            >
              {words.changeCreatures}
            </button>
            <button
              type="button"
              className={gameStyles.action}
              onClick={onSettings}
            >
              {words.settings}
            </button>
          </div>
        </div>
      </div>
      <div className={styles.reports}>
        {SIDES.map((side) => {
          const team = match.teams[side];
          const kinds = (["hcf", "lcm"] as const).filter(
            (k) => team.tally[k].total > 0,
          );
          return (
            <section
              key={side}
              className={styles.report}
              style={{ "--team": teamColour[side] } as CSSProperties}
            >
              <h4>
                <Creature
                  id={picks[side]}
                  band={teamColour[side]}
                  className={styles.mini}
                />
                {names[side]}
              </h4>
              <p>
                <strong>{words.correctOf(team.right, team.total)}</strong>
                {kinds.length > 0 && (
                  <>
                    {" "}
                    ·{" "}
                    {kinds
                      .map((k) =>
                        words.byKind(
                          k,
                          team.tally[k].right,
                          team.tally[k].total,
                        ),
                      )
                      .join(" · ")}
                  </>
                )}
              </p>
              {team.missed.length ? (
                <>
                  <p className={styles.reviewTitle}>{words.review}</p>
                  <ul className={styles.reviewList}>
                    {team.missed.slice(0, 6).map((q, i) => (
                      <li key={i}>
                        {q.question}{" "}
                        <strong>
                          {words.answerWas(q.options[q.correctIndex])}
                        </strong>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>{words.noMistakes}</p>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function Game({
  draft,
  picks,
  sound,
  onRunning,
  onCreatures,
  onSettings,
  onAgain,
}: {
  draft: Draft;
  picks: [CreatureId, CreatureId];
  sound: boolean;
  onRunning: (running: boolean) => void;
  onCreatures: () => void;
  onSettings: () => void;
  onAgain: () => void;
}) {
  const names = teamNames(draft);
  const [match, dispatch] = useReducer(matchReducer, draft, (d) => {
    const [a, b] = makeQuestionLists(d);
    const lead = Math.min(9, Math.max(2, Math.round(Number(d.lead)) || 4));
    return {
      pos: 0,
      lead,
      winner: null,
      teams: [newTeam(a), newTeam(b)],
    } as Match;
  });
  const over = match.winner !== null;
  useTeamTimer(match.teams[0], 0, over, dispatch);
  useTeamTimer(match.teams[1], 1, over, dispatch);
  useAnswerSound(match.teams[0], sound);
  useAnswerSound(match.teams[1], sound);
  const cheered = useRef(false);
  useEffect(() => {
    if (!over || cheered.current) return;
    cheered.current = true;
    if (sound) playWin();
  }, [over, sound]);
  useEffect(() => onRunning(!over), [over, onRunning]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey)
        return;
      if (
        (event.target as HTMLElement | null)?.closest?.(
          "input, textarea, select, [contenteditable]",
        )
      )
        return;
      const key = event.key.toLowerCase();
      for (const side of SIDES) {
        const index = (KEYS[side] as readonly string[]).indexOf(key);
        if (index >= 0) {
          event.preventDefault();
          dispatch({ type: "press", side, index });
          return;
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const look = (side: Side): TeamLook => {
    const team = match.teams[side];
    const moves = {
      id: picks[side],
      pulls: team.pulls,
      jolts: match.teams[side === 0 ? 1 : 0].pulls,
    };
    if (over)
      return match.winner === side
        ? { ...moves, pose: "cheer", mood: "cheer" }
        : { ...moves, pose: "hold", mood: "sad" };
    return {
      ...moves,
      pose: "hold",
      mood: team.status === "right" ? "pull" : "idle",
    };
  };
  const leader = match.pos < 0 ? 0 : 1;
  const status =
    match.pos === 0
      ? words.even
      : words.leads(names[leader], Math.abs(match.pos));
  return (
    <div className={styles.game} data-over={over || undefined}>
      <div className={styles.arena}>
        <Arena
          left={look(0)}
          right={look(1)}
          pos={match.pos}
          lead={match.lead}
          label={words.arena(names[0], names[1])}
          className={styles.arenaArt}
        />
        {over && <Rain />}
      </div>
      <p className={styles.status} role="status">
        {!over && (
          <>
            <strong>{status}</strong> <span>{words.toWin(match.lead)}</span>
          </>
        )}
      </p>
      {over ? (
        <Results
          match={match}
          names={names}
          picks={picks}
          onAgain={onAgain}
          onCreatures={onCreatures}
          onSettings={onSettings}
        />
      ) : (
        <div className={styles.panels}>
          {SIDES.map((side) => (
            <Panel
              key={side}
              side={side}
              name={names[side]}
              creature={picks[side]}
              team={match.teams[side]}
              dispatch={dispatch}
            />
          ))}
        </div>
      )}
      {!over && <p className={styles.keys}>{words.keys(names[0], names[1])}</p>}
    </div>
  );
}

function Picker({
  draft,
  onPick,
  onStart,
  onSettings,
}: {
  draft: Draft;
  onPick: (side: Side, id: CreatureId) => void;
  onStart: () => void;
  onSettings: () => void;
}) {
  const names = teamNames(draft);
  const ready = draft.picks[0] !== null && draft.picks[1] !== null;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className={styles.picker}>
      <h3 ref={heading} tabIndex={-1} className={styles.pickTitle}>
        {words.pickTitle}
      </h3>
      <p className={styles.pickIntro}>{words.pickIntro}</p>
      <div className={styles.pickTeams}>
        {SIDES.map((side) => {
          const mine = draft.picks[side];
          const theirs = draft.picks[side === 0 ? 1 : 0];
          return (
            <fieldset
              key={side}
              className={styles.pickTeam}
              style={{ "--team": teamColour[side] } as CSSProperties}
            >
              <legend>{words.chooseFor(names[side])}</legend>
              <div className={styles.cards}>
                {creatureIds.map((id) => {
                  const text = words.creatures[id];
                  const taken = theirs === id;
                  return (
                    <label
                      key={id}
                      className={styles.card}
                      data-selected={mine === id || undefined}
                      data-taken={taken || undefined}
                      style={{ "--type": creatures[id].badge } as CSSProperties}
                    >
                      <input
                        type="radio"
                        name={`tug-team-${side}`}
                        value={id}
                        checked={mine === id}
                        disabled={taken}
                        onChange={() => onPick(side, id)}
                        className="sr-only"
                      />
                      <span className={styles.cardArt}>
                        <Creature
                          id={id}
                          mood={mine === id ? "cheer" : "idle"}
                          pose={mine === id ? "cheer" : "wave"}
                          band={mine === id ? teamColour[side] : undefined}
                        />
                      </span>
                      <span className={styles.cardName}>{text.name}</span>
                      <span className={styles.badge}>{text.type}</span>
                      {taken && (
                        <span className={styles.takenNote}>
                          {words.taken(names[side === 0 ? 1 : 0])}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
              <div className={styles.pickFoot}>
                <p aria-live="polite">
                  {mine ? (
                    <>
                      <strong>
                        {words.chose(names[side], words.creatures[mine].name)}
                      </strong>{" "}
                      {words.creatures[mine].line}
                    </>
                  ) : (
                    " "
                  )}
                </p>
                <button
                  type="button"
                  className={gameStyles.action}
                  onClick={() => {
                    const free = creatureIds.filter(
                      (id) => id !== theirs && id !== mine,
                    );
                    onPick(side, free[Math.floor(Math.random() * free.length)]);
                  }}
                >
                  {words.random}
                </button>
              </div>
            </fieldset>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={gameStyles.primary}
          disabled={!ready}
          onClick={onStart}
        >
          {words.start}
        </button>
        <button
          type="button"
          className={gameStyles.action}
          onClick={onSettings}
        >
          {words.settings}
        </button>
        {!ready && <p className={gameStyles.hint}>{words.needBoth}</p>}
      </div>
    </div>
  );
}

function Settings({
  draft,
  onChange,
  onNext,
}: {
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
  onNext: () => void;
}) {
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  function change(patch: Partial<Draft>) {
    setError("");
    onChange(patch);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      if (draft.bank === "custom" && parseBank(draft.raw, 4).length < 2)
        throw new Error(menu.minTug);
      onNext();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : menu.invalid);
    }
  }
  return (
    <div className={gameStyles.setup}>
      <h2 ref={heading} tabIndex={-1}>
        {menu.games.tug.name}
      </h2>
      <p>{menu.games.tug.description}</p>
      <form onSubmit={submit}>
        <label>
          {words.bank}
          <select
            value={draft.bank}
            onChange={(e) => change({ bank: e.target.value as Draft["bank"] })}
          >
            <option value="hcfLcm">{words.banks.hcfLcm}</option>
            <option value="sample">{words.banks.sample}</option>
            <option value="custom">{words.banks.custom}</option>
          </select>
        </label>
        {draft.bank === "hcfLcm" && (
          <div className={gameStyles.teamFields}>
            <label>
              {words.ask}
              <select
                value={draft.kinds}
                onChange={(e) =>
                  change({ kinds: e.target.value as Draft["kinds"] })
                }
              >
                <option value="both">{words.askOptions.both}</option>
                <option value="hcf">{words.askOptions.hcf}</option>
                <option value="lcm">{words.askOptions.lcm}</option>
              </select>
            </label>
            <label>
              {words.numbers}
              <select
                value={draft.counts}
                onChange={(e) =>
                  change({ counts: e.target.value as Draft["counts"] })
                }
              >
                <option value="both">{words.numberOptions.both}</option>
                <option value="two">{words.numberOptions.two}</option>
                <option value="three">{words.numberOptions.three}</option>
              </select>
            </label>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={draft.wordProblems}
                onChange={(e) => change({ wordProblems: e.target.checked })}
              />
              {words.wordProblems}
            </label>
          </div>
        )}
        {draft.bank === "hcfLcm" && (
          <p className={gameStyles.hint}>{words.ramp(QUESTIONS_PER_LEVEL)}</p>
        )}
        {draft.bank === "custom" && (
          <>
            <CustomBank
              raw={draft.raw}
              minOptions={4}
              onRaw={(raw) => change({ raw })}
              onError={setError}
            />
            <p className={gameStyles.hint}>
              {words.bankOrder} {words.customNote}
            </p>
          </>
        )}
        <div className={gameStyles.teamFields}>
          <label>
            {menu.teamOne}
            <input
              maxLength={24}
              placeholder={menu.leftDefault}
              value={draft.left}
              onChange={(e) => change({ left: e.target.value })}
            />
          </label>
          <label>
            {menu.teamTwo}
            <input
              maxLength={24}
              placeholder={menu.rightDefault}
              value={draft.right}
              onChange={(e) => change({ right: e.target.value })}
            />
          </label>
          <label>
            {menu.lead}
            <input
              type="number"
              min={2}
              max={9}
              required
              value={draft.lead}
              onChange={(e) => change({ lead: e.target.value })}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className={gameStyles.error}>
            {error}
          </p>
        )}
        <button className={gameStyles.primary}>{words.next} →</button>
      </form>
    </div>
  );
}

/** Our own Tug of War: settings → creatures → match → results. */
export default function TugOfWar({ onBack }: { onBack: () => void }) {
  const [draft, setDraft] = useState(readDraft);
  const [phase, setPhase] = useState<"settings" | "pick" | "play">("settings");
  const [round, setRound] = useState(0);
  const [running, setRunning] = useState(false);
  const { ref, full, error, toggle } = useFullscreen<HTMLElement>();
  function change(patch: Partial<Draft>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      saveDraft(next);
      return next;
    });
  }
  function go(next: "settings" | "pick" | "play") {
    setRunning(false);
    if (next === "play") setRound((n) => n + 1);
    setPhase(next);
  }
  const playing = phase === "play" && draft.picks[0] && draft.picks[1];
  // A match fills one screen, so bring the whole stage into view.
  useEffect(() => {
    if (phase === "play") ref.current?.scrollIntoView({ block: "start" });
  }, [phase, round, ref]);
  return (
    <section
      ref={ref}
      className={`${gameStyles.player} ${styles.stage}`}
      data-fit={playing ? "" : undefined}
    >
      <div className={gameStyles.bar}>
        <button
          type="button"
          className={gameStyles.link}
          onClick={() => {
            if (!running || window.confirm(menu.leave)) onBack();
          }}
        >
          ← {menu.menu}
        </button>
        {phase !== "settings" && <h2>{menu.games.tug.name}</h2>}
        {phase !== "settings" && (
          <button
            type="button"
            className={`${gameStyles.action} ${styles.soundToggle}`}
            aria-pressed={draft.sound}
            onClick={() => {
              if (!draft.sound) unlockSound();
              change({ sound: !draft.sound });
            }}
          >
            <SpeakerIcon on={draft.sound} /> {words.sound}
          </button>
        )}
        {phase !== "settings" && (
          <button type="button" className={gameStyles.action} onClick={toggle}>
            {full ? menu.exitFull : menu.full}
          </button>
        )}
      </div>
      {error && <p className={gameStyles.hint}>{error}</p>}
      {phase === "settings" && (
        <Settings draft={draft} onChange={change} onNext={() => go("pick")} />
      )}
      {phase === "pick" && (
        <Picker
          draft={draft}
          onPick={(side, id) => {
            const picks: Draft["picks"] = [...draft.picks];
            picks[side] = id;
            change({ picks });
          }}
          onStart={() => go("play")}
          onSettings={() => go("settings")}
        />
      )}
      {playing && (
        <Game
          key={round}
          draft={draft}
          picks={[draft.picks[0]!, draft.picks[1]!]}
          sound={draft.sound}
          onRunning={setRunning}
          onAgain={() => go("play")}
          onCreatures={() => go("pick")}
          onSettings={() => go("settings")}
        />
      )}
    </section>
  );
}
