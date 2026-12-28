// Pilot visual lessons (Issue #24) and concise Study Cards for Module 2.2 Core topics.
// Every entry is validated by StudyCardSchema from @skillforge/shared (see visual-lessons.test.ts).
import type { StudyCard } from "@skillforge/shared";

const TWO_POINTERS_CARD: StudyCard = {
  moduleNumber: 2,
  slug: "two-pointers",
  title: "Two pointers",
  oneLiner: "Walk two indices across sorted data so you rule out many bad pairs in one move.",
  analogy:
    "Checking a sorted price list with one finger at the cheapest item and one at the priciest.",
  whenToUse:
    "Sorted arrays, palindromes, pair/triplet sums, or in-place partitioning without extra arrays.",
  complexityOrCost: "Time O(n) · Space O(1)",
  commonTrap: "Using inward pointers on an unsorted array, or moving both pointers on a non-match.",
  visual: {
    kind: "array",
    title: "Pair sum on a sorted array (target = 9)",
    goal: "Move L right when the sum is too small and R left when it is too big.",
    values: [1, 2, 4, 5, 8, 11],
    steps: [
      {
        badge: "Start",
        caption:
          "Place L at the smallest number (1) and R at the largest (11). Sum is 12 — too big.",
        window: { start: 0, end: 5, label: "Search space", tone: "primary" },
        highlights: [
          { index: 0, tone: "primary", tag: "1" },
          { index: 5, tone: "warn", tag: "too big" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "primary" },
          { index: 5, label: "R", tone: "warn" },
        ],
        metrics: [
          { label: "L + R", value: "12", tone: "warn" },
          { label: "Target", value: "9", tone: "neutral" },
        ],
      },
      {
        badge: "Shrink R",
        caption:
          "Because 1 + 11 > 9 and 1 is already the smallest value, 11 can never pair with anything. Move R left.",
        window: { start: 0, end: 4, label: "Ruled out 11", tone: "primary" },
        highlights: [
          { index: 0, tone: "primary" },
          { index: 4, tone: "primary" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "primary" },
          { index: 4, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "L + R", value: "1 + 8 = 9", tone: "ok" },
          { label: "Target", value: "9", tone: "neutral" },
        ],
      },
      {
        badge: "Match",
        caption: "1 + 8 equals 9! Found the pair in 2 steps instead of checking all 15 pairs.",
        highlights: [
          { index: 0, tone: "ok", tag: "match" },
          { index: 4, tone: "ok", tag: "match" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "ok" },
          { index: 4, label: "R", tone: "ok" },
        ],
        metrics: [
          { label: "Checked", value: "2 pairs", tone: "ok" },
          { label: "Brute force", value: "15 pairs", tone: "neutral" },
        ],
      },
    ],
  },
};

