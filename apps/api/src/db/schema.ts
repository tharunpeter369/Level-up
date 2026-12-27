// Phase 1 schema (spec: docs/specs/phase-1.md, "Data model changes"). See docs/data-model.md.
// After changing this file: `pnpm db:generate`, read the generated SQL, then `pnpm db:migrate`.
//
// Rules the database enforces (not just the app): every user-owned row has a user_id (SU-3),
// one note per topic (NOTE-1), no duplicate problems (PROB-2), one running timer (STUDY-1),
// sessions of 1-600 minutes (STUDY-3). Content rows are archived, never deleted (IMP-8).
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  doublePrecision,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ── Shared column helpers ────────────────────────────────────────────────────

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());
const archivedAt = () => timestamp("archived_at", { withTimezone: true });

// ── Enums ────────────────────────────────────────────────────────────────────

export const tierEnum = pgEnum("tier", ["core", "adv"]);
export const topicStatusEnum = pgEnum("topic_status", [
  "not_started",
  "learning",
  "done",
  "needs_revision",
]);
export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);
export const cardTypeEnum = pgEnum("card_type", [
  "concept",
  "pattern",
  "complexity",
  "output",
  "cloze",
  "resolve",
]);
export const cardSourceEnum = pgEnum("card_source", ["manual", "ai"]);

// ── Users ────────────────────────────────────────────────────────────────────

/** Phase 1 has exactly one row (SU-1). Phase 2 adds GitHub login columns (AUTH-6). */
export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  /** IANA name, e.g. "Asia/Kolkata". Days and weeks are computed in this zone (STUDY-6). */
  timezone: text("timezone").notNull(),
  email: text("email").unique(),
  githubId: text("github_id").unique(),
  avatarUrl: text("avatar_url"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Cookie sessions (AUTH-3): only the SHA-256 hash of the token is stored. */
export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("sessions_user_id_idx").on(t.userId),
    index("sessions_expires_at_idx").on(t.expiresAt),
  ],
);

// ── Syllabus content (imported from Markdown; shared by all users) ──────────

