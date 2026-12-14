/**
 * Sales and account calls: transcript excerpts with several signals each.
 * Written from scratch for a fictional company. No real customer text.
 */
import { AREA, AT_RISK_STARTUP, signal, type Seed } from "./types.js";

const { prospects, sequences, messaging, channels, integrations, billing } = AREA;

type CallOptions = Partial<Pick<Seed, "lang" | "audience" | "window">>;

function call(
  key: string,
  title: string,
  turns: Seed["turns"],
  signals: Seed["signals"],
  opts: CallOptions = {},
): Seed {
  return {
    key,
    source: "call",
    title,
    lang: opts.lang ?? "en",
    turns,
    signals,
    audience: opts.audience,
    window: opts.window,
  };
}

const TRIAL = { lifecycle: ["trial"] } as const;
const ACTIVE = { lifecycle: ["active"] } as const;

export const calls: Seed[] = [
  call(
    "discovery-saas-startup",
    "Discovery call",
    [
      ["staff", "So tell me how you do outbound today."],
      [
        "customer",
        "Honestly it's a mess. We have a spreadsheet of leads, we send from Gmail by hand, and follow-ups depend on who remembers.",
      ],
      ["staff", "And what made you look at tools now?"],
      [
        "customer",
        "We hired two SDRs. I can't have them copy-pasting all day. The thing I worry about most is spam. A friend's startup burned their main domain with another tool.",
      ],
      [
        "staff",
        "That's a common worry. We recommend a separate sending domain and low daily volumes.",
      ],
      [
        "customer",
        "Okay. And price matters, we're 8 people. If it's more than a hundred per seat it's a hard sell to my co-founder.",
      ],
    ],
    [
      signal(
        sequences,
        "slow-first-setup",
        "We have a spreadsheet of leads, we send from Gmail by hand, and follow-ups depend on who remembers.",
        { sentiment: "neutral", severity: "low" },
      ),
      signal(
        channels,
        "emails-in-spam",
        "The thing I worry about most is spam. A friend's startup burned their main domain with another tool.",
        { severity: "medium" },
      ),
      signal(
        billing,
        "price-small-teams",
        "we're 8 people. If it's more than a hundred per seat it's a hard sell to my co-founder.",
        { severity: "medium" },
      ),
    ],
    { audience: TRIAL },
  ),
  call(
    "demo-agency-crm",
    "Product demo",
    [
      ["staff", "Here you see the sequence builder. You drag steps in, email or LinkedIn."],
      [
        "customer",
        "Looks clean. Big question for us: does it sync with our CRM both ways? Our last tool only pushed, never pulled, and the data drifted apart.",
      ],
      ["staff", "Two-way sync for contacts and activity, yes."],
      ["customer", "Custom fields too? We track 'campaign source' on every contact."],
      ["staff", "Custom fields are coming in Q1. Standard fields today."],
      ["customer", "Hm. That's a blocker for our ops team, to be honest."],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "Our last tool only pushed, never pulled, and the data drifted apart.",
        { sentiment: "neutral", severity: "medium" },
      ),
      signal(integrations, "crm-sync-gaps", "That's a blocker for our ops team, to be honest.", {
        flags: ["feature_request"],
        severity: "high",
      }),
    ],
    { audience: TRIAL },
  ),
  call(
    "renewal-at-risk-spam",
    "Renewal check-in",
    [
      ["staff", "Your renewal is next month. How is it going?"],
      [
        "customer",
        "Not great. Since the summer our reply rate halved. We think most emails go to spam.",
      ],
      ["staff", "Did you run the placement test?"],
      [
        "customer",
        "Yes, 70% spam at Gmail. We followed your guide, set up the DNS, lowered volumes. Still bad. My boss is asking why we pay for this.",
      ],
      ["staff", "Let me get our deliverability specialist on a call this week."],
      ["customer", "Please do, because right now we're not renewing."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Since the summer our reply rate halved. We think most emails go to spam.",
        { severity: "high" },
      ),
      signal(
        channels,
        ["emails-in-spam", "price-small-teams"],
        "We followed your guide, set up the DNS, lowered volumes. Still bad. My boss is asking why we pay for this.",
        { severity: "high" },
      ),
      signal(channels, "emails-in-spam", "right now we're not renewing.", {
        flags: ["churn_signal"],
        severity: "high",
      }),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  call(
    "renewal-happy",
    "Renewal check-in",
    [
      ["staff", "Anything you'd like us to improve before you renew?"],
      [
        "customer",
        "Mostly we're happy. The LinkedIn steps changed how we prospect, we book more meetings from LinkedIn than email now.",
      ],
      ["staff", "Great to hear."],
      [
        "customer",
        "One thing: reporting. I need to show my CEO which sequence brings pipeline. Right now I export to a spreadsheet every Friday.",
      ],
      [
        "customer",
        "And a manager view. I'm admin just so I can see my team's stats, which isn't ideal.",
      ],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "The LinkedIn steps changed how we prospect, we book more meetings from LinkedIn than email now.",
        { sentiment: "positive", severity: "low" },
      ),
      signal(
        sequences,
        "unclear-results",
        "I need to show my CEO which sequence brings pipeline. Right now I export to a spreadsheet every Friday.",
        { flags: ["feature_request"] },
      ),
      signal(
        billing,
        "team-sharing",
        "I'm admin just so I can see my team's stats, which isn't ideal.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
    { audience: ACTIVE },
  ),
  call(
    "discovery-data-heavy",
    "Discovery call",
    [
      ["staff", "Which markets do you target?"],
      ["customer", "Manufacturing in Germany and Austria, mid-size. 200 to 1000 employees."],
      ["staff", "Our DACH coverage is solid for that size."],
      [
        "customer",
        "We tested two databases already. Both had maybe 60% valid emails. If yours is the same, we don't need it.",
      ],
      ["staff", "We verify emails every 90 days, and you only pay for verified ones."],
      ["customer", "Then show me a sample of 100 from my market and we'll check them ourselves."],
    ],
    [
      signal(
        prospects,
        "bouncing-emails",
        "We tested two databases already. Both had maybe 60% valid emails. If yours is the same, we don't need it.",
        { severity: "high" },
      ),
      signal(
        prospects,
        "missing-contacts",
        "Then show me a sample of 100 from my market and we'll check them ourselves.",
        { sentiment: "neutral", severity: "low" },
      ),
    ],
    { audience: TRIAL },
  ),
  call(
    "ai-writer-feedback",
    "Account call",
    [
      ["staff", "You've been using the AI writer for a month. Thoughts?"],
      [
        "customer",
        "Mixed. For the first email it's decent. For follow-ups it repeats the first email in different words, which prospects notice.",
      ],
      [
        "customer",
        "Also it doesn't know our product. It writes about 'streamlining workflows' and we sell forklifts.",
      ],
      ["staff", "You can add a product description in the writer settings."],
      ["customer", "I didn't know that. That should be part of setup, not hidden."],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "For follow-ups it repeats the first email in different words, which prospects notice.",
        { sentiment: "mixed" },
      ),
      signal(
        messaging,
        "ai-drafts-generic",
        "It writes about 'streamlining workflows' and we sell forklifts.",
      ),
      signal(
        messaging,
        ["slow-first-setup", "ai-drafts-generic"],
        "That should be part of setup, not hidden.",
        { severity: "low" },
      ),
    ],
    { audience: ACTIVE },
  ),
  call(
    "ai-writer-praise",
    "Account call",
    [
      ["staff", "How is the team finding the AI writer?"],
      [
        "customer",
        "The juniors love it. They used to stare at a blank page. Now they edit a draft and send.",
      ],
      [
        "customer",
        "My only ask: let me save our own examples so it learns our style. Right now every draft starts from zero.",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "They used to stare at a blank page. Now they edit a draft and send.",
        { sentiment: "positive", severity: "low" },
      ),
      signal(
        messaging,
        "ai-drafts-generic",
        "let me save our own examples so it learns our style. Right now every draft starts from zero.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: ACTIVE },
  ),
  call(
    "churn-exit-price",
    "Cancellation call",
    [
      ["staff", "I saw your cancellation request. Can I ask why?"],
      [
        "customer",
        "Budget. We're a small team and we cut every tool that isn't core. Outbound isn't working well enough to justify it.",
      ],
      ["staff", "Is it the results or the price?"],
      [
        "customer",
        "Both, really. Too many emails in spam, and the price went up at renewal. A cheaper tool that only sends is enough for us now.",
      ],
    ],
    [
      signal(
        billing,
        "price-small-teams",
        "We're a small team and we cut every tool that isn't core. Outbound isn't working well enough to justify it.",
        { flags: ["churn_signal"], severity: "high" },
      ),
      signal(
        channels,
        ["emails-in-spam", "price-small-teams"],
        "Too many emails in spam, and the price went up at renewal. A cheaper tool that only sends is enough for us now.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  call(
    "churn-exit-linkedin",
    "Cancellation call",
    [
      ["staff", "What would have made you stay?"],
      [
        "customer",
        "Two of us got LinkedIn restrictions in the same month. That's our main channel. We can't take that risk again.",
      ],
      ["customer", "The tool should have slowed down by itself when LinkedIn started warning us."],
    ],
    [
      signal(
        channels,
        "linkedin-restricted",
        "Two of us got LinkedIn restrictions in the same month. That's our main channel. We can't take that risk again.",
        { flags: ["churn_signal"], severity: "high" },
      ),
      signal(
        channels,
        "linkedin-restricted",
        "The tool should have slowed down by itself when LinkedIn started warning us.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  call(
    "demo-enterprise-security",
    "Product demo",
    [
      [
        "customer",
        "Before we go further: where is the data stored, and can we get single sign-on?",
      ],
      ["staff", "Data is stored in the EU. SSO is on the Scale plan."],
      [
        "customer",
        "Okay. And permissions. Our SDRs shouldn't be able to export the whole database.",
      ],
      ["staff", "Today members can export. Granular roles are on the roadmap."],
      ["customer", "That's important for us. Our security team will ask."],
    ],
    [
      signal(billing, "team-sharing", "Our SDRs shouldn't be able to export the whole database.", {
        flags: ["feature_request"],
      }),
      signal(billing, "team-sharing", "That's important for us. Our security team will ask.", {
        sentiment: "neutral",
        severity: "medium",
      }),
    ],
    { audience: { segment: "mid_market", lifecycle: ["trial"] } },
  ),
  call(
    "onboarding-call",
    "Onboarding call",
    [
      ["staff", "Let's connect your mailbox first."],
      ["customer", "I tried yesterday, it asked for admin approval and I'm not admin. I gave up."],
      ["staff", "Your IT admin needs to approve once. I'll send them the link."],
      [
        "customer",
        "Then the import. My CSV has first and last name in one column, is that a problem?",
      ],
      [
        "staff",
        "Yes, you'll need to split it, otherwise first-name variables will show the full name.",
      ],
      ["customer", "Would be nice if the import split it for me."],
    ],
    [
      signal(
        channels,
        ["slow-first-setup", "mailbox-disconnects"],
        "it asked for admin approval and I'm not admin. I gave up.",
        { severity: "medium" },
      ),
      signal(
        prospects,
        ["variables-break", "slow-first-setup"],
        "Would be nice if the import split it for me.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
    { audience: TRIAL },
  ),
  call(
    "account-crm-pain",
    "Quarterly review",
    [
      ["staff", "What's your biggest pain right now?"],
      [
        "customer",
        "CRM sync. Every week something is off. Last week, 40 replies didn't log to the CRM so the reps didn't follow up.",
      ],
      [
        "customer",
        "And when something fails, I only see a red icon. No reason, no list of what failed.",
      ],
      ["staff", "I'll ask the team for a sync log export."],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "Last week, 40 replies didn't log to the CRM so the reps didn't follow up.",
        { flags: ["bug"], severity: "high" },
      ),
      signal(
        integrations,
        "crm-sync-gaps",
        "when something fails, I only see a red icon. No reason, no list of what failed.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: ACTIVE },
  ),
  call(
    "discovery-fr",
    "Appel découverte",
    [
      ["staff", "Vous utilisez quel outil aujourd'hui ?"],
      [
        "customer",
        "Un concurrent, mais nos boîtes mail se déconnectent tout le temps. On perd des journées d'envoi.",
      ],
      ["staff", "Chez nous, la connexion est stable depuis notre mise à jour de septembre."],
      ["customer", "Et la base de données, elle couvre bien la France ? Les PME surtout."],
      ["staff", "Oui, la France est bien couverte."],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "nos boîtes mail se déconnectent tout le temps. On perd des journées d'envoi.",
        { sentiment: "neutral", severity: "medium" },
      ),
      signal(
        prospects,
        "missing-contacts",
        "Et la base de données, elle couvre bien la France ? Les PME surtout.",
        { sentiment: "neutral", severity: "low" },
      ),
    ],
    { lang: "fr", audience: TRIAL, window: { after: "2026-09-20" } },
  ),
  call(
    "discovery-nl",
    "Kennismakingsgesprek",
    [
      ["staff", "Wat is jullie grootste uitdaging met outbound?"],
      ["customer", "We krijgen bijna geen antwoorden. Volgens mij komen onze mails in de spam."],
      ["customer", "En we willen LinkedIn en e-mail in één flow, nu doen we dat in twee tools."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "We krijgen bijna geen antwoorden. Volgens mij komen onze mails in de spam.",
        { severity: "medium" },
      ),
      signal(
        sequences,
        "linkedin-steps-skipped",
        "we willen LinkedIn en e-mail in één flow, nu doen we dat in twee tools.",
        { sentiment: "neutral", severity: "low" },
      ),
    ],
    { lang: "nl", audience: TRIAL },
  ),
  call(
    "account-de-invoices",
    "Kundengespräch",
    [
      ["staff", "Wie läuft es mit dem Tool?"],
      [
        "customer",
        "Gut, aber die Rechnungen sind ein Chaos. Jeden Monat ein anderer Betrag, und niemand versteht warum.",
      ],
      ["customer", "Unsere Buchhaltung will eine Rechnung pro Monat, nicht drei für Nachkäufe."],
    ],
    [
      signal(
        billing,
        "unexpected-invoice",
        "die Rechnungen sind ein Chaos. Jeden Monat ein anderer Betrag, und niemand versteht warum.",
      ),
      signal(
        billing,
        "unexpected-invoice",
        "Unsere Buchhaltung will eine Rechnung pro Monat, nicht drei für Nachkäufe.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
    { lang: "de", audience: ACTIVE },
  ),
  call(
    "account-es-reply",
    "Llamada de seguimiento",
    [
      ["staff", "¿Cómo va el equipo con las secuencias?"],
      [
        "customer",
        "Bien, pero varias personas recibieron un seguimiento después de responder. Nos da mala imagen.",
      ],
    ],
    [
      signal(
        sequences,
        "replies-not-detected",
        "varias personas recibieron un seguimiento después de responder. Nos da mala imagen.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
    { lang: "es", audience: ACTIVE },
  ),
  call(
    "upsell-scale",
    "Expansion call",
    [
      ["staff", "You're at 9 seats. Scale would give you rotation, SSO and unlimited AI drafts."],
      ["customer", "The jump from Growth to Scale is huge. We'd use maybe one of those features."],
      ["customer", "If we could buy mailbox rotation as an add-on, we'd do it tomorrow."],
    ],
    [
      signal(
        billing,
        "price-small-teams",
        "The jump from Growth to Scale is huge. We'd use maybe one of those features.",
      ),
      signal(
        billing,
        ["price-small-teams", "emails-in-spam"],
        "If we could buy mailbox rotation as an add-on, we'd do it tomorrow.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: ACTIVE },
  ),
  call(
    "discovery-replies",
    "Discovery call",
    [
      [
        "customer",
        "Our current tool keeps sending follow-ups after people reply from their phone. Different email alias, so it isn't detected.",
      ],
      [
        "customer",
        "We had a prospect reply 'stop emailing me' and get two more. That's the reason we're looking.",
      ],
      ["staff", "We match replies on the thread, not only the address, so aliases are covered."],
    ],
    [
      signal(
        sequences,
        "replies-not-detected",
        "Our current tool keeps sending follow-ups after people reply from their phone. Different email alias, so it isn't detected.",
        { sentiment: "neutral" },
      ),
      signal(
        sequences,
        ["replies-not-detected", "opt-out-handling"],
        "We had a prospect reply 'stop emailing me' and get two more. That's the reason we're looking.",
        { sentiment: "neutral", severity: "high" },
      ),
    ],
    { audience: TRIAL },
  ),
  call(
    "qbr-reporting",
    "Quarterly review",
    [
      ["staff", "Anything about reporting?"],
      [
        "customer",
        "Open rates are useless since Apple's privacy change. I need replies and meetings per step, not opens.",
      ],
      ["customer", "And export to our BI tool. A CSV per week isn't a strategy."],
    ],
    [
      signal(
        sequences,
        "unclear-results",
        "Open rates are useless since Apple's privacy change. I need replies and meetings per step, not opens.",
        { flags: ["feature_request"] },
      ),
      signal(
        integrations,
        "unclear-results",
        "export to our BI tool. A CSV per week isn't a strategy.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
    { audience: ACTIVE, window: { after: "2026-07-01" } },
  ),
  call(
    "trial-end-credits",
    "Trial follow-up",
    [
      ["staff", "Your trial ends Friday. How did it go?"],
      [
        "customer",
        "The sequences are good. But I used all trial credits in two days just testing searches. I couldn't really try the data.",
      ],
      [
        "customer",
        "And the paid plan's credits seem low for us. 1000 a month is maybe two campaigns.",
      ],
    ],
    [
      signal(
        prospects,
        "credits-run-out",
        "I used all trial credits in two days just testing searches. I couldn't really try the data.",
      ),
      signal(
        billing,
        ["credits-run-out", "price-small-teams"],
        "1000 a month is maybe two campaigns.",
        { severity: "medium" },
      ),
    ],
    { audience: TRIAL },
  ),
  call(
    "account-opt-out",
    "Account call",
    [
      [
        "customer",
        "Our new DPO asked how we handle opt-outs across tools. If someone unsubscribes here, it doesn't reach our CRM or newsletter tool.",
      ],
      ["customer", "We need one do-not-contact list that syncs everywhere."],
    ],
    [
      signal(
        integrations,
        ["opt-out-handling", "crm-sync-gaps"],
        "If someone unsubscribes here, it doesn't reach our CRM or newsletter tool.",
        { severity: "high" },
      ),
      signal(
        integrations,
        "opt-out-handling",
        "We need one do-not-contact list that syncs everywhere.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: { segment: "mid_market", lifecycle: ["active"] } },
  ),
  call(
    "account-slow",
    "Account call",
    [
      [
        "customer",
        "The app has gotten slower. Every page is a little wait. My reps complain daily.",
      ],
      [
        "customer",
        "Especially sequences with many contacts. Opening one with 5000 people takes forever.",
      ],
    ],
    [
      signal(
        sequences,
        "slow-pages",
        "The app has gotten slower. Every page is a little wait. My reps complain daily.",
      ),
      signal(sequences, "slow-pages", "Opening one with 5000 people takes forever.", {
        flags: ["bug"],
      }),
    ],
    { audience: ACTIVE },
  ),
  call(
    "discovery-mid-market",
    "Discovery call",
    [
      [
        "customer",
        "We have 25 reps. Main problem: two reps contacting the same account. It looks unprofessional.",
      ],
      ["customer", "And we need territory rules. Belgium for this rep, Netherlands for that one."],
    ],
    [
      signal(
        sequences,
        ["team-sharing", "duplicate-contacts"],
        "Main problem: two reps contacting the same account. It looks unprofessional.",
        { sentiment: "neutral", severity: "medium" },
      ),
      signal(
        sequences,
        "team-sharing",
        "we need territory rules. Belgium for this rep, Netherlands for that one.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: { segment: "mid_market", lifecycle: ["trial"] } },
  ),
  call(
    "ai-new-feature-launch",
    "Account call",
    [
      ["staff", "Have you tried the new AI writer?"],
      [
        "customer",
        "Once. It wrote a nice email, but in a voice nobody on our team has. Very American and very excited.",
      ],
      ["customer", "We sell to Belgian accountants. They want short and polite, not 'Hey there!'."],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "It wrote a nice email, but in a voice nobody on our team has. Very American and very excited.",
        { sentiment: "mixed" },
      ),
      signal(
        messaging,
        "ai-drafts-generic",
        "We sell to Belgian accountants. They want short and polite, not 'Hey there!'.",
        { severity: "low" },
      ),
    ],
    { audience: ACTIVE, window: { before: "2026-09-15" } },
  ),
  call(
    "winback",
    "Win-back call",
    [
      ["staff", "You left us in the spring. What would bring you back?"],
      ["customer", "The disconnects. We left because our mailboxes dropped every week."],
      ["staff", "That was fixed in September."],
      ["customer", "Good to know. And if the price for small teams changed, we'd look again."],
    ],
    [
      signal(channels, "mailbox-disconnects", "We left because our mailboxes dropped every week.", {
        flags: ["churn_signal"],
        severity: "high",
      }),
      signal(
        billing,
        "price-small-teams",
        "if the price for small teams changed, we'd look again.",
        { sentiment: "neutral" },
      ),
    ],
    { audience: { segment: "startup", lifecycle: ["churned"] }, window: { after: "2026-10-01" } },
  ),
  call(
    "account-positive",
    "Quarterly review",
    [
      [
        "customer",
        "Honestly, this quarter was our best. The team runs 12 sequences and the CRM is finally clean.",
      ],
      [
        "customer",
        "Only wish: a way to pause a sequence for one contact when they're in an active deal.",
      ],
    ],
    [
      signal(
        sequences,
        "crm-sync-gaps",
        "The team runs 12 sequences and the CRM is finally clean.",
        { sentiment: "positive", severity: "low" },
      ),
      signal(
        sequences,
        ["replies-not-detected", "crm-sync-gaps"],
        "a way to pause a sequence for one contact when they're in an active deal.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
    { audience: ACTIVE },
  ),
  call(
    "demo-linkedin-safety",
    "Product demo",
    [
      ["customer", "How do you keep LinkedIn accounts safe? I've read horror stories."],
      ["staff", "We cap daily actions and spread them out like a human would."],
      ["customer", "Can I set my own caps? I want to be more careful than your defaults."],
    ],
    [
      signal(
        channels,
        "linkedin-restricted",
        "How do you keep LinkedIn accounts safe? I've read horror stories.",
        { sentiment: "neutral", severity: "medium" },
      ),
      signal(
        channels,
        "linkedin-restricted",
        "Can I set my own caps? I want to be more careful than your defaults.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
    { audience: TRIAL },
  ),
  call(
    "account-spam-late",
    "Account call",
    [
      [
        "customer",
        "Deliverability is our number one problem now. More than data, more than anything.",
      ],
      ["customer", "We'd pay extra for a proper inbox placement report per mailbox, every week."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Deliverability is our number one problem now. More than data, more than anything.",
        { severity: "high" },
      ),
      signal(
        channels,
        "emails-in-spam",
        "We'd pay extra for a proper inbox placement report per mailbox, every week.",
        { flags: ["feature_request"] },
      ),
    ],
    { audience: ACTIVE, window: { after: "2026-10-01" } },
  ),
  call(
    "account-spam-late-2",
    "Quarterly review",
    [
      [
        "customer",
        "Since October, Outlook recipients basically never see our emails. Gmail is a bit better.",
      ],
      [
        "customer",
        "My reps are losing faith in outbound. If this continues, we'll cut the budget next year.",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Since October, Outlook recipients basically never see our emails.",
        { severity: "high" },
      ),
      signal(channels, "emails-in-spam", "If this continues, we'll cut the budget next year.", {
        flags: ["churn_signal"],
        severity: "high",
      }),
    ],
    { audience: AT_RISK_STARTUP, window: { after: "2026-10-20" } },
  ),
  call(
    "discovery-duplicates",
    "Discovery call",
    [
      [
        "customer",
        "We import lists from events. Same people come back every event. I need the tool to recognize them and not email twice.",
      ],
    ],
    [
      signal(
        prospects,
        "duplicate-contacts",
        "Same people come back every event. I need the tool to recognize them and not email twice.",
        { flags: ["feature_request"], sentiment: "neutral" },
      ),
    ],
    { audience: TRIAL },
  ),
];
