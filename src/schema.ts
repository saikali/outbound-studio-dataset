/**
 * Data contracts for the Outbound Studio dataset.
 *
 * Every file the generator writes is validated against these schemas, and
 * consumers (the Customer voice pipeline, the support agent prototype) can
 * import them to validate on read. See DATA_DICTIONARY.md for field meanings.
 */
import { z } from "zod";

// ---------------------------------------------------------------------------
// Reference lists
// ---------------------------------------------------------------------------

export const CompanySchema = z.object({
  name: z.string(),
  subtitle: z.string(),
  one_liner: z.string(),
  fictional: z.literal(true),
  note: z.string(),
});

export const ProductAreaSchema = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: z.string(),
  description: z.string(),
});

export const TopicSchema = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: z.string(),
  description: z.string(),
});

// ---------------------------------------------------------------------------
// Shared enums
// ---------------------------------------------------------------------------

export const LANGUAGES = ["en", "fr", "nl", "de", "es"] as const;
export const LanguageSchema = z.enum(LANGUAGES);

export const SEGMENTS = ["startup", "smb", "mid_market"] as const;
export const SegmentSchema = z.enum(SEGMENTS);

export const LIFECYCLE_STAGES = ["trial", "active", "at_risk", "churned"] as const;
export const LifecycleStageSchema = z.enum(LIFECYCLE_STAGES);

export const PLANS = ["starter", "growth", "scale"] as const;
export const PlanSchema = z.enum(PLANS);

export const SENTIMENTS = ["negative", "mixed", "neutral", "positive"] as const;
export const SentimentSchema = z.enum(SENTIMENTS);

export const SEVERITIES = ["low", "medium", "high"] as const;
export const SeveritySchema = z.enum(SEVERITIES);

export const FLAGS = ["bug", "feature_request", "churn_signal"] as const;
export const FlagSchema = z.enum(FLAGS);

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

export const AccountSchema = z.object({
  id: z.string().regex(/^acc_\d{3}$/),
  name: z.string(),
  domain: z.string().endsWith(".example"),
  plan: PlanSchema,
  seats: z.number().int().positive(),
  size_band: z.enum(["1-10", "11-50", "51-200", "201-1000"]),
  segment: SegmentSchema,
  country: z.string().length(2),
  language: LanguageSchema,
  lifecycle_stage: LifecycleStageSchema,
  customer_since: z.string().date(),
  /** Placeholder for a future CRM link. Never a real CRM id. */
  crm_id: z.string().regex(/^crm_\d{5}$/),
});

// ---------------------------------------------------------------------------
// Bronze: raw source exports, one shape per source (as a sync tool would land them)
// ---------------------------------------------------------------------------

/** Support tickets, shaped like a help desk export (Intercom-style). */
export const SupportTicketSchema = z.object({
  id: z.string().regex(/^tk_\d{4}$/),
  type: z.literal("conversation"),
  state: z.enum(["open", "closed"]),
  created_at: z.number().int(), // unix seconds
  updated_at: z.number().int(),
  channel: z.enum(["chat", "email"]),
  contact: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email(),
    account_id: z.string().nullable(),
  }),
  conversation_parts: z.array(
    z.object({
      id: z.string(),
      author: z.object({ type: z.enum(["user", "admin", "bot"]), name: z.string() }),
      body: z.string(), // HTML, as help desks export it
      created_at: z.number().int(),
    }),
  ),
  tags: z.array(z.string()),
});

/** Sales and account calls, shaped like a call recording tool export. */
export const SalesCallSchema = z.object({
  call_id: z.string().regex(/^call_\d{4}$/),
  title: z.string(),
  account_id: z.string(),
  started_at: z.string().datetime(),
  duration_seconds: z.number().int().positive(),
  language: LanguageSchema,
  participants: z.array(
    z.object({
      name: z.string(),
      side: z.enum(["internal", "external"]),
      role: z.string(),
    }),
  ),
  transcript: z.array(
    z.object({
      speaker: z.string(),
      start_ms: z.number().int().nonnegative(),
      text: z.string(),
    }),
  ),
});

/** Internal discussion threads, shaped like a team chat export (Slack-style). */
export const InternalThreadSchema = z.object({
  channel: z.string().startsWith("#"),
  thread_ts: z.string().regex(/^\d+\.\d{6}$/),
  /**
   * Simplification: in a real export the account is only named in the text.
   * Here the sync step is assumed to have linked it already.
   */
  linked_account_id: z.string().nullable(),
  messages: z.array(
    z.object({
      ts: z.string().regex(/^\d+\.\d{6}$/),
      user_id: z.string().regex(/^U[A-Z0-9]+$/),
      user_name: z.string(),
      text: z.string(), // Slack-style mrkdwn
    }),
  ),
});

// ---------------------------------------------------------------------------
// Ground truth for the quality check
// ---------------------------------------------------------------------------

export const ExpectedInsightSchema = z.object({
  quote: z.string().min(1),
  product_area: z.string(),
  topics: z.array(z.string()).min(1).max(2),
  sentiment: SentimentSchema,
  severity: SeveritySchema,
  flags: z.array(FlagSchema),
});

export const GroundTruthEntrySchema = z.object({
  source: z.enum(["support_ticket", "sales_call", "internal_discussion"]),
  source_id: z.string(),
  is_noise: z.boolean(),
  expected_insights: z.array(ExpectedInsightSchema),
});

export type Company = z.infer<typeof CompanySchema>;
export type ProductArea = z.infer<typeof ProductAreaSchema>;
export type Topic = z.infer<typeof TopicSchema>;
export type Language = z.infer<typeof LanguageSchema>;
export type Segment = z.infer<typeof SegmentSchema>;
export type LifecycleStage = z.infer<typeof LifecycleStageSchema>;
export type Account = z.infer<typeof AccountSchema>;
export type SupportTicket = z.infer<typeof SupportTicketSchema>;
export type SalesCall = z.infer<typeof SalesCallSchema>;
export type InternalThread = z.infer<typeof InternalThreadSchema>;
export type ExpectedInsight = z.infer<typeof ExpectedInsightSchema>;
export type GroundTruthEntry = z.infer<typeof GroundTruthEntrySchema>;
