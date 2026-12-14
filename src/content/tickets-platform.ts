/**
 * Support tickets about channels, integrations, billing and the platform as a whole.
 * Written from scratch for a fictional company. No real customer text.
 */
import { AREA, AT_RISK_STARTUP, signal, type Seed } from "./types.js";

const { channels, integrations, billing, sequences, prospects, messaging } = AREA;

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

export const platformTickets: Seed[] = [
  // --- Outbound channels: spam placement (the rising topic) ----------------
  ticket(
    "spam-gmail",
    [
      [
        "customer",
        "Since last week almost all my emails land in spam at Gmail addresses. Nothing changed on my side.",
      ],
      [
        "staff",
        "Gmail tightened its rules for bulk senders. Let's check your domain setup together, I'll send a guide.",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Since last week almost all my emails land in spam at Gmail addresses. Nothing changed on my side.",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "spam-warmup",
    [
      [
        "customer",
        "Do you have a warm-up feature? My new domain goes straight to spam and I don't know where to start.",
      ],
      ["staff", "We don't have built-in warm-up yet. Our guide lists the steps and partners."],
      ["customer", "Every other tool has it. Please add it."],
    ],
    [
      signal(
        channels,
        ["emails-in-spam", "slow-first-setup"],
        "My new domain goes straight to spam and I don't know where to start.",
        { severity: "high" },
      ),
      signal(channels, "emails-in-spam", "Every other tool has it. Please add it.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  ticket(
    "spam-dns",
    [
      [
        "customer",
        "What are SPF and DKIM and why does your health check say mine are missing? I'm a sales rep, not an IT person.",
      ],
      [
        "staff",
        "They're settings that prove you own your domain. I'll write the exact records for your IT team.",
      ],
    ],
    [
      signal(
        channels,
        ["emails-in-spam", "slow-first-setup"],
        "What are SPF and DKIM and why does your health check say mine are missing? I'm a sales rep, not an IT person.",
      ),
    ],
  ),
  ticket(
    "spam-open-rate",
    [
      [
        "customer",
        "Open rate fell from 45% to 12% in a month. Pretty sure we're in spam. How do I check?",
      ],
      [
        "staff",
        "Open rates are less reliable now, but a drop that big usually means spam. Try the placement test in Settings.",
      ],
    ],
    [
      signal(
        channels,
        ["emails-in-spam", "unclear-results"],
        "Open rate fell from 45% to 12% in a month. Pretty sure we're in spam.",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "spam-tracking-pixel",
    [
      [
        "customer",
        "Someone told me the open-tracking pixel hurts deliverability. Can I turn it off per sequence?",
      ],
      ["staff", "Yes, in each sequence's settings under Tracking."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Someone told me the open-tracking pixel hurts deliverability. Can I turn it off per sequence?",
        { sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "spam-volume-limit",
    [
      [
        "customer",
        "We send 400 emails a day from one mailbox and everything goes to spam now. Should we limit it? The tool never warned us.",
      ],
      [
        "staff",
        "We recommend under 50 a day per mailbox. You're right that the tool should warn. I'll pass it on.",
      ],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "We send 400 emails a day from one mailbox and everything goes to spam now.",
        { severity: "high" },
      ),
      signal(channels, "emails-in-spam", "Should we limit it? The tool never warned us.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  ticket(
    "spam-churn-1",
    [
      [
        "customer",
        "Our emails have been in spam for six weeks. We pay for a sending tool that doesn't deliver. I want to cancel at the end of the month.",
      ],
      [
        "staff",
        "I understand. Before you go, can our deliverability specialist look at your setup? No charge.",
      ],
      ["customer", "Fine, but I'm not promising anything."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Our emails have been in spam for six weeks. We pay for a sending tool that doesn't deliver. I want to cancel at the end of the month.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "spam-churn-2",
    [
      [
        "customer",
        "Cancel my subscription please. Reply rate is zero because nothing reaches the inbox. Tried everything in your guide.",
      ],
      ["staff", "Sorry to see you go. I've scheduled the cancellation for your renewal date."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Reply rate is zero because nothing reaches the inbox. Tried everything in your guide.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "spam-churn-3",
    [
      [
        "customer",
        "Honestly we're a 3 person team, we can't spend days on DNS and warm-up. If it keeps going to spam we'll go back to sending by hand.",
      ],
      ["staff", "Understood. I can set up the DNS records with you in a 15 min call."],
    ],
    [
      signal(
        channels,
        ["emails-in-spam", "price-small-teams"],
        "we're a 3 person team, we can't spend days on DNS and warm-up. If it keeps going to spam we'll go back to sending by hand.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "spam-fr",
    [
      [
        "customer",
        "Tous nos mails partent en spam chez Outlook depuis septembre. Qu'est-ce qui a changé ?",
      ],
      ["staff", "Microsoft a renforcé ses filtres. On vérifie votre configuration ensemble ?"],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Tous nos mails partent en spam chez Outlook depuis septembre.",
        { severity: "high" },
      ),
    ],
    { lang: "fr", window: { after: "2026-09-20" } },
  ),
  ticket(
    "spam-nl",
    [
      [
        "customer",
        "Al onze mails komen in de spam terecht. Hebben jullie een test om te zien waarom?",
      ],
      ["staff", "Ja, de plaatsingstest onder Instellingen. Ik stuur je de link."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Al onze mails komen in de spam terecht. Hebben jullie een test om te zien waarom?",
      ),
    ],
    { lang: "nl" },
  ),
  ticket(
    "spam-links",
    [
      [
        "customer",
        "Does adding a link in the first email send it to spam? Our marketing team says yes, sales says no. Who's right",
      ],
      [
        "staff",
        "Links in the first email can lower placement, especially shortened ones. We have a guide on it.",
      ],
    ],
    [
      signal(channels, "emails-in-spam", "Does adding a link in the first email send it to spam?", {
        sentiment: "neutral",
        severity: "low",
      }),
    ],
  ),
  ticket(
    "spam-open",
    [["customer", "Spam again. Third ticket about this. Please escalate."]],
    [
      signal(
        channels,
        ["emails-in-spam", "support-experience"],
        "Spam again. Third ticket about this. Please escalate.",
        { severity: "high" },
      ),
    ],
    { state: "open" },
  ),
  ticket(
    "spam-de",
    [
      [
        "customer",
        "Unsere Mails landen bei fast allen Empfängern im Spam. Gibt es eine Möglichkeit, das Postfach aufzuwärmen?",
      ],
      ["staff", "Eine Aufwärmfunktion gibt es noch nicht. Ich schicke Ihnen unseren Leitfaden."],
    ],
    [
      signal(
        channels,
        "emails-in-spam",
        "Unsere Mails landen bei fast allen Empfängern im Spam. Gibt es eine Möglichkeit, das Postfach aufzuwärmen?",
        { flags: ["feature_request"], severity: "high" },
      ),
    ],
    { lang: "de" },
  ),

  // --- Outbound channels: mailbox disconnects (the fading topic) -----------
  ticket(
    "disconnect-outlook",
    [
      [
        "customer",
        "My Outlook mailbox disconnects every 2 or 3 days. I have to reconnect it each time and my sequences pause in between.",
      ],
      ["staff", "Known issue with Microsoft sign-in tokens. A fix is being tested."],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "My Outlook mailbox disconnects every 2 or 3 days. I have to reconnect it each time and my sequences pause in between.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "disconnect-google",
    [
      ["customer", "google workspace keeps saying 'reconnect your mailbox'. annoying."],
      ["staff", "Sorry! Your admin may need to approve the app for the whole domain. Here's how."],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "google workspace keeps saying 'reconnect your mailbox'. annoying.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "disconnect-no-alert",
    [
      [
        "customer",
        "Mailbox disconnected on Friday, I found out on Wednesday. Why no email or alert?",
      ],
      ["staff", "Alerts exist but go to the account owner, not the user. We're changing that."],
    ],
    [
      signal(
        channels,
        ["mailbox-disconnects", "team-sharing"],
        "Mailbox disconnected on Friday, I found out on Wednesday. Why no email or alert?",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "disconnect-churn",
    [
      [
        "customer",
        "The constant disconnects are killing us. Two sales reps, both reconnecting every morning. We'll look at other tools if this isn't fixed soon.",
      ],
      ["staff", "Fair. The fix ships in the next two weeks. I'll update you personally."],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "We'll look at other tools if this isn't fixed soon.",
        { flags: ["churn_signal", "bug"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "disconnect-es",
    [
      ["customer", "Mi buzón se desconecta cada día. ¿Hay alguna solución?"],
      ["staff", "Estamos trabajando en ello. Mientras tanto, te envío los pasos para reconectar."],
    ],
    [
      signal(channels, "mailbox-disconnects", "Mi buzón se desconecta cada día.", {
        flags: ["bug"],
      }),
    ],
    { lang: "es" },
  ),
  ticket(
    "disconnect-fixed",
    [
      [
        "customer",
        "FYI the disconnects stopped since your update. First full month without reconnecting. Thanks!",
      ],
      ["staff", "Great news, thanks for letting us know."],
    ],
    [
      signal(
        channels,
        "mailbox-disconnects",
        "the disconnects stopped since your update. First full month without reconnecting.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
    { window: { after: "2026-09-20" } },
  ),

  // --- Outbound channels: LinkedIn ------------------------------------------
  ticket(
    "linkedin-warning",
    [
      [
        "customer",
        "LinkedIn gave me a warning for 'automated activity'. I only send 20 invites a day through your tool. Is my account at risk?",
      ],
      [
        "staff",
        "20 a day is within safe limits. LinkedIn sometimes flags new accounts. Lower to 10 for two weeks.",
      ],
    ],
    [
      signal(
        channels,
        "linkedin-restricted",
        "LinkedIn gave me a warning for 'automated activity'. I only send 20 invites a day through your tool. Is my account at risk?",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "linkedin-restricted-week",
    [
      [
        "customer",
        "My LinkedIn is restricted for a week. That's my main channel. I'm scared to turn the LinkedIn steps back on.",
      ],
      ["staff", "I'm sorry. We'll review your settings so it doesn't happen again."],
    ],
    [
      signal(
        channels,
        "linkedin-restricted",
        "My LinkedIn is restricted for a week. That's my main channel. I'm scared to turn the LinkedIn steps back on.",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "linkedin-skipped",
    [
      [
        "customer",
        "Half the LinkedIn steps show 'skipped' with no reason. The contacts have LinkedIn profiles, I checked.",
      ],
      [
        "staff",
        "Skips happen when the extension is closed when the step is due. We'll add the reason to the log.",
      ],
      ["customer", "So I need to keep my browser open all day?"],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "Half the LinkedIn steps show 'skipped' with no reason. The contacts have LinkedIn profiles, I checked.",
        { flags: ["bug"] },
      ),
      signal(channels, "linkedin-steps-skipped", "So I need to keep my browser open all day?", {
        flags: ["feature_request"],
      }),
    ],
  ),
  ticket(
    "linkedin-extension",
    [
      ["customer", "The browser extension logged me out of LinkedIn twice today. Is that normal?"],
      ["staff", "No. Please update to the latest version, it fixes a session issue."],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "The browser extension logged me out of LinkedIn twice today.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "linkedin-notes",
    [
      [
        "customer",
        "Connection request notes get cut at 200 characters but your editor allows 300. Mine went out cut mid-sentence.",
      ],
      [
        "staff",
        "Good catch. LinkedIn lowered the limit, our editor hasn't caught up. Fix is coming.",
      ],
    ],
    [
      signal(
        channels,
        ["linkedin-steps-skipped", "variables-break"],
        "Connection request notes get cut at 200 characters but your editor allows 300. Mine went out cut mid-sentence.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "linkedin-nl",
    [
      ["customer", "Mijn LinkedIn-stappen worden overgeslagen sinds de update van gisteren."],
      ["staff", "Bedankt, we kijken ernaar."],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "Mijn LinkedIn-stappen worden overgeslagen sinds de update van gisteren.",
        { flags: ["bug"] },
      ),
    ],
    { lang: "nl" },
  ),
  ticket(
    "linkedin-open",
    [
      [
        "customer",
        "LinkedIn messages not sending since this morning, the step says 'pending' forever",
      ],
    ],
    [
      signal(
        channels,
        "linkedin-steps-skipped",
        "LinkedIn messages not sending since this morning, the step says 'pending' forever",
        { flags: ["bug"] },
      ),
    ],
    { state: "open" },
  ),
  ticket(
    "multiple-mailboxes",
    [
      ["customer", "Can I send one sequence from 3 mailboxes, rotating? To spread volume."],
      ["staff", "Mailbox rotation is available on Scale."],
      ["customer", "We're on Growth and can't justify Scale just for that."],
    ],
    [
      signal(
        channels,
        ["emails-in-spam", "price-small-teams"],
        "Can I send one sequence from 3 mailboxes, rotating? To spread volume.",
        { flags: ["feature_request"] },
      ),
      signal(
        billing,
        "price-small-teams",
        "We're on Growth and can't justify Scale just for that.",
        { severity: "low" },
      ),
    ],
  ),

  // --- Integrations -----------------------------------------------------------
  ticket(
    "crm-activity-missing",
    [
      [
        "customer",
        "Emails sent from sequences don't show up in our CRM timeline. Our sales manager can't see what reps are doing.",
      ],
      ["staff", "Activity sync is on per sequence. I've turned it on for all of yours."],
      ["customer", "Thanks. Why is it off by default though"],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "Emails sent from sequences don't show up in our CRM timeline. Our sales manager can't see what reps are doing.",
      ),
    ],
  ),
  ticket(
    "crm-duplicates",
    [
      [
        "customer",
        "Every sync creates new contacts in our CRM instead of updating existing ones. We now have 1200 duplicates to clean.",
      ],
      [
        "staff",
        "That's due to the matching field. We match on email by default; your CRM uses a work email field. I've changed the mapping.",
      ],
    ],
    [
      signal(
        integrations,
        ["crm-sync-gaps", "duplicate-contacts"],
        "Every sync creates new contacts in our CRM instead of updating existing ones. We now have 1200 duplicates to clean.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "crm-field-mapping",
    [
      [
        "customer",
        "I can't map our custom 'lead source' field. The dropdown only shows standard fields.",
      ],
      ["staff", "Custom field mapping is on the roadmap for Q1."],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "I can't map our custom 'lead source' field. The dropdown only shows standard fields.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "crm-sync-error",
    [
      [
        "customer",
        "Sync status says 'error 429' since yesterday. What does that mean and what do I do?",
      ],
      [
        "staff",
        "Your CRM is limiting how many requests we send. It retries by itself; I've slowed the sync for your account.",
      ],
      ["customer", "Would help if the error said that in plain words"],
    ],
    [
      signal(
        integrations,
        ["crm-sync-gaps", "slow-pages"],
        "Sync status says 'error 429' since yesterday. What does that mean and what do I do?",
        { flags: ["bug"] },
      ),
      signal(integrations, "crm-sync-gaps", "Would help if the error said that in plain words", {
        severity: "low",
      }),
    ],
  ),
  ticket(
    "crm-deal-stage",
    [
      [
        "customer",
        "When a prospect replies, can you create a deal in the CRM automatically? Right now my reps do it by hand and forget half.",
      ],
      ["staff", "Not today, but you can do it with our webhook and an automation tool."],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "When a prospect replies, can you create a deal in the CRM automatically? Right now my reps do it by hand and forget half.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "crm-positive",
    [
      [
        "customer",
        "The new two-way sync works really well. Our CRM finally matches what's in the tool. Thanks to whoever built it.",
      ],
      ["staff", "I'll pass it on, thank you!"],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "The new two-way sync works really well. Our CRM finally matches what's in the tool.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
  ),
  ticket(
    "calendar-link",
    [
      ["customer", "Is there a calendar integration so meetings booked from emails are counted?"],
      ["staff", "Not yet. You can mark replies as 'meeting booked' manually."],
    ],
    [
      signal(
        integrations,
        ["unclear-results", "crm-sync-gaps"],
        "Is there a calendar integration so meetings booked from emails are counted?",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "zapier-de",
    [
      [
        "customer",
        "Gibt es eine Integration mit unserem Ticketsystem? Wir wollen Antworten automatisch weiterleiten.",
      ],
      ["staff", "Über Webhooks ist das möglich. Ich schicke Ihnen die Doku."],
    ],
    [
      signal(
        integrations,
        "crm-sync-gaps",
        "Gibt es eine Integration mit unserem Ticketsystem? Wir wollen Antworten automatisch weiterleiten.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
    { lang: "de" },
  ),
  ticket(
    "crm-owner-wrong",
    [
      [
        "customer",
        "Contacts synced to the CRM are all assigned to me, even the ones my colleague prospected. Ownership is wrong.",
      ],
      [
        "staff",
        "Owner mapping uses the user who connected the integration. You can switch it to 'sequence owner' in settings.",
      ],
    ],
    [
      signal(
        integrations,
        ["crm-sync-gaps", "team-sharing"],
        "Contacts synced to the CRM are all assigned to me, even the ones my colleague prospected.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "api-docs",
    [
      [
        "customer",
        "Your API docs don't say which fields are required to create a contact. I keep getting a 400 with no detail.",
      ],
      [
        "staff",
        "Sorry about that. Email is required, everything else optional. We'll improve the error and docs.",
      ],
    ],
    [
      signal(
        integrations,
        "slow-first-setup",
        "Your API docs don't say which fields are required to create a contact. I keep getting a 400 with no detail.",
        { flags: ["bug"], severity: "low" },
      ),
    ],
  ),

  // --- Billing and account ----------------------------------------------------
  ticket(
    "unexpected-renewal",
    [
      [
        "customer",
        "I was charged €1,188 for an annual renewal. I thought I was on monthly! Nobody reminded me.",
      ],
      [
        "staff",
        "Your plan was annual from the start. We send a reminder 30 days before, but it may have gone to the previous admin.",
      ],
      ["customer", "Then you need to send it to all admins. I want a refund."],
    ],
    [
      signal(
        billing,
        "unexpected-invoice",
        "I was charged €1,188 for an annual renewal. I thought I was on monthly! Nobody reminded me.",
        { severity: "high" },
      ),
      signal(
        billing,
        "unexpected-invoice",
        "Then you need to send it to all admins. I want a refund.",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "unexpected-seat",
    [
      ["customer", "Why did our invoice go up? We didn't add anyone."],
      [
        "staff",
        "A seat was added when a colleague accepted an invite on the 3rd. Shall I remove it?",
      ],
      ["customer", "Yes please. Adding a seat should ask the admin first."],
    ],
    [
      signal(
        billing,
        ["unexpected-invoice", "team-sharing"],
        "Why did our invoice go up? We didn't add anyone.",
        { severity: "medium" },
      ),
      signal(billing, "unexpected-invoice", "Adding a seat should ask the admin first.", {
        flags: ["feature_request"],
      }),
    ],
  ),
  ticket(
    "unexpected-topup",
    [
      ["customer", "There's an auto top-up of credits I never activated. 3 charges this month."],
      [
        "staff",
        "Auto top-up was turned on during your trial. I've turned it off and refunded the last charge.",
      ],
    ],
    [
      signal(
        billing,
        ["unexpected-invoice", "credits-run-out"],
        "There's an auto top-up of credits I never activated. 3 charges this month.",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "unexpected-fr",
    [
      [
        "customer",
        "Bonjour, j'ai reçu une facture alors que j'avais annulé en août. Pouvez-vous vérifier ?",
      ],
      [
        "staff",
        "Bonjour, l'annulation n'avait pas été confirmée. Je vous rembourse et je clôture le compte.",
      ],
    ],
    [
      signal(
        billing,
        ["unexpected-invoice", "hard-to-cancel"],
        "j'ai reçu une facture alors que j'avais annulé en août.",
        { severity: "high" },
      ),
    ],
    { lang: "fr" },
  ),
  ticket(
    "vat-invoice",
    [
      [
        "customer",
        "Our invoice is missing our VAT number so our accountant can't book it. Can you resend?",
      ],
      ["staff", "Done. You can add the VAT number in Billing so it appears on future invoices."],
    ],
    [
      signal(
        billing,
        "unexpected-invoice",
        "Our invoice is missing our VAT number so our accountant can't book it.",
        { sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "cancel-where",
    [
      [
        "customer",
        "Where is the cancel button? I've looked everywhere. Do I really have to email you?",
      ],
      ["staff", "Cancellation is under Billing, Plan, at the bottom. I can also do it for you."],
      ["customer", "It shouldn't be hidden like that."],
    ],
    [
      signal(
        billing,
        "hard-to-cancel",
        "Where is the cancel button? I've looked everywhere. Do I really have to email you?",
        { flags: ["churn_signal"] },
      ),
      signal(billing, "hard-to-cancel", "It shouldn't be hidden like that.", { severity: "low" }),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "pause-plan",
    [
      [
        "customer",
        "We're pausing outbound over the summer. Can we pause the subscription instead of cancelling?",
      ],
      [
        "staff",
        "We don't offer pausing at the moment. You could downgrade to Starter for those months.",
      ],
    ],
    [
      signal(billing, "hard-to-cancel", "Can we pause the subscription instead of cancelling?", {
        flags: ["feature_request"],
        sentiment: "neutral",
      }),
    ],
    { window: { before: "2026-06-30" } },
  ),
  ticket(
    "downgrade-blocked",
    [
      [
        "customer",
        "I can't downgrade to Starter because I have 3 seats. I removed 2 users but it still says 3 seats.",
      ],
      ["staff", "Seats are freed at the end of the billing period. I've done it manually for you."],
    ],
    [
      signal(
        billing,
        ["hard-to-cancel", "team-sharing"],
        "I can't downgrade to Starter because I have 3 seats. I removed 2 users but it still says 3 seats.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "price-founder",
    [
      [
        "customer",
        "I'm a solo founder. €99 a month is a lot when I'm only sending to 300 prospects. Is there a smaller plan?",
      ],
      ["staff", "Starter is our smallest plan. We sometimes run founder discounts, I'll check."],
    ],
    [
      signal(
        billing,
        "price-small-teams",
        "I'm a solo founder. €99 a month is a lot when I'm only sending to 300 prospects. Is there a smaller plan?",
        { flags: ["churn_signal"] },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "price-compare",
    [
      [
        "customer",
        "A competitor offers unlimited mailboxes for half your price. Why should we stay?",
      ],
      [
        "staff",
        "Fair question. Our data and sequences are in one place, which saves setup. Happy to walk you through the value.",
      ],
    ],
    [
      signal(
        billing,
        "price-small-teams",
        "A competitor offers unlimited mailboxes for half your price. Why should we stay?",
        { flags: ["churn_signal"], severity: "high" },
      ),
    ],
    { audience: AT_RISK_STARTUP },
  ),
  ticket(
    "credits-unclear",
    [
      ["customer", "How are credits counted? I revealed 50 emails and 120 credits are gone."],
      [
        "staff",
        "Phone numbers cost 2 credits each, and you had 'reveal phone' on. I'll restore 70 credits.",
      ],
      ["customer", "That should be much clearer before I click"],
    ],
    [
      signal(
        billing,
        "credits-run-out",
        "How are credits counted? I revealed 50 emails and 120 credits are gone.",
        { flags: ["bug"] },
      ),
      signal(billing, "credits-run-out", "That should be much clearer before I click", {
        severity: "low",
      }),
    ],
  ),
  ticket(
    "credits-rollover",
    [
      ["customer", "Unused credits disappear at the end of the month? I paid for them."],
      ["staff", "Monthly credits don't roll over. Top-up credits do, for 12 months."],
    ],
    [
      signal(
        billing,
        ["credits-run-out", "price-small-teams"],
        "Unused credits disappear at the end of the month? I paid for them.",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "credits-nl",
    [
      ["customer", "Mijn credits waren na een week al op. Hoe kan dat?"],
      [
        "staff",
        "Bij het verrijken van een lijst worden credits per contact gebruikt. Ik stuur je een overzicht.",
      ],
    ],
    [signal(prospects, "credits-run-out", "Mijn credits waren na een week al op. Hoe kan dat?")],
    { lang: "nl" },
  ),
  ticket(
    "sso-request",
    [
      ["customer", "Our IT requires single sign-on for all tools. Do you support it?"],
      ["staff", "SSO is available on Scale."],
    ],
    [
      signal(
        billing,
        "team-sharing",
        "Our IT requires single sign-on for all tools. Do you support it?",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "roles-manager",
    [
      [
        "customer",
        "I want my team lead to see all reps' sequences without being admin. Is there a manager role?",
      ],
      ["staff", "Not yet. Today it's admin or member. I've added your vote."],
    ],
    [
      signal(
        billing,
        "team-sharing",
        "I want my team lead to see all reps' sequences without being admin. Is there a manager role?",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "shared-contacts",
    [
      [
        "customer",
        "Two of my reps contacted the same prospect the same day. Can't the tool warn when someone else already has the contact in a sequence?",
      ],
      ["staff", "There's a 'contact owner' rule you can enable. I'll show you."],
    ],
    [
      signal(
        sequences,
        ["team-sharing", "duplicate-contacts"],
        "Two of my reps contacted the same prospect the same day. Can't the tool warn when someone else already has the contact in a sequence?",
        { flags: ["feature_request"] },
      ),
    ],
  ),
  ticket(
    "login-2fa",
    [
      [
        "customer",
        "Lost my phone, can't log in because of 2FA. Urgent, I have a sequence to launch today.",
      ],
      ["staff", "I've reset 2FA after verifying your identity. You can log in now."],
      ["customer", "Thanks for the quick help!"],
    ],
    [
      signal(billing, "support-experience", "Thanks for the quick help!", {
        sentiment: "positive",
        severity: "low",
      }),
    ],
  ),

  // --- Cross-cutting: speed, onboarding, support -----------------------------
  ticket(
    "slow-contacts-page",
    [
      [
        "customer",
        "The contacts page takes 15 seconds to load with 20k contacts. Every filter change is another 15 seconds.",
      ],
      ["staff", "We know large lists are slow. Improvements are in progress."],
    ],
    [
      signal(
        prospects,
        "slow-pages",
        "The contacts page takes 15 seconds to load with 20k contacts. Every filter change is another 15 seconds.",
        { severity: "high" },
      ),
    ],
  ),
  ticket(
    "slow-reports",
    [
      ["customer", "Reports page times out when I select 'last 6 months'."],
      ["staff", "Thanks, logged as a bug. Smaller ranges work in the meantime."],
    ],
    [
      signal(
        sequences,
        ["slow-pages", "unclear-results"],
        "Reports page times out when I select 'last 6 months'.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "slow-inbox",
    [
      ["customer", "Inbox is so slow today. Clicking a reply takes ages to open."],
      ["staff", "We had a slowdown this morning, it's resolved now."],
    ],
    [
      signal(
        messaging,
        "slow-pages",
        "Inbox is so slow today. Clicking a reply takes ages to open.",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "slow-save",
    [
      [
        "customer",
        "Saved a sequence, got a spinner, then it said 'something went wrong'. Lost 20 minutes of edits.",
      ],
      ["staff", "Sorry. Autosave is coming so this won't happen again."],
    ],
    [
      signal(
        sequences,
        "slow-pages",
        "Saved a sequence, got a spinner, then it said 'something went wrong'. Lost 20 minutes of edits.",
        { flags: ["bug"], severity: "high" },
      ),
    ],
  ),
  ticket(
    "slow-sync",
    [
      ["customer", "CRM sync has been running for 6 hours. Is it stuck?"],
      ["staff", "A large first sync can take a while, but 6 hours is too long. I've restarted it."],
    ],
    [
      signal(
        integrations,
        ["slow-pages", "crm-sync-gaps"],
        "CRM sync has been running for 6 hours. Is it stuck?",
        { flags: ["bug"] },
      ),
    ],
  ),
  ticket(
    "onboarding-lost",
    [
      [
        "customer",
        "Just signed up for the trial. There are so many settings. Where do I even start?",
      ],
      [
        "staff",
        "Welcome! The checklist on the home page has 4 steps. I can also book you a 20 min setup call.",
      ],
    ],
    [
      signal(sequences, "slow-first-setup", "There are so many settings. Where do I even start?", {
        severity: "low",
      }),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  ticket(
    "onboarding-import",
    [
      [
        "customer",
        "CSV import fails with 'invalid format' but doesn't say which row. 2000 rows, I can't check them all.",
      ],
      ["staff", "Row 412 had a line break in a field. We'll show the row number in the error."],
    ],
    [
      signal(
        prospects,
        "slow-first-setup",
        "CSV import fails with 'invalid format' but doesn't say which row.",
        { flags: ["bug"] },
      ),
    ],
    { audience: { lifecycle: ["trial"] } },
  ),
  ticket(
    "onboarding-positive",
    [
      [
        "customer",
        "Setup call with Marta was super helpful, we launched our first sequence in 30 min.",
      ],
      ["staff", "Glad to hear it! I'll let her know."],
    ],
    [
      signal(
        sequences,
        ["slow-first-setup", "support-experience"],
        "Setup call with Marta was super helpful, we launched our first sequence in 30 min.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
    { audience: { lifecycle: ["trial", "active"] }, staff: "Marta" },
  ),
  ticket(
    "support-slow",
    [
      [
        "customer",
        "I opened a ticket 4 days ago and got no answer. For a paid tool that's not ok.",
      ],
      [
        "staff",
        "You're right, sorry. We had a backlog. Here's the answer to your original question.",
      ],
    ],
    [
      signal(
        billing,
        "support-experience",
        "I opened a ticket 4 days ago and got no answer. For a paid tool that's not ok.",
      ),
    ],
  ),
  ticket(
    "support-bot",
    [
      ["customer", "The chatbot keeps sending me help articles. I want a human."],
      ["staff", "Hi, I'm here now. What can I help with?"],
    ],
    [
      signal(
        billing,
        "support-experience",
        "The chatbot keeps sending me help articles. I want a human.",
        { severity: "low" },
      ),
    ],
  ),
  ticket(
    "support-great",
    [
      [
        "customer",
        "Thank you Jonas, you went above and beyond to fix our CRM mapping. Best support of any tool we use.",
      ],
      ["staff", "That's very kind, thank you!"],
    ],
    [
      signal(
        integrations,
        "support-experience",
        "you went above and beyond to fix our CRM mapping. Best support of any tool we use.",
        { sentiment: "positive", severity: "low" },
      ),
    ],
    { staff: "Jonas" },
  ),
  ticket(
    "uncategorized-darkmode",
    [
      ["customer", "Any plans for dark mode? I work late and the white screen is harsh."],
      ["staff", "Not on the roadmap right now, but I'll log the request."],
    ],
    [
      signal(
        sequences,
        "uncategorized",
        "Any plans for dark mode? I work late and the white screen is harsh.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "uncategorized-mobile",
    [
      ["customer", "Is there a mobile app? I'd like to answer replies on the go."],
      ["staff", "No app yet, but the web app works on mobile browsers."],
    ],
    [
      signal(
        messaging,
        "uncategorized",
        "Is there a mobile app? I'd like to answer replies on the go.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
  ticket(
    "uncategorized-video",
    [
      [
        "customer",
        "Can I add a personalized video to an email step? Prospects respond well to video.",
      ],
      ["staff", "Not natively. You can paste a link to a video tool."],
    ],
    [
      signal(
        messaging,
        "uncategorized",
        "Can I add a personalized video to an email step? Prospects respond well to video.",
        { flags: ["feature_request"], sentiment: "neutral", severity: "low" },
      ),
    ],
  ),
];
