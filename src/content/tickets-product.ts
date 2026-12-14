/**
 * Support tickets about the product itself: prospect database, sequences, messaging.
 * Written from scratch for a fictional company. No real customer text.
 */
import { AREA, AT_RISK_STARTUP, signal, type Seed } from "./types.js";

const { prospects, sequences, messaging } = AREA;

type TicketOptions = Partial<Pick<Seed, "lang" | "state" | "audience" | "window" | "staff">>;

function ticket(
  key: string,
  turns: Seed["turns"],
  signals: Seed["signals"],
  opts: TicketOptions = {},
): Seed {
  return {
    key,
    source: "ticket",
    lang: opts.lang ?? "en",
    state: opts.state ?? "closed",
    turns,
    signals,
    audience: opts.audience,
    window: opts.window,
    staff: opts.staff,
  };
}

export const productTickets: Seed[] = [
  // --- Prospect database ---------------------------------------------------
  ticket(
    "bounce-rate-fintech",
    [
      [
        "customer",
        "Hi, I exported 200 contacts from the database last week and 31 of them bounced. That's way too many, my domain is going to get burned.",
      ],
      [
        "staff",
        "Sorry about that. Can you share the list name? I'll check when those emails were last verified.",
      ],
      [
        "customer",
        "Fintech CFOs Benelux. Most bounces are people who left their company months ago.",
      ],
    ],
    [
      signal(
        prospects,
        ["bouncing-emails", "emails-in-spam"],
        "I exported 200 contacts from the database last week and 31 of them bounced. That's way too many, my domain is going to get burned.",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "outdated-titles",
    [
      [
        "customer",
        "Lots of job titles are outdated. I emailed a 'Head of Sales' who has been a CEO somewhere else for a year. Embarrassing.",
      ],
      [
        "staff",
        "Thanks for flagging it. Our data refreshes monthly, but some profiles lag. I've reported this one.",
      ],
    ],
    [
      signal(
        prospects,
        "bouncing-emails",
        "Lots of job titles are outdated. I emailed a 'Head of Sales' who has been a CEO somewhere else for a year. Embarrassing.",
      ),
    ],
  ),
  ticket(
    "bounce-credits-back",
    [
      [
        "customer",
        "if an email bounces do i get the credit back?? I paid for data that doesnt work",
      ],
      [
        "staff",
        "Not automatically today, but I've added 40 credits to your account as a goodwill gesture.",
      ],
      ["customer", "ok thanks. it should be automatic tbh"],
    ],
    [
      signal(
        prospects,
        ["bouncing-emails", "credits-run-out"],
        "if an email bounces do i get the credit back?? I paid for data that doesnt work",
      ),
      signal(prospects, "credits-run-out", "it should be automatic tbh", {
        flags: ["feature_request"],
        severity: "low",
      }),
    ],
  ),
  ticket(
    "nordics-coverage",
    [
      [
        "customer",
        "We sell to logistics companies in Sweden and Norway. Search gives me 14 results for a market where there should be hundreds.",
      ],
      [
        "staff",
        "Our Nordic coverage is thinner than Western Europe, you're right. I've passed this to the data team.",
      ],
      [
        "customer",
        "Then I can't really use the database for my main market. Is it on the roadmap?",
      ],
    ],
    [
      signal(
        prospects,
        "missing-contacts",
        "We sell to logistics companies in Sweden and Norway. Search gives me 14 results for a market where there should be hundreds.",
      ),
      signal(
        prospects,
        "missing-contacts",
        "Then I can't really use the database for my main market. Is it on the roadmap?",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "healthcare-niche",
    [
      [
        "customer",
        "Search filter for 'healthcare' returns pharma giants only. I need small clinics and dental groups. Is there a way to filter by company size AND sub-industry?",
      ],
      [
        "staff",
        "Sub-industry filters aren't available yet. You can combine industry with headcount, which may help.",
      ],
    ],
    [
      signal(
        prospects,
        "missing-contacts",
        "Search filter for 'healthcare' returns pharma giants only. I need small clinics and dental groups. Is there a way to filter by company size AND sub-industry?",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "duplicate-import",
    [
      [
        "customer",
        "I imported a CSV and now half my contacts are there twice. One person got the same email two times from two different sequences.",
      ],
      [
        "staff",
        "That happens when the email casing differs between the two lists. I've merged the duplicates for you.",
      ],
      ["customer", "Please make the import detect it. The prospect was not amused."],
    ],
    [
      signal(
        prospects,
        ["duplicate-contacts", "slow-first-setup"],
        "I imported a CSV and now half my contacts are there twice. One person got the same email two times from two different sequences.",
        { flags: ["bug"], severity: "high" },
      ),
      signal(prospects, "duplicate-contacts", "Please make the import detect it.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  ticket(
    "duplicate-company-merge",
    [
      [
        "customer",
        "Same company shows up 3 times with slightly different names (Acmeo, Acmeo BV, ACMEO). Can you merge companies?",
      ],
      ["staff", "There's no company merge yet. I've logged it as a request."],
    ],
    [
      signal(
        prospects,
        "duplicate-contacts",
        "Same company shows up 3 times with slightly different names (Acmeo, Acmeo BV, ACMEO). Can you merge companies?",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
  ),
  ticket(
    "search-fr-coverage",
    [
      [
        "customer",
        "Bonjour, la recherche ne trouve presque aucun contact dans les PME en Belgique francophone. C'est notre marché principal.",
      ],
      ["staff", "Bonjour, merci pour le retour. Je transmets à l'équipe data."],
    ],
    [
      signal(
        prospects,
        "missing-contacts",
        "la recherche ne trouve presque aucun contact dans les PME en Belgique francophone. C'est notre marché principal.",
      ),
    ],
    { lang: "fr" },
  ),
  ticket(
    "data-quality-positive",
    [
      [
        "customer",
        "Just wanted to say the new phone number field is great. Hit rate on our call blocks went up noticeably.",
      ],
      ["staff", "Love to hear it, thanks for telling us!"],
    ],
    [
      signal(
        prospects,
        "bouncing-emails",
        "Just wanted to say the new phone number field is great. Hit rate on our call blocks went up noticeably.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
  ),
  ticket(
    "search-timeout",
    [
      [
        "customer",
        "Search keeps spinning when I add more than 3 filters. After a minute it just shows nothing. Chrome, latest version.",
      ],
      ["staff", "Thanks, we can reproduce it with 4+ filters. Engineering is on it."],
    ],
    [
      signal(
        prospects,
        ["slow-pages", "missing-contacts"],
        "Search keeps spinning when I add more than 3 filters. After a minute it just shows nothing.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "export-limit",
    [
      [
        "customer",
        "Why can I only export 500 contacts at a time? I need 3000 for a campaign and doing it 6 times is silly.",
      ],
      ["staff", "The limit protects credit usage, but I understand. I'll pass it on."],
    ],
    [
      signal(
        prospects,
        "credits-run-out",
        "Why can I only export 500 contacts at a time? I need 3000 for a campaign and doing it 6 times is silly.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
  ),
  ticket(
    "bounce-churn",
    [
      [
        "customer",
        "Third month in a row with a bounce rate above 10% on your data. We're switching to another provider at renewal.",
      ],
      [
        "staff",
        "I'm sorry to hear that. Can I ask our data team to review your last lists before you decide?",
      ],
      ["customer", "You can, but my mind is pretty much made up."],
    ],
    [
      signal(
        prospects,
        "bouncing-emails",
        "Third month in a row with a bounce rate above 10% on your data. We're switching to another provider at renewal.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "search-nl",
    [
      [
        "customer",
        "Hoi, ik zoek marketingbureaus in Nederland met 10 tot 50 medewerkers maar krijg vooral freelancers. Kan dat beter?",
      ],
      [
        "staff",
        "Hoi! Probeer de filter op aantal medewerkers in combinatie met 'bedrijfstype'. Ik geef je feedback door.",
      ],
    ],
    [
      signal(
        prospects,
        "missing-contacts",
        "ik zoek marketingbureaus in Nederland met 10 tot 50 medewerkers maar krijg vooral freelancers.",
        { severity: "low" },
      ),
    ],
    { lang: "nl" },
  ),
  ticket(
    "email-verify-status",
    [
      [
        "customer",
        "What does the grey dot next to an email mean? Verified or not? I can't find it anywhere.",
      ],
      [
        "staff",
        "Grey means not verified in the last 90 days. Fair point that it isn't explained, I'll share that.",
      ],
    ],
    [
      signal(
        prospects,
        ["bouncing-emails", "slow-first-setup"],
        "What does the grey dot next to an email mean? Verified or not? I can't find it anywhere.",
        { severity: "low" },
      ),
    ],
  ),

  // --- Sequences -----------------------------------------------------------
  ticket(
    "reply-not-stopping",
    [
      [
        "customer",
        "A prospect replied 'not interested' and still got two follow-ups. He was furious and posted about it on LinkedIn.",
      ],
      [
        "staff",
        "I'm really sorry. The reply came from a different address than the one we emailed, so it wasn't matched. We're looking at a fix.",
      ],
    ],
    [
      signal(
        sequences,
        ["replies-not-detected", "opt-out-handling"],
        "A prospect replied 'not interested' and still got two follow-ups. He was furious and posted about it on LinkedIn.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "ooo-counted-as-reply",
    [
      [
        "customer",
        "Out of office replies stop my sequences. Half of August my prospects were on holiday so most sequences just died.",
      ],
      [
        "staff",
        "Out-of-office detection exists but misses some formats. Can you forward an example?",
      ],
    ],
    [
      signal(
        sequences,
        "replies-not-detected",
        "Out of office replies stop my sequences. Half of August my prospects were on holiday so most sequences just died.",
        { flags: ["bug"] },
      ),
    ],
    { window: { after: "2026-08-25", before: "2026-09-15" } },
  ),
  ticket(
    "ooo-resume",
    [
      [
        "customer",
        "Would be great if the sequence paused on out-of-office and restarted on the return date in the message.",
      ],
      ["staff", "Nice idea, adding it to our requests board."],
    ],
    [
      signal(
        sequences,
        "replies-not-detected",
        "Would be great if the sequence paused on out-of-office and restarted on the return date in the message.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "sequence-builder-confusing",
    [
      [
        "customer",
        "I don't understand the difference between a delay and a wait condition. I set up a sequence and step 2 went out the same minute as step 1.",
      ],
      [
        "staff",
        "A delay counts from the previous step, a wait condition waits for an event. Step 2 had 0 days delay. I fixed it for you.",
      ],
      ["customer", "Ok, the UI should really make that clearer."],
    ],
    [
      signal(
        sequences,
        ["slow-first-setup", "replies-not-detected"],
        "I don't understand the difference between a delay and a wait condition. I set up a sequence and step 2 went out the same minute as step 1.",
      ),
    ],
  ),
  ticket(
    "ab-test-request",
    [
      [
        "customer",
        "Is there A/B testing on subject lines? I want to know which one gets more replies.",
      ],
      ["staff", "Not yet. You can clone the sequence and split contacts, but it's manual."],
      ["customer", "that's a lot of work for something basic"],
    ],
    [
      signal(
        sequences,
        "unclear-results",
        "Is there A/B testing on subject lines? I want to know which one gets more replies.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "which-step-works",
    [
      [
        "customer",
        "I have 6 sequences running and no idea which one actually books meetings. The stats show opens and replies but not meetings.",
      ],
      [
        "staff",
        "Meetings are tracked if you mark the reply as 'meeting booked'. I know it's manual.",
      ],
    ],
    [
      signal(
        sequences,
        "unclear-results",
        "I have 6 sequences running and no idea which one actually books meetings. The stats show opens and replies but not meetings.",
      ),
    ],
  ),
  ticket(
    "timezone-sending",
    [
      [
        "customer",
        "Emails to my US prospects go out at 3am their time. Can the sending window follow the prospect's timezone?",
      ],
      ["staff", "Yes, enable 'prospect timezone' in the sequence settings. It's off by default."],
      ["customer", "Found it, thanks. Should be on by default imo."],
    ],
    [
      signal(
        sequences,
        "slow-first-setup",
        "Emails to my US prospects go out at 3am their time. Can the sending window follow the prospect's timezone?",
        { severity: "low" },
      ),
    ],
  ),
  ticket(
    "sequence-paused-silently",
    [
      [
        "customer",
        "My sequence paused itself and nobody told me. I lost a full week of sending before I noticed.",
      ],
      ["staff", "It paused because the mailbox disconnected. We should have notified you, sorry."],
    ],
    [
      signal(
        sequences,
        ["mailbox-disconnects", "slow-pages"],
        "My sequence paused itself and nobody told me. I lost a full week of sending before I noticed.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "sequence-de",
    [
      [
        "customer",
        "Hallo, die Sequenz schickt die zweite Mail auch an Leute, die schon geantwortet haben. Das ist uns jetzt dreimal passiert.",
      ],
      ["staff", "Hallo, danke für den Hinweis. Wir prüfen das sofort."],
    ],
    [
      signal(
        sequences,
        "replies-not-detected",
        "die Sequenz schickt die zweite Mail auch an Leute, die schon geantwortet haben. Das ist uns jetzt dreimal passiert.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
    { lang: "de" },
  ),
  ticket(
    "clone-across-team",
    [
      [
        "customer",
        "How do I copy a sequence to my colleague's account? We want the same one for both of us.",
      ],
      ["staff", "Sequences can only be shared on the Growth plan and above."],
      ["customer", "Hm. Copy paste it is then."],
    ],
    [
      signal(
        sequences,
        ["team-sharing", "price-small-teams"],
        "How do I copy a sequence to my colleague's account? We want the same one for both of us.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
  ),
  ticket(
    "sequence-love",
    [
      [
        "customer",
        "The new conditional step (if opened, then LinkedIn) is exactly what we needed. Reply rate on our main sequence is clearly up.",
      ],
      ["staff", "Thanks so much, I'll share this with the team."],
    ],
    [
      signal(
        sequences,
        "unclear-results",
        "The new conditional step (if opened, then LinkedIn) is exactly what we needed.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
  ),
  ticket(
    "bulk-edit-steps",
    [
      [
        "customer",
        "Need to change the signature in 40 steps across 12 sequences. Is there any bulk edit? Doing it one by one takes hours.",
      ],
      [
        "staff",
        "No bulk edit yet. Tip: use a snippet for the signature next time, then one change updates all.",
      ],
    ],
    [
      signal(
        sequences,
        "variables-break",
        "Need to change the signature in 40 steps across 12 sequences. Is there any bulk edit?",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
  ),
  ticket(
    "sequence-open-issue",
    [["customer", "Sequence stuck on 'scheduling' for 2 hours now, nothing goes out. Help please"]],
    [
      signal(
        sequences,
        "slow-pages",
        "Sequence stuck on 'scheduling' for 2 hours now, nothing goes out.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
    { state: "open" },
  ),
  ticket(
    "unsubscribe-link",
    [
      [
        "customer",
        "Our legal team says every email must have an unsubscribe link. Can I add one automatically to all steps?",
      ],
      ["staff", "Yes, under Settings, Compliance. It adds a footer to every step."],
      ["customer", "Great. Would be nice if it was on by default for EU contacts."],
    ],
    [
      signal(
        sequences,
        "opt-out-handling",
        "Would be nice if it was on by default for EU contacts.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "dnc-ignored",
    [
      [
        "customer",
        "Someone on our do-not-contact list got an email from a new sequence. How is that possible? This is a GDPR problem for us.",
      ],
      [
        "staff",
        "The list was applied at the account level but the contact was imported again with a different email. We're fixing the match logic.",
      ],
    ],
    [
      signal(
        sequences,
        ["opt-out-handling", "duplicate-contacts"],
        "Someone on our do-not-contact list got an email from a new sequence. How is that possible? This is a GDPR problem for us.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "es-sequence",
    [
      [
        "customer",
        "Hola, no entiendo por qué mis secuencias se detienen solas. Ya me pasó dos veces esta semana.",
      ],
      ["staff", "Hola, se detienen cuando el buzón se desconecta. Te ayudo a reconectarlo."],
    ],
    [
      signal(
        sequences,
        ["mailbox-disconnects"],
        "no entiendo por qué mis secuencias se detienen solas. Ya me pasó dos veces esta semana.",
        { severity: "medium" },
      ),
    ],
    { lang: "es" },
  ),

  // --- Messaging -----------------------------------------------------------
  ticket(
    "ai-generic",
    [
      [
        "customer",
        "The AI writer gives me the same opener every time: 'I noticed your company is growing'. Prospects can smell it from a mile away.",
      ],
      [
        "staff",
        "Thanks. Adding more context in the prompt field helps, like a recent post or news item.",
      ],
      ["customer", "If I have to research each prospect anyway, what's the point?"],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "The AI writer gives me the same opener every time: 'I noticed your company is growing'. Prospects can smell it from a mile away.",
      ),
      signal(
        messaging,
        ["ai-drafts-generic", "price-small-teams"],
        "If I have to research each prospect anyway, what's the point?",
        { severity: "medium" },
      ),
    ],
  ),
  ticket(
    "ai-tone-formal",
    [
      [
        "customer",
        "AI drafts are way too formal for our market. We're a Dutch startup, nobody writes 'I hope this message finds you well'.",
      ],
      ["staff", "You can set a tone in the writer settings. Casual should help."],
      ["customer", "Tried casual, now it uses emojis. There's no middle."],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "AI drafts are way too formal for our market. We're a Dutch startup, nobody writes 'I hope this message finds you well'.",
      ),
      signal(
        messaging,
        "ai-drafts-generic",
        "Tried casual, now it uses emojis. There's no middle.",
        { flags: ["feature_request"], severity: "low" },
      ),
    ],
  ),
  ticket(
    "ai-wrong-facts",
    [
      [
        "customer",
        "The AI wrote that the prospect 'recently raised a Series B'. They didn't. I almost sent it. This could really hurt us.",
      ],
      [
        "staff",
        "That's serious, thank you. Can you share the prospect so we can see where it came from?",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "The AI wrote that the prospect 'recently raised a Series B'. They didn't. I almost sent it. This could really hurt us.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "ai-languages",
    [
      [
        "customer",
        "Le rédacteur IA écrit en anglais même quand le contact est français. Il faut tout traduire à la main.",
      ],
      [
        "staff",
        "Vous pouvez choisir la langue dans les réglages de l'étape. On note que ce devrait être automatique.",
      ],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "Le rédacteur IA écrit en anglais même quand le contact est français. Il faut tout traduire à la main.",
        { flags: ["feature_request"] },
      ),
    ],
    { lang: "fr" },
  ),
  ticket(
    "ai-positive",
    [
      [
        "customer",
        "Honestly the AI writer saves me an hour a day. I edit maybe 20% of what it writes. Good job.",
      ],
      ["staff", "That's great to hear, thank you!"],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "Honestly the AI writer saves me an hour a day. I edit maybe 20% of what it writes.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
  ),
  ticket(
    "ai-limit",
    [
      [
        "customer",
        "I hit the AI writing limit on day 10 of the month. Is that per user or per account?",
      ],
      ["staff", "Per user. Growth has 300 drafts a month, Scale has unlimited."],
      ["customer", "300 is nothing when you run 5 sequences"],
    ],
    [
      signal(
        messaging,
        ["credits-run-out", "ai-drafts-generic"],
        "I hit the AI writing limit on day 10 of the month.",
        { severity: "medium" },
      ),
      signal(messaging, "credits-run-out", "300 is nothing when you run 5 sequences", {
        severity: "low",
      }),
    ],
  ),
  ticket(
    "first-name-blank",
    [
      [
        "customer",
        "Email went out as 'Hi ,' with no first name. To 80 people. The variable was empty for those contacts.",
      ],
      [
        "staff",
        "Really sorry. You can set a fallback value, like 'Hi there', in the variable menu.",
      ],
      ["customer", "Why isn't there a check before sending? This should be blocked."],
    ],
    [
      signal(
        messaging,
        "variables-break",
        "Email went out as 'Hi ,' with no first name. To 80 people.",
        { flags: ["bug"], severity: "high" },
      ),
      signal(
        messaging,
        "variables-break",
        "Why isn't there a check before sending? This should be blocked.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "company-name-caps",
    [
      [
        "customer",
        "company names come out in ALL CAPS from the import. 'Hi, I love what BRIGHTWAVE SOLUTIONS BV is doing' looks like spam",
      ],
      [
        "staff",
        "Good catch. There's a 'clean company name' option on import. I'll share that it should be on by default.",
      ],
    ],
    [
      signal(
        messaging,
        ["variables-break", "emails-in-spam"],
        "company names come out in ALL CAPS from the import.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "custom-field-variable",
    [
      [
        "customer",
        "My custom field 'last_event' doesn't show up in the variable list. I created it yesterday.",
      ],
      [
        "staff",
        "Custom fields appear after a page refresh. If not, it's a known issue we're fixing.",
      ],
    ],
    [
      signal(
        messaging,
        "variables-break",
        "My custom field 'last_event' doesn't show up in the variable list. I created it yesterday.",
        { flags: ["bug"], severity: "low" },
      ),
    ],
  ),
  ticket(
    "inbox-unified",
    [
      [
        "customer",
        "I'd love one inbox for email and LinkedIn replies. Now I switch between tabs all day and miss messages.",
      ],
      ["staff", "Unified inbox is on our roadmap. I'll add your vote."],
    ],
    [
      signal(
        messaging,
        "replies-not-detected",
        "I'd love one inbox for email and LinkedIn replies. Now I switch between tabs all day and miss messages.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "reply-categories",
    [
      [
        "customer",
        "Can replies be sorted automatically into interested / not now / not interested? We get 60 a day.",
      ],
      ["staff", "Reply labels are coming soon, in the next quarter."],
    ],
    [
      signal(
        messaging,
        "replies-not-detected",
        "Can replies be sorted automatically into interested / not now / not interested? We get 60 a day.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "template-lost",
    [
      [
        "customer",
        "I edited a template and all my sequences using it changed too. I didn't want that. Is there an undo?",
      ],
      [
        "staff",
        "Templates are linked. There's no undo, but I restored yesterday's version for you.",
      ],
    ],
    [
      signal(
        messaging,
        ["variables-break", "slow-first-setup"],
        "I edited a template and all my sequences using it changed too. I didn't want that. Is there an undo?",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "ai-generic-churn",
    [
      [
        "customer",
        "We bought the plan for the AI writer, but our reply rate dropped since we use it. Everything sounds like a robot. Thinking about cancelling.",
      ],
      ["staff", "Can I set up a call with our onboarding team to tune it with you first?"],
      ["customer", "OK, one call. If it doesn't help we stop."],
    ],
    [
      signal(
        messaging,
        "ai-drafts-generic",
        "We bought the plan for the AI writer, but our reply rate dropped since we use it. Everything sounds like a robot. Thinking about cancelling.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "ai-open-question",
    [
      [
        "customer",
        "Where do I give the AI writer info about my product? It keeps describing us wrong",
      ],
    ],
    [signal(messaging, "ai-drafts-generic", "It keeps describing us wrong", { severity: "low" })],
    { state: "open" },
  ),
];