const SLIDING_WINDOW_CARD: StudyCard = {
  moduleNumber: 2,
  slug: "sliding-window-fixed-and-variable",
  title: "Sliding window (fixed & variable)",
  oneLiner: "Reuse the work inside a moving contiguous slice instead of re-summing from scratch.",
  analogy:
    "A train window rolling over fence posts: each stop adds one post on the right and drops one on the left.",
  whenToUse: "Longest/shortest/max-sum subarray or substring with contiguous elements.",
  complexityOrCost: "Time O(n) · Space O(1) or O(k)",
  commonTrap:
    "Forgetting to remove the element leaving the left side before recording the new answer.",
  visual: {
    kind: "array",
    title: "Fixed window of size 3 (max sum)",
    goal: "Slide right by 1 each step: add the incoming value, subtract the outgoing value.",
    values: [2, 1, 5, 1, 3, 2],
    steps: [
      {
        badge: "Initial",
        caption: "Build the first window [0..2]: 2 + 1 + 5 = 8. Record best = 8.",
        window: { start: 0, end: 2, label: "Window k=3", tone: "primary" },
        highlights: [
          { index: 0, tone: "primary" },
          { index: 1, tone: "primary" },
          { index: 2, tone: "primary" },
        ],
        pointers: [
          { index: 0, label: "L", tone: "primary" },
          { index: 2, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "Sum", value: "8", tone: "primary" },
          { label: "Best", value: "8", tone: "ok" },
        ],
      },
      {
        badge: "Slide",
        caption: "Drop 2 (left) and add 1 (right): 8 − 2 + 1 = 7. Best stays 8.",
        window: { start: 1, end: 3, label: "Window k=3", tone: "primary" },
        highlights: [
          { index: 0, tone: "bad", tag: "-2" },
          { index: 3, tone: "ok", tag: "+1" },
        ],
        pointers: [
          { index: 1, label: "L", tone: "primary" },
          { index: 3, label: "R", tone: "primary" },
        ],
        metrics: [
          { label: "Sum", value: "7", tone: "neutral" },
          { label: "Best", value: "8", tone: "ok" },
        ],
      },
      {
        badge: "Slide",
        caption: "Drop 1 (left) and add 3 (right): 7 − 1 + 3 = 9. New best = 9!",
        window: { start: 2, end: 4, label: "Best window", tone: "ok" },
        highlights: [
          { index: 1, tone: "bad", tag: "-1" },
          { index: 2, tone: "ok" },
          { index: 3, tone: "ok" },
          { index: 4, tone: "ok", tag: "+3" },
        ],
        pointers: [
          { index: 2, label: "L", tone: "ok" },
          { index: 4, label: "R", tone: "ok" },
        ],
        metrics: [
          { label: "Sum", value: "9", tone: "ok" },
          { label: "Best", value: "9", tone: "ok" },
        ],
      },
      {
        badge: "Done",
        caption: "Last step drops 5 and adds 2: 9 − 5 + 2 = 6. Return best = 9 in one pass.",
        window: { start: 3, end: 5, label: "Final slice", tone: "neutral" },
        highlights: [
          { index: 2, tone: "bad", tag: "-5" },
          { index: 5, tone: "primary", tag: "+2" },
        ],
        pointers: [
          { index: 3, label: "L", tone: "neutral" },
          { index: 5, label: "R", tone: "neutral" },
        ],
        metrics: [
          { label: "Sum", value: "6", tone: "neutral" },
          { label: "Best", value: "9", tone: "ok" },
        ],
      },
    ],
  },
};

