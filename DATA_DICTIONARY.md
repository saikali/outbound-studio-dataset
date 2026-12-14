# Data dictionary

All schemas are defined in code in [`src/schema.ts`](src/schema.ts) (zod) and validated on every `npm run check`.

## Reference lists

**Product area** (`reference/product_areas.json`): `id`, `name`, `description`.

**Topic** (`reference/topics.json`): `id`, `name`, `description`. Topics are specific customer problems and can occur in any product area. `uncategorized` holds feedback that fits no topic.

## Account (`data/accounts.json`)

| Field                 | Meaning                                                  |
| --------------------- | -------------------------------------------------------- |
| `id`                  | `acc_001` to `acc_090`                                   |
| `name`, `domain`      | Invented company name, on the reserved `.example` domain |
| `plan`                | `starter`, `growth` or `scale`                           |
| `seats`               | Paid users                                               |
| `size_band`           | Employees: `1-10`, `11-50`, `51-200`, `201-1000`         |
| `segment`             | `startup`, `smb`, `mid_market`                           |
| `country`, `language` | ISO country code; `en`, `fr`, `nl`, `de` or `es`         |
| `lifecycle_stage`     | `trial`, `active`, `at_risk`, `churned`                  |
| `customer_since`      | ISO date                                                 |
| `crm_id`              | Placeholder for a future CRM link                        |

## Bronze: support ticket (`data/bronze/support_tickets.json`)

Shaped like a help desk export. Times are unix seconds.

| Field                  | Meaning                                                                           |
| ---------------------- | --------------------------------------------------------------------------------- |
| `id`                   | `tk_0001`, in date order                                                          |
| `state`                | `open` or `closed`. Consumers should wait for `closed` before extracting          |
| `channel`              | `chat` or `email`                                                                 |
| `contact`              | Person who wrote in. `account_id` is `null` for senders outside the customer base |
| `conversation_parts[]` | Messages. `author.type` is `user` (customer) or `admin` (support). `body` is HTML |
| `tags`                 | Help desk tags                                                                    |

## Bronze: sales call (`data/bronze/sales_calls.json`)

| Field                                                 | Meaning                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------- |
| `call_id`                                             | `call_0001`, in date order                                          |
| `title`, `started_at`, `duration_seconds`, `language` | Call metadata                                                       |
| `participants[]`                                      | `side` is `internal` (our rep) or `external` (customer or prospect) |
| `transcript[]`                                        | Excerpts: `speaker`, `start_ms` from call start, `text`             |

## Bronze: internal discussion (`data/bronze/internal_discussions.json`)

| Field               | Meaning                                                            |
| ------------------- | ------------------------------------------------------------------ |
| `channel`           | Team chat channel, for example `#customer-feedback`                |
| `thread_ts`         | Thread id, Slack-style (`seconds.micros`)                          |
| `linked_account_id` | Simplification: assumes the account was already linked during sync |
| `messages[]`        | `ts`, `user_id`, `user_name`, `text`                               |

## Ground truth (`data/ground_truth.json`)

One entry per sampled conversation: `source` (`support_ticket`, `sales_call`, `internal_discussion`), `source_id` (ticket id, call id or `thread_ts`), `is_noise`, and `expected_insights[]`:

| Field          | Meaning                                                   |
| -------------- | --------------------------------------------------------- |
| `quote`        | Verbatim text from the conversation                       |
| `product_area` | One area id                                               |
| `topics`       | 1 or 2 topic ids, ordered. The first is the primary topic |
| `sentiment`    | `negative`, `mixed`, `neutral`, `positive`                |
| `severity`     | `low`, `medium`, `high`                                   |
| `flags`        | Any of `bug`, `feature_request`, `churn_signal`           |

The sample is stratified: 10 tickets, 3 noise conversations, 6 calls and 6 internal threads, with some in other languages. Open tickets are never sampled.

## Planned extensions (not built)

For the support agent prototype:

- **Knowledge base**: help articles per product area, with ids that tickets can link to.
- **Bug tracker**: issues with status and affected area; tickets and insights would link via `bug_ids`.
- **CRM fields** on accounts: owner, contract value band, renewal date.

New fields will be added as optional, so existing consumers keep working.
