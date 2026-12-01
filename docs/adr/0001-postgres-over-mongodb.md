# ADR 0001: PostgreSQL + pgvector over MongoDB

**Status:** Accepted
**Date:** 2026-12-02

## Context

SkillForge needs one primary database for everything the app stores:

- **Highly connected data.** A user has progress on many topics; topics belong to modules and have prerequisites (a graph); problems have many attempts; cards have scheduling state and a review history. Most screens combine several of these (e.g. "today's due cards with their topic and module").
- **Multi-step writes that must be atomic.** Rating a card updates its FSRS schedule, writes a review log, and appends an XP event. If one part fails, none may happen, or XP and progress drift apart.
- **Analytics.** Weekly trends, weakest patterns and retention curves (Phase 5) are aggregations across attempts, reviews and XP events over time windows.
- **AI search.** "Ask my notes" (Phase 6) needs vector similarity search over note embeddings, combined with keyword search and filtered by user.
- **Constraints:** weekends-only, one developer, low hosting budget. Every extra system to run, back up and learn has a real cost. The project should also build SQL depth (a syllabus module), since the author already knows MongoDB.

## Options considered

Note: MongoDB is a strong database (multi-document ACID transactions since 4.0, `$lookup` joins, schema validation, built-in sharding). The question isn't which is "better" in general, but which fits **this** data: SkillForge's data is a web of relationships, not self-contained documents.

**1. MongoDB + a separate vector database (e.g. Pinecone, Qdrant)**

- ➕ Familiar (author's daily database); flexible documents; fast to start.
- ➖ Relationships need `$lookup` or duplicated data, and the data here is mostly relational.
- ➖ Two databases to run and keep in sync (note in MongoDB, embedding in the vector DB): no transaction spans both.
- ➖ Teaches nothing new; misses the SQL learning goal.

**2. MongoDB Atlas with Atlas Vector Search**

- ➕ One managed service for documents and vectors; multi-document transactions exist.
- ➖ Still document-shaped for relational data; analytics via aggregation pipelines instead of SQL.
- ➖ Search features are built around the Atlas platform: local development uses the Atlas CLI's local deployment, a more specialised setup than a single plain database image.
- ➖ Same learning gap as option 1.

**3. PostgreSQL + pgvector (chosen)**

- ➕ Relational model, foreign keys and JOINs fit the data; the database enforces integrity.
- ➕ ACID transactions make "review + XP event" atomic by default.
- ➕ SQL window functions and CTEs answer the analytics questions directly.
- ➕ pgvector adds vector columns and HNSW indexes **in the same database**: hybrid search (full-text + vector) in one query, in one transaction, scoped by `user_id`.
- ➕ Runs identically everywhere: one Docker image (`pgvector/pgvector:pg18`) for local dev, Testcontainers tests and CI; many hosted options (Neon, Supabase, RDS).
- ➖ New to the author: schema design, migrations and SQL take time to learn.
- ➖ Schema changes need migrations (less flexible than documents).
- ➖ pgvector is slower than specialised vector DBs at very large scale (millions of vectors).

## Decision

Use **PostgreSQL with the pgvector extension** as the single primary database, accessed through Drizzle ORM with versioned migrations; analytics queries are written in raw SQL. Redis stays for cache, rate limits and queues, but nothing that can't be rebuilt.

## Consequences

**Easier**

- Data integrity (foreign keys, `NOT NULL`, unique constraints) is enforced by the database, not only by app code.
- Atomic multi-step writes with plain transactions.
- One system to run, back up and test; one connection pool; one migration history.
- Analytics and RAG search live next to the data they query.

**Harder**

- Learning curve: SQL, indexes, migrations (accepted on purpose; it's a learning goal).
- Every schema change goes through a migration, and applied migrations can never be edited (enforced by a Claude Code hook).
- Flexible, schema-less data needs a deliberate choice (`jsonb` columns where it fits, e.g. user settings, AI review results).

**Revisit if**

- Note embeddings grow past what pgvector's HNSW handles comfortably (roughly millions of vectors, or recall@5 dropping in the retrieval evals). Then consider a dedicated vector store for that one feature.
- Write load outgrows a single Postgres instance (very unlikely for this app). Then read replicas or partitioning come first.

## The 30-second interview answer

> "SkillForge's data is relational: users, topics with prerequisites, attempts, review history. Rating a card has to update the schedule and award XP atomically. So I wanted foreign keys and transactions, and SQL for the analytics. The app also needs vector search for RAG over notes. Instead of running MongoDB plus a separate vector database and keeping them in sync, I used Postgres with pgvector, so relational data, full-text and vector search live in one database and one transaction. The trade-off was learning SQL and migrations, which was a goal anyway, and I'd move embeddings to a dedicated vector store only if retrieval evals showed pgvector hitting its limits."
