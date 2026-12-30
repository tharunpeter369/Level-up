// Zero-dependency ranked fuzzy search engine for SkillForge topics, lessons, and pages.
// Combines: exact/prefix match, token match, subsequence match, bounded Damerau-Levenshtein
// typo tolerance, field weighting, and common software-engineering synonym expansion.

export interface SearchItem {
  id: string;
  title: string;
  href: string;
  kind: "topic" | "page";
  moduleNumber?: number;
  sectionNumber?: string;
  tier?: "core" | "adv";
  hasLesson?: boolean;
  subtitle?: string;
  keywords?: string;
}

export interface SearchMatch {
  item: SearchItem;
  score: number;
  reason?: string;
}

const SYNONYM_GROUPS: readonly (readonly string[])[] = [
  ["two", "2", "pair", "pairs", "pointers", "pointer", "ptr", "duplicate", "duplicates", "dup"],
  ["sliding", "window", "subarray", "substring", "contiguous", "rate", "limit"],
  ["index", "indexes", "btree", "b-tree", "slow", "query", "seq", "scan", "explain", "lookup"],
  ["lock", "locking", "race", "deadlock", "oversell", "double", "booking", "update", "concurrent"],
  ["dns", "ip", "domain", "resolver", "url", "browser", "enter", "lookup"],
  ["tls", "ssl", "https", "http", "certificate", "handshake", "encrypt", "encrypted", "cors"],
  ["tcp", "udp", "syn", "ack", "socket", "packet", "stream"],
  ["memory", "ram", "stack", "heap", "gc", "garbage", "paging", "virtual"],
  ["process", "thread", "cpu", "context", "switch", "scheduler", "concurrency", "mutex"],
  ["io", "epoll", "kqueue", "async", "non-blocking", "event", "loop", "node"],
  ["cache", "caching", "cdn", "redis", "ttl", "eviction", "latency"],
  ["replication", "replica", "shard", "sharding", "partition", "leader", "primary", "wal"],
  ["cap", "pacelc", "consistency", "eventual", "strong", "linearizable", "quorum"],
  ["transaction", "acid", "isolation", "phantom", "dirty", "mvcc", "sql"],
  ["migration", "expand", "contract", "backfill", "zero-downtime", "schema"],
  ["hash", "map", "dict", "dictionary", "object", "o1"],
  ["idempotent", "idempotency", "retry", "backoff", "circuit", "breaker"],
];

const SYNONYM_MAP = new Map<string, readonly string[]>();
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    SYNONYM_MAP.set(word, group);
  }
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s-]/gu, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text: string): string[] {
  const clean = normalizeText(text);
  return clean ? clean.split(" ") : [];
}

/** Bounded Damerau-Levenshtein distance (treats adjacent transpositions like "hte" -> "the" as 1). */
export function editDistance(a: string, b: string, maxDist = 2): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const prevPrev = new Array<number>(lenB + 1).fill(0);
  let prev = Array.from({ length: lenB + 1 }, (_, i) => i);
  let curr = new Array<number>(lenB + 1).fill(0);

  for (let i = 1; i <= lenA; i += 1) {
    curr[0] = i;
    let rowMin = i;
    for (let j = 1; j <= lenB; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        (prev[j] ?? maxDist + 1) + 1,
        (curr[j - 1] ?? maxDist + 1) + 1,
        (prev[j - 1] ?? maxDist + 1) + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, (prevPrev[j - 2] ?? maxDist + 1) + 1);
      }
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let k = 0; k <= lenB; k += 1) {
      prevPrev[k] = prev[k] ?? 0;
    }
    const next = prev;
    prev = curr;
    curr = next;
  }

  return prev[lenB] ?? maxDist + 1;
}

function isSubsequence(needle: string, haystack: string): boolean {
  if (!needle) return false;
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (needle[i] === haystack[j]) i += 1;
  }
  return i === needle.length;
}

function maxTypoDistance(token: string): number {
  if (token.length <= 3) return 0;
  if (token.length <= 5) return 1;
  return 2;
}

