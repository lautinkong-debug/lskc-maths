/**
 * Ten original pocket-monster-style creatures for Tug of War. They are our
 * own designs, not copies of any existing game's characters. Colours here
 * are illustration paint, not interface colour: the UI keeps to the theme
 * tokens in globals.css.
 */
export const creatureIds = [
  "primo",
  "ripple",
  "sprout",
  "zappi",
  "flurry",
  "pebble",
  "gusto",
  "nova",
  "mochi",
  "draco",
] as const;
export type CreatureId = (typeof creatureIds)[number];

export type CreatureSpec = {
  body: string;
  belly: string;
  line: string;
  accent: string;
  accent2: string;
  /** Type badge colour on the picker card. */
  badge: string;
  ears:
    | "pointy"
    | "round"
    | "leaf"
    | "fins"
    | "tuft"
    | "bat"
    | "crystal"
    | "horns"
    | "none";
  crest:
    | "flame"
    | "bolts"
    | "snowflake"
    | "rocks"
    | "swirl"
    | "star"
    | "spikes"
    | "drop"
    | "cloud"
    | "none";
  tail: "bushy" | "fin" | "puff" | "star" | "dragon" | "stub" | "none";
  wings?: "feather" | "dragon";
  pattern: "plain" | "stripes" | "spots";
};

export const creatures: Record<CreatureId, CreatureSpec> = {
  primo: {
    body: "#F4893B",
    belly: "#FFE3BF",
    line: "#A94B14",
    accent: "#E8432E",
    accent2: "#FFD54A",
    badge: "#C2410C",
    ears: "pointy",
    crest: "flame",
    tail: "bushy",
    pattern: "plain",
  },
  ripple: {
    body: "#62BCEA",
    belly: "#E2F5FF",
    line: "#246F9C",
    accent: "#FFFFFF",
    accent2: "#BFE6FB",
    badge: "#1D6FA5",
    ears: "fins",
    crest: "drop",
    tail: "fin",
    pattern: "plain",
  },
  sprout: {
    body: "#86C66D",
    belly: "#EEF8E2",
    line: "#3F7F30",
    accent: "#4FA33F",
    accent2: "#C6EAA8",
    badge: "#2F7D32",
    ears: "leaf",
    crest: "none",
    tail: "puff",
    pattern: "plain",
  },
  zappi: {
    body: "#F8D244",
    belly: "#FFF6CF",
    line: "#A8810E",
    accent: "#F08A24",
    accent2: "#FFF1A6",
    badge: "#8F6200",
    ears: "round",
    crest: "bolts",
    tail: "none",
    pattern: "plain",
  },
  flurry: {
    body: "#C2E7F5",
    belly: "#FFFFFF",
    line: "#5D97B3",
    accent: "#8DD3F0",
    accent2: "#E3F6FD",
    badge: "#25708F",
    ears: "crystal",
    crest: "snowflake",
    tail: "stub",
    pattern: "plain",
  },
  pebble: {
    body: "#ACA397",
    belly: "#DED7CB",
    line: "#5F584E",
    accent: "#8C8377",
    accent2: "#C7BFB2",
    badge: "#5F584E",
    ears: "none",
    crest: "rocks",
    tail: "stub",
    pattern: "spots",
  },
  gusto: {
    body: "#EEE8DC",
    belly: "#FFFFFF",
    line: "#8D836E",
    accent: "#8FC3E6",
    accent2: "#FFFFFF",
    badge: "#2F6F9F",
    ears: "tuft",
    crest: "swirl",
    tail: "none",
    wings: "feather",
    pattern: "plain",
  },
  nova: {
    body: "#9473D9",
    belly: "#EAE1FC",
    line: "#553A99",
    accent: "#FFD54A",
    accent2: "#C9B6F2",
    badge: "#6342B8",
    ears: "bat",
    crest: "star",
    tail: "star",
    pattern: "plain",
  },
  mochi: {
    body: "#F8BACB",
    belly: "#FFEDF2",
    line: "#B9667E",
    accent: "#FFFFFF",
    accent2: "#FFD8E3",
    badge: "#A8365C",
    ears: "round",
    crest: "cloud",
    tail: "puff",
    pattern: "plain",
  },
  draco: {
    body: "#3FB59D",
    belly: "#F5E9BA",
    line: "#1F6F60",
    accent: "#F5E9BA",
    accent2: "#2A8F7B",
    badge: "#17705F",
    ears: "horns",
    crest: "spikes",
    tail: "dragon",
    wings: "dragon",
    pattern: "stripes",
  },
};

/** Shared face paint. */
export const facePaint = {
  pupil: "#22262B",
  shine: "#FFFFFF",
  blush: "#FF8FA3",
  mouth: "#6B2632",
  tongue: "#FF8C99",
  shadow: "rgba(38, 42, 46, 0.16)",
};

/** Rope paint for the arena. */
export const ropePaint = { rope: "#C49A5A", twist: "#8E6A31" };

export function isCreatureId(value: unknown): value is CreatureId {
  return (
    typeof value === "string" &&
    (creatureIds as readonly string[]).includes(value)
  );
}
