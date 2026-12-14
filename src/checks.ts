/**
 * Integrity checks shared by `npm run validate` and the test suite.
 * Each check returns a list of problems; an empty list means the check passed.
 */
import { z } from "zod";
import type { Dataset } from "./build.js";
import type { Seed } from "./content/types.js";
import { areaIds, topicIds } from "./reference.js";
import {
  AccountSchema,
  GroundTruthEntrySchema,
  InternalThreadSchema,
  SalesCallSchema,
  SupportTicketSchema,
} from "./schema.js";

const stripHtml = (html: string): string =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** Seeds: valid ids, unique keys, and every quote is verbatim text a customer (or colleague) wrote. */
export function checkSeeds(seeds: readonly Seed[]): string[] {
  const problems: string[] = [];
  const keys = new Set<string>();
  for (const seed of seeds) {
    if (keys.has(seed.key)) problems.push(`duplicate seed key "${seed.key}"`);
    keys.add(seed.key);
    if (seed.noise && seed.signals.length > 0)
      problems.push(`noise seed "${seed.key}" has signals`);
    if (!seed.noise && seed.signals.length === 0)
      problems.push(`seed "${seed.key}" has no signals`);
    const voiceOfCustomer = seed.turns.filter(([role]) => role !== "staff").map(([, text]) => text);
    for (const s of seed.signals) {
      if (!areaIds.has(s.product_area))
        problems.push(`"${seed.key}": unknown area "${s.product_area}"`);
      for (const t of s.topics)
        if (!topicIds.has(t)) problems.push(`"${seed.key}": unknown topic "${t}"`);
      if (new Set(s.topics).size !== s.topics.length)
        problems.push(`"${seed.key}": repeated topic`);
      if (!voiceOfCustomer.some((text) => text.includes(s.quote))) {
        problems.push(`"${seed.key}": quote is not verbatim customer text: "${s.quote}"`);
      }
    }
  }
  return problems;
}

/** Output: every record matches its schema, and every reference points at something that exists. */
export function checkDataset(d: Dataset): string[] {
  const problems: string[] = [];
  const parse = <T extends z.ZodTypeAny>(label: string, schema: T, value: unknown): void => {
    const result = schema.safeParse(value);
    if (!result.success)
      problems.push(
        `${label}: ${result.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`,
      );
  };
  parse("accounts", z.array(AccountSchema), d.accounts);
  parse("support_tickets", z.array(SupportTicketSchema), d.supportTickets);
  parse("sales_calls", z.array(SalesCallSchema), d.salesCalls);
  parse("internal_discussions", z.array(InternalThreadSchema), d.internalThreads);
  parse("ground_truth", z.array(GroundTruthEntrySchema), d.groundTruth);

  const accountIds = new Set(d.accounts.map((a) => a.id));
  for (const t of d.supportTickets) {
    if (t.contact.account_id && !accountIds.has(t.contact.account_id))
      problems.push(`${t.id}: unknown account`);
  }
  for (const c of d.salesCalls)
    if (!accountIds.has(c.account_id)) problems.push(`${c.call_id}: unknown account`);
  for (const th of d.internalThreads) {
    if (th.linked_account_id && !accountIds.has(th.linked_account_id))
      problems.push(`${th.thread_ts}: unknown account`);
  }

  const textById = new Map<string, string>([
    ...d.supportTickets.map(
      (t) => [t.id, t.conversation_parts.map((p) => stripHtml(p.body)).join("\n")] as const,
    ),
    ...d.salesCalls.map((c) => [c.call_id, c.transcript.map((l) => l.text).join("\n")] as const),
    ...d.internalThreads.map(
      (th) => [th.thread_ts, th.messages.map((m) => m.text).join("\n")] as const,
    ),
  ]);
  for (const entry of d.groundTruth) {
    const text = textById.get(entry.source_id);
    if (text === undefined) {
      problems.push(`ground truth: unknown conversation ${entry.source_id}`);
      continue;
    }
    for (const insight of entry.expected_insights) {
      if (!text.includes(insight.quote))
        problems.push(`ground truth ${entry.source_id}: quote not found`);
    }
  }
  return problems;
}
