// Module 1: CS Fundamentals. One file per lesson, numbered in syllabus order.
// Every card is validated against StudyCardSchema, and every slug must exist in
// docs/top-1-percent-swe-syllabus.md (see visual-lessons.test.ts).
import type { StudyCard } from "@skillforge/shared";
import { PROCESSES_VS_THREADS_CARD } from "./01-processes-vs-threads.ts";
import { MEMORY_STACK_HEAP_CARD } from "./02-memory-stack-heap.ts";
import { CONCURRENCY_CARD } from "./03-concurrency.ts";
import { NON_BLOCKING_IO_CARD } from "./04-non-blocking-io.ts";
import { FILE_SYSTEMS_ADV_CARD } from "./05-file-systems.ts";
import { DNS_RESOLUTION_CARD } from "./06-dns.ts";
import { TCP_UDP_CARD } from "./07-tcp-udp.ts";
import { HTTPS_TLS_CARD } from "./08-https-tls.ts";
import { HTTP_VERSIONS_CARD } from "./09-http-versions.ts";
import { REALTIME_PROTOCOLS_CARD } from "./10-realtime.ts";
import { CORS_COOKIES_CARD } from "./11-cors-cookies.ts";
import { URL_ENTER_CARD } from "./12-url-enter.ts";
import { PROXIES_CDNS_ADV_CARD } from "./13-proxies-cdns.ts";
import { SQL_FLUENCY_CARD } from "./14-sql-fluency.ts";
import { POSTGRES_INDEX_CARD } from "./15-postgres-index.ts";
import { TRANSACTIONS_ACID_CARD } from "./16-transactions-acid.ts";
import { NORMALIZATION_CARD } from "./17-normalization.ts";
import { ROW_LOCKING_CARD } from "./18-row-locking.ts";
import { ZERO_DOWNTIME_MIGRATIONS_CARD } from "./19-zero-downtime-migrations.ts";
import { BTREE_LSM_MVCC_ADV_CARD } from "./20-btree-lsm-mvcc.ts";
import { QUERY_PLANNERS_ADV_CARD } from "./21-query-planners.ts";
import { CAP_PACELC_CARD } from "./22-cap-pacelc.ts";
import { REPLICATION_PARTITIONING_CARD } from "./23-replication-partitioning.ts";
import { IDEMPOTENCY_RETRIES_CARD } from "./24-idempotency-retries.ts";
import { CONSENSUS_RAFT_ADV_CARD } from "./25-consensus-raft.ts";
import { LATENCY_NUMBERS_CARD } from "./26-latency-numbers.ts";
import { CPU_CACHES_ADV_CARD } from "./27-cpu-caches.ts";

export const MODULE_1_CARDS: readonly StudyCard[] = [
  // 1.1 Operating Systems (4 Core + 1 Adv)
  PROCESSES_VS_THREADS_CARD,
  MEMORY_STACK_HEAP_CARD,
  CONCURRENCY_CARD,
  NON_BLOCKING_IO_CARD,
  FILE_SYSTEMS_ADV_CARD,

  // 1.2 Networking (7 Core + 1 Adv)
  DNS_RESOLUTION_CARD,
  TCP_UDP_CARD,
  HTTPS_TLS_CARD,
  HTTP_VERSIONS_CARD,
  REALTIME_PROTOCOLS_CARD,
  CORS_COOKIES_CARD,
  URL_ENTER_CARD,
  PROXIES_CDNS_ADV_CARD,

  // 1.3 Database Internals (6 Core + 2 Adv)
  SQL_FLUENCY_CARD,
  POSTGRES_INDEX_CARD,
  TRANSACTIONS_ACID_CARD,
  NORMALIZATION_CARD,
  ROW_LOCKING_CARD,
  ZERO_DOWNTIME_MIGRATIONS_CARD,
  BTREE_LSM_MVCC_ADV_CARD,
  QUERY_PLANNERS_ADV_CARD,

  // 1.4 Distributed Systems Basics (3 Core + 1 Adv)
  CAP_PACELC_CARD,
  REPLICATION_PARTITIONING_CARD,
  IDEMPOTENCY_RETRIES_CARD,
  CONSENSUS_RAFT_ADV_CARD,

  // 1.5 Computer Architecture (1 Core + 1 Adv)
  LATENCY_NUMBERS_CARD,
  CPU_CACHES_ADV_CARD,
];