function scoreTokenAgainstWords(
  token: string,
  words: readonly string[],
): { score: number; kind: "exact" | "prefix" | "typo" | "sub" | "none" } {
  let bestScore = 0;
  let bestKind: "exact" | "prefix" | "typo" | "sub" | "none" = "none";
  const maxDist = maxTypoDistance(token);

  for (const word of words) {
    if (word === token) {
      return { score: 10, kind: "exact" };
    }
    if (word.startsWith(token) && token.length >= 2) {
      if (8 > bestScore) {
        bestScore = 8;
        bestKind = "prefix";
      }
      continue;
    }
    if (word.includes(token) && token.length >= 3) {
      if (6.5 > bestScore) {
        bestScore = 6.5;
        bestKind = "sub";
      }
      continue;
    }
    if (maxDist > 0 && word.length >= 3) {
      const dist = editDistance(token, word, maxDist);
      if (dist <= maxDist) {
        const s = dist === 1 ? 6 : 4;
        if (s > bestScore) {
          bestScore = s;
          bestKind = "typo";
        }
      }
    }
  }
  return { score: bestScore, kind: bestKind };
}

function scoreItem(
  item: SearchItem,
  queryNorm: string,
  queryTokens: readonly string[],
): SearchMatch | null {
  const titleNorm = normalizeText(item.title);
  const titleWords = tokenize(item.title);
  const bodyWords = tokenize(`${item.subtitle ?? ""} ${item.keywords ?? ""}`);

  let total = 0;
  let matchedTokens = 0;
  let reason: string | undefined;

  // Full phrase bonuses
  if (titleNorm === queryNorm) {
    total += 80;
    reason = "Exact title";
  } else if (titleNorm.startsWith(queryNorm)) {
    total += 45;
    reason = "Starts with query";
  } else if (titleNorm.includes(queryNorm)) {
    total += 32;
  }

  for (const token of queryTokens) {
    const titleHit = scoreTokenAgainstWords(token, titleWords);
    const bodyHit = scoreTokenAgainstWords(token, bodyWords);
    let tokenBest = Math.max(titleHit.score * 2.2, bodyHit.score * 1.1);

    if (titleHit.kind === "typo" && !reason && bodyHit.score === 0) {
      reason = "Typo match";
    }

    // Check synonym expansion when direct hit is weak or absent.
    if (tokenBest < 6) {
      const group = SYNONYM_MAP.get(token);
      if (group) {
        for (const syn of group) {
          if (syn === token) continue;
          const synTitle = scoreTokenAgainstWords(syn, titleWords);
          const synBody = scoreTokenAgainstWords(syn, bodyWords);
          const synScore = Math.max(synTitle.score * 1.1, synBody.score * 0.65);
          if (synScore > tokenBest) {
            tokenBest = synScore;
            reason ??= `Related to "${syn}"`;
          }
        }
      }
    }

    // Compact subsequence check (e.g. "2ptr" / "slidwin" against title)
    if (tokenBest === 0 && token.length >= 3 && isSubsequence(token, titleNorm.replace(/ /g, ""))) {
      tokenBest = 4.5;
      reason ??= "Fuzzy match";
    }

    if (tokenBest > 0) {
      matchedTokens += 1;
      total += tokenBest;
    }
  }

  if (matchedTokens === 0) return null;

  // Penalize partial multi-word matches so items matching ALL tokens rank first.
  const coverage = matchedTokens / queryTokens.length;
  total *= 0.45 + 0.55 * coverage;

  // Gentle quality boosts: Core topics and authored interactive lessons surface higher.
  if (item.hasLesson) total += 3;
  if (item.tier === "core") total += 1;

  if (total < 4.5) return null;
  return { item, score: total, reason };
}

/**
 * Ranks items by fuzzy multi-signal relevance. Empty query returns authored quick-pick lessons.
 */
export function smartSearch(items: readonly SearchItem[], query: string, limit = 8): SearchMatch[] {
  const queryNorm = normalizeText(query);
  if (!queryNorm) {
    return items
      .filter((item) => item.kind === "page" || item.hasLesson)
      .slice(0, limit)
      .map((item) => ({ item, score: 1 }));
  }

  const queryTokens = queryNorm.split(" ").filter(Boolean);
  const matches: SearchMatch[] = [];
  for (const item of items) {
    const match = scoreItem(item, queryNorm, queryTokens);
    if (match) matches.push(match);
  }

  matches.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return matches.slice(0, limit);
}
