/**
 * Turns the hand-written seeds into the dataset: accounts plus raw source
 * exports (bronze) and a ground-truth sample. Pure and deterministic: the same
 * seed number always gives the same output.
 */
import { generateAccounts, matchAccount, type Contact } from "./accounts.js";
import { allSeeds } from "./content/index.js";
import type { Seed } from "./content/types.js";
import { FIRST_NAMES, INTERNAL_MEMBERS, LAST_NAMES, SALES_REPS, SUPPORT_AGENTS } from "./names.js";
import { createRng, type Rng } from "./rng.js";
import type {
  Account,
  GroundTruthEntry,
  InternalThread,
  SalesCall,
  SupportTicket,
} from "./schema.js";
import { pickTimestamp } from "./timeline.js";

export const DEFAULT_SEED = 20261213;

/** How many conversations of each source go into the ground-truth sample. */
const GROUND_TRUTH_QUOTA = { ticket: 10, noise: 3, call: 6, discussion: 6 } as const;

export interface Dataset {
  accounts: Account[];
  supportTickets: SupportTicket[];
  salesCalls: SalesCall[];
  internalThreads: InternalThread[];
  groundTruth: GroundTruthEntry[];
}

/** Which seed each conversation came from. Used by tests; never written to disk. */
export interface Provenance {
  sourceId: string;
  seedKey: string;
  date: string;
  accountId: string | null;
}

interface Placed {
  seed: Seed;
  at: number; // ms
  account: Account | null;
}

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const toSeconds = (ms: number): number => Math.floor(ms / 1000);

const slackTs = (ms: number, rng: Rng): string =>
  `${toSeconds(ms)}.${String(rng.int(0, 999999)).padStart(6, "0")}`;

/** Adds a few minutes to a few hours between turns, depending on the source. */
function nextTurnTime(previous: number, source: Seed["source"], rng: Rng): number {
  const minutes = source === "ticket" ? rng.int(2, 240) : rng.int(1, 30);
  return previous + minutes * 60 * 1000;
}