export const modules = pgTable("modules", {
  id: id(),
  /** "## Module <n>": the module's stable identity across re-imports. */
  number: integer("number").notNull().unique(),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").notNull(),
  archivedAt: archivedAt(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sections = pgTable(
  "sections",
  {
    id: id(),
    moduleId: uuid("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "restrict" }),
    /** "2.2", or "6.0" for a module without ### headings (IMP-2). Stable identity. */
    number: text("number").notNull().unique(),
    title: text("title").notNull(),
    sortOrder: integer("sort_order").notNull(),
    archivedAt: archivedAt(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("sections_module_id_idx").on(t.moduleId),
    // Lets topics reference (id, module_id) together: a topic's section must be in its module.
    unique("sections_id_module_unique").on(t.id, t.moduleId),
  ],
);

export const topics = pgTable(
  "topics",
  {
    id: id(),
    moduleId: uuid("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "restrict" }),
    sectionId: uuid("section_id").notNull(),
    /** Slug of the title, or a {#custom-id} override (IMP-7). Unique within its module. */
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    tier: tierEnum("tier").notNull(),
    sortOrder: integer("sort_order").notNull(),
    archivedAt: archivedAt(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("topics_module_slug_unique").on(t.moduleId, t.slug),
    // Composite FK: the (section, module) pair must exist in sections, so a topic can't sit in
    // a section of another module. Same pattern as problem_attempts → problems.
    foreignKey({
      name: "topics_section_in_module_fk",
      columns: [t.sectionId, t.moduleId],
      foreignColumns: [sections.id, sections.moduleId],
    }).onDelete("restrict"),
    index("topics_section_id_idx").on(t.sectionId),
  ],
);

export const doneWhenItems = pgTable(
  "done_when_items",
  {
    id: id(),
    moduleId: uuid("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "restrict" }),
    /** Same identity rules as topics (IMP-6, IMP-7). */
    slug: text("slug").notNull(),
    text: text("text").notNull(),
    sortOrder: integer("sort_order").notNull(),
    archivedAt: archivedAt(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [unique("done_when_items_module_slug_unique").on(t.moduleId, t.slug)],
);

// ── Per-user progress ────────────────────────────────────────────────────────

/** A row exists once the user changes a topic's status; no row means not_started. */
export const userTopicProgress = pgTable(
  "user_topic_progress",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "restrict" }),
    status: topicStatusEnum("status").notNull().default("not_started"),
    updatedAt: updatedAt(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.topicId] }),
    index("user_topic_progress_topic_id_idx").on(t.topicId),
  ],
);

export const notes = pgTable(
  "notes",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "restrict" }),
    bodyMd: text("body_md").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    unique("notes_user_topic_unique").on(t.userId, t.topicId), // NOTE-1: one note per topic
    index("notes_topic_id_idx").on(t.topicId),
    check("notes_body_md_length", sql`char_length(${t.bodyMd}) <= 50000`),
  ],
);

/** A row means "passed"; unticking deletes it (SYL-6). */
export const doneWhenChecks = pgTable(
  "done_when_checks",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => doneWhenItems.id, { onDelete: "restrict" }),
    passedAt: timestamp("passed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.itemId] }),
    index("done_when_checks_item_id_idx").on(t.itemId),
  ],
);

// ── Problem log ──────────────────────────────────────────────────────────────

/** Problem-level fields (PROB-2 field ownership): title, link, difficulty, patterns, summary. */
export const problems = pgTable(
  "problems",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url"),
    /** PROB-2 normalized link; null when there's no link. */
    normalizedUrl: text("normalized_url"),
    /** PROB-2 normalized title, used to match link-less problems. */
    normalizedTitle: text("normalized_title").notNull(),
    difficulty: difficultyEnum("difficulty").notNull(),
    summary: text("summary"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    // Lets child rows reference (id, user_id) together, so they can't point at another
    // user's problem (see problem_attempts).
    unique("problems_id_user_unique").on(t.id, t.userId),
    // PROB-2: a link is logged once per user. (Postgres treats NULLs as distinct, so many
    // link-less problems are fine here.)
    unique("problems_user_normalized_url_unique").on(t.userId, t.normalizedUrl),
    // PROB-2: a link-less title is logged once per user.
    uniqueIndex("problems_user_title_without_url_unique")
      .on(t.userId, t.normalizedTitle)
      .where(sql`${t.normalizedUrl} IS NULL`),
    check("problems_title_length", sql`char_length(${t.title}) BETWEEN 1 AND 200`),
    check("problems_summary_length", sql`${t.summary} IS NULL OR char_length(${t.summary}) <= 280`),
  ],
);

/** Patterns: links a problem to 1-3 Module 2.2 topics (the 1-3 rule is checked by the app). */
export const problemTopics = pgTable(
  "problem_topics",
  {
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.problemId, t.topicId] }),
    index("problem_topics_topic_id_idx").on(t.topicId),
  ],
);

/** Attempt-level fields (PROB-2): the date and whether it was solved without help. */
export const problemAttempts = pgTable(
  "problem_attempts",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id").notNull(),
    /** A calendar day in the user's timezone, so `date`, not `timestamptz`. */
    attemptedOn: date("attempted_on", { mode: "string" }).notNull(),
    solvedWithoutHelp: boolean("solved_without_help").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    // Composite foreign key: the attempt's (problem, user) pair must exist in problems, so an
    // attempt can only belong to its own user's problem. Deleting the problem deletes attempts.
    foreignKey({
      name: "problem_attempts_problem_owner_fk",
      columns: [t.problemId, t.userId],
      foreignColumns: [problems.id, problems.userId],
    }).onDelete("cascade"),
    index("problem_attempts_problem_id_idx").on(t.problemId),
    index("problem_attempts_user_attempted_on_idx").on(t.userId, t.attemptedOn),
  ],
);

// ── Study sessions ───────────────────────────────────────────────────────────

