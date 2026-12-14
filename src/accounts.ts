/**
 * Fictional customer accounts, and the rule that matches a conversation to one.
 */
import { COMPANY_PREFIXES, COMPANY_SUFFIXES, FIRST_NAMES, LAST_NAMES } from "./names.js";
import type { Rng } from "./rng.js";
import type { Account, Language, LifecycleStage, Segment } from "./schema.js";
import type { Seed } from "./content/types.js";

export interface Contact {
  id: string;
  name: string;
  email: string;
  account_id: string;
}

/** How many accounts per language. English dominates, as in most European SaaS. */
const ACCOUNTS_PER_LANGUAGE: Record<Language, number> = { en: 54, fr: 12, nl: 11, de: 8, es: 5 };

const COUNTRIES: Record<Language, readonly string[]> = {
  en: ["GB", "IE", "US", "NL", "SE", "DK"],
  fr: ["FR", "BE"],
  nl: ["NL", "BE"],
  de: ["DE", "AT", "CH"],
  es: ["ES"],
};

const SEGMENT_PROFILE: Record<
  Segment,
  { sizeBands: Account["size_band"][]; plans: Account["plan"][]; seats: [number, number] }
> = {
  startup: { sizeBands: ["1-10", "11-50"], plans: ["starter", "growth"], seats: [1, 3] },
  smb: { sizeBands: ["11-50", "51-200"], plans: ["growth", "growth", "scale"], seats: [2, 8] },
  mid_market: { sizeBands: ["51-200", "201-1000"], plans: ["scale"], seats: [6, 25] },
};

/**
 * Every language gets the same base mix, so a churn conversation in Dutch can
 * still find a small, at-risk Dutch account.
 */
const BASE_MIX: readonly [Segment, LifecycleStage][] = [
  ["startup", "at_risk"],
  ["startup", "churned"],
  ["startup", "trial"],
  ["smb", "trial"],
  ["smb", "active"],
  ["mid_market", "active"],
];

function randomProfile(rng: Rng): [Segment, LifecycleStage] {
  const segment = (["startup", "startup", "smb", "smb", "mid_market"] as const)[
    rng.int(0, 4)
  ] as Segment;
  const lifecycle = (
    ["trial", "active", "active", "active", "active", "at_risk", "churned"] as const
  )[rng.int(0, 6)] as LifecycleStage;
  return [segment, lifecycle];
}

const slug = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export function generateAccounts(rng: Rng): { accounts: Account[]; contacts: Contact[] } {
  const accounts: Account[] = [];
  const contacts: Contact[] = [];
  const usedNames = new Set<string>();

  for (const [language, count] of Object.entries(ACCOUNTS_PER_LANGUAGE) as [Language, number][]) {
    for (let i = 0; i < count; i++) {
      const [segment, lifecycle] = BASE_MIX[i] ?? randomProfile(rng);
      const profile = SEGMENT_PROFILE[segment];

      let name: string;
      do {
        name = `${rng.pick(COMPANY_PREFIXES)} ${rng.pick(COMPANY_SUFFIXES)}`;
      } while (usedNames.has(name));
      usedNames.add(name);

      const n = accounts.length + 1;
      const id = `acc_${String(n).padStart(3, "0")}`;
      const domain = `${slug(name)}.example`;
      const sinceMonth = lifecycle === "trial" ? rng.int(6, 11) : rng.int(1, 9);
      accounts.push({
        id,
        name,
        domain,
        plan: rng.pick(profile.plans),
        seats: rng.int(...profile.seats),
        size_band: rng.pick(profile.sizeBands),
        segment,
        country: rng.pick(COUNTRIES[language]),
        language,
        lifecycle_stage: lifecycle,
        customer_since: `${lifecycle === "trial" ? 2026 : rng.pick([2024, 2025, 2026])}-${String(sinceMonth).padStart(2, "0")}-${String(rng.int(1, 28)).padStart(2, "0")}`,
        crm_id: `crm_${String(10000 + n * 7).padStart(5, "0")}`,
      });

      const contactCount = Math.min(3, Math.max(1, Math.round(rng.int(1, 3))));
      for (let c = 0; c < contactCount; c++) {
        const first = rng.pick(FIRST_NAMES[language]);
        const last = rng.pick(LAST_NAMES[language]);
        contacts.push({
          id: `ct_${String(contacts.length + 1).padStart(4, "0")}`,
          name: `${first} ${last}`,
          email: `${slug(first)}.${slug(last)}@${domain}`,
          account_id: id,
        });
      }
    }
  }
  return { accounts, contacts };
}

/**
 * Finds an account for a seed: same language always, then the requested
 * segment and lifecycle stage if possible. Relaxes the segment first, then
 * the lifecycle stage, so every seed gets an account.
 */
export function matchAccount(seed: Seed, accounts: readonly Account[], rng: Rng): Account {
  const sameLanguage = accounts.filter((a) => a.language === seed.lang);
  const { segment, lifecycle } = seed.audience ?? {};
  const fitsSegment = (a: Account) => !segment || a.segment === segment;
  const fitsLifecycle = (a: Account) => !lifecycle || lifecycle.includes(a.lifecycle_stage);
  // Without an explicit audience, conversations come from current customers, not churned ones.
  const defaultLifecycle = (a: Account) => a.lifecycle_stage !== "churned";

  const candidates = [
    sameLanguage.filter(
      (a) => fitsSegment(a) && fitsLifecycle(a) && (lifecycle ? true : defaultLifecycle(a)),
    ),
    sameLanguage.filter(fitsLifecycle),
    sameLanguage,
  ].find((list) => list.length > 0);
  if (!candidates) throw new Error(`No account in language "${seed.lang}" for seed "${seed.key}"`);
  return rng.pick(candidates);
}
