# Top 1% Software Engineer Syllabus

**For:** A MERN developer with ~4 years of experience
**Goal:** Become genuinely job-ready for top-tier product companies (FAANG/MAANG, top AI companies, high-paying startups), including full-stack AI and Forward Deployed Engineer (FDE) roles, and a strong engineer in the AI era.

---

## How to Use This Syllabus

**An honest note first.** No syllabus is truly bulletproof. Interviews involve some luck, and the bar shifts over time. But this covers essentially everything top companies test, plus the skills that make you strong on the job after you get in.

**What top companies actually evaluate:**

| Signal                     | Where it's tested              | Module |
| -------------------------- | ------------------------------ | ------ |
| Problem solving            | DSA coding rounds              | 2      |
| Designing at scale         | System design round            | 1, 3   |
| Code quality and structure | LLD / machine coding           | 4      |
| Depth in your domain       | Domain / tech deep-dive rounds | 5, 6   |
| Modern relevance           | AI-focused roles and projects  | 7      |
| Ownership and maturity     | Behavioral round               | 8      |
| Communication              | Every round                    | 8      |
| Working with customers     | FDE case and role-play rounds  | 9      |

**How to work through it:**

- Don't do the modules one after another. Run 2 or 3 in parallel (see the Roadmap section). DSA should run continuously throughout.
- Topics marked **[Core]** are must-know. Topics marked **[Adv]** are what move you from "passed" to "strong hire" or senior level.
- Every module ends with a **"Done when"** test. Don't move on to maintenance mode for a module until you pass it honestly.

---

## Module 1: CS Fundamentals

These are what separate engineers who understand systems from those who only know frameworks. They also power your system design answers.

### 1.1 Operating Systems

> **Learning order & think-first habit (OS):** Start with _processes vs threads_, then _memory_, then _concurrency bugs_, and finish with _non-blocking I/O_. For any OS question, ask: **(1)** Is the work CPU-bound or I/O-bound? **(2)** Is state shared across threads or isolated per process? **(3)** What happens when the machine hits memory or connection limits?

- [Core] Processes vs threads, context switching, CPU scheduling basics
  - _Think first:_ Pick processes for crash isolation and memory safety; pick threads for cheap communication over shared state — then plan for locks.
  - _Edge cases to practice:_ fork + copy-on-write (memory spikes only when pages are written), creating one thread per request vs a bounded thread pool, context-switch thrashing when runnable threads far exceed CPU cores, and zombie/orphan processes.
- [Core] Memory: stack vs heap, virtual memory, paging, garbage collection basics
  - _Think first:_ Separate _virtual address space_ from _physical RAM_ (RSS) — a process can allocate more than RAM and still crawl from swapping.
  - _Edge cases to practice:_ stack overflow from deep recursion, memory leaks even with GC (forgotten listeners, unbounded caches), page-fault thrashing (swap storm), Linux OOM killer stopping a process, and stop-the-world GC pauses hurting `p99` latency.
- [Core] Concurrency: race conditions, mutexes, semaphores, deadlocks and how to prevent them
  - _Think first:_ Before adding a lock, ask whether you can remove shared mutable state completely (message passing, immutable data, or atomic ops).
  - _Edge cases to practice:_ the four deadlock conditions (_mutual exclusion_, _hold-and-wait_, _no preemption_, and _circular wait_ — break _circular wait_ with a fixed lock order), check-then-act races (`if (!exists) insert()`), starvation under unfair locks, priority inversion, and mutex (1 owner) vs semaphore (count permits, no owner).
