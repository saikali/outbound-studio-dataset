/**
 * Authoring format for the hand-written conversations.
 *
 * Each seed is one conversation written to carry known signals. The generator
 * adds everything else (account, people, dates, ids) and renders the seed into
 * the raw shape of its source. Signals double as the answer key: a sample of
 * them becomes the ground truth for the quality check.
 */
import type { ExpectedInsight, Language, LifecycleStage, Segment } from "../schema.js";

/** Who speaks a turn. "staff" is the support agent or sales rep; "internal" is a colleague in team chat. */
export type Role = "customer" | "staff" | "internal";
export type Turn = readonly [Role, string];

export type SeedSource = "ticket" | "call" | "discussion";

export type NoiseKind = "automated" | "empty" | "off_topic";

export interface Seed {
  /** Stable, human-readable key. Ids in the output are derived from the seed order, not from this key. */
  key: string;
  source: SeedSource;
  lang: Language;
  turns: readonly Turn[];
  /** The insights a careful reader should extract. Empty for noise. */
  signals: readonly ExpectedInsight[];
  /** Set for automated emails, empty chats and off-topic messages. */
  noise?: NoiseKind;
  /** Tickets only. Open tickets are excluded from extraction until they close. */
  state?: "open" | "closed";
  /** Calls only. */
  title?: string;
  /** Discussions only. */
  channel?: string;
  /** Pins the conversation to a date range (ISO dates, inclusive), when its text refers to a moment in time. */
  window?: { after?: string; before?: string };
  /** Tickets only: the support agent's first name, when the customer mentions them by name. */
  staff?: string;
  /** Steers which kind of account the conversation is attached to. */
  audience?: { segment?: Segment; lifecycle?: readonly LifecycleStage[] };
}

export const AREA = {
  prospects: "prospect-database",
  sequences: "sequences",
  messaging: "messaging",
  channels: "outbound-channels",
  integrations: "integrations",
  billing: "billing-account",
} as const;

type Area = (typeof AREA)[keyof typeof AREA];

interface SignalOptions {
  sentiment?: ExpectedInsight["sentiment"];
  severity?: ExpectedInsight["severity"];
  flags?: ExpectedInsight["flags"];
}

/**
 * Shorthand for one expected insight. Defaults: negative, medium, no flags.
 * `topics` is ordered: the first one is the primary topic.
 */
export function signal(
  area: Area,
  topics: string | readonly string[],
  quote: string,
  { sentiment = "negative", severity = "medium", flags = [] }: SignalOptions = {},
): ExpectedInsight {
  return {
    quote,
    product_area: area,
    topics: typeof topics === "string" ? [topics] : [...topics],
    sentiment,
    severity,
    flags: [...flags],
  };
}

/** Churn seeds go to small, at-risk or churned accounts, as the dataset brief asks. */
export const AT_RISK_STARTUP = { segment: "startup", lifecycle: ["at_risk", "churned"] } as const;
