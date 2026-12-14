/**
 * Short support tickets: one question or complaint, one answer. Most real
 * help desk traffic looks like this. Written from scratch for a fictional company.
 */
import { AREA, AT_RISK_STARTUP, signal, type Seed } from "./types.js";

const { prospects, sequences, messaging, channels, integrations, billing } = AREA;

type ShortOptions = Partial<Pick<Seed, "lang" | "state" | "audience" | "window">>;

/** A ticket where the whole first customer message is the quote. */
function short(
  key: string,
  customer: string,
  reply: string,
  insight: NonNullable<Parameters<typeof signal>[3]> & {
    area: Parameters<typeof signal>[0];
    topics: Parameters<typeof signal>[1];
  },
  opts: ShortOptions = {},
): Seed {
  const { area, topics, ...rest } = insight;
  return {
    key,
    source: "ticket",
    lang: opts.lang ?? "en",
    state: opts.state ?? "closed",
    turns: reply
      ? [
          ["customer", customer],
          ["staff", reply],
        ]
      : [["customer", customer]],
    signals: [signal(area, topics, customer, rest)],
    audience: opts.audience,
    window: opts.window,
  };
}

export const shortTickets: Seed[] = [
  // Prospect database
  short(
    "s-bounce-1",
    "About 1 in 8 emails from my last export bounced. Is that normal?",
    "It's higher than usual. I've asked the data team to re-verify that list.",
    { area: prospects, topics: "bouncing-emails" },
  ),
  short(
    "s-bounce-2",
    "The contact says 'verified' but the email bounced the next day.",
    "Thanks, I've reported it so the record gets re-checked.",
    { area: prospects, topics: "bouncing-emails", flags: ["bug"] },
  ),
  short(
    "s-bounce-fr",
    "Beaucoup de contacts ont changé d'entreprise et la base ne le sait pas.",
    "Merci, je transmets à l'équipe data.",
    { area: prospects, topics: "bouncing-emails" },
    { lang: "fr" },
  ),
  short(
    "s-coverage-1",
    "Can't find any contacts at companies under 10 people. Is the database only for bigger companies?",
    "Small companies are less covered, yes. It's on the data roadmap.",
    { area: prospects, topics: "missing-contacts" },
  ),
  short(
    "s-coverage-de",
    "Für die Schweiz finde ich kaum Kontakte. Ist das geplant?",
    "Die Schweiz wird gerade ausgebaut. Ich melde mich, sobald es neue Daten gibt.",
    { area: prospects, topics: "missing-contacts", flags: ["feature_request"] },
    { lang: "de" },
  ),
  short(
    "s-coverage-2",
    "Please add a filter for 'recently hired' or 'new in role'. That's when people buy.",
    "Good idea, I've added it to our requests.",
    {
      area: prospects,
      topics: "missing-contacts",
      flags: ["feature_request"],
      sentiment: "neutral",
      severity: "low",
    },
  ),
  short(
    "s-dup-1",
    "Same contact appears in my list twice, once with a Gmail address and once with work email.",
    "We match on email only, so both stay. I've logged your request to match on name and company.",
    { area: prospects, topics: "duplicate-contacts" },
  ),
  short(
    "s-dup-2",
    "Can I find duplicates in my contacts? I have 15k and I'm sure there are many.",
    "There's no duplicate finder yet. An export and a spreadsheet check is the workaround.",
    { area: prospects, topics: "duplicate-contacts", flags: ["feature_request"], severity: "low" },
  ),
  short(
    "s-dup-es",
    "Tengo contactos duplicados después de importar dos listas. ¿Cómo los junto?",
    "Por ahora hay que borrarlos a mano. Te paso los pasos.",
    { area: prospects, topics: "duplicate-contacts" },
    { lang: "es" },
  ),
  short(
    "s-credits-1",
    "My credits reset date isn't shown anywhere. When do I get new credits?",
    "On your billing date each month. We'll show it on the credits page.",
    { area: billing, topics: "credits-run-out", severity: "low" },
  ),
  short(
    "s-credits-2",
    "Out of credits mid-campaign again. Can I get a warning at 20% left?",
    "Low-credit alerts are a good idea. I've passed it on.",
    { area: billing, topics: "credits-run-out", flags: ["feature_request"] },
  ),

  // Sequences
  short(
    "s-reply-1",
    "A contact replied on LinkedIn but the email sequence kept going.",
    "Replies on one channel don't stop the other yet. We're working on it.",
    { area: sequences, topics: "replies-not-detected", flags: ["bug"] },
  ),
  short(
    "s-reply-2",
    "Auto-replies like 'thanks for your message' are counted as real replies in my stats.",
    "Thanks, our detection misses some formats. Could you forward one?",
    {
      area: sequences,
      topics: ["replies-not-detected", "unclear-results"],
      flags: ["bug"],
      severity: "low",
    },
  ),
  short(
    "s-optout-1",
    "Someone asked to be removed, I removed them, and they got an email from my colleague's sequence the next day.",
    "The opt-out was set on your contact, not the shared one. We're making it account-wide.",
    {
      area: sequences,
      topics: ["opt-out-handling", "team-sharing"],
      flags: ["bug"],
      severity: "high",
    },
  ),
  short(
    "s-optout-2",
    "How do I upload our do-not-contact list? We have 3000 domains to exclude.",
    "Under Settings, Exclusions. Domain lists are supported.",
    { area: sequences, topics: "opt-out-handling", sentiment: "neutral", severity: "low" },
  ),
  short(
    "s-optout-nl",
    "Iemand heeft zich afgemeld maar kreeg toch nog een mail. Hoe kan dat?",
    "De afmelding kwam binnen terwijl de mail al ingepland stond. We bekijken dit.",
    { area: sequences, topics: "opt-out-handling", flags: ["bug"], severity: "high" },
    { lang: "nl" },
  ),
  short(
    "s-results-1",
    "What counts as a 'reply' in your stats? My numbers don't match my inbox.",
    "Replies include auto-replies today. We'll make that clearer.",
    { area: sequences, topics: "unclear-results", severity: "low" },
  ),
  short(
    "s-setup-1",
    "Is there a template sequence to start from? Building from zero is hard the first time.",
    "Yes, the template gallery has 12. It's under New sequence.",
    { area: sequences, topics: "slow-first-setup", severity: "low" },
    { audience: { lifecycle: ["trial"] } },
  ),
  short(
    "s-slow-1",
    "Adding 500 contacts to a sequence takes several minutes and the page freezes.",
    "Large adds run in the background now; refresh after a minute.",
    { area: sequences, topics: "slow-pages" },
  ),

  // Messaging
  short(
    "s-ai-1",
    "Can the AI writer use the prospect's latest LinkedIn post? That would make it less generic.",
    "That's being explored. I've added your vote.",
    { area: messaging, topics: "ai-drafts-generic", flags: ["feature_request"] },
  ),
  short(
    "s-ai-2",
    "AI writer keeps making emails longer than I asked. I said 80 words, got 200.",
    "Thanks, the length setting isn't strict enough yet. Reported.",
    { area: messaging, topics: "ai-drafts-generic", flags: ["bug"] },
  ),
  short(
    "s-ai-nl",
    "De AI-tekst klinkt als een vertaling uit het Engels. Niemand in Nederland schrijft zo.",
    "Dank je, we geven het door aan het team dat de AI-schrijver bouwt.",
    { area: messaging, topics: "ai-drafts-generic" },
    { lang: "nl" },
  ),
  short(
    "s-ai-3",
    "Love the 'shorten' button in the AI writer. Small thing, big time saver.",
    "Thanks for the kind words!",
    { area: messaging, topics: "ai-drafts-generic", sentiment: "positive", severity: "low" },
  ),
  short(
    "s-var-1",
    "The {company} variable shows 'Inc.' and 'GmbH' in emails. Can it drop the legal suffix?",
    "There's a 'clean company name' option. I've turned it on for you.",
    { area: messaging, topics: "variables-break", severity: "low" },
  ),
  short(
    "s-var-fr",
    "Les accents dans les prénoms s'affichent mal dans les mails : 'Ã©' au lieu de 'é'.",
    "Merci, c'est un problème d'encodage à l'import. On corrige.",
    { area: messaging, topics: "variables-break", flags: ["bug"] },
    { lang: "fr" },
  ),
  short(
    "s-inbox-1",
    "I can't search my inbox by company name, only by person.",
    "Company search in the inbox is on our list.",
    {
      area: messaging,
      topics: "replies-not-detected",
      flags: ["feature_request"],
      severity: "low",
    },
  ),

  // Outbound channels
  short(
    "s-spam-1",
    "How many emails per day can I safely send from a new mailbox?",
    "Start at 20 a day and add 5 a week. Our guide has a schedule.",
    { area: channels, topics: "emails-in-spam", sentiment: "neutral", severity: "low" },
  ),
  short(
    "s-spam-2",
    "Our domain ended up on a blocklist. Can you help us get off it?",
    "I'll send the delisting steps. Pausing sending for a week helps too.",
    { area: channels, topics: "emails-in-spam", severity: "high" },
  ),
  short(
    "s-spam-3",
    "Your health check says my domain is fine but everything lands in spam anyway.",
    "The check covers setup, not reputation. Let's look at your sending volume.",
    { area: channels, topics: "emails-in-spam", severity: "high" },
  ),
  short(
    "s-spam-4",
    "Can you show the spam rate per mailbox? I have 6 and don't know which one is the problem.",
    "Not per mailbox yet. I've logged it as a request.",
    { area: channels, topics: ["emails-in-spam", "unclear-results"], flags: ["feature_request"] },
  ),
  short(
    "s-spam-5",
    "We went from 30% replies to almost nothing in 3 weeks. Spam? What do we do?",
    "Most likely spam placement. Let's run the placement test together.",
    { area: channels, topics: "emails-in-spam", severity: "high" },
  ),
  short(
    "s-spam-churn",
    "Deliverability has been bad for two months. We're not renewing unless it's fixed.",
    "I understand. I'm escalating to our deliverability specialist today.",
    { area: channels, topics: "emails-in-spam", flags: ["churn_signal"], severity: "high" },
    { audience: AT_RISK_STARTUP },
  ),
  short(
    "s-spam-es",
    "Todos nuestros correos van a spam desde hace un mes.",
    "Lo revisamos juntos. Te mando la guía de configuración.",
    { area: channels, topics: "emails-in-spam", severity: "high" },
    { lang: "es" },
  ),
  short(
    "s-spam-de",
    "Seit Oktober kommen kaum noch Mails im Posteingang an. Was können wir tun?",
    "Wir prüfen Ihre Domain-Einstellungen. Ich schicke Ihnen eine Checkliste.",
    { area: channels, topics: "emails-in-spam", severity: "high" },
    { lang: "de", window: { after: "2026-10-05" } },
  ),
  short(
    "s-li-1",
    "Can I pause LinkedIn steps for all sequences at once? LinkedIn warned me again.",
    "There's no global pause yet. You can pause each sequence.",
    { area: channels, topics: "linkedin-restricted", flags: ["feature_request"] },
  ),
  short(
    "s-li-2",
    "Is it safe to run LinkedIn steps from two computers? I travel a lot.",
    "Better from one place. LinkedIn may flag logins from different locations.",
    { area: channels, topics: "linkedin-restricted", sentiment: "neutral", severity: "low" },
  ),
  short(
    "s-li-3",
    "Profile visits step says 'done' but LinkedIn shows no visits from me.",
    "Thanks, we're checking if the step really runs.",
    { area: channels, topics: "linkedin-steps-skipped", flags: ["bug"] },
  ),
  short(
    "s-disc-1",
    "Mailbox disconnected again after I changed my password. Expected?",
    "Yes, a password change requires reconnecting. We'll make the message clearer.",
    { area: channels, topics: "mailbox-disconnects", severity: "low" },
  ),
  short(
    "s-disc-2",
    "Mailbox status keeps flipping between connected and error.",
    "Known Microsoft token issue, a fix is being tested.",
    { area: channels, topics: "mailbox-disconnects", flags: ["bug"] },
  ),

  // Integrations
  short(
    "s-crm-1",
    "Can the CRM sync run more often? Every 4 hours is too slow for our reps.",
    "Hourly sync is available on Scale.",
    { area: integrations, topics: "crm-sync-gaps", flags: ["feature_request"] },
  ),
  short(
    "s-crm-2",
    "Notes I add here don't go to the CRM, only emails do.",
    "Notes sync is coming. Today only activity syncs.",
    { area: integrations, topics: "crm-sync-gaps", flags: ["feature_request"], severity: "low" },
  ),
  short(
    "s-crm-3",
    "The sync overwrote phone numbers in our CRM with empty values.",
    "That's a bug when a field is empty here. Fixed now, and I'll help restore the data.",
    { area: integrations, topics: "crm-sync-gaps", flags: ["bug"], severity: "high" },
  ),
  short(
    "s-crm-fr",
    "La synchronisation avec notre CRM s'arrête toutes les nuits sans message d'erreur.",
    "On regarde les journaux et je reviens vers vous.",
    { area: integrations, topics: ["crm-sync-gaps", "slow-pages"], flags: ["bug"] },
    { lang: "fr" },
  ),
  short(
    "s-int-1",
    "Do you have an integration with our calling tool? We want calls logged next to emails.",
    "Not yet, but webhooks can do it. Here's the guide.",
    {
      area: integrations,
      topics: "uncategorized",
      flags: ["feature_request"],
      sentiment: "neutral",
      severity: "low",
    },
  ),
  short(
    "s-int-2",
    "Webhook for 'reply received' stopped firing yesterday.",
    "Thanks, there was an incident. It's back and the missed events were resent.",
    { area: integrations, topics: "slow-pages", flags: ["bug"] },
  ),

  // Billing and account
  short(
    "s-inv-1",
    "Charged twice this month. Please refund one.",
    "Sorry about that, the duplicate is refunded.",
    { area: billing, topics: "unexpected-invoice", flags: ["bug"] },
  ),
  short(
    "s-inv-2",
    "Why is there a charge for 'additional mailbox'? I thought mailboxes were included.",
    "Two are included on Growth, extra ones are paid. I can remove the third.",
    { area: billing, topics: "unexpected-invoice" },
  ),
  short(
    "s-inv-nl",
    "Ik krijg een factuur voor een gebruiker die al weg is.",
    "Excuses, ik heb de plek verwijderd en het bedrag teruggestort.",
    { area: billing, topics: ["unexpected-invoice", "team-sharing"] },
    { lang: "nl" },
  ),
  short(
    "s-cancel-1",
    "I want to cancel but the button says 'contact us'. Why can't I just cancel?",
    "Annual plans are cancelled by our team. I've done it for you.",
    { area: billing, topics: "hard-to-cancel", flags: ["churn_signal"] },
    { audience: AT_RISK_STARTUP },
  ),
  short(
    "s-cancel-2",
    "Can I downgrade mid-year on an annual plan?",
    "Downgrades apply at renewal on annual plans.",
    { area: billing, topics: "hard-to-cancel", sentiment: "neutral", severity: "low" },
  ),
  short(
    "s-cancel-de",
    "Ich habe gekündigt, aber keine Bestätigung bekommen. Ist das Konto wirklich gekündigt?",
    "Ja, die Kündigung ist aktiv. Ich schicke Ihnen die Bestätigung.",
    { area: billing, topics: "hard-to-cancel" },
    { lang: "de" },
  ),
  short(
    "s-price-1",
    "We're a two person team. Do you have a startup discount?",
    "We have a startup program for the first year. I'll send details.",
    { area: billing, topics: "price-small-teams", sentiment: "neutral", severity: "low" },
    { audience: { segment: "startup" } },
  ),
  short(
    "s-price-2",
    "Price went up 20% at renewal and nobody told us beforehand.",
    "Price changes are announced by email 60 days before. I'll check where it went.",
    {
      area: billing,
      topics: ["unexpected-invoice", "price-small-teams"],
      flags: ["churn_signal"],
      severity: "high",
    },
    { audience: AT_RISK_STARTUP },
  ),
  short(
    "s-team-1",
    "How do I transfer sequences from a rep who left to another rep?",
    "Admins can reassign under Team. I'll show you.",
    { area: billing, topics: "team-sharing", severity: "low" },
  ),
  short(
    "s-team-2",
    "New users can see everyone's contacts. Can I restrict that?",
    "Not yet. Visibility rules are on the roadmap.",
    { area: billing, topics: "team-sharing", flags: ["feature_request"] },
  ),
  short(
    "s-login-1",
    "Login link in the email expired before I clicked it. Third time today.",
    "The link lasts 15 minutes. You can also set a password in your profile.",
    { area: billing, topics: "uncategorized", severity: "low" },
  ),
  short(
    "s-support-1",
    "Your help center articles are out of date. Screenshots show the old menu.",
    "Thanks, the docs team is updating them this month.",
    { area: billing, topics: "support-experience", severity: "low" },
  ),
  short(
    "s-open-1",
    "Can't add a teammate, the invite button is greyed out.",
    "",
    { area: billing, topics: "team-sharing", flags: ["bug"] },
    { state: "open" },
  ),
];
