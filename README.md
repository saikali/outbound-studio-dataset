# Outbound Studio dataset

A fictional, fully synthetic dataset of customer conversations for **Outbound Studio, a fictional sales outreach tool**. It feeds my portfolio prototypes, starting with [Customer voice](https://github.com/saikali/customer-voice).

> Everything here is made up: the company, its customers, the people and every word they say. No real company, person or conversation was used. Company domains use the reserved `.example` domain.

## What's inside

| File                                    | What it is                                                                                        |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `reference/company.json`                | The fictional company in one line                                                                 |
| `reference/product_areas.json`          | 6 product areas, each with a one-line description                                                 |
| `reference/topics.json`                 | 21 topics plus "Uncategorized", each with a one-line description                                  |
| `data/accounts.json`                    | 90 customer accounts: plan, size, segment, country, language, lifecycle stage, CRM id placeholder |
| `data/bronze/support_tickets.json`      | Help desk export (Intercom-style), open and closed                                                |
| `data/bronze/sales_calls.json`          | Call recording export: transcript excerpts with speakers and timestamps                           |
| `data/bronze/internal_discussions.json` | Team chat export (Slack-style) where colleagues pass on what customers said                       |
| `data/ground_truth.json`                | 25 conversations with the insights a careful reader should extract, for quality checks            |
| `data/manifest.json`                    | Counts and the random seed used                                                                   |

Field definitions are in [DATA_DICTIONARY.md](DATA_DICTIONARY.md).

"Bronze" is the raw layer: each source keeps its own shape, the way a sync tool would land it in a warehouse. Turning these into one common shape is the consumer's job (that is the point of the Customer voice pipeline).

## How it was made

Every conversation is hand-written as a **seed** in `src/content/`, together with the insights it should produce. The generator (`src/build.ts`) adds the rest with a seeded random number generator, so the output is identical on every run:

- matches each seed to an account (same language; churn signals go to small, at-risk or churned accounts),
- gives it a date within June to November 2026, following the topic's trend,
- renders it in the raw shape of its source (HTML bodies for tickets, timestamps for calls, `thread_ts` for chat).

Writing the text by hand, instead of generating it with an LLM, keeps the quotes varied and makes the answer key exact.

## Patterns built in

So an analysis has something to find:

| Pattern                 | Where                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| A rising topic          | "Emails landing in spam" grows month after month                                                                                           |
| A new topic             | "AI drafts sound generic" appears after the AI email writer launches (17 Aug 2026)                                                         |
| A fading topic          | "Mailbox keeps disconnecting" becomes rare after a fix ships (7 Sep 2026)                                                                  |
| A cross-cutting topic   | "Slow pages and timeouts" touches almost every product area                                                                                |
| Clustered churn signals | Mostly on outbound channels and billing, mostly from startups                                                                              |
| Also                    | Feature requests, bugs, rare positive feedback, noise (auto-replies, empty chats, off-topic), open tickets, five languages, uneven writing |

Each pattern is checked by a test in `tests/dataset.test.ts`.

## Room for the next prototype

A second prototype (a support agent) will reuse this company. The schema leaves room for a knowledge base, a bug tracker and more CRM fields; they are not built yet. See "Planned extensions" in the data dictionary.

## Run it

Requires Node 20 or later.

```bash
npm install
npm run generate   # writes ./data
npm run check      # types, lint, format, tests, and validation of ./data
```

## Copyright

© 2026 Nathalie Saikali. All rights reserved: you're welcome to read the code and data, but not to reuse them without permission. Built with AI-assisted development.