- [Core] Blocking vs non-blocking I/O, async I/O, and how epoll/kqueue enable Node's model
  - _Think first:_ Ask whether the task waits on _network/disk_ (event loop shines) or burns _CPU_ (blocks every other user on Node's single JS thread).
  - _Edge cases to practice:_ CPU-heavy work (image resizing, huge `JSON.parse`, bcrypt) starving the event loop, `dns.lookup()` and `fs` calls using libuv's default 4-thread pool (whereas `dns.resolve*()` uses `c-ares` directly and bypasses the pool), `select`/`poll` `O(n)` scanning vs `epoll`/`kqueue` ready-event delivery, open file-descriptor limits (`ulimit -n` / `EMFILE`) and per-connection socket memory when scaling toward 10,000 concurrent connections, and backpressure when producers outpace slow clients.
- [Adv] File systems, page cache, system calls
  - _Interview focus:_ Explain why reads right after a write feel instant (OS page cache), why databases call `fsync` before confirming durable commits, and the user-to-kernel mode switch cost of syscalls.

### 1.2 Networking

> **Think first (Networking):** Trace every request layer by layer: **name (DNS) → connection (TCP) → encryption (TLS) → HTTP rules & caching**. For real-time features, ask one question first: _does the client need to send frequent messages back?_ (No → SSE; Yes → WebSockets.)

- [Core] DNS resolution step by step
  - _Think first:_ Short TTL speeds up failover during outages but raises lookup load; long TTL cuts lookup latency but slows cutovers.
  - _Edge cases to practice:_ OS/browser/ISP caches ignoring short TTLs, `NXDOMAIN` negative caching, UDP 512-byte responses falling back to TCP, `CNAME` chains adding extra hops (and not allowed at the zone apex), and DNS timeouts vs instant connection failures.
- [Core] TCP/IP model, TCP vs UDP, the TCP handshake
  - _Think first:_ Choose TCP when losing or reordering bytes breaks correctness (APIs, DBs, payments); choose UDP when low latency beats perfect delivery (video calls, gaming, DNS).
  - _Edge cases to practice:_ `SYN` floods and SYN cookies, `TIME_WAIT` socket exhaustion from short-lived connections (fix with keep-alive/pooling), half-open connections after silent crashes (need heartbeats/timeouts), and 3-way handshake + 4-way teardown cost on high-RTT links.
- [Core] HTTPS and the TLS handshake, certificates
  - _Think first:_ Slow asymmetric crypto only verifies identity and agrees on a secret during the handshake; fast symmetric crypto encrypts all traffic afterward.
  - _Edge cases to practice:_ expired or SAN-mismatched certificates, missing intermediate certs in the server chain, TLS 1.2 (2 RTT) vs TLS 1.3 (1 RTT; `0-RTT` replay risk), client clock skew breaking validity checks, and certificate pinning rollout risks.
- [Core] HTTP/1.1 vs HTTP/2 vs HTTP/3, status codes, headers, caching headers
  - _Think first:_ For caching, check two things: _can a shared CDN cache this user's response?_ (`public` vs `private`), and _how do we re-verify freshness cheaply?_ (`ETag` / `Cache-Control`).
  - _Edge cases to practice:_ head-of-line blocking in HTTP/1.1 (per connection), HTTP/2 (TCP packet loss stalls multiplexed streams), and fixed by QUIC/UDP in HTTP/3; `401` (unauthenticated) vs `403` (forbidden); `307`/`308` preserving the HTTP method (unlike `301`/`302` potentially rewriting `POST` → `GET`); `429` with `Retry-After`; `502` (bad upstream response) vs `503` (overloaded/unavailable) vs `504` (upstream timeout); and missing `Vary` headers leaking wrong cached responses.
- [Core] WebSockets vs Server-Sent Events vs long polling
  - _Think first:_ Pick the simplest tool that fits: polling for rare checks, SSE for one-way server streams (AI token streaming, live feeds), WebSockets only for low-latency two-way chat or collaboration.
  - _Edge cases to practice:_ reconnect storms after deploys (use exponential backoff + jitter), auth on WebSockets (browsers can't set custom headers on the upgrade request — use cookies or short-lived tickets), proxies dropping idle connections (heartbeats/ping-pong), scaling across multiple servers (sticky sessions or Redis pub/sub fan-out), and SSE hitting HTTP/1.1's per-origin connection limit.
- [Core] CORS, cookies, same-origin policy
  - _Think first:_ CORS is enforced by the **browser**, never as server-side security — `curl` and attackers bypass it completely.
  - _Edge cases to practice:_ preflight `OPTIONS` triggered by custom headers/`Content-Type: application/json`/`PUT`/`DELETE`, wildcard `*` rejected with `Access-Control-Allow-Credentials: true`, adding `Vary: Origin` when dynamically reflecting `Access-Control-Allow-Origin` so caches don't leak headers across origins, `SameSite=Lax` vs `Strict` vs `None; Secure` (CSRF risk), `HttpOnly` protecting tokens from XSS, and subdomains (`api.example.com` vs `app.example.com`) counting as cross-origin.
- [Core] "What happens when you type a URL and press Enter", end to end
  - _Think first:_ Answer in two passes — give a clean 60-to-90-second end-to-end overview first (URL parse → cache/DNS → TCP + TLS → HTTP request/LB/app/DB → response → browser render), then offer to zoom into whichever layer the interviewer cares about.
  - _Edge cases to practice:_ DNS/HTTP cache hits (`304 Not Modified`), redirects (`301`/`302`) and HSTS HTTPS upgrade, CDN edge hit vs origin miss, and render-blocking CSS/JS delaying first paint.
- [Adv] Proxies, reverse proxies, CDNs at the network level, TCP congestion control basics
  - _Interview focus:_ Contrast forward proxy (acts for clients) vs reverse proxy (TLS termination, routing, caching, shielding origins), Anycast routing for CDNs, and TCP slow-start costing extra RTTs on cold connections.

### 1.3 Database Internals

> **Think first (Databases):** Always check **read vs write ratio** and **correctness vs latency**. Ask: **(1)** Which query runs most often, and how many rows does it return? **(2)** What breaks if two users update the same row at the same time? **(3)** Can a schema change block live traffic?

- [Core] SQL fluency: joins, GROUP BY, subqueries, window functions, CTEs (learn PostgreSQL properly, not just MongoDB)
  - _Think first:_ Use `WHERE` to filter _before_ grouping, `HAVING` _after_ grouping, and window functions (`ROW_NUMBER`, `LAG`, `SUM OVER`) when you need per-row context without collapsing rows.
  - _Edge cases to practice:_ `NULL` traps (`x != 'a'` drops `NULL`, `COUNT(*)` vs `COUNT(col)`, `NOT IN` returning zero rows if any subquery value is `NULL`), a `LEFT JOIN` accidentally turned into an `INNER JOIN` by filtering the right table in `WHERE`, 1-to-many joins multiplying totals, and tie behavior in `RANK()` vs `DENSE_RANK()` vs `ROW_NUMBER()`.
- [Core] Indexes: B-trees, composite and covering indexes, when an index doesn't help
  - _Think first:_ Follow the **ESR rule (Equality → Sort → Range)** for composite indexes (e.g. `(tenant_id, status, created_at)`) — putting a range column before a different sort column still forces an extra sort; add `INCLUDE` covering columns only when index-only scans beat the extra index size.
  - _Edge cases to practice:_ tiny tables (Seq Scan wins), low selectivity (95% same value), `LOWER(email)` hiding an index, leading-wildcard `LIKE '%foo%'`, implicit type-cast mismatches (e.g. string compared to integer column), composite column order (leftmost prefix), and write slowdown per extra index.
- [Core] Transactions and ACID, isolation levels and their anomalies (dirty reads, phantom reads, etc.)
  - _Think first:_ Postgres defaults to `READ COMMITTED` — if you read a value, check a rule in code, and write back, you need stronger protection (atomic `UPDATE`, row lock, or `SERIALIZABLE` + retry).
  - _Edge cases to practice:_ Postgres quirks (`READ UNCOMMITTED` behaves like `READ COMMITTED` with no dirty reads; `REPEATABLE READ` already prevents phantom reads yet still allows write skew), lost updates and write skew (e.g. two on-call staff both dropping out under `REPEATABLE READ`), phantom rows on range queries in other databases, retrying serialization failures (`40001` in Postgres), and non-repeatable reads returning different answers inside one `READ COMMITTED` transaction.
- [Core] Normalization vs denormalization
  - _Think first:_ Start normalized (one source of truth, safe writes), then denormalize **only measured hot reads** where joins genuinely hurt latency — and define how stale copies stay in sync.
  - _Edge cases to practice:_ update anomalies when copied data drifts out of sync, intentional historical snapshots (saving order price at purchase time), and cramming relational data into unbounded JSON/array columns.
- [Core] Row locking, deadlocks, and concurrency control (SELECT ... FOR UPDATE, optimistic vs pessimistic locking)
  - _Think first:_ Use **optimistic locking** (`version` column + retry) when conflicts are rare; use **pessimistic locking** (`FOR UPDATE`) or a single conditional `UPDATE` when contention is high and retrying is costly (wallets, inventory).
  - _Edge cases to practice:_ deadlocks from opposite lock order (always lock by ascending `id`), never calling slow external APIs inside a locked transaction, `SELECT ... FOR UPDATE` not being able to lock a row that doesn't exist yet (so concurrent inserts need a `UNIQUE` constraint), checking 0 rows affected on optimistic `UPDATE ... WHERE version = ?`, and `SKIP LOCKED` (for worker queues claiming jobs without blocking each other) vs atomic `WHERE stock > 0`.
- [Core] Zero-downtime database migrations (expand-and-contract pattern, safe indexes, backfills)
  - _Think first:_ Assume **old and new app code run together** during deploy — keep every schema step compatible with both versions before renaming or dropping anything.
  - _Edge cases to practice:_ `CREATE INDEX CONCURRENTLY` (cannot run inside a transaction block; clean up `INVALID` indexes if it fails), setting `lock_timeout` so `ALTER TABLE` never queue-blocks live traffic, adding `NOT NULL` safely (`CHECK ... NOT VALID` → batched backfill → `VALIDATE CONSTRAINT`), and idempotent, resumable backfills.
- [Adv] B-trees vs LSM trees, write-ahead logs, MVCC vs locking
  - _Interview focus:_ Explain read/write amplification (LSM excels at heavy writes; B-tree gives predictable point/range reads), why WAL recovers crashes without flushing every data page, and Postgres MVCC bloat requiring `VACUUM`.
- [Adv] Query planners and reading EXPLAIN output
  - _Interview focus:_ Run `EXPLAIN (ANALYZE, BUFFERS)` — compare _estimated vs actual rows_ (stale stats), spot `Seq Scan` or `Sort` spilling to disk, and distinguish nested loop, hash join, and merge join.

> **Production note (Connection pooling):** Every Postgres connection is its own backend process, so serverless functions or dozens of Node pods quickly exhaust `max_connections`. Put a pooler like **PgBouncer** (transaction mode) in front of Postgres, and watch for session-only features (prepared statements, advisory locks) that need care in transaction pooling.

### 1.4 Distributed Systems Basics

> **Think first (Distributed Systems):** Assume the **network will delay, drop, reorder, or duplicate every message**. Never ask _"does this fail?"_ — ask _"what happens when the client times out after the server already succeeded?"_

- [Core] CAP theorem and PACELC, consistency models (strong, eventual, read-your-writes)
  - _Think first:_ Network partitions (_P_) happen in real life, so during a partition you choose **CP** (refuse requests on the unavailable side rather than serve stale or conflicting data) or **AP** (serve potentially stale data); during _normal_ operation (PACELC), you still trade **latency vs consistency**.
  - _Edge cases to practice:_ replication lag right after a user edits their profile (fix with read-your-writes via primary pin or version token), linearizability vs sequential vs eventual consistency, and split-brain where two sides both act as leader.
- [Core] Replication and partitioning concepts
  - _Think first:_ Replication copies the _same_ data for read scale and fault tolerance; partitioning (sharding) splits _different_ data so one machine isn't the storage or write limit.
  - _Edge cases to practice:_ async replication lag (recent writes lost on sudden leader failover), quorum reads/writes (`R + W > N`) and partial-failure detection (timeouts, heartbeats, GC pause mistaken for a dead node), hot partitions / celebrity keys overloading one shard, slow cross-shard transactions and scatter-gather queries, and rebalancing shards without downtime (consistent hashing).
- [Core] Idempotency, retries, and why "exactly-once" delivery is hard
  - _Think first:_ Aim for **at-least-once delivery + idempotent handlers** — that gives _effectively-once_ behavior without impossible network guarantees.
  - _Edge cases to practice:_ retry storms multiplying outage load (cap retries + exponential backoff + full jitter), client timeout after server commit (require an `Idempotency-Key` saved atomically with the write), reusing the same `Idempotency-Key` with a different payload (reject with `409`/`422`), concurrent in-flight duplicate requests (return `409` or deduplicate via a unique constraint), out-of-order duplicate webhooks/queue messages (guard with version/timestamp), and non-idempotent side effects (emails, double charges).
- [Adv] Consensus (Raft at a conceptual level), clocks and ordering, leader election
  - _Interview focus:_ Explain why wall clocks drift (use logical clocks, sequence numbers, or fencing tokens instead of `Date.now()` for ordering), why Raft needs a majority quorum (`2f + 1` nodes tolerate `f` failures), and split votes during leader election.

### 1.5 Computer Architecture (light)

> **Think first (Architecture):** Memorize **orders of magnitude**, not exact nanoseconds (L1/L2 CPU cache ~1–10ns vs RAM ~100ns vs SSD ~100µs vs same-region network ~0.5–1ms vs HDD random seek ~10ms vs cross-continent ~100ms). That instinct catches bad designs (like N+1 network calls or random disk seeks) immediately.

- [Core] "Latency numbers every programmer should know"
  - _Think first:_ Multiply **latency × round trips** before micro-optimizing — saving 1ms of CPU never beats removing 1 cross-region network hop (~100ms) or 100 sequential DB queries.
  - _Edge cases to practice:_ N+1 sequential calls vs batched/parallel requests (where `Promise.all` is still gated by the _slowest_ call), cold-start/cache-miss vs warm-cache latency, and `p50` hiding painful `p99` tail spikes from GC, disk flushes, or retries.
- [Adv] CPU caches and memory locality and why they affect performance
  - _Interview focus:_ Explain why contiguous arrays beat pointer-chasing linked lists in real hardware (cache lines load ~64 bytes at once + hardware prefetching), and how false sharing slows multi-threaded writes to adjacent fields.

**Done when:** You can explain end to end what happens when you open a website; explain why an index speeds up a query and when it won't; and explain how a single-threaded Node server handles 10,000 concurrent connections.

---

## Module 2: Data Structures & Algorithms

This is the main filter at top companies. Run it continuously, 1 to 2 problems a day.

**Language:** Python, Java, or C++ is easiest in interviews. JavaScript or TypeScript is acceptable, but you must be able to write your own min-heap quickly.

### 2.1 Foundations

- [Core] Big-O time and space complexity, amortized analysis
- [Core] Reading constraints to infer the target complexity (for example, n ≤ 10^5 usually means O(n log n) or better)

### 2.2 Topics in Learning Order

> **Before solving ANY problem (Think-first habit):** Ask the interviewer (or yourself) 4 quick questions before writing a single line of code:
>
> 1. _What shape is the input?_ (sorted or unsorted? empty? negatives? big size `n`?)
> 2. _Can it have duplicates?_ (and must we keep them, skip repeats, or count all combinations?)
> 3. _What exact output is expected?_ (one answer, all unique answers, the count, or indices vs values?)
> 4. _What constraints/trade-offs matter?_ (extra memory allowed? modify in-place? read-heavy vs write-heavy?)

> **Before solving ANY problem (Think-first decision guide):** Ask 4 quick questions before coding:
>
> 1. _Is the input sorted?_ → **Yes:** inward `L/R` or binary search. **No:** hash map if indices matter, else sort first (`O(n log n)`).
> 2. _Can it have duplicates?_ → **Yes:** skip repeats after a match (unique answers) or multiply counts (`leftCount * rightCount`). **No:** simple move both `L++`, `R--`.
> 3. _Do I need 1 answer, ALL unique answers, or the count?_ → **1:** stop on first match. **All / Count:** save & keep looping until pointers cross.
> 4. _Is it contiguous or non-contiguous?_ → **Contiguous (side-by-side):** sliding window / prefix sum. **Non-contiguous:** two pointers / hash map / DP.

1. [Core] Arrays and hashing
2. [Core] Two pointers
   - _Edge cases to practice:_ multiple matching pairs (save + move both `L++` and `R--`), sorted arrays with duplicates (skip repeats for unique pairs, or multiply `leftCount * rightCount` to count all combinations), unsorted arrays needing original indices (use hash map), empty/1-item lists, negatives/zeros, and opposite-ends (`L/R`) vs same-direction (`slow/fast`).
   - _Edge cases to practice:_ multiple matching pairs (save + move both `L++` and `R--`), sorted arrays with duplicates (skip repeats for unique pairs, or multiply `leftCount * rightCount` to count all combinations), unsorted arrays needing original indices (use hash map), empty/1-item lists, negatives/zeros, and opposite-ends (`L/R`) vs same-direction (`slow/fast`).
3. [Core] Sliding window (fixed and variable)
   - _Edge cases to practice:_ `k <= 0` or `k > length`, all-negative arrays (don't init `best = 0`), frequency `Map` for duplicate chars, and variable `sum >= target` breaking with negative numbers.
   - _Edge cases to practice:_ `k <= 0` or `k > length`, all-negative arrays (don't init `best = 0`), frequency `Map` for duplicate chars, and variable `sum >= target` breaking with negative numbers.
4. [Core] Prefix sums
5. [Core] Stacks and monotonic stacks
6. [Core] Binary search, including rotated arrays and "binary search on the answer"
7. [Core] Linked lists: reversal, fast/slow pointers, merging
8. [Core] Recursion and backtracking: subsets, permutations, combinations, N-Queens
9. [Core] Trees: DFS/BFS traversals, BST operations, lowest common ancestor, diameter, serialization
10. [Core] Heaps and priority queues: top-k, merge k sorted lists, two-heap median
11. [Core] Intervals: merge, insert, meeting rooms
12. [Core] Greedy algorithms
13. [Core] Graphs: BFS/DFS, grid problems, connected components, cycle detection, topological sort, Union-Find, Dijkstra
14. [Core] Dynamic programming: 1D, 2D/grid, 0/1 and unbounded knapsack, LIS/LCS, edit distance, stock problems (state machine)
15. [Core] Tries
16. [Core] Bit manipulation
17. [Core] Design problems: LRU cache, LFU cache, min stack, data stream problems
18. [Adv] Interval DP, DP on trees, bitmask DP
19. [Adv] Bellman-Ford, MST (Prim's and Kruskal's), strongly connected components
20. [Adv] Segment trees and Fenwick trees, string algorithms (KMP, rolling hash)

### 2.3 Practice Method

- Learn each topic by pattern, then solve problems in that pattern. Don't solve randomly.
- Use a 20 to 30 minute "stuck rule": if you're stuck, study the solution, then re-solve it yourself 2 to 3 days later.
- Track every problem in a spreadsheet: pattern, date, solved alone or not, re-solve date.
- Practice explaining out loud, writing clean code with good names, and testing edge cases yourself.
- From the midpoint onward, do LeetCode weekly contests for timed pressure.

### 2.4 Milestones

- NeetCode 150 completed
- 250 to 350 total problems, including about 50 hards
- Weak patterns re-solved until they feel easy

**Done when:** You can solve an unseen medium in 20 to 25 minutes with an optimal solution while explaining your thinking; identify the pattern of a new problem within about 5 minutes; and make real progress on hards.

---

## Module 3: High-Level System Design

This round usually decides your level (mid vs senior), which strongly affects your pay.

### 3.1 Building Blocks

- [Core] Load balancers (L4 vs L7, balancing algorithms), reverse proxies, API gateways
- [Core] Caching: cache-aside, write-through, write-back, eviction policies, invalidation, Redis
- [Core] CDNs
- [Core] Database types: relational, key-value, document, wide-column, graph, and when to use each
- [Core] Replication: leader-follower, multi-leader, leaderless
- [Core] Sharding: hash vs range partitioning, consistent hashing, hot keys
- [Core] Message queues and event streams: Kafka, RabbitMQ, SQS, pub/sub
- [Core] Object storage (S3) and blob handling
- [Core] Search with Elasticsearch and inverted indexes
- [Core] Rate limiting algorithms: token bucket, leaky bucket, sliding window
- [Adv] Unique ID generation (Snowflake), Bloom filters, geohashing and quadtrees

### 3.2 Concepts and Trade-offs

- [Core] Vertical vs horizontal scaling, stateless services
- [Core] Availability, SLAs, SLOs, "nines"
- [Core] Latency vs throughput
- [Core] Back-of-the-envelope estimation (QPS, storage, bandwidth)
- [Core] API design: REST, GraphQL, gRPC, pagination, versioning, idempotency keys
- [Core] Authentication and authorization: sessions, JWT, OAuth 2.0
- [Core] Retries with exponential backoff, timeouts, circuit breakers
- [Core] Monolith vs microservices, and when each is right
- [Core] Dual-write problem and Transactional Outbox pattern
- [Core] Distributed locks and leases (Redis/Postgres locks, TTL, fencing tokens)
- [Core] Backpressure, load shedding, and graceful degradation
- [Adv] Distributed transactions: two-phase commit, sagas
- [Adv] Event-driven architecture, CQRS, event sourcing

### 3.3 Interview Framework (use it every time)

1. Clarify functional and non-functional requirements
2. Estimate scale
3. Define the API
4. Design the data model
5. Draw the high-level architecture
6. Deep dive into 2 or 3 critical components
7. Discuss bottlenecks, failure modes, and trade-offs

### 3.4 Practice Problems

1. [Core] URL shortener
2. [Core] Rate limiter
3. [Core] Distributed key-value store
4. [Core] Unique ID generator
5. [Core] Notification system
6. [Core] Chat application (WhatsApp)
7. [Core] News feed (Facebook/Twitter)
8. [Core] Photo sharing (Instagram)
9. [Core] Video streaming (YouTube/Netflix)
10. [Core] File storage and sync (Google Drive/Dropbox)
11. [Core] Ride sharing (Uber)
12. [Core] Search autocomplete / typeahead
13. [Core] Web crawler
14. [Core] Ticket booking (BookMyShow/Ticketmaster)
15. [Core] Payment system
16. [Core] Distributed job scheduler
17. [Core] Real-time leaderboard
18. [Core] Collaborative editor (Google Docs)
19. [Core] Metrics and monitoring system
20. [Core] Ad click aggregation

### 3.5 Frontend System Design (your full-stack edge)

- [Core] Rendering strategies: CSR, SSR, SSG, ISR, streaming
- [Core] State management architecture, client-side caching, data fetching
- [Core] Performance budgets and Core Web Vitals
- [Core] Practice: autocomplete, infinite-scroll feed, image carousel, chat UI, design system
- [Adv] Offline support, real-time collaboration, micro-frontends

**Done when:** You can drive a 45-minute design without prompting; back every choice with trade-offs; do quick estimations; and go deep on any component the interviewer picks.

---

## Module 4: Low-Level Design, OOP & Clean Code

Common at Amazon, Microsoft, Uber, and many Indian product companies, often as a "machine coding" round.

### 4.1 Principles

- [Core] The four OOP pillars, composition over inheritance
- [Core] SOLID, DRY, KISS, YAGNI
- [Core] Basic UML class diagrams

### 4.2 Design Patterns

- [Core] Creational: Factory, Builder, Singleton
- [Core] Structural: Adapter, Decorator, Facade, Proxy
- [Core] Behavioral: Strategy, Observer, Command, State, Chain of Responsibility

### 4.3 Practice Problems

1. [Core] Parking lot
2. [Core] Elevator system
3. [Core] Movie ticket booking (BookMyShow)
4. [Core] Expense sharing (Splitwise)
5. [Core] LRU cache (with thread safety)
6. [Core] Vending machine
7. [Core] Snake and ladder or chess
8. [Core] Library management system
9. [Core] Logger / logging framework
10. [Core] Pub-sub system
11. [Core] In-memory file system
12. [Core] Rate limiter (LLD version)

### 4.4 Clean Code

- [Core] Naming, small functions, error handling, writing testable code
- [Core] Refactoring techniques and code smells
- [Adv] Thread-safe designs and concurrency in LLD

**Done when:** You can design and code a working, extensible solution to an LLD problem in 60 to 90 minutes in a typed language (TypeScript or Java); and explain how it would handle new requirements.

---

## Module 5: Deep Stack Mastery (Your MERN Edge)

Your 4 years of MERN experience is an asset. Turn it from "can build with it" into "understands it under the hood".

### 5.1 JavaScript

- [Core] Execution context, hoisting, scope chain, closures
- [Core] `this` binding rules, prototypes and prototypal inheritance
- [Core] The event loop: call stack, microtasks vs macrotasks
- [Core] Promises, async/await, error handling in async code
- [Core] ES modules vs CommonJS
- [Adv] Generators and iterators, memory leaks and garbage collection, WeakMap/WeakRef

**Write these from scratch:** debounce, throttle, `Promise.all` / `allSettled` / `race` / `any`, `bind` / `call` / `apply`, deep clone, array flatten, curry, memoize, an EventEmitter, and `map` / `filter` / `reduce` polyfills.

### 5.2 TypeScript

- [Core] Generics, utility types, type narrowing, discriminated unions
- [Adv] Conditional types, mapped types, `infer`

### 5.3 Node.js

- [Core] Event loop phases, libuv and the thread pool
- [Core] Streams and backpressure, buffers
- [Core] Error handling patterns, graceful shutdown
- [Core] Security: OWASP Top 10 applied to Node APIs, input validation
- [Adv] Cluster mode and worker threads, profiling CPU and memory, finding memory leaks

### 5.4 React

- [Core] Reconciliation and how rendering actually works (when and why components re-render)
- [Core] Hooks in depth: stale closures, `useEffect` pitfalls, custom hooks
- [Core] Memoization (`memo`, `useMemo`, `useCallback`) and when it's worth it
- [Core] State management: Context, Redux Toolkit or Zustand, TanStack Query for server state
- [Core] Accessibility basics
- [Adv] Fiber architecture, concurrent features, Suspense
- [Core] Server Components and the Next.js App Router
- [Core] Forms, Server Actions, and mutation security (validate everything server-side, authz, optimistic UI)

### 5.5 Browser and Web Performance

- [Core] Critical rendering path, reflow and repaint
- [Core] Core Web Vitals (LCP, INP, CLS) and how to improve them
- [Core] Code splitting, lazy loading, bundle analysis, caching strategies
- [Adv] Service workers, web workers

### 5.6 MongoDB

- [Core] Schema design: embedding vs referencing, common schema patterns
- [Core] Indexing strategies and reading `explain()` output
- [Core] Aggregation pipeline
- [Adv] Transactions, replica sets, sharding

**Done when:** You can explain how every layer of your stack works internally; and confidently debug a slow page, a slow API, or a memory leak in production.

---

## Module 6: Engineering Craft

These are the skills that make you trusted with production systems, and they come up in deep-dive and behavioral rounds.

- [Core] **Git in depth:** interactive rebase, bisect, resolving complex conflicts
- [Core] **Testing:** unit, integration, and end-to-end (Jest/Vitest, Playwright), the test pyramid, mocking strategy
- [Core] **Cloud (AWS or GCP):** compute (EC2, Lambda), storage (S3), databases (RDS, DynamoDB), queues (SQS), IAM, VPC basics
- [Core] **Containers:** Docker in depth, Kubernetes fundamentals
- [Core] **CI/CD:** GitHub Actions, deployment strategies (blue-green, canary, feature flags)
- [Core] **Practical CI/CD & DevOps:** build caching, lockfiles, preview/staging environments, health and readiness probes, rollback plans, dependency auditing
- [Core] **Debugging & reading unfamiliar code:** reproducing flaky bugs, race conditions, timezone bugs, flame graphs, and bisecting regressions
- [Core] **Observability:** structured logging, metrics, distributed tracing (OpenTelemetry), alerts, SLOs
- [Core] **Security:** authentication and authorization, secrets management, hashing vs encryption, encryption at rest and in transit
- [Core] **Linux and shell** fluency
- [Core] **Writing:** design docs/RFCs, clear PR descriptions, incident postmortems
- [Core] Infrastructure as code (Terraform)
- [Adv] Incident response and on-call practices

**Done when:** You can take a service from code to a tested, monitored, secure production deployment on your own.

---

## Module 7: AI Engineering

This is your biggest opportunity right now. Full-stack developers who can ship real AI products are in high demand.

### 7.1 Foundations

- [Core] How LLMs work at a high level: tokens, context windows, temperature, transformers, embeddings
- [Adv] ML fundamentals (supervised learning, loss, training vs inference)

### 7.2 Building With LLMs

- [Core] Calling model APIs (Claude, OpenAI, Gemini) from Node: streaming, tool/function calling, structured outputs, vision inputs
- [Core] Prompt engineering and context engineering
- [Core] Retrieval-Augmented Generation (RAG): chunking, embeddings, vector databases (MongoDB Atlas Vector Search, pgvector), hybrid search, reranking
- [Core] Agents: agent loops, tool use, Model Context Protocol (MCP), multi-step workflows, guardrails
- [Adv] Fine-tuning basics and when it's worth it vs RAG

### 7.3 Production AI

- [Core] Evaluation: building eval datasets, LLM-as-judge, regression testing for prompts
- [Core] Cost and latency optimization, caching, rate limits
- [Core] Context and cost internals: prompt caching, semantic caching, token budgets, context compaction, structured-output retries
- [Core] AI data privacy: PII redaction, zero-data-retention APIs, and when to self-host open models
- [Core] Hallucination mitigation, prompt injection and AI security
- [Core] LLM observability and tracing
- [Adv] AI system design ("design ChatGPT", "design a RAG system for 10M documents")

### 7.4 Working With AI Coding Tools

- [Core] Use tools like Claude Code and Cursor daily to move faster
- [Core] Review AI-generated code critically: correctness, security, performance
- [Core] Agent harness engineering: deterministic guardrails, hooks, sandboxing, human-in-the-loop approval gates, fallback chains, and circuit breakers
- [Core] **Rule:** while learning (especially DSA), solve problems yourself first and use AI only to review afterward

### 7.5 Projects (build 2 to 3, production-grade)

1. [Core] **RAG assistant:** chat over a large document set, with citations, auth, evals, and cost tracking
2. [Core] **AI agent:** automates a real multi-step workflow using tools/MCP, with guardrails and logging
3. [Core] **AI feature in a full product:** a complete MERN/Next.js app where AI is one well-integrated part

**Done when:** You've shipped at least one AI feature end to end with evals, monitoring, and cost controls; and can explain its design trade-offs in an interview.

---

## Module 8: Behavioral, Communication & Interview Execution

Strong candidates fail here more often than you'd expect.

### 8.1 Story Bank

Prepare 10 to 12 stories in **STAR format** (Situation, Task, Action, Result), each with numbers where possible:

1. [Core] Your highest-impact project
2. [Core] A conflict with a teammate
3. [Core] A disagreement with your manager or a senior engineer
4. [Core] A failure and what you learned
5. [Core] Working through ambiguity
6. [Core] Ownership beyond your role
7. [Core] A tight deadline
8. [Core] Mentoring or helping someone grow
9. [Core] Prioritizing competing demands
10. [Core] A difficult technical decision and its trade-offs
11. [Core] Learning something new quickly
12. [Core] Going above and beyond for a user or customer

### 8.2 Company Frameworks

- Amazon: the 16 Leadership Principles (map each story to 2 or 3 principles)
- Google: "Googleyness", collaboration, and handling ambiguity
- Meta: impact, moving fast, and direct communication

### 8.3 Communication in Technical Rounds

- Always clarify the problem before coding
- Think out loud, state trade-offs, and say when you're making an assumption
- Test your own code before the interviewer asks
- Push back with product judgment: explain when NOT to build something, and tie trade-offs to business impact

### 8.4 Interview Execution

- **Resume:** one page, impact-focused bullets ("Did X, which improved Y by Z%"), with metrics
- **Mock interviews:** at least 10 to 15 across DSA, system design, and behavioral (Pramp, interviewing.io, or peers)
- **Referrals:** reach out on LinkedIn; referrals greatly improve shortlisting
- **Warm-ups:** interview at companies you care less about first
- **Negotiation:** research compensation by level on levels.fyi before you get an offer
- **Visibility (bonus):** clean GitHub, technical blog posts, open-source contributions

---

## Module 9: Full-Stack AI & Forward Deployed Engineering

A Forward Deployed Engineer (FDE) builds and ships software directly with a customer, inside the customer's own systems. This module adds what Modules 5 (MERN), 6 (DevOps), and 7 (AI) don't cover, so study those first.

### 9.1 Building and Deploying for Customers

- [Core] AI chat interfaces in React: streaming answers, showing sources, handling errors, collecting user feedback
- [Core] Integrating unfamiliar APIs: reading the docs, webhooks, rate limits, keeping data in sync
- [Core] Data pipelines: importing, cleaning, and checking messy customer data
- [Core] Company login and permissions: SSO with SAML and OpenID Connect, roles, keeping each customer's data separate
- [Core] Deploying in a customer's cloud: containers, Terraform, secrets, limited permissions, rollback
- [Core] Debugging with limited access: asking for the right logs, reproducing the problem, ruling out causes
- [Adv] Private networks and data privacy: VPNs, private connections, data location rules, audit logs

### 9.2 Working With Customers

- [Core] Discovery: asking questions that find the real problem behind the request
- [Core] Scoping: turning a vague goal into a small first version
- [Core] Measuring business results: agreeing on a number before building, then reporting it
- [Core] Demos and explaining technical choices to non-engineers
- [Core] Difficult conversations: saying no, delays, and questions you can't answer yet
- [Adv] Prototype to production: handover, documentation, and turning one customer's need into a product feature

### 9.3 FDE Interview Practice

- [Core] Problem breakdown case: turn a vague business goal into a design in 60 minutes (practice at least 5)
- [Core] Customer role play: run a discovery call with a friend playing a difficult customer (practice at least 3)
- [Core] Take-home build: ship a small working app in one week, record a walkthrough, and defend your choices

### 9.4 Python (learn this last)

Many FDE and AI jobs ask for Python. Keep JavaScript or TypeScript for DSA; the goal here is to be useful in a Python codebase, not to switch languages.

- [Core] Python for TypeScript developers: syntax, type hints, packages, virtual environments, pytest
- [Adv] A small AI service with FastAPI and Pydantic

**Done when:** You can turn a vague customer problem into a small, scoped first version; deploy it in a cloud account you don't own; explain its business result to a non-engineer; and read, change, and test a small Python service.

---

## Roadmap

Assumes you're working full-time and can give about **12 to 15 hours a week**. With more time, you can compress this to 6 to 8 months.

### Phase 1: Foundations (Months 1 to 3)

- DSA topics 1 to 9
- JavaScript and Node.js deep dive (Module 5.1 to 5.3)
- OS and networking (Module 1.1, 1.2)
- Start AI fundamentals and the first AI project

### Phase 2: Building Depth (Months 4 to 6)

- DSA topics 10 to 17
- System design building blocks and the first 8 practice problems
- Database internals (Module 1.3) and MongoDB/Postgres depth
- Start LLD principles and patterns
- Ship AI project 1

### Phase 3: Advanced and Breadth (Months 7 to 9)

- DSA advanced topics, hards, and weekly contests
- Remaining system design problems, plus frontend system design
- LLD practice problems
- Cloud, Docker, CI/CD, and observability (Module 6)
- AI project 2 with RAG or agents, plus evals
- Building and deploying for customers (Module 9.1), using AI project 2 as the practice project

### Phase 4: Interview Mode (Months 10 to 12)

- Mock interviews every week
- Behavioral story bank finalized
- Customer skills and FDE interview practice (Module 9.2, 9.3)
- Python (Module 9.4), once the rest is in maintenance mode
- Company-tagged LeetCode questions for your targets
- Resume polished, referrals requested, applications sent
- Everything else in maintenance mode (light daily revision)

### Weekly Rhythm

| Day        | Focus                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------- |
| Mon to Fri | 1 hour DSA + 45 to 60 minutes rotating between fundamentals, system design, and stack depth |
| Saturday   | 3 to 4 hours of project building                                                            |
| Sunday     | 2 hours of system design or LLD practice + revision of the week's DSA                       |

---

## Resources

### DSA

- NeetCode 150 and roadmap (neetcode.io)
- Striver's A2Z DSA Sheet (takeuforward.org)
- LeetCode (practice, contests, and company-tagged lists)
- Abdul Bari's algorithm videos (YouTube) for theory

### CS Fundamentals

- _Operating Systems: Three Easy Pieces_ (free online)
- _Computer Networking: A Top-Down Approach_ by Kurose and Ross
- _High Performance Browser Networking_ by Ilya Grigorik (free online)
- CMU Database Systems course by Andy Pavlo (YouTube)

### System Design

- _Designing Data-Intensive Applications_ by Martin Kleppmann (the most important book on this list)
- _System Design Interview_, Vol 1 and 2, by Alex Xu
- System Design Primer (GitHub)
- ByteByteGo and Hello Interview
- Engineering blogs: Netflix, Uber, Discord, Stripe, Cloudflare

### LLD and Clean Code

- _Head First Design Patterns_
- refactoring.guru
- _Refactoring_ by Martin Fowler

### JavaScript, React, Node

- _You Don't Know JS Yet_ by Kyle Simpson
- javascript.info
- react.dev (official docs)
- _Node.js Design Patterns_ by Mario Casciaro and Luciano Mammino
- GreatFrontEnd and BFE.dev for frontend interview practice

### AI Engineering

- Official developer docs and courses from Anthropic and OpenAI
- DeepLearning.AI short courses
- Andrej Karpathy's "Neural Networks: Zero to Hero" (YouTube)
- _AI Engineering_ by Chip Huyen

### Interviews and Career

- _Cracking the Coding Interview_ by Gayle Laakmann McDowell
- Pramp and interviewing.io for mock interviews
- levels.fyi for leveling and compensation data

---

## Final Readiness Checklist

You're ready to interview at top companies when you can honestly tick all of these:

- [ ] 250+ DSA problems solved by pattern, with weak ones re-solved
- [ ] Can solve an unseen medium in about 25 minutes while explaining clearly
- [ ] 15+ system design problems practiced out loud, with estimations and trade-offs
- [ ] 8+ LLD problems designed and coded end to end
- [ ] Can explain the event loop, React rendering, database indexes, TLS, and caching without notes
- [ ] 2 to 3 production-grade projects deployed, at least one involving AI
- [ ] 10 to 12 STAR stories with measurable results
- [ ] 10+ mock interviews completed, with feedback applied
- [ ] For FDE roles: 5 problem breakdown cases and 3 customer role plays practiced
- [ ] One-page, impact-focused resume reviewed by someone else
- [ ] Referrals lined up for your target companies

**Remember:** consistency beats intensity. One focused hour every day for a year will take you further than any crash course.
