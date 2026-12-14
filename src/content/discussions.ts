/**
 * Internal team-chat threads where colleagues pass on what customers said.
 * Terse, internal tone. Written from scratch for a fictional company.
 */
import { AREA, AT_RISK_STARTUP, signal, type Seed } from "./types.js";

const { prospects, sequences, messaging, channels, integrations, billing } = AREA;

type ThreadOptions = Partial<Pick<Seed, "lang" | "audience" | "window">>;

function thread(
  key: string,
  channel: string,
  turns: Seed["turns"],
  signals: Seed["signals"],
  opts: ThreadOptions = {},
): Seed {
  return {
    key,
    source: "discussion",
    channel,
    lang: opts.lang ?? "en",
    turns,
    signals,
    audience: opts.audience,
    window: opts.window,
  };
}

const FEEDBACK = "#customer-feedback";
const SALES = "#sales-floor";
const ESCALATIONS = "#support-escalations";
const REQUESTS = "#product-requests";

export const discussions: Seed[] = [
  thread(
    "lost-deal-spam",
    SALES,
    [
      [
        "internal",
        "lost the deal with the logistics prospect. they ran a placement test during trial, 60% spam. said 'if the trial goes to spam, the paid version will too'",
      ],
      ["internal", "ouch. third one this month citing spam"],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "they ran a placement test during trial, 60% spam. said 'if the trial goes to spam, the paid version will too'",
        { severity: "high" },
      ),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  thread(
    "spam-pattern",
    ESCALATIONS,
    [
      [
        "internal",
        "Seeing a wave of spam complaints since the Gmail sender rules changed. 9 tickets this week, all small teams sending from their main domain.",
      ],
      [
        "internal",
        "Can we push the 'use a separate domain' advice into onboarding? We keep explaining it after the damage is done.",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Seeing a wave of spam complaints since the Gmail sender rules changed.",
        { severity: "high" },
      ),
      signal(
        channels,
        ["emails-in-spam", "slow-first-setup"],
        "Can we push the 'use a separate domain' advice into onboarding? We keep explaining it after the damage is done.",
        { flags: ["feature_request"] },
      ),
    ],
    { window: { after: "2026-07-15" } },
  ),
  thread(
    "spam-churn-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Customer call: 'we're paying for a tool that sends our emails to spam'. Renewal in 3 weeks, at risk.",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "'we're paying for a tool that sends our emails to spam'. Renewal in 3 weeks, at risk.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  thread(
    "spam-warmup-request",
    REQUESTS,
    [
      [
        "internal",
        "Warm-up request again, from 2 prospects today. Both chose a competitor that has it built in.",
      ],
      ["internal", "+1, heard the same on my calls"],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Warm-up request again, from 2 prospects today. Both chose a competitor that has it built in.",
        { flags: ["feature_request"], severity: "high" },
      ),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  thread(
    "spam-nov",
    ESCALATIONS,
    [
      ["internal", "Spam escalations are now the biggest category in my queue. More than billing."],
      [
        "internal",
        "Customer quote from today: 'I don't care about features anymore, I just need my emails delivered'",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "'I don't care about features anymore, I just need my emails delivered'",
        { severity: "high" },
      ),
    ],
    { window: { after: "2026-11-01" } },
  ),
  thread(
    "spam-fr-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Retour client FR : 'la moitié de nos mails arrivent en spam, on hésite à continuer'",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "'la moitié de nos mails arrivent en spam, on hésite à continuer'",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { lang: "fr", audience: AT_RISK_STARTUP },
  ),
  thread(
    "disconnect-escalation",
    ESCALATIONS,
    [
      ["internal", "Outlook disconnects again. 6 customers this morning. Same error as last week."],
      ["internal", "eng says the token refresh fix ships next sprint"],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "Outlook disconnects again. 6 customers this morning. Same error as last week.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  thread(
    "disconnect-relay",
    FEEDBACK,
    [
      [
        "internal",
        "From an account call: 'we spend the first 10 minutes of every day reconnecting mailboxes'",
      ],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "'we spend the first 10 minutes of every day reconnecting mailboxes'",
        { flags: ["bug"] },
      ),
    ],
  ),
  thread(
    "disconnect-sales",
    SALES,
    [
      [
        "internal",
        "prospect asked straight up if we have the disconnect problem their current tool has. said we're fixing it. not great",
      ],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "prospect asked straight up if we have the disconnect problem their current tool has.",
        { sentiment: "neutral" },
      ),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  thread(
    "linkedin-ban-wave",
    ESCALATIONS,
    [
      [
        "internal",
        "3 customers with LinkedIn restrictions this week. All were sending 30+ invites a day.",
      ],
      ["internal", "Should our defaults be lower? One of them said 'your defaults got me banned'"],
    ],
    [
      signal(channels, "linkedin-restricted", "'your defaults got me banned'", {
        severity: "high",
      }),
    ],
  ),
  thread(
    "linkedin-skip-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Customer frustrated that LinkedIn steps need the browser open. Quote: 'I'm not going to leave my laptop on all weekend for your tool'",
      ],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "'I'm not going to leave my laptop on all weekend for your tool'",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  thread(
    "linkedin-voice-request",
    REQUESTS,
    [
      [
        "internal",
        "Request: LinkedIn voice notes as a step. Two customers asked this week, they say voice gets much better replies.",
      ],
    ],
    [
      signal(
        channels,
        "uncategorized",
        "LinkedIn voice notes as a step. Two customers asked this week, they say voice gets much better replies.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  thread(
    "ai-feedback-1",
    FEEDBACK,
    [
      [
        "internal",
        "AI writer feedback from 3 calls today, same theme: 'sounds like every other AI email'. People like the speed, not the voice.",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "'sounds like every other AI email'. People like the speed, not the voice.",
        { sentiment: "mixed" },
      ),
    ],
  ),
  thread(
    "ai-hallucination",
    ESCALATIONS,
    [
      [
        "internal",
        "Escalation: AI writer invented a partnership between the prospect and a competitor. Customer caught it after sending. Very upset.",
      ],
      ["internal", "flagging to the AI team now"],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "AI writer invented a partnership between the prospect and a competitor. Customer caught it after sending.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  thread(
    "ai-sales-win",
    SALES,
    [
      [
        "internal",
        "closed a 6 seat deal, the AI writer demo did it. CEO said 'my team will actually send follow-ups now'",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "CEO said 'my team will actually send follow-ups now'",
        { sentiment: "positive", severity: "low" },
      ),
    ],
    { audience: { lifecycle: ["active"] } },
  ),
  thread(
    "ai-language-request",
    REQUESTS,
    [
      [
        "internal",
        "AI writer should detect the prospect's language. German customers keep getting English drafts and switching manually.",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "German customers keep getting English drafts and switching manually.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  thread(
    "ai-churn-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Churn reason on exit form: 'AI emails hurt our reply rate, went back to writing by hand, don't need the plan anymore'",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "'AI emails hurt our reply rate, went back to writing by hand, don't need the plan anymore'",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: { segment: "startup", lifecycle: ["churned"] } },
  ),
  thread(
    "data-quality-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Customer sent a list of 50 contacts where 12 had left their company. Asking for credits back and 'a database that's actually up to date'",
      ],
    ],
    [
      signal(prospects, "bouncing-emails", "'a database that's actually up to date'", {
        severity: "high",
      }),
    ],
  ),
  thread(
    "coverage-sales",
    SALES,
    [
      [
        "internal",
        "Lost a Spanish prospect, our coverage in Spain is too thin for their niche (hotels). They tested 3 searches and left.",
      ],
    ],
    [
      signal(
        prospects,
        "missing-contacts",
        "our coverage in Spain is too thin for their niche (hotels). They tested 3 searches and left.",
        { severity: "medium" },
      ),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  thread(
    "coverage-nl",
    FEEDBACK,
    [
      [
        "internal",
        "Klant zegt: 'in jullie database vind ik geen enkele tandartspraktijk in Vlaanderen'. Klopt, die niche dekken we slecht.",
      ],
    ],
    [
      signal(
        prospects,
        "missing-contacts",
        "'in jullie database vind ik geen enkele tandartspraktijk in Vlaanderen'",
        { severity: "low" },
      ),
    ],
    { lang: "nl" },
  ),
  thread(
    "duplicates-escalation",
    ESCALATIONS,
    [
      [
        "internal",
        "Customer contacted the same CFO twice from two reps. CFO replied to both: 'please get your act together'. Customer wants dedup across users.",
      ],
    ],
    [
      signal(
        sequences,
        ["duplicate-contacts", "team-sharing"],
        "Customer contacted the same CFO twice from two reps.",
        { severity: "high" },
      ),
      signal(sequences, "duplicate-contacts", "Customer wants dedup across users.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  thread(
    "reply-detection-bug",
    ESCALATIONS,
    [
      [
        "internal",
        "Bug: replies from shared inboxes (sales@...) aren't matched, sequences keep going. 4 customers affected.",
      ],
    ],
    [
      signal(
        sequences,
        "replies-not-detected",
        "replies from shared inboxes (sales@...) aren't matched, sequences keep going.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  thread(
    "variables-escalation",
    ESCALATIONS,
    [
      [
        "internal",
        "Another 'Hi {first_name}' incident. Raw variable went out to 200 contacts. Customer asked for a preview step before launch.",
      ],
    ],
    [
      signal(messaging, "variables-break", "Raw variable went out to 200 contacts.", {
        flags: ["bug"],
        severity: "high",
      }),
      signal(messaging, "variables-break", "Customer asked for a preview step before launch.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  thread(
    "optout-legal",
    FEEDBACK,
    [
      [
        "internal",
        "Mid-market prospect's legal team wants proof that unsubscribes are honored within 24h. We don't have a report for that.",
      ],
    ],
    [
      signal(
        sequences,
        "opt-out-handling",
        "legal team wants proof that unsubscribes are honored within 24h. We don't have a report for that.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: { segment: "mid_market" } },
  ),
  thread(
    "crm-sync-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Ops lead at a customer: 'every Monday I clean up what your sync broke over the weekend'. Mostly duplicates and wrong owners.",
      ],
    ],
    [
      signal(
        integrations,
        ["crm-sync-gaps", "duplicate-contacts"],
        "'every Monday I clean up what your sync broke over the weekend'",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  thread(
    "crm-request",
    REQUESTS,
    [
      [
        "internal",
        "Top request in my calls this month: custom field mapping for the CRM. Heard it 5 times.",
      ],
    ],
    [
      signal(integrations, "crm-sync-gaps", "custom field mapping for the CRM. Heard it 5 times.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  thread(
    "reporting-request",
    REQUESTS,
    [
      [
        "internal",
        "Managers keep asking for a team dashboard: meetings booked per rep per week. They export to spreadsheets today.",
      ],
    ],
    [
      signal(
        sequences,
        ["unclear-results", "team-sharing"],
        "Managers keep asking for a team dashboard: meetings booked per rep per week.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  thread(
    "invoice-escalation",
    ESCALATIONS,
    [
      [
        "internal",
        "Angry customer: annual renewal charged, they swear they cancelled. Cancel flow didn't send a confirmation email. Refund approved.",
      ],
    ],
    [
      signal(
        billing,
        ["unexpected-invoice", "hard-to-cancel"],
        "annual renewal charged, they swear they cancelled. Cancel flow didn't send a confirmation email.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  thread(
    "invoice-seats",
    FEEDBACK,
    [
      [
        "internal",
        "Recurring confusion: invited users count as seats the moment they accept. Customers see a higher invoice and open a ticket.",
      ],
    ],
    [
      signal(
        billing,
        ["unexpected-invoice", "team-sharing"],
        "invited users count as seats the moment they accept. Customers see a higher invoice and open a ticket.",
      ),
    ],
  ),
  thread(
    "price-sales",
    SALES,
    [
      [
        "internal",
        "Founders keep saying Starter is too expensive for one person. Lost 4 trials to cheaper tools this month.",
      ],
      ["internal", "same. a solo plan would close a lot of these"],
    ],
    [
      signal(
        billing,
        "price-small-teams",
        "Founders keep saying Starter is too expensive for one person. Lost 4 trials to cheaper tools this month.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: { segment: "startup", lifecycle: ["trial"] } },
  ),
  thread(
    "cancel-flow",
    FEEDBACK,
    [
      [
        "internal",
        "Customer posted a review saying our cancel flow is a 'dark pattern'. They needed 3 emails to cancel.",
      ],
    ],
    [
      signal(
        billing,
        "hard-to-cancel",
        "our cancel flow is a 'dark pattern'. They needed 3 emails to cancel.",
        { severity: "high" },
      ),
    ],
    { audience: { lifecycle: ["churned"] } },
  ),
  thread(
    "credits-confusion",
    FEEDBACK,
    [
      [
        "internal",
        "Credits again. Customer thought 'enrich list' was free because 'search' is. Burned 800 credits on day one.",
      ],
    ],
    [
      signal(
        prospects,
        "credits-run-out",
        "Customer thought 'enrich list' was free because 'search' is. Burned 800 credits on day one.",
        { severity: "high" },
      ),
    ],
  ),
  thread(
    "slow-relay",
    ESCALATIONS,
    [
      [
        "internal",
        "Several customers say the app is slow today, contacts page and inbox mostly. Status page says all green, which doesn't help.",
      ],
    ],
    [
      signal(prospects, "slow-pages", "the app is slow today, contacts page and inbox mostly.", {
        flags: ["bug"],
      }),
    ],
  ),
  thread(
    "slow-sales",
    SALES,
    [
      [
        "internal",
        "Demo froze twice in front of a prospect today. Sequence page with 3000 contacts. Embarrassing.",
      ],
    ],
    [
      signal(
        sequences,
        "slow-pages",
        "Demo froze twice in front of a prospect today. Sequence page with 3000 contacts.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  thread(
    "onboarding-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Trial users who don't connect a mailbox on day one almost never convert. Most get stuck at the admin approval screen.",
      ],
    ],
    [
      signal(channels, "slow-first-setup", "Most get stuck at the admin approval screen.", {
        severity: "medium",
      }),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  thread(
    "support-praise",
    FEEDBACK,
    [
      [
        "internal",
        "Nice one: customer wrote 'your support is the reason we renewed'. Sharing for the team",
      ],
    ],
    [
      signal(billing, "support-experience", "'your support is the reason we renewed'", {
        sentiment: "positive",
        severity: "low",
      }),
    ],
    { audience: { lifecycle: ["active"] } },
  ),
  thread(
    "support-wait",
    ESCALATIONS,
    [
      [
        "internal",
        "Response times over 48h this week. Two customers mentioned it on calls: 'support used to be your strength'",
      ],
    ],
    [
      signal(billing, "support-experience", "'support used to be your strength'", {
        severity: "medium",
      }),
    ],
  ),
  thread(
    "de-relay",
    FEEDBACK,
    [
      [
        "internal",
        "Kunde aus Wien: 'Die LinkedIn-Schritte werden ständig übersprungen, das macht die ganze Sequenz kaputt.'",
      ],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "'Die LinkedIn-Schritte werden ständig übersprungen, das macht die ganze Sequenz kaputt.'",
        { flags: ["bug"] },
      ),
    ],
    { lang: "de" },
  ),
  thread(
    "gifts-request",
    REQUESTS,
    [
      [
        "internal",
        "Odd one: customer wants to send physical gifts as a sequence step. Probably niche, logging it.",
      ],
    ],
    [
      signal(
        sequences,
        "uncategorized",
        "customer wants to send physical gifts as a sequence step.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
];