const POSTGRES_INDEX_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
  title: "Postgres index vs full scan",
  oneLiner:
    "A B-tree index lets Postgres jump straight to matching rows instead of reading every page.",
  analogy: "Checking a book's index at the back versus reading every chapter from page 1.",
  whenToUse:
    "Selective WHERE filters, JOIN keys, ORDER BY clauses, and composite queries matching leftmost prefix.",
  complexityOrCost: "B-tree O(log n) vs Seq Scan O(n)",
  commonTrap:
    "Wrapping an indexed column in a function (LOWER(email)) or filtering a value held by most rows.",
  visual: {
    kind: "compare",
    title: "Find user by email in 100,000 rows",
    goal: "Compare pages touched when querying without vs with a B-tree index.",
    leftLabel: "Sequential scan",
    rightLabel: "B-tree index",
    steps: [
      {
        badge: "Start",
        caption: "Query runs: SELECT * FROM users WHERE email = 'ada@example.com'.",
        left: {
          title: "Open heap page 0",
          detail: "Must inspect rows one by one",
          metric: "1 / 2,000 pages",
          progress: 6,
          tone: "warn",
        },
        right: {
          title: "Read root page",
          detail: "Follow branch matching 'a..m'",
          metric: "1 / 4 pages",
          progress: 25,
          tone: "primary",
        },
      },
      {
        badge: "Midway",
        caption:
          "The index narrows 100,000 rows down to one leaf page in 2 hops. The scan is still reading.",
        left: {
          title: "Reading middle pages",
          detail: "No ordering shortcut available",
          metric: "1,100 / 2,000 pages",
          progress: 55,
          tone: "warn",
        },
        right: {
          title: "Read leaf page",
          detail: "Locate exact row pointer (ctid)",
          metric: "3 / 4 pages",
          progress: 75,
          tone: "primary",
        },
      },
      {
        badge: "Result",
        caption:
          "Index finishes after 4 page reads (~0.1 ms). Seq scan read the entire table (~25 ms).",
        left: {
          title: "Finished full scan",
          detail: "Read every page to be sure",
          metric: "2,000 pages · ~25 ms",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Fetched matching row",
          detail: "Jumped directly to heap page",
          metric: "4 pages · ~0.1 ms",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const ROW_LOCKING_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
  title: "Row locking (SELECT ... FOR UPDATE)",
  oneLiner:
    "Lock the row before reading-then-writing so two concurrent requests cannot oversell or corrupt state.",
  analogy:
    "Two people editing a shared balance sheet: taking turns with the pen prevents overwriting each other.",
  whenToUse:
    "Bank balances, inventory counts, single-active-timer rules, or deleting a parent's last child row.",
  complexityOrCost: "Adds brief wait on hot rows · avoids bad data",
  commonTrap:
    "Acquiring locks on two rows in opposite orders across transactions, which causes a deadlock.",
  visual: {
    kind: "compare",
    title: "Two checkouts for the last 1 item",
    goal: "Watch what happens with no lock vs SELECT ... FOR UPDATE inside a transaction.",
    leftLabel: "No lock (race)",
    rightLabel: "FOR UPDATE lock",
    steps: [
      {
        badge: "Read",
        caption: "Both requests arrive at the same millisecond and read stock = 1.",
        left: {
          title: "A & B read stock = 1",
          detail: "Nothing stops both proceeding",
          metric: "2 readers in parallel",
          progress: 35,
          tone: "warn",
        },
        right: {
          title: "A locks row; B waits",
          detail: "Row lock blocks B until commit",
          metric: "1 active writer",
          progress: 35,
          tone: "primary",
        },
      },
      {
        badge: "Write",
        caption:
          "Without a lock, both decrement stock. With FOR UPDATE, A commits first and releases the lock.",
        left: {
          title: "Both write stock = 0",
          detail: "B overwrites A's update",
          metric: "2 orders placed!",
          progress: 75,
          tone: "bad",
        },
        right: {
          title: "A commits stock = 0",
          detail: "Lock released; B reads fresh 0",
          metric: "1 order committed",
          progress: 75,
          tone: "ok",
        },
      },
      {
        badge: "Outcome",
        caption:
          "A regular transaction alone does not block concurrent reads — FOR UPDATE enforces the turn-taking.",
        left: {
          title: "Oversold inventory",
          detail: "Double sale bug in prod",
          metric: "stock = 0 · 2 charged",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Consistent state",
          detail: "B cleanly returns Out of Stock",
          metric: "stock = 0 · 1 charged",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const URL_ENTER_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "what-happens-when-you-type-a-url-and-press-enter-end-to-end",
  title: "What happens when you type a URL",
  oneLiner:
    "One Enter key triggers name lookup, connection handshakes, an HTTP request, and browser rendering.",
  analogy:
    "Looking up a street address, dialing the door intercom, agreeing on a secret code, then reading the letter.",
  whenToUse:
    "Core end-to-end networking interview question — connect DNS, TCP, TLS, HTTP, and rendering cleanly.",
  complexityOrCost: "Typical cold load: 3–5 round trips before HTML",
  commonTrap:
    "Skipping the TLS handshake or forgetting browser cache and DNS cache before external calls.",
  visual: {
    kind: "flow",
    title: "From Enter key to painted pixels",
    goal: "Follow each hop from browser cache through DNS, TCP/TLS, server response, and DOM render.",
    nodes: [
      { id: "browser", label: "Browser", sublabel: "Cache & DOM", col: 0, row: 0 },
      { id: "dns", label: "DNS", sublabel: "Domain → IP", col: 1, row: 0 },
      { id: "tcp", label: "TCP + TLS", sublabel: "Handshake", col: 2, row: 0 },
      { id: "server", label: "Origin / CDN", sublabel: "HTTP handler", col: 3, row: 0 },
      { id: "render", label: "Paint", sublabel: "HTML/CSS/JS", col: 2, row: 1 },
    ],
    edges: [
      { id: "e-dns", from: "browser", to: "dns", label: "lookup" },
      { id: "e-tcp", from: "dns", to: "tcp", label: "IP" },
      { id: "e-http", from: "tcp", to: "server", label: "HTTPS GET" },
      { id: "e-resp", from: "server", to: "render", label: "200 HTML" },
      { id: "e-paint", from: "render", to: "browser", label: "pixels" },
    ],
    steps: [
      {
        badge: "1 · Parse",
        caption:
          "Browser parses the URL, checks HSTS and local caches, and sees it needs the server's IP address.",
        activeNodeIds: ["browser"],
        activeEdgeIds: [],
        nodeStates: [{ id: "browser", tone: "primary", tag: "parse URL" }],
        metrics: [{ label: "Step", value: "Local cache check", tone: "neutral" }],
      },
      {
        badge: "2 · DNS",
        caption:
          "DNS resolver walks cache → root → TLD → authoritative server to turn the hostname into an IP.",
        activeNodeIds: ["browser", "dns"],
        activeEdgeIds: ["e-dns"],
        packet: { edgeId: "e-dns", label: "query", tone: "primary" },
        nodeStates: [{ id: "dns", tone: "primary", tag: "resolve IP" }],
        metrics: [{ label: "Output", value: "93.184.216.34", tone: "primary" }],
      },
      {
        badge: "3 · Handshake",
        caption:
          "Browser opens a TCP connection (SYN/SYN-ACK/ACK) and verifies the TLS certificate to encrypt traffic.",
        activeNodeIds: ["dns", "tcp"],
        activeEdgeIds: ["e-tcp"],
        packet: { edgeId: "e-tcp", label: "SYN/TLS", tone: "warn" },
        nodeStates: [{ id: "tcp", tone: "warn", tag: "encrypted" }],
        metrics: [{ label: "Security", value: "TLS 1.3 · 1-RTT", tone: "ok" }],
      },
      {
        badge: "4 · Request",
        caption:
          "Over the encrypted tunnel, the browser sends GET / with headers and cookies to the CDN or origin.",
        activeNodeIds: ["tcp", "server"],
        activeEdgeIds: ["e-http"],
        packet: { edgeId: "e-http", label: "GET /", tone: "primary" },
        nodeStates: [{ id: "server", tone: "primary", tag: "handle" }],
        metrics: [{ label: "Method", value: "HTTPS GET", tone: "primary" }],
      },
      {
        badge: "5 · Response",
        caption:
          "Server streams back 200 OK with HTML, caching headers, and links to CSS/JS assets.",
        activeNodeIds: ["server", "render"],
        activeEdgeIds: ["e-resp"],
        packet: { edgeId: "e-resp", label: "HTML", tone: "ok" },
        nodeStates: [{ id: "render", tone: "ok", tag: "parse DOM" }],
        metrics: [{ label: "Status", value: "200 OK", tone: "ok" }],
      },
      {
        badge: "6 · Render",
        caption:
          "Browser builds DOM + CSSOM, runs JS, lays out elements, and paints the page on screen.",
        activeNodeIds: ["render", "browser"],
        activeEdgeIds: ["e-paint"],
        packet: { edgeId: "e-paint", label: "frame", tone: "ok" },
        nodeStates: [{ id: "browser", tone: "ok", tag: "visible!" }],
        metrics: [{ label: "Result", value: "First Contentful Paint", tone: "ok" }],
      },
    ],
  },
};

export const STUDY_CARDS: readonly StudyCard[] = [
  // Module 1 pilot visual lessons
  POSTGRES_INDEX_CARD,
  ROW_LOCKING_CARD,
  URL_ENTER_CARD,

  // Module 2.2 Core topics (Two pointers & Sliding window include full SVG lessons)
  {
    moduleNumber: 2,
    slug: "arrays-and-hashing",
    title: "Arrays and hashing",
    oneLiner: "Trade O(n) hash map memory for O(1) lookups instead of nested O(n²) loops.",
    analogy:
      "A labeled coat check where a ticket finds your jacket immediately instead of checking every hanger.",
    whenToUse:
      "Duplicate checks, frequency counts, anagrams, grouping keys, or 'find complement' problems.",
    complexityOrCost: "Time O(n) · Space O(n)",
    commonTrap:
      "Mutating keys after inserting into a map, or forgetting duplicate indices (e.g. Two Sum using same cell twice).",
  },
  TWO_POINTERS_CARD,
  SLIDING_WINDOW_CARD,
  {
    moduleNumber: 2,
    slug: "prefix-sums",
    title: "Prefix sums",
    oneLiner: "Precompute running totals once so any subarray sum is a single subtraction.",
    analogy: "Odometer readings: distance between mile markers B and A is reading(B) − reading(A).",
    whenToUse:
      "Repeated range sum queries, subarray sum equals K (with a hash map), or equilibrium index.",
    complexityOrCost: "Build O(n) · Query O(1)",
    commonTrap: "Off-by-one errors from skipping the leading 0 prefix (empty subarray).",
  },
  {
    moduleNumber: 2,
    slug: "stacks-and-monotonic-stacks",
    title: "Stacks and monotonic stacks",
    oneLiner:
      "Keep only unresolved items in last-in, first-out order to match pairs or find the next greater value.",
    analogy: "A stack of plates where the newest open question is always the first one you close.",
    whenToUse:
      "Parentheses, undo history, next greater/smaller element, daily temperatures, histogram area.",
    complexityOrCost: "Time O(n) amortized · Space O(n)",
    commonTrap: "Storing values instead of indices when you also need distances or widths.",
  },
  {
    moduleNumber: 2,
    slug: "binary-search-including-rotated-arrays-and-binary-search-on-the-answer",
    title: "Binary search",
    oneLiner:
      "Cut the search space in half every step whenever a check flips cleanly from false to true.",
    analogy:
      "Guessing a number by always checking the middle and throwing away the impossible half.",
    whenToUse:
      "Sorted arrays, rotated sorted arrays, or finding the minimum feasible speed/capacity ('search on answer').",
    complexityOrCost: "Time O(log n) · Space O(1)",
    commonTrap: "Infinite loops from wrong mid rounding or mixing < with <= loop bounds.",
  },
  {
    moduleNumber: 2,
    slug: "linked-lists-reversal-fast-slow-pointers-merging",
    title: "Linked lists",
    oneLiner:
      "Rewire node pointers carefully, using a dummy head and fast/slow runners to avoid edge-case bugs.",
    analogy:
      "Uncoupling and re-coupling train cars one link at a time without losing the rest of the train.",
    whenToUse: "In-place reversal, cycle detection, finding the middle, or merging sorted lists.",
    complexityOrCost: "Time O(n) · Space O(1)",
    commonTrap:
      "Overwriting next before saving it, or forgetting null checks on head and head.next.",
  },
  {
    moduleNumber: 2,
    slug: "recursion-and-backtracking-subsets-permutations-combinations-n-queens",
    title: "Recursion and backtracking",
    oneLiner:
      "Explore one choice at a time: choose, recurse, then undo the choice so siblings stay clean.",
    analogy:
      "Walking a maze with chalk marks: erase the mark when a dead end forces you to step back.",
    whenToUse:
      "Subsets, permutations, combinations, word search, Sudoku, or constraint satisfaction.",
    complexityOrCost: "Typically exponential (O(2^n) or O(n!))",
    commonTrap:
      "Forgetting to copy the current path array when saving a valid answer (saving a mutated reference).",
  },
  {
    moduleNumber: 2,
    slug: "trees-dfs-bfs-traversals-bst-operations-lowest-common-ancestor-diameter-serialization",
    title: "Trees (DFS & BFS)",
    oneLiner:
      "Break tree problems into what a node gets from its left and right subtrees (or visit level by level).",
    analogy: "A manager asking each team lead for a summary before combining them into one report.",
    whenToUse: "Depth/height, diameter, LCA, BST validation, level-order views, and serialization.",
    complexityOrCost: "Time O(n) · Space O(h) DFS / O(w) BFS",
    commonTrap:
      "Forgetting the null base case or passing global bounds wrong when validating a BST.",
  },
  {
    moduleNumber: 2,
    slug: "heaps-and-priority-queues-top-k-merge-k-sorted-lists-two-heap-median",
    title: "Heaps and priority queues",
    oneLiner:
      "Keep the smallest or largest item at the front while items arrive and leave continuously.",
    analogy:
      "An ER triage desk that always sees the most urgent patient first instead of re-sorting the lobby.",
    whenToUse:
      "Top-K frequent/largest, merging K sorted streams, running median (two heaps), or Dijkstra.",
    complexityOrCost: "Push/Pop O(log k) · Peek O(1)",
    commonTrap: "Using a max-heap when a size-K min-heap solves Top-K in O(n log k).",
  },
  {
    moduleNumber: 2,
    slug: "intervals-merge-insert-meeting-rooms",
    title: "Intervals",
    oneLiner:
      "Sort ranges by start time (or end time for scheduling) so overlaps only happen with the active range.",
    analogy:
      "Laying calendar blocks on a whiteboard from left to right and fusing touching blocks.",
    whenToUse: "Merge/insert intervals, overlapping meetings, or minimum rooms/removals.",
    complexityOrCost: "Time O(n log n) sort · Space O(n)",
    commonTrap:
      "Checking only start times instead of comparing next.start against the running max end.",
  },
  {
    moduleNumber: 2,
    slug: "greedy-algorithms",
    title: "Greedy algorithms",
    oneLiner:
      "Take the best local step right now when you can prove it never blocks the best global answer.",
    analogy:
      "Always booking the meeting that ends earliest to leave the most room for the rest of the day.",
    whenToUse:
      "Jump game, gas station, interval scheduling, stock buy/sell II, or Huffman-like merges.",
    complexityOrCost: "Usually O(n) or O(n log n)",
    commonTrap:
      "Guessing greedy when a counterexample exists (classic trap: arbitrary coin denominations).",
  },
  {
    moduleNumber: 2,
    slug: "graphs-bfs-dfs-grid-problems-connected-components-cycle-detection-topological-sort-union-find-dijkstra",
    title: "Graphs (BFS, DFS, Topo, Dijkstra)",
    oneLiner:
      "Model relationships as nodes and edges, and always track visited nodes so cycles never trap you.",
    analogy:
      "Exploring a city map: BFS expands ring by ring (shortest hops); DFS follows one street until it ends.",
    whenToUse:
      "Grids/islands, shortest path, prerequisites (topo sort), connectivity (Union-Find), cycle detection.",
    complexityOrCost: "Time O(V + E) unweighted · O(E log V) Dijkstra",
    commonTrap:
      "Marking visited on dequeue instead of enqueue in BFS (causing duplicate queue entries).",
  },
  {
    moduleNumber: 2,
    slug: "dynamic-programming-1d-2d-grid-0-1-and-unbounded-knapsack-lis-lcs-edit-distance-stock-problems-state-machine",
    title: "Dynamic programming",
    oneLiner:
      "Cache answers to repeated subproblems so you compute each state once instead of exponentially often.",
    analogy:
      "Writing subtotal costs on sticky notes instead of recounting the same aisle every time.",
    whenToUse:
      "Overlapping subproblems + optimal substructure: count ways, min/max cost, knapsack, LCS, edit distance.",
    complexityOrCost: "Time O(states × transition)",
    commonTrap: "Picking an unclear state definition before writing the recurrence and base cases.",
  },
  {
    moduleNumber: 2,
    slug: "tries",
    title: "Tries (prefix trees)",
    oneLiner:
      "Share common word prefixes in a tree so autocomplete and prefix checks depend only on word length.",
    analogy: "Thumb tabs in a dictionary narrowing C → CA → CAT one letter at a time.",
    whenToUse: "Autocomplete, spell-checking, prefix lookup, or word search on a board.",
    complexityOrCost: "Insert/Search O(L) where L = word length",
    commonTrap: "Forgetting the isEnd flag and mistakenly treating every prefix as a stored word.",
  },
  {
    moduleNumber: 2,
    slug: "bit-manipulation",
    title: "Bit manipulation",
    oneLiner:
      "Use XOR, shifts, and masks to pack boolean flags or cancel duplicate numbers in O(1) space.",
    analogy: "A row of light switches where flipping the same switch twice returns it to off.",
    whenToUse: "Single number (XOR), power of two, counting set bits, or compact bitmask subsets.",
    complexityOrCost: "Time O(1) or O(number of bits) · Space O(1)",
    commonTrap:
      "JavaScript bitwise ops truncate numbers to signed 32-bit integers, and operator precedence surprises.",
  },
  {
    moduleNumber: 2,
    slug: "design-problems-lru-cache-lfu-cache-min-stack-data-stream-problems",
    title: "Data structure design (LRU, LFU, Min Stack)",
    oneLiner:
      "Combine two simple structures (often hash map + list/heap) so every operation hits O(1) or O(log n).",
    analogy:
      "An LRU desk keeps a lookup sheet for every folder plus a neat stack ordered by last use.",
    whenToUse:
      "LRU/LFU cache, Min Stack, randomized set, or streaming median/rate limiter designs.",
    complexityOrCost: "Target O(1) per op for caches & stacks",
    commonTrap:
      "Stale pointers between the map and doubly linked list when evicting or updating an existing key.",
  },
];

const CARD_BY_KEY = new Map<string, StudyCard>(
  STUDY_CARDS.map((card) => [`${String(card.moduleNumber)}:${card.slug}`, card]),
);

export function getStudyCard(moduleNumber: number, slug: string): StudyCard | undefined {
  return CARD_BY_KEY.get(`${String(moduleNumber)}:${slug}`);
}
