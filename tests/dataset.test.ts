import { describe, expect, it } from "vitest";
import { buildDataset, buildWithProvenance } from "../src/build.js";
import { checkDataset, checkSeeds } from "../src/checks.js";
import { allSeeds } from "../src/content/index.js";
import { AI_WRITER_LAUNCH, MAILBOX_FIX, PERIOD_END, PERIOD_START } from "../src/timeline.js";

const { dataset, provenance } = buildWithProvenance();

/** One row per expected signal, with the date and account its conversation got. */
function datedSignals() {
  const accounts = new Map(dataset.accounts.map((a) => [a.id, a]));
  const seeds = new Map(allSeeds.map((s) => [s.key, s]));
  return provenance.flatMap((p) =>
    (seeds.get(p.seedKey)?.signals ?? []).map((s) => ({
      date: p.date,
      topic: s.topics[0] as string,
      area: s.product_area,
      churn: s.flags.includes("churn_signal"),
      segment: p.accountId ? accounts.get(p.accountId)?.segment : undefined,
    })),
  );
}

const rows = datedSignals();
const count = (filter: (r: (typeof rows)[number]) => boolean) => rows.filter(filter).length;

describe("hand-written seeds", () => {
  it("pass every integrity check", () => {
    expect(checkSeeds(allSeeds)).toEqual([]);
  });

  it("are a few hundred conversations over three sources", () => {
    expect(allSeeds.length).toBeGreaterThanOrEqual(200);
    expect(new Set(allSeeds.map((s) => s.source))).toEqual(
      new Set(["ticket", "call", "discussion"]),
    );
  });

  it("include other languages than English", () => {
    expect(allSeeds.filter((s) => s.lang !== "en").length).toBeGreaterThanOrEqual(20);
  });
});

describe("generated dataset", () => {
  it("is deterministic", () => {
    expect(JSON.stringify(buildDataset())).toBe(JSON.stringify(dataset));
  });

  it("passes every schema and reference check", () => {
    expect(checkDataset(dataset)).toEqual([]);
  });

  it("keeps every date inside the period", () => {
    for (const r of rows) {
      expect(r.date >= PERIOD_START && r.date <= PERIOD_END).toBe(true);
    }
  });

  it("matches every signal to a conversation", () => {
    const expected = allSeeds.reduce((n, s) => n + s.signals.length, 0);
    expect(rows.length).toBe(expected);
  });

  it("has a ground-truth sample of 20 to 30 conversations, including noise", () => {
    expect(dataset.groundTruth.length).toBeGreaterThanOrEqual(20);
    expect(dataset.groundTruth.length).toBeLessThanOrEqual(30);
    expect(dataset.groundTruth.some((g) => g.is_noise)).toBe(true);
  });
});

describe("built-in patterns", () => {
  it("'Emails landing in spam' rises: the last two months have at least twice the first two", () => {
    const early = count((r) => r.topic === "emails-in-spam" && r.date < "2026-08-01");
    const late = count((r) => r.topic === "emails-in-spam" && r.date >= "2026-10-01");
    expect(late).toBeGreaterThanOrEqual(2 * early);
  });

  it("'AI drafts sound generic' only appears after the AI writer launch", () => {
    expect(count((r) => r.topic === "ai-drafts-generic" && r.date < AI_WRITER_LAUNCH)).toBe(0);
    expect(count((r) => r.topic === "ai-drafts-generic")).toBeGreaterThan(10);
  });

  it("'Mailbox keeps disconnecting' fades after the fix", () => {
    const before = count((r) => r.topic === "mailbox-disconnects" && r.date < MAILBOX_FIX);
    const after = count((r) => r.topic === "mailbox-disconnects" && r.date >= MAILBOX_FIX);
    expect(before).toBeGreaterThan(2 * after);
  });

  it("'Slow pages and timeouts' touches at least four product areas", () => {
    expect(
      new Set(rows.filter((r) => r.topic === "slow-pages").map((r) => r.area)).size,
    ).toBeGreaterThanOrEqual(4);
  });

  it("clusters churn signals on outbound channels and billing, and on startups", () => {
    const churn = rows.filter((r) => r.churn);
    const inCluster = churn.filter(
      (r) => r.area === "outbound-channels" || r.area === "billing-account",
    );
    const startups = churn.filter((r) => r.segment === "startup");
    expect(inCluster.length / churn.length).toBeGreaterThan(0.6);
    expect(startups.length / churn.length).toBeGreaterThan(0.6);
  });

  it("keeps positive feedback rare", () => {
    const positive = allSeeds
      .flatMap((s) => s.signals)
      .filter((s) => s.sentiment === "positive").length;
    const total = allSeeds.flatMap((s) => s.signals).length;
    expect(positive / total).toBeLessThan(0.1);
  });

  it("includes noise and open tickets", () => {
    expect(allSeeds.filter((s) => s.noise).length).toBeGreaterThanOrEqual(10);
    expect(dataset.supportTickets.filter((t) => t.state === "open").length).toBeGreaterThanOrEqual(
      5,
    );
  });
});
