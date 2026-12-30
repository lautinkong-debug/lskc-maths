/**
 * Tiny sound effects made with the Web Audio API: no files to download.
 * Sound is off until the teacher turns it on, and browsers only allow it
 * after a click or key press, so `unlockSound` runs from the toggle itself.
 */
type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!context) {
    const Maker =
      window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Maker) return null;
    try {
      context = new Maker();
    } catch {
      return null;
    }
  }
  if (context.state === "suspended") void context.resume().catch(() => {});
  return context;
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  length: number,
  type: OscillatorType = "triangle",
  volume = 0.16,
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}

/** Call from the click that turns sound on. */
export function unlockSound() {
  audio();
}

/** A bright rising chime; a longer one for a streak. */
export function playCorrect(streak: number) {
  const ctx = audio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const notes =
    streak >= 3 ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 987.77];
  notes.forEach((note, i) => tone(ctx, note, t + i * 0.08, 0.22));
}

/** A soft low "uh-oh", never harsh. */
export function playWrong() {
  const ctx = audio();
  if (!ctx) return;
  const t = ctx.currentTime;
  tone(ctx, 311.13, t, 0.18, "sine", 0.14);
  tone(ctx, 233.08, t + 0.16, 0.3, "sine", 0.14);
}

/** A short fanfare for the winners. */
export function playWin() {
  const ctx = audio();
  if (!ctx) return;
  const t = ctx.currentTime + 0.3;
  [523.25, 659.25, 783.99].forEach((note, i) =>
    tone(ctx, note, t + i * 0.12, 0.2),
  );
  [523.25, 659.25, 783.99, 1046.5].forEach((note) =>
    tone(ctx, note, t + 0.4, 0.9, "triangle", 0.09),
  );
}
