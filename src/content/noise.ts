/**
 * Conversations with nothing to extract: automated emails, empty chats, off-topic.
 * The pipeline should flag and skip them. Written from scratch.
 */
import type { Seed } from "./types.js";

function noise(
  key: string,
  kind: NonNullable<Seed["noise"]>,
  turns: Seed["turns"],
  lang: Seed["lang"] = "en",
): Seed {
  return { key, source: "ticket", lang, state: "closed", noise: kind, turns, signals: [] };
}

export const noiseTickets: Seed[] = [
  noise("auto-ooo", "automated", [
    [
      "customer",
      "I am out of the office until Monday with limited access to email. For urgent matters, contact my colleague.",
    ],
  ]),
  noise(
    "auto-ooo-fr",
    "automated",
    [["customer", "Je suis absent jusqu'au 2 septembre. Votre message sera traité à mon retour."]],
    "fr",
  ),
  noise(
    "auto-ooo-nl",
    "automated",
    [["customer", "Ik ben afwezig tot en met vrijdag. Uw e-mail wordt niet doorgestuurd."]],
    "nl",
  ),
  noise("auto-receipt", "automated", [
    [
      "customer",
      "Payment receipt: your payment of €99.00 was received. This is an automated message, please do not reply.",
    ],
  ]),
  noise("auto-bounce", "automated", [
    [
      "customer",
      "Delivery Status Notification (Failure). The email account that you tried to reach does not exist.",
    ],
  ]),
  noise("auto-newsletter", "automated", [
    ["customer", "This week in sales: 5 tips for better cold calls. Unsubscribe | View in browser"],
  ]),
  noise("auto-noreply", "automated", [
    ["customer", "Your password was changed. If this was you, no action is needed."],
  ]),
  noise("auto-calendar", "automated", [
    ["customer", "Invitation: Weekly sync @ Tue 10:00. Accept | Decline | Maybe"],
  ]),
  noise("empty-hi", "empty", [["customer", "hi"]]),
  noise("empty-hello", "empty", [
    ["customer", "Hello?"],
    ["staff", "Hi! How can I help?"],
  ]),
  noise("empty-blank", "empty", [["customer", "."]]),
  noise("empty-test", "empty", [["customer", "test"]]),
  noise("offtopic-job", "off_topic", [
    ["customer", "Hi, I saw you're hiring an SDR. Can I send my CV here?"],
    ["staff", "Thanks for your interest! Please apply through our careers page."],
  ]),
  noise("offtopic-vendor", "off_topic", [
    [
      "customer",
      "Hi! We help SaaS companies cut cloud costs by 30%. Who handles infrastructure at your company?",
    ],
  ]),
  noise("offtopic-partner", "off_topic", [
    ["customer", "We're an agency and would love to discuss a partnership. Who should I talk to?"],
    ["staff", "I'll forward you to our partnerships team."],
  ]),
  noise("offtopic-wrong-company", "off_topic", [
    [
      "customer",
      "Is this the support for the project management app? I can't log in to my boards.",
    ],
    ["staff", "I think you're looking for a different company, sorry!"],
  ]),
];