export const studySessions = pgTable(
  "study_sessions",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "restrict" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    /** Null while the timer is running (STUDY-2). */
    endedAt: timestamp("ended_at", { withTimezone: true }),
    note: text("note"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    // STUDY-1: at most one running timer per user.
    uniqueIndex("study_sessions_one_running_per_user")
      .on(t.userId)
      .where(sql`${t.endedAt} IS NULL`),
    // STUDY-3: a finished session lasts 1-600 minutes.
    check(
      "study_sessions_duration",
      sql`${t.endedAt} IS NULL OR (${t.endedAt} - ${t.startedAt} BETWEEN interval '1 minute' AND interval '600 minutes')`,
    ),
    index("study_sessions_user_started_at_idx").on(t.userId, t.startedAt),
    index("study_sessions_topic_id_idx").on(t.topicId),
  ],
);

// ── Phase 2: Memory engine (spec: docs/specs/phase-2.md) ─────────────────────

export const cards = pgTable(
  "cards",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "restrict" }),
    /** Set only on auto-created `resolve` cards for logged problems (REV-3). */
    problemId: uuid("problem_id"),
    type: cardTypeEnum("type").notNull(),
    front: text("front").notNull(),
    back: text("back").notNull(),
    source: cardSourceEnum("source").notNull().default("manual"),
    archivedAt: archivedAt(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    foreignKey({
      name: "cards_problem_owner_fk",
      columns: [t.problemId, t.userId],
      foreignColumns: [problems.id, problems.userId],
    }).onDelete("cascade"),
    uniqueIndex("cards_user_problem_unique")
      .on(t.userId, t.problemId)
      .where(sql`${t.problemId} IS NOT NULL`),
    check("cards_front_length", sql`char_length(${t.front}) BETWEEN 1 AND 2000`),
    check("cards_back_length", sql`char_length(${t.back}) BETWEEN 1 AND 5000`),
    index("cards_user_id_idx").on(t.userId),
    index("cards_topic_id_idx").on(t.topicId),
  ],
);

export const cardStates = pgTable(
  "card_states",
  {
    cardId: uuid("card_id")
      .primaryKey()
      .references(() => cards.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    stability: doublePrecision("stability"),
    difficulty: doublePrecision("difficulty"),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    state: smallint("state").notNull().default(0),
    lastReviewAt: timestamp("last_review_at", { withTimezone: true }),
    updatedAt: updatedAt(),
  },
  (t) => [index("card_states_user_due_at_idx").on(t.userId, t.dueAt)],
);

export const reviewLogs = pgTable(
  "review_logs",
  {
    id: id(),
    cardId: uuid("card_id")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: smallint("rating").notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }).notNull(),
    elapsedDays: doublePrecision("elapsed_days"),
    scheduledDays: doublePrecision("scheduled_days"),
  },
  (t) => [
    check("review_logs_rating_range", sql`${t.rating} BETWEEN 1 AND 4`),
    index("review_logs_user_reviewed_at_idx").on(t.userId, t.reviewedAt),
    index("review_logs_card_id_idx").on(t.cardId),
  ],
);

// ── Phase 2: Gamification ────────────────────────────────────────────────────

export const xpEvents = pgTable(
  "xp_events",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    amount: integer("amount").notNull(),
    refType: text("ref_type"),
    refId: uuid("ref_id"),
    /** Idempotency key preventing double XP grants (XP-2). */
    sourceKey: text("source_key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("xp_events_user_source_key_unique").on(t.userId, t.sourceKey),
    index("xp_events_user_created_at_idx").on(t.userId, t.createdAt),
  ],
);

export const dailyQuests = pgTable(
  "daily_quests",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    type: text("type").notNull(),
    target: integer("target").notNull(),
    progress: integer("progress").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [unique("daily_quests_user_date_type_unique").on(t.userId, t.date, t.type)],
);

export const streaks = pgTable(
  "streaks",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    current: integer("current").notNull().default(0),
    longest: integer("longest").notNull().default(0),
    freezesAvailable: integer("freezes_available").notNull().default(0),
    lastActiveDate: date("last_active_date", { mode: "string" }),
    updatedAt: updatedAt(),
  },
  (t) => [check("streaks_freezes_range", sql`${t.freezesAvailable} BETWEEN 0 AND 2`)],
);
