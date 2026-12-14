/**
 * When conversations happen. The dataset covers six months, and a few topics
 * follow a deliberate trend so the dashboard has something to find.
 */
import type { Rng } from "./rng.js";
import type { Seed } from "./content/types.js";

export const PERIOD_START = "2026-06-01";
export const PERIOD_END = "2026-11-30";

/** The AI email writer ships on this date: no feedback about it can exist before. */
export const AI_WRITER_LAUNCH = "2026-08-17";
/** The mailbox reconnection fix ships on this date: complaints fade afterwards. */
export const MAILBOX_FIX = "2026-09-07";

const DAY_MS = 24 * 60 * 60 * 1000;
const startMs = Date.parse(`${PERIOD_START}T00:00:00Z`);
const endMs = Date.parse(`${PERIOD_END}T00:00:00Z`);
export const PERIOD_DAYS = Math.round((endMs - startMs) / DAY_MS) + 1;

const dayIndex = (isoDate: string): number =>
  Math.round((Date.parse(`${isoDate}T00:00:00Z`) - startMs) / DAY_MS);

/**
 * Relative weight of a day for a seed's primary topic.
 * - "emails-in-spam" rises steadily (the rising topic).
 * - "mailbox-disconnects" is common until the fix, then rare (the fading topic).
 * - everything else is flat.
 */
function topicWeight(primaryTopic: string, day: number): number {
  const progress = day / (PERIOD_DAYS - 1);
  switch (primaryTopic) {
    case "emails-in-spam":
      return 0.25 + 2 * progress ** 1.6;
    case "mailbox-disconnects":
      return day < dayIndex(MAILBOX_FIX) ? 1 : 0.02;
    default:
      return 1;
  }
}

/** Hard date limits for a seed: its own window, plus the AI writer launch if it mentions the AI writer. */
function allowedRange(seed: Seed): [number, number] {
  let first = 0;
  let last = PERIOD_DAYS - 1;
  if (seed.signals.some((s) => s.topics.includes("ai-drafts-generic")))
    first = dayIndex(AI_WRITER_LAUNCH);
  if (seed.window?.after) first = Math.max(first, dayIndex(seed.window.after));
  if (seed.window?.before) last = Math.min(last, dayIndex(seed.window.before));
  if (first > last) throw new Error(`Seed "${seed.key}" has an empty date window`);
  return [first, last];
}

const isWeekend = (day: number): boolean => {
  const weekday = new Date(startMs + day * DAY_MS).getUTCDay();
  return weekday === 0 || weekday === 6;
};

/** Picks a timestamp (ms) for a seed. Calls and internal threads happen on weekdays, in office hours. */
export function pickTimestamp(seed: Seed, rng: Rng): number {
  const [first, last] = allowedRange(seed);
  const primary = seed.signals[0]?.topics[0] ?? "noise";
  const days: number[] = [];
  const weights: number[] = [];
  for (let day = first; day <= last; day++) {
    if (seed.source !== "ticket" && isWeekend(day)) continue;
    days.push(day);
    weights.push(topicWeight(primary, day));
  }
  const day = days[rng.weightedIndex(weights)] as number;
  const minuteOfDay = rng.int(7 * 60, 17 * 60); // 07:00 to 17:00 UTC
  return startMs + day * DAY_MS + minuteOfDay * 60 * 1000;
}