function contactFor(
  account: Account | null,
  contacts: readonly Contact[],
  rng: Rng,
  seed: Seed,
): Contact {
  if (account) {
    const own = contacts.filter((c) => c.account_id === account.id);
    return rng.pick(own);
  }
  // Noise from outside the customer base: a sender with no account.
  const first = rng.pick(FIRST_NAMES.en);
  const last = rng.pick(LAST_NAMES.en);
  return {
    id: `ct_ext_${seed.key}`,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}@${seed.key}.example`,
    account_id: "",
  };
}

function renderTicket(
  p: Placed,
  id: string,
  contacts: readonly Contact[],
  rng: Rng,
): SupportTicket {
  const contact = contactFor(p.account, contacts, rng, p.seed);
  const agent = p.seed.staff ?? rng.pick(SUPPORT_AGENTS);
  const automated = p.seed.noise === "automated";
  let at = p.at;
  const parts = p.seed.turns.map(([role, text], i) => {
    if (i > 0) at = nextTurnTime(at, "ticket", rng);
    return {
      id: `${id}_p${i + 1}`,
      author:
        role === "customer"
          ? { type: "user" as const, name: contact.name }
          : { type: "admin" as const, name: agent },
      body: `<p>${escapeHtml(text)}</p>`,
      created_at: toSeconds(at),
    };
  });
  return {
    id,
    type: "conversation",
    state: p.seed.state ?? "closed",
    created_at: toSeconds(p.at),
    updated_at: toSeconds(at),
    channel:
      automated || p.seed.noise === "off_topic"
        ? "email"
        : rng.pick(["chat", "chat", "email"] as const),
    contact: {
      id: contact.id,
      name: contact.name,
      email: contact.email,
      account_id: p.account?.id ?? null,
    },
    conversation_parts: parts,
    tags: p.seed.state === "open" ? ["waiting-on-us"] : [],
  };
}

function renderCall(p: Placed, id: string, contacts: readonly Contact[], rng: Rng): SalesCall {
  if (!p.account) throw new Error(`Call "${p.seed.key}" needs an account`);
  const contact = contactFor(p.account, contacts, rng, p.seed);
  const rep = rng.pick(SALES_REPS);
  let offset = rng.int(30, 600) * 1000; // excerpts start somewhere into the call
  const transcript = p.seed.turns.map(([role, text]) => {
    const line = { speaker: role === "customer" ? contact.name : rep, start_ms: offset, text };
    offset += text.split(/\s+/).length * 420 + rng.int(2000, 40000);
    return line;
  });
  return {
    call_id: id,
    title: `${p.seed.title ?? "Call"}: ${p.account.name}`,
    account_id: p.account.id,
    started_at: new Date(p.at).toISOString(),
    duration_seconds: Math.round(offset / 1000) + rng.int(300, 1500),
    language: p.seed.lang,
    participants: [
      { name: rep, side: "internal", role: "Account executive" },
      { name: contact.name, side: "external", role: "Customer" },
    ],
    transcript,
  };
}

function renderThread(p: Placed, rng: Rng): InternalThread {
  const members = rng.shuffle(INTERNAL_MEMBERS);
  let at = p.at;
  const messages = p.seed.turns.map(([, text], i) => {
    if (i > 0) at = nextTurnTime(at, "discussion", rng);
    const name = members[i % members.length] as string;
    return {
      ts: slackTs(at, rng),
      user_id: `U${(INTERNAL_MEMBERS.indexOf(name as (typeof INTERNAL_MEMBERS)[number]) + 10).toString(36).toUpperCase()}7Q`,
      user_name: name,
      text,
    };
  });
  return {
    channel: p.seed.channel ?? "#customer-feedback",
    thread_ts: (messages[0] as { ts: string }).ts,
    linked_account_id: p.account?.id ?? null,
    messages,
  };
}

/** A stratified sample: some tickets, some noise, some calls, some threads, spread over languages. */
function pickGroundTruth(
  placed: readonly (Placed & { sourceId: string })[],
  rng: Rng,
): GroundTruthEntry[] {
  const sourceName = {
    ticket: "support_ticket",
    call: "sales_call",
    discussion: "internal_discussion",
  } as const;
  const eligible = placed.filter((p) => p.seed.state !== "open");
  const groups = {
    ticket: eligible.filter((p) => p.seed.source === "ticket" && !p.seed.noise),
    noise: eligible.filter((p) => p.seed.noise),
    call: eligible.filter((p) => p.seed.source === "call"),
    discussion: eligible.filter((p) => p.seed.source === "discussion"),
  };
  const chosen: (Placed & { sourceId: string })[] = [];
  for (const [group, quota] of Object.entries(GROUND_TRUTH_QUOTA) as [
    keyof typeof groups,
    number,
  ][]) {
    // Put non-English items first in the shuffle half the time, so the sample includes other languages.
    const shuffled = rng.shuffle(groups[group]);
    const nonEnglish = shuffled.filter((p) => p.seed.lang !== "en").slice(0, Math.ceil(quota / 4));
    const rest = shuffled
      .filter((p) => !nonEnglish.includes(p))
      .slice(0, quota - nonEnglish.length);
    chosen.push(...nonEnglish, ...rest);
  }
  return chosen
    .sort((a, b) => a.at - b.at)
    .map((p) => ({
      source: sourceName[p.seed.source],
      source_id: p.sourceId,
      is_noise: Boolean(p.seed.noise),
      expected_insights: p.seed.signals.map((s) => ({
        ...s,
        topics: [...s.topics],
        flags: [...s.flags],
      })),
    }));
}

export function buildDataset(
  seedNumber: number = DEFAULT_SEED,
  seeds: readonly Seed[] = allSeeds,
): Dataset {
  return buildWithProvenance(seedNumber, seeds).dataset;
}

export function buildWithProvenance(
  seedNumber: number = DEFAULT_SEED,
  seeds: readonly Seed[] = allSeeds,
): { dataset: Dataset; provenance: Provenance[] } {
  const rng = createRng(seedNumber);
  const { accounts, contacts } = generateAccounts(rng);

  const placed: Placed[] = seeds.map((seed) => {
    const outsider = seed.noise === "off_topic" || seed.noise === "automated";
    const account = outsider && rng.next() < 0.6 ? null : matchAccount(seed, accounts, rng);
    return { seed, at: pickTimestamp(seed, rng), account };
  });
  placed.sort((a, b) => a.at - b.at || a.seed.key.localeCompare(b.seed.key));

  const supportTickets: SupportTicket[] = [];
  const salesCalls: SalesCall[] = [];
  const internalThreads: InternalThread[] = [];
  const withIds: (Placed & { sourceId: string })[] = [];

  for (const p of placed) {
    if (p.seed.source === "ticket") {
      const t = renderTicket(
        p,
        `tk_${String(supportTickets.length + 1).padStart(4, "0")}`,
        contacts,
        rng,
      );
      supportTickets.push(t);
      withIds.push({ ...p, sourceId: t.id });
    } else if (p.seed.source === "call") {
      const c = renderCall(
        p,
        `call_${String(salesCalls.length + 1).padStart(4, "0")}`,
        contacts,
        rng,
      );
      salesCalls.push(c);
      withIds.push({ ...p, sourceId: c.call_id });
    } else {
      const t = renderThread(p, rng);
      internalThreads.push(t);
      withIds.push({ ...p, sourceId: t.thread_ts });
    }
  }

  const dataset = {
    accounts,
    supportTickets,
    salesCalls,
    internalThreads,
    groundTruth: pickGroundTruth(withIds, rng),
  };
  const provenance = withIds.map((p) => ({
    sourceId: p.sourceId,
    seedKey: p.seed.key,
    date: new Date(p.at).toISOString().slice(0, 10),
    accountId: p.account?.id ?? null,
  }));
  return { dataset, provenance };
}
