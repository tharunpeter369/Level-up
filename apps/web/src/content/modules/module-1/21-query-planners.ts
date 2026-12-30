import type { StudyCard } from "@skillforge/shared";

export const QUERY_PLANNERS_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "query-planners-and-reading-explain-output",
  title: "Query planners & EXPLAIN output",
  category: "Type: Finding out why a query is slow",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
      label: "SQL fluency",
    },
    {
      moduleNumber: 1,
      slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
      label: "Postgres index vs full scan",
    },
  ],
  oneLiner:
    "Your SQL says what you want, not how to get it. The planner, a part of Postgres, compares several ways and takes the one that looks cheapest. EXPLAIN shows you this way. EXPLAIN ANALYZE also runs the query and shows where the time really went.",
  analogy:
    "The clerk in our record room does not start running when you hand over a note. First the clerk thinks for a moment.\n\nOn the door of each cupboard there is a small summary: about one million orders, 90% of them paid. With it, the clerk guesses how many folders there will be, and chooses a way: use the box of cards, or look through all shelves.\n\nYou can ask: how would you do it? That is EXPLAIN. Nobody has moved yet. Or you say: do it, and write down the time for each step. That is EXPLAIN ANALYZE.\n\nIf the summary on the door is old, the guess is wrong, and a clever clerk chooses a bad way.",
  whenToUse:
    "Use EXPLAIN when a query is slow, before you change anything. Use it again after the change, to see if it helped.\n\nDo not read the plans of all your queries. Look first for the ones that cost the most time in total.\n\nBe careful with EXPLAIN ANALYZE on INSERT, UPDATE and DELETE. It really runs them.",
  complexityOrCost:
    "Making a plan usually takes less than 1 ms. EXPLAIN alone costs only that.\n\nEXPLAIN ANALYZE takes as long as the query itself, and a little more for measuring. If the query needs ten minutes, you wait ten minutes.",
  commonTrap:
    "Running EXPLAIN ANALYZE with a DELETE to have a quick look.\n\nThe rows are really gone. Put BEGIN before it and ROLLBACK after it, or use EXPLAIN without ANALYZE.",
  guide: {
    whatIsIt:
      "The planner is not a separate program. It is a step inside Postgres, on the database server. It runs after your query has arrived and before the first row is read.\n\nFor one query there are many ways. Read the whole table or use an index? Which table first? How to join them? All of them give the same result, but one can take a thousand times longer than another.\n\nThe planner cannot try them all out. So it estimates. For this it uses statistics: a small summary of each table, with the number of rows, the most common values and more. The way it chooses is called the plan.\n\nMongoDB has a similar tool: explain('executionStats'). If it says that many documents were examined and few were returned, you know this problem already. One difference is important: explain in MongoDB never changes your data. EXPLAIN ANALYZE in Postgres really runs a DELETE.",
    whyItMatters:
      "Without a plan, you guess. You add an index, and nothing changes. You add a second one, and now writing is slower too.\n\nWith a plan, you see which step takes the time. In our test, a list of ten orders needed 8,187 blocks and about 70 ms. The plan showed the reason in one line: 949,925 rows were read and thrown away. After one index it was 43 blocks and about 0.1 ms.\n\nIn interviews, this question comes again and again: a query is slow, what do you do? A good answer begins with EXPLAIN (ANALYZE, BUFFERS).",
    analogyTable: {
      columns: ["In the record room", "In Postgres", "What it does"],
      rows: [
        ["The clerk thinks before starting", "Planner", "Compares ways and chooses one"],
        ["The way the clerk has chosen", "Plan", "The steps, one after the other"],
        ["The summary on the cupboard door", "Statistics", "Number of rows, common values"],
        ["Writing a new summary", "ANALYZE", "Looks at a sample and updates the numbers"],
        ["How would you do it?", "EXPLAIN", "Shows the plan and does nothing"],
        ["Do it, and note the times", "EXPLAIN ANALYZE", "Runs the query and measures each step"],
        ["The clerk's desk", "work_mem", "Space in RAM for sorting and collecting"],
        [
          "Baskets on the floor, when the desk is full",
          "Temporary files",
          "Sorting with the help of the disk",
        ],
      ],
    },
    sections: [
      {
        heading: "What the planner does: guess, compare, choose",
        body: "You ask for the orders of Asha. The planner looks at the statistics: one million orders, and it guesses about 90,000 different users (really there are 100,000). So one user has about 11 orders. For 11 rows, the index is worth it.\n\nTo compare the ways, it gives each one a cost. This number has no unit. It is not ms and not money. It only says: this way is probably more work than that one.\n\nFor another question, the same planner chooses another way. For all paid orders, 90% of the table, it takes the full scan, although there is an index.",
        table: {
          columns: ["Way to the orders of Asha", "Estimated cost", "Chosen?"],
          rows: [
            ["Read the whole table", "19,853", "No"],
            ["Use the index on user_id", "47", "Yes"],
          ],
        },
        code: {
          language: "sql",
          title: "Look at the statistics yourself",
          code: `EXPLAIN SELECT * FROM orders WHERE user_id = 1;
-- Bitmap Heap Scan on orders  (cost=4.51..47.37 rows=11 width=25)
--   rows=11 is a guess. Nothing has been read yet.

SELECT most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = 'orders' AND attname = 'status';
-- {paid,pending,cancelled} | about {0.90, 0.05, 0.05}`,
        },
        points: [
          "Where the numbers come from: ANALYZE looks at a sample, normally up to 30,000 rows of a table. Postgres starts it by itself when about a tenth of the table has changed.",
          "You do not give orders: normal Postgres has no command such as use this index. You can only help the planner with better information, a better index or a different query.",
        ],
      },
      {
        heading: "Reading EXPLAIN: from the inside out",
        body: "A plan is a tree. Each line gets its rows from the lines below it that stand further to the right. So you read from the inside out, until the first line gives you the result. If two lines stand at the same depth, a nested loop begins with the upper one, a hash join with the lower one (Hash).\n\nHere is a real plan, a little shortened. For all tests in this lesson we first ran SET max_parallel_workers_per_gather = 0. Without it, Postgres may share the work between several helpers. Then the plan looks different, with words such as Gather and Parallel Seq Scan. The question was: the ten largest pending orders, with the name of the user.",
        code: {
          language: "text",
          title: "EXPLAIN (ANALYZE, BUFFERS): the ten largest pending orders",
          code: `Limit  (actual time=70.3 rows=10)
  Buffers: shared hit=1560 read=6627
  -> Sort  (rows=50500) (actual time=70.3 rows=10)
       Sort Method: top-N heapsort  Memory: 25kB
       -> Hash Join  (rows=50500) (actual time=65.8 rows=50075)
            -> Seq Scan on orders  (rows=50500) (actual time=34.2 rows=50075)
                 Filter: (status = 'pending')
                 Rows Removed by Filter: 949925
            -> Hash  (rows=100000) (actual time=17.0 rows=100000)
                 -> Seq Scan on users  (rows=100000) (actual time=7.8 rows=100000)
Execution Time: 70.3 ms`,
        },
        numbered: true,
        points: [
          "Start on the inside: users and orders are both read completely.",
          "Hash Join puts them together: 50,075 pending orders, each with a name.",
          "Sort finds the ten largest of them, and Limit gives them to you.",
          "Now look for waste. Rows Removed by Filter: 949925. Postgres read almost a million orders for nothing.",
          "What helps? An index on (status, total). Then the ten largest pending orders are next to each other.",
        ],
        table: {
          columns: ["In the plan", "What it means"],
          rows: [
            ["cost=4.51..47.37", "The guess: work until the first row, and until the last"],
            ["rows=11 in the first brackets", "How many rows the planner expected"],
            ["actual time and rows", "What really happened, in ms. The steps below are included"],
            ["loops=10", "The step ran ten times. Time and rows are the average of one run"],
            ["shared hit", "Blocks that were already in the RAM of Postgres"],
            ["read", "Blocks that Postgres had to ask the OS for. Perhaps they came from the SSD"],
          ],
        },
      },
      {
        heading: "Estimated and actual rows: was the guess right?",
        body: "Each step shows two numbers for rows: what was expected and what really came. If they are close, the planner knew what it was doing. If they are a hundred times apart, the plan is built on a wrong idea.\n\nIn our test, with an index on status, we imported 200,000 orders with the new status refunded. The statistics did not know this value yet. The planner expected one row, and chose a way that is good for one row: for each order, search for the user in the index. It did this 200,000 times.",
        table: {
          columns: ["The same query", "Expected", "Really", "Join and work"],
          rows: [
            ["Before ANALYZE", "1", "200,000", "Nested loop, 601,632 blocks, about 230 ms"],
            ["After ANALYZE", "198,920", "200,000", "Hash join, 2,466 blocks, about 75 ms"],
          ],
        },
        code: {
          language: "sql",
          title: "After a large import",
          code: `ANALYZE orders;   -- in our test: less than 0.2 seconds

EXPLAIN (ANALYZE, BUFFERS)
SELECT u.name, o.total
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'refunded';`,
        },
        points: [
          "How far is too far? Twice or three times as many rows is normal and does no harm. From about ten times on, look closer.",
          "Begin at the lowest step with a wrong guess. The mistakes above it often come only from there.",
          "It does not always help: if two columns belong together, such as city and state, the planner does not know that and expects too few rows. For this there is CREATE STATISTICS.",
        ],
      },
      {
        heading: "Three ways to join: nested loop, hash join, merge join",
        body: "You write JOIN, and the planner chooses how it is done. There are three ways, and you know all of them from JavaScript.\n\nNested loop: a loop inside a loop. Hash join: put the smaller table into a Map, then go once through the larger one. Merge join: both lists are sorted, and you walk down both at the same time.\n\nNone of them is bad. It depends on the number of rows, and this is why the guess is so important.",
        table: {
          columns: ["Way", "Good when", "All 1,000,000 orders with users"],
          rows: [
            [
              "Nested loop",
              "Few rows on one side, an index on the other",
              "About 700 ms, 1,300,150 blocks",
            ],
            ["Hash join", "Many rows, joined with =", "About 360 ms, 8,187 blocks"],
            ["Merge join", "Both sides are already sorted", "About 640 ms, about 1,000,000 blocks"],
          ],
        },
        code: {
          language: "js",
          title: "joins.mjs: the three ways in JavaScript",
          code: `const users = [{ id: 1, name: "Asha" }, { id: 2, name: "Ravi" }];
const orders = [{ id: 101, userId: 1 }, { id: 102, userId: 2 }, { id: 103, userId: 1 }];

// Nested loop: for each user, search the orders.
for (const user of users) {
  for (const order of orders) {
    if (order.userId === user.id) console.log("nested", user.name, order.id);
  }
}

// Hash join: the small side goes into a Map, then one walk over the big side.
const byId = new Map(users.map((user) => [user.id, user]));
for (const order of orders) {
  const user = byId.get(order.userId);
  if (user) console.log("hash", user.name, order.id);
}

// Merge join: both lists are sorted by user id. Walk down both together.
const sorted = orders.toSorted((a, b) => a.userId - b.userId);
let u = 0;
for (const order of sorted) {
  while (u < users.length && users[u].id < order.userId) u++;
  if (users[u]?.id === order.userId) console.log("merge", users[u].name, order.id);
}`,
        },
        points: [
          "For Asha alone, the nested loop is perfect: find one user, then her 9 orders with the index. 15 blocks, less than 0.1 ms.",
          "In Postgres, the inner loop normally uses an index. Without one, it reads the whole table again and again. That is the really bad case.",
          "We forced the slow ways for this test, with settings such as enable_hashjoin = off. This is good for trying things out, not for your app.",
        ],
      },
      {
        heading: "When a sort does not fit into RAM",
        body: "The clerk sorts folders on a desk. If there are too many, the desk is full. Then the clerk sorts them in parts, puts the parts into baskets on the floor and brings them together at the end.\n\nIn Postgres, the desk is called work_mem. By default it is 4 MB for each sort. If that is not enough, Postgres writes temporary files to the disk. In the plan you see: external merge Disk.",
        table: {
          columns: ["Sorting 1,000,000 orders by total", "Sort Method in the plan", "Time"],
          rows: [
            ["work_mem 4 MB", "external merge, Disk: 17,704 kB", "About 310 ms"],
            ["work_mem 64 MB", "quicksort, Memory: 48,014 kB", "About 265 ms"],
            ["Only the first 10 rows (LIMIT 10)", "top-N heapsort, Memory: 25 kB", "About 125 ms"],
            ["LIMIT 10 and an index on total", "No sort at all", "Less than 0.1 ms"],
          ],
        },
        code: {
          language: "sql",
          title: "More memory for one report only",
          code: `BEGIN;
SET LOCAL work_mem = '64MB';   -- only until COMMIT
SELECT id, total FROM orders ORDER BY total;
COMMIT;`,
        },
        points: [
          "Do not panic: on our quiet computer with a fast SSD, the disk made only a small difference. On a busy server or a slow disk, it can be much more. Measure it.",
          "The better question is: do I need all rows in order? With LIMIT and a fitting index, there is nothing to sort.",
          "Do not raise work_mem for everybody. It counts for each sort in each query, not for the whole server. With 100 users at the same time, it adds up.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Does the query change data?",
        ifYes:
          "Use BEGIN, EXPLAIN ANALYZE and ROLLBACK, if possible on a copy. Or use EXPLAIN alone.",
        ifNo: "EXPLAIN (ANALYZE, BUFFERS) is fine. It takes as long as the query.",
      },
      {
        question: "Are expected and actual rows far apart?",
        ifYes: "First run ANALYZE for this table and look at the plan again.",
        ifNo: "The planner knew what it was doing. Look for the step with the most time.",
      },
      {
        question: "Are many rows read and then thrown away (Rows Removed by Filter)?",
        ifYes: "An index that fits the filter can help.",
        ifNo: "The query really needs these rows. Ask for less, or calculate the result in advance.",
      },
    ],
    howItWorks: [
      "Your SQL arrives, and Postgres checks that it is correct.",
      "The planner reads the statistics and guesses the number of rows for each step.",
      "It compares the ways: which scan, which order of tables, which kind of join.",
      "The way with the lowest cost becomes the plan.",
      "Postgres runs the plan. The inner steps give their rows to the outer ones.",
      "EXPLAIN ANALYZE shows both: what was guessed and what really happened.",
    ],
    wordsToKnow: [
      { term: "Planner", plain: "The part of Postgres that chooses the way for each query." },
      { term: "Query plan", plain: "The steps Postgres takes for a query, written as a tree." },
      { term: "EXPLAIN", plain: "Shows the plan and does not run the query." },
      {
        term: "EXPLAIN ANALYZE",
        plain: "Runs the query and shows the real times and row numbers.",
      },
      {
        term: "Statistics",
        plain: "A small summary of a table: how many rows, which values are common.",
      },
      { term: "ANALYZE", plain: "Makes new statistics from a sample of the table." },
      { term: "Nested loop", plain: "For each row of one side, search on the other side." },
      {
        term: "Hash join",
        plain: "Puts one side into a table in RAM, like a Map, and looks up the rest.",
      },
      { term: "Merge join", plain: "Walks through two sorted lists at the same time." },
      {
        term: "work_mem",
        plain: "How much RAM one sort or one hash may use before it goes to disk.",
      },
    ],
    realWork: [
      {
        situation: "Users say the app is slow, but nobody knows which query it is",
        notice: "The database is busy all the time. There are 200 different queries.",
        think:
          "A plan helps only when you have the right query. A fast one that runs a million times can cost more than a slow one.",
        act: "Switch on the extension pg_stat_statements. It adds up the time of each query. Take the one with the largest total and run EXPLAIN (ANALYZE, BUFFERS) with real values.",
      },
      {
        situation: "Since the import last night, one page is ten times slower",
        notice: "The code is the same, the indexes are the same.",
        think:
          "The data has changed, and the statistics may be old. The planner chooses a way for the old table.",
        act: "Compare expected and actual rows. If they are far apart, run ANALYZE on the table, and put it at the end of the import script. If they are close, the reason is another one: the table is really larger.",
      },
      {
        situation: "The plan shows a Seq Scan, and a colleague wants an index at once",
        notice: "Seq Scan stands there in the plan, and it looks like a mistake.",
        think: "How many rows are kept, and how many are thrown away?",
        act: "Look at Rows Removed by Filter. If almost everything is removed, create an index. If most rows are needed, or the table has only a few blocks, leave it. No index would be faster.",
      },
      {
        situation: "The query is fast when you try it, and slow in the app",
        notice: "Your test needs 2 ms. The log of the app says 900 ms.",
        think:
          "Did you use the same values? Your test user has 5 orders, the slow customer has 50,000.",
        act: "Take the values from the log and test with them. If it is still fast, the time is lost elsewhere: many small queries, a row that is locked by someone else, or no free connection in the pool.",
      },
      {
        situation: "You must delete two million old rows and want to know how long it takes",
        notice: "EXPLAIN shows only a cost, not a time.",
        think: "EXPLAIN ANALYZE would really delete them, and hold locks as long as it runs.",
        act: "Test on a copy, or with a small part inside BEGIN and ROLLBACK. In the live system, delete a few thousand rows at a time.",
      },
      {
        situation: "The monthly report writes a lot of temporary files",
        notice: "The plan says external merge Disk: 900 MB. The disk is busy, and others wait.",
        think: "The sort does not fit into work_mem.",
        act: "First ask if all rows are needed. Then try SET LOCAL work_mem for this one report, and measure again. If the report runs at night and disturbs nobody, leave it.",
      },
    ],
    realWorldUse:
      "Let us repair one page of our shop. The office of the shop sees a list: the ten largest pending orders, with the name of the customer. With one million orders, it takes about 70 ms each time, and 50 people have the page open.\n\nStep 1, measure. EXPLAIN (ANALYZE, BUFFERS) shows 8,187 blocks. The largest waste is the Seq Scan on orders with Rows Removed by Filter: 949925.\n\nStep 2, think. Expected 50,500 rows, actual 50,075: the guess was good, so ANALYZE would not help. The filter is status, the sort is total. So the index is (status, total).\n\nStep 3, measure again. Now the plan begins with an Index Scan that stops after ten orders. Then ten short searches for the names, as a nested loop. 43 blocks, about 0.1 ms. The Sort step is gone.",
    edgeCases: [
      "The look that deleted everything: EXPLAIN ANALYZE DELETE runs the DELETE. In our test, 50,067 rows were gone inside the transaction, and ROLLBACK brought them back. Fix: always write BEGIN first, or use EXPLAIN alone.",
      "0.001 ms and still slow: a step shows actual time=0.001, but also loops=200000. The time is the average of one run. Fix: multiply the two. Here that is about 200 ms.",
      "Slow the first time, fast the second time: the first run had to get the blocks from the SSD, the second found them in RAM. Fix: compare the number of blocks, not only the time. Count hit and read together.",
      "Another plan on your computer: with 50 test rows, the planner always reads the whole table. This says nothing about the real system. Fix: test with as many rows as there, and run ANALYZE after filling the table.",
    ],
    seniorEdgeCases: [
      "Two columns that belong together: every address in Kochi is in Kerala. The planner does not know that and multiplies the two chances. In our test, it expected 26 rows and got 500. After CREATE STATISTICS on both columns and a new ANALYZE, it expected 498.",
      "The LIMIT trap: we asked for the first ten orders by id, newer than November 20. The planner walked along the id and hoped for ten quick hits. But all new orders are at the end. It threw away 990,720 rows in about 80 ms. An index on the date existed, but was not used. With ORDER BY id + 0, the planner cannot walk along the id. It took the date index: 2 ms.",
      "work_mem counts many times: one query can have several sorts and hashes, and each may use that much. A hash may even use twice as much, and every parallel helper counts again. 100 connections with 256 MB each can bring down the server.",
      "One plan for all values: with prepared statements, Postgres may keep one general plan after five runs. If 90% of the rows are paid and few are pending, this plan does not fit both. EXPLAIN (GENERIC_PLAN) shows it, and plan_cache_mode = force_custom_plan switches it off.",
      "The price of a jump: random_page_cost is 4 by default. This number comes from the time of disks with moving parts. On an SSD, many teams set it to about 1.1, so that the planner uses indexes more often. Measure your most important queries before and after.",
    ],
    codeExample: {
      language: "sql",
      title: "Measure a DELETE without losing anything",
      code: `BEGIN;

EXPLAIN (ANALYZE, BUFFERS)
DELETE FROM orders
WHERE status = 'cancelled'
  AND created_at < '2025-02-01';

ROLLBACK;   -- all rows are back

-- The rows are locked until ROLLBACK, so other users may have to wait.
-- On a live system, use a copy or a small part of the rows.
-- Since Postgres 18, ANALYZE shows the buffers without asking for them.`,
    },
    fadedCode: {
      title: "The planner expects 1 row and gets 200,000",
      prompt:
        "You have imported many orders. The plan shows rows=1 and actual rows=200000. What do you run first?",
      codeBefore: `-- after the import
`,
      codeAfter: `

EXPLAIN (ANALYZE, BUFFERS)
SELECT u.name, o.total
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'refunded';`,
      options: [
        {
          label: "SET work_mem = '4GB';",
          isCorrect: false,
          feedback: "More memory does not repair a wrong guess, and so much of it is dangerous.",
        },
        {
          label: "SET enable_nestloop = off;",
          isCorrect: false,
          feedback:
            "This hides the problem for one query, and it makes others slower. The guess stays wrong.",
        },
        {
          label: "ANALYZE orders;",
          isCorrect: true,
          feedback: "New statistics. The planner now knows the new status and chooses a hash join.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "The plan says rows=1, but actual rows=200000.",
        choices: ["Run ANALYZE on the table", "Buy more RAM", "Rewrite the app"],
        answer: "Run ANALYZE on the table",
        why: "The guess is wrong, probably because of old statistics.",
      },
      {
        scenario: "Seq Scan, Rows Removed by Filter: 949925, and 10 rows are left.",
        choices: ["More work_mem", "An index that fits the filter", "This is fine"],
        answer: "An index that fits the filter",
        why: "Almost everything was read for nothing.",
      },
      {
        scenario: "You want to see the plan of a DELETE on the live database, without any risk.",
        choices: ["EXPLAIN ANALYZE", "EXPLAIN ANALYZE, then COMMIT", "EXPLAIN without ANALYZE"],
        answer: "EXPLAIN without ANALYZE",
        why: "It shows only the plan and does not run the query.",
      },
      {
        scenario: "One user is joined with her nine orders. There is an index on orders.user_id.",
        choices: ["Hash join", "Nested loop", "Merge join"],
        answer: "Nested loop",
        why: "For one row on one side and an index on the other, nothing is quicker.",
      },
      {
        scenario: "A million orders are joined with 100,000 users. Nothing is sorted.",
        choices: ["Hash join", "Nested loop", "No join is possible"],
        answer: "Hash join",
        why: "The users go into a table in RAM, and then one walk over the orders is enough.",
      },
      {
        scenario: "The plan says: Sort Method: external merge Disk: 82400kB. What happened?",
        choices: [
          "The table is damaged",
          "The index is too large",
          "The sort did not fit into work_mem",
        ],
        answer: "The sort did not fit into work_mem",
        why: "Postgres sorted in parts and used temporary files on the disk.",
      },
    ],
    interview: {
      howItIsAsked: [
        "A query is slow. What do you do?",
        "What is the difference between EXPLAIN and EXPLAIN ANALYZE?",
        "How do you read a query plan?",
        "Nested loop, hash join, merge join: when is each one good?",
        "The estimated rows are far from the actual rows. What does it mean?",
        "What does external merge Disk mean?",
      ],
      qa: [
        {
          question: "What does the query planner do?",
          sampleAnswer:
            "SQL only says what I want. The planner decides how to get it: which index, which table first, which kind of join. It uses statistics about the tables to guess the number of rows, gives each way a cost and takes the cheapest.\n\nSo a plan is only as good as the guess. If the statistics are old, the planner can choose a bad way although a good index is there.",
        },
        {
          question: "A query is slow. How do you find the reason?",
          sampleAnswer:
            "I run EXPLAIN (ANALYZE, BUFFERS) with the same values as in the app. I read the plan from the inside out and look for three things: a step with a lot of time, many rows that are removed by a filter, and a large difference between expected and actual rows.\n\nThen I change one thing, for example an index, and measure again. For a query that changes data, I work inside BEGIN and ROLLBACK, because ANALYZE really runs it.",
        },
        {
          question: "What does it mean if estimated and actual rows are far apart?",
          sampleAnswer:
            "The planner had a wrong picture of the data. For one expected row, it often takes a nested loop. If 200,000 rows come, this loop runs 200,000 times.\n\nMost of the time the statistics are old, for example after an import, and ANALYZE helps. If not, two columns may depend on each other, and I create extended statistics with CREATE STATISTICS.",
        },
        {
          question: "When does Postgres use a nested loop, a hash join or a merge join?",
          sampleAnswer:
            "A nested loop is best when one side has few rows and the other side has an index. A hash join is good for many rows that are compared with =. It puts the smaller side into a hash table in RAM. A merge join needs both sides sorted, so it fits when indexes already give this order.\n\nI do not choose it in SQL. If the planner chooses badly, I first check the row numbers.",
        },
        {
          question: "A sort uses the disk. What do you do?",
          sampleAnswer:
            "In the plan I see external merge Disk, so the sort was larger than work_mem. First I ask if all rows must be sorted. With LIMIT and an index in the right order, there is no sort at all.\n\nIf the report needs everything, I raise work_mem with SET LOCAL only for this transaction. I do not raise it for the whole server, because it counts for each sort of each connection.",
        },
      ],
    },
    quiz: {
      question: "What happens when you run EXPLAIN ANALYZE with a DELETE?",
      options: [
        {
          label: "Postgres only shows the plan",
          isCorrect: false,
          feedback: "That is EXPLAIN without ANALYZE.",
        },
        {
          label: "The rows are really deleted",
          isCorrect: true,
          feedback:
            "Right. ANALYZE runs the query to measure it. Only ROLLBACK brings the rows back.",
        },
        {
          label: "Postgres gives an error",
          isCorrect: false,
          feedback: "It is allowed, and this is why it is dangerous.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഒരു query പതുക്കെയാകുന്നത് എന്തുകൊണ്ടെന്ന് കണ്ടെത്തൽ",
        oneLiner:
          "നിങ്ങളുടെ SQL പറയുന്നത് എന്ത് വേണമെന്നാണ്, എങ്ങനെ എടുക്കണമെന്നല്ല. Postgres-ന്റെ ഭാഗമായ planner പല വഴികൾ താരതമ്യം ചെയ്ത് ഏറ്റവും ചെലവ് കുറഞ്ഞതെന്ന് തോന്നുന്നത് എടുക്കും. ആ വഴി EXPLAIN കാണിച്ചുതരും. EXPLAIN ANALYZE query ഓടിക്കുകയും ചെയ്യും, സമയം ശരിക്കും എവിടെ പോയെന്ന് കാണിക്കും.",
        whatIsIt:
          "Planner വേറൊരു പ്രോഗ്രാമല്ല. Database server-ൽ, Postgres-നുള്ളിലെ ഒരു ഘട്ടമാണ്. നിങ്ങളുടെ query എത്തിയശേഷവും ആദ്യത്തെ row വായിക്കുന്നതിന് മുൻപുമാണ് അത് ഓടുന്നത്.\n\nഒരു query-ക്ക് പല വഴികളുണ്ട്. Table മുഴുവൻ വായിക്കണോ, index ഉപയോഗിക്കണോ? ഏത് table ആദ്യം? എങ്ങനെ join ചെയ്യണം? എല്ലാം തരുന്നത് ഒരേ ഫലം, പക്ഷേ ഒന്നിന് മറ്റൊന്നിനേക്കാൾ ആയിരം മടങ്ങ് സമയം വേണ്ടിവരാം.\n\nഎല്ലാം പരീക്ഷിച്ചുനോക്കാൻ planner-ന് പറ്റില്ല. അതുകൊണ്ട് അത് ഊഹിക്കും. അതിന് ഉപയോഗിക്കുന്നത് statistics ആണ്: ഓരോ table-നെക്കുറിച്ചുമുള്ള ചെറിയ ഒരു സംഗ്രഹം, rows-ന്റെ എണ്ണം, ഏറ്റവും സാധാരണമായ വിലകൾ തുടങ്ങിയവ. അത് തിരഞ്ഞെടുക്കുന്ന വഴിയാണ് plan.\n\nMongoDB-യിലും സമാനമായ ഒരു ഉപകരണമുണ്ട്: explain('executionStats'). ഒരുപാട് documents നോക്കി, കുറച്ച് മാത്രം തിരികെ തന്നു എന്ന് അത് പറഞ്ഞാൽ, ഈ പ്രശ്നം നിങ്ങൾക്ക് നേരത്തെ അറിയാം. ഒരു വ്യത്യാസം പ്രധാനമാണ്: MongoDB-യിലെ explain ഒരിക്കലും നിങ്ങളുടെ ഡാറ്റ മാറ്റില്ല. Postgres-ലെ EXPLAIN ANALYZE ഒരു DELETE ശരിക്കും ഓടിക്കും.",
        whyItMatters:
          "Plan നോക്കിയില്ലെങ്കിൽ നിങ്ങൾ ഊഹിക്കുകയാണ്. ഒരു index ചേർക്കും, ഒന്നും മാറില്ല. രണ്ടാമതൊന്ന് ചേർക്കും, ഇപ്പോൾ എഴുതുന്നതും പതുക്കെയായി.\n\nPlan നോക്കിയാൽ ഏത് ഘട്ടമാണ് സമയം എടുക്കുന്നതെന്ന് കാണാം. ഞങ്ങളുടെ ടെസ്റ്റിൽ പത്ത് orders-ന്റെ ഒരു list-ന് 8,187 blocks-ഉം ഏകദേശം 70 ms-ഉം വേണ്ടിവന്നു. കാരണം plan ഒരൊറ്റ വരിയിൽ കാണിച്ചു: 949,925 rows വായിച്ച് കളഞ്ഞു. ഒരു index ചേർത്തശേഷം 43 blocks, ഏകദേശം 0.1 ms.\n\nInterview-ൽ ഈ ചോദ്യം വീണ്ടും വീണ്ടും വരും: ഒരു query പതുക്കെയാണ്, എന്ത് ചെയ്യും? നല്ല ഉത്തരം തുടങ്ങുന്നത് EXPLAIN (ANALYZE, BUFFERS)-ൽ ആണ്.",
        analogy:
          "കുറിപ്പ് കൊടുത്ത ഉടനെ നമ്മുടെ record room-ലെ ക്ലാർക്ക് ഓടാൻ തുടങ്ങില്ല. ആദ്യം ഒരു നിമിഷം ആലോചിക്കും.\n\nഓരോ അലമാരയുടെയും വാതിലിൽ ഒരു ചെറിയ സംഗ്രഹമുണ്ട്: ഏകദേശം പത്തുലക്ഷം orders, അതിൽ 90% paid. അത് വെച്ച് എത്ര folders ഉണ്ടാകുമെന്ന് ക്ലാർക്ക് ഊഹിക്കും, ഒരു വഴി തിരഞ്ഞെടുക്കും: കാർഡ് പെട്ടി ഉപയോഗിക്കണോ, എല്ലാ തട്ടുകളും നോക്കണോ.\n\nനിങ്ങൾക്ക് ചോദിക്കാം: ഇത് എങ്ങനെ ചെയ്യും? അതാണ് EXPLAIN. ആരും ഇതുവരെ അനങ്ങിയിട്ടില്ല. അല്ലെങ്കിൽ പറയാം: ചെയ്യൂ, ഓരോ ഘട്ടത്തിന്റെയും സമയം എഴുതിവെക്കൂ. അതാണ് EXPLAIN ANALYZE.\n\nവാതിലിലെ സംഗ്രഹം പഴയതാണെങ്കിൽ ഊഹം തെറ്റും. മിടുക്കനായ ക്ലാർക്കും മോശം വഴി തിരഞ്ഞെടുക്കും.",
        analogyTable: {
          columns: ["Record room-ൽ", "Postgres-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["തുടങ്ങുന്നതിന് മുൻപ് ക്ലാർക്ക് ആലോചിക്കുന്നു", "Planner", "വഴികൾ താരതമ്യം ചെയ്ത് ഒന്ന് തിരഞ്ഞെടുക്കും"],
            ["ക്ലാർക്ക് തിരഞ്ഞെടുത്ത വഴി", "Plan", "ഒന്നിനുപുറകെ ഒന്നായി ഘട്ടങ്ങൾ"],
            ["അലമാരയുടെ വാതിലിലെ സംഗ്രഹം", "Statistics", "Rows-ന്റെ എണ്ണം, സാധാരണമായ വിലകൾ"],
            ["പുതിയ സംഗ്രഹം എഴുതുന്നത്", "ANALYZE", "ഒരു സാമ്പിൾ നോക്കി സംഖ്യകൾ പുതുക്കും"],
            ["ഇത് എങ്ങനെ ചെയ്യും?", "EXPLAIN", "Plan കാണിക്കും, ഒന്നും ചെയ്യില്ല"],
            ["ചെയ്യൂ, സമയം എഴുതിവെക്കൂ", "EXPLAIN ANALYZE", "Query ഓടിച്ച് ഓരോ ഘട്ടവും അളക്കും"],
            ["ക്ലാർക്കിന്റെ മേശ", "work_mem", "Sort ചെയ്യാനും ശേഖരിക്കാനുമുള്ള RAM സ്ഥലം"],
            [
              "മേശ നിറഞ്ഞാൽ നിലത്ത് വെക്കുന്ന കൊട്ടകൾ",
              "Temporary files",
              "Disk-ന്റെ സഹായത്തോടെ sort ചെയ്യുന്നത്",
            ],
          ],
        },
        sections: [
          {
            heading: "Planner എന്ത് ചെയ്യുന്നു: ഊഹിക്കുക, താരതമ്യം ചെയ്യുക, തിരഞ്ഞെടുക്കുക",
            body: "Asha-യുടെ orders നിങ്ങൾ ചോദിക്കുന്നു. Planner statistics നോക്കും: പത്തുലക്ഷം orders, ഏകദേശം 90,000 വ്യത്യസ്ത users എന്ന് ഊഹം (ശരിക്കും 100,000). അപ്പോൾ ഒരു user-ന് ഏകദേശം 11 orders. 11 rows-ന് index ഉപയോഗിക്കുന്നത് ഗുണമാണ്.\n\nവഴികൾ താരതമ്യം ചെയ്യാൻ ഓരോന്നിനും ഒരു cost കൊടുക്കും. ഈ സംഖ്യയ്ക്ക് യൂണിറ്റ് ഇല്ല. ms അല്ല, പണവുമല്ല. ഈ വഴിക്ക് മറ്റേതിനേക്കാൾ ജോലി കൂടുതലായിരിക്കും എന്നേ അത് പറയുന്നുള്ളൂ.\n\nമറ്റൊരു ചോദ്യത്തിന് അതേ planner മറ്റൊരു വഴി തിരഞ്ഞെടുക്കും. Paid ആയ എല്ലാ orders-ഉം, അതായത് table-ന്റെ 90%, വേണമെങ്കിൽ index ഉണ്ടെങ്കിലും full scan എടുക്കും.",
            table: {
              columns: ["Asha-യുടെ orders-ലേക്കുള്ള വഴി", "ഊഹിച്ച cost", "തിരഞ്ഞെടുത്തോ?"],
              rows: [
                ["Table മുഴുവൻ വായിക്കുക", "19,853", "ഇല്ല"],
                ["user_id-യിലെ index ഉപയോഗിക്കുക", "47", "അതെ"],
              ],
            },
            code: {
              language: "sql",
              title: "Look at the statistics yourself",
              code: `EXPLAIN SELECT * FROM orders WHERE user_id = 1;
-- Bitmap Heap Scan on orders  (cost=4.51..47.37 rows=11 width=25)
--   rows=11 is a guess. Nothing has been read yet.

SELECT most_common_vals, most_common_freqs
FROM pg_stats
WHERE tablename = 'orders' AND attname = 'status';
-- {paid,pending,cancelled} | about {0.90, 0.05, 0.05}`,
            },

            points: [
              "സംഖ്യകൾ എവിടെ നിന്ന്: ANALYZE ഒരു സാമ്പിൾ നോക്കും, സാധാരണ ഒരു table-ലെ 30,000 rows വരെ. Table-ന്റെ ഏകദേശം പത്തിലൊന്ന് മാറിക്കഴിഞ്ഞാൽ Postgres അത് തനിയെ തുടങ്ങും.",
              "നിങ്ങൾ ഉത്തരവിടുന്നില്ല: ഈ index ഉപയോഗിക്കൂ എന്ന് പറയാൻ സാധാരണ Postgres-ൽ command ഇല്ല. നല്ല വിവരമോ, നല്ല index-ഓ, മറ്റൊരു query-യോ കൊടുത്ത് planner-നെ സഹായിക്കാനേ പറ്റൂ.",
            ],
          },
          {
            heading: "EXPLAIN വായിക്കുന്നത്: ഉള്ളിൽ നിന്ന് പുറത്തേക്ക്",
            body: "Plan ഒരു tree ആണ്. ഓരോ വരിക്കും rows കിട്ടുന്നത് അതിന് താഴെ, കൂടുതൽ വലത്തോട്ട് നീങ്ങിയ വരികളിൽ നിന്നാണ്. അതുകൊണ്ട് ഉള്ളിൽ നിന്ന് പുറത്തേക്ക് വായിക്കുക, ആദ്യത്തെ വരി നിങ്ങൾക്ക് ഫലം തരും. രണ്ട് വരികൾ ഒരേ ആഴത്തിലാണെങ്കിൽ nested loop മുകളിലെ വരിയിൽ തുടങ്ങും, hash join താഴത്തെ വരിയിൽ (Hash).\n\nഇതാ ഒരു യഥാർത്ഥ plan, അല്പം ചുരുക്കിയത്. ഈ പാഠത്തിലെ എല്ലാ ടെസ്റ്റിനും മുൻപ് ഞങ്ങൾ SET max_parallel_workers_per_gather = 0 ഓടിച്ചു. അതില്ലെങ്കിൽ Postgres ജോലി പല സഹായികൾക്കായി പങ്കിട്ടേക്കാം. അപ്പോൾ plan വേറെയായി കാണും, Gather, Parallel Seq Scan പോലുള്ള വാക്കുകളോടെ. ചോദ്യം ഇതായിരുന്നു: ഏറ്റവും വലിയ പത്ത് pending orders, user-ന്റെ പേര് സഹിതം.",
            code: {
              language: "text",
              title: "EXPLAIN (ANALYZE, BUFFERS): the ten largest pending orders",
              code: `Limit  (actual time=70.3 rows=10)
  Buffers: shared hit=1560 read=6627
  -> Sort  (rows=50500) (actual time=70.3 rows=10)
       Sort Method: top-N heapsort  Memory: 25kB
       -> Hash Join  (rows=50500) (actual time=65.8 rows=50075)
            -> Seq Scan on orders  (rows=50500) (actual time=34.2 rows=50075)
                 Filter: (status = 'pending')
                 Rows Removed by Filter: 949925
            -> Hash  (rows=100000) (actual time=17.0 rows=100000)
                 -> Seq Scan on users  (rows=100000) (actual time=7.8 rows=100000)
Execution Time: 70.3 ms`,
            },

            numbered: true,
            points: [
              "ഉള്ളിൽ നിന്ന് തുടങ്ങുക: users-ഉം orders-ഉം രണ്ടും മുഴുവനായി വായിക്കുന്നു.",
              "Hash Join അവ ഒന്നിച്ച് ചേർക്കുന്നു: 50,075 pending orders, ഓരോന്നിനും ഒരു പേര്.",
              "Sort അതിൽ ഏറ്റവും വലിയ പത്തെണ്ണം കണ്ടെത്തുന്നു, Limit അവ നിങ്ങൾക്ക് തരുന്നു.",
              "ഇനി പാഴായത് തിരയുക. Rows Removed by Filter: 949925. മിക്കവാറും പത്തുലക്ഷം orders Postgres വെറുതെ വായിച്ചു.",
              "എന്ത് സഹായിക്കും? (status, total)-ൽ ഒരു index. അപ്പോൾ ഏറ്റവും വലിയ പത്ത് pending orders അടുത്തടുത്തായിരിക്കും.",
            ],
            table: {
              columns: ["Plan-ൽ", "അർത്ഥം"],
              rows: [
                ["cost=4.51..47.37", "ഊഹം: ആദ്യത്തെ row വരെയുള്ള ജോലി, അവസാനത്തേത് വരെയുള്ള ജോലി"],
                ["ആദ്യത്തെ brackets-ലെ rows=11", "എത്ര rows വരുമെന്ന് planner പ്രതീക്ഷിച്ചു"],
                ["actual time, rows", "ശരിക്കും നടന്നത്, ms-ൽ. താഴെയുള്ള ഘട്ടങ്ങളും ഇതിൽ ഉൾപ്പെടും"],
                ["loops=10", "ഘട്ടം പത്ത് തവണ ഓടി. സമയവും rows-ഉം ഒരു തവണത്തെ ശരാശരിയാണ്"],
                ["shared hit", "Postgres-ന്റെ RAM-ൽ നേരത്തെ ഉണ്ടായിരുന്ന blocks"],
                ["read", "OS-നോട് ചോദിക്കേണ്ടിവന്ന blocks. ചിലപ്പോൾ SSD-യിൽ നിന്നാകാം"],
              ],
            },
          },
          {
            heading: "ഊഹിച്ച rows, യഥാർത്ഥ rows: ഊഹം ശരിയായിരുന്നോ?",
            body: "ഓരോ ഘട്ടത്തിലും rows-ന് രണ്ട് സംഖ്യകളുണ്ട്: പ്രതീക്ഷിച്ചതും ശരിക്കും വന്നതും. അവ അടുത്താണെങ്കിൽ planner-ന് കാര്യങ്ങൾ അറിയാമായിരുന്നു. നൂറ് മടങ്ങ് വ്യത്യാസമുണ്ടെങ്കിൽ plan ഉണ്ടാക്കിയത് തെറ്റായ ധാരണയിലാണ്.\n\nStatus-ൽ ഒരു index ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റിൽ refunded എന്ന പുതിയ status ഉള്ള 200,000 orders import ചെയ്തു. Statistics-ന് ഈ വില ഇതുവരെ അറിയില്ല. Planner ഒരൊറ്റ row പ്രതീക്ഷിച്ചു, ഒരു row-ന് നല്ല വഴി തിരഞ്ഞെടുത്തു: ഓരോ order-നും വേണ്ടി index-ൽ user-നെ തിരയുക. അത് 200,000 തവണ ചെയ്തു.",
            table: {
              columns: ["ഒരേ query", "പ്രതീക്ഷിച്ചത്", "ശരിക്കും", "Join, ജോലി"],
              rows: [
                ["ANALYZE-ന് മുൻപ്", "1", "200,000", "Nested loop, 601,632 blocks, ഏകദേശം 230 ms"],
                ["ANALYZE-ന് ശേഷം", "198,920", "200,000", "Hash join, 2,466 blocks, ഏകദേശം 75 ms"],
              ],
            },
            code: {
              language: "sql",
              title: "After a large import",
              code: `ANALYZE orders;   -- in our test: less than 0.2 seconds

EXPLAIN (ANALYZE, BUFFERS)
SELECT u.name, o.total
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'refunded';`,
            },

            points: [
              "എത്ര വ്യത്യാസമാണ് കൂടുതൽ? രണ്ടോ മൂന്നോ മടങ്ങ് rows സാധാരണമാണ്, കുഴപ്പമില്ല. ഏകദേശം പത്ത് മടങ്ങ് മുതൽ സൂക്ഷിച്ച് നോക്കുക.",
              "ഊഹം തെറ്റിയ ഏറ്റവും താഴത്തെ ഘട്ടത്തിൽ തുടങ്ങുക. അതിന് മുകളിലെ തെറ്റുകൾ പലപ്പോഴും അവിടെ നിന്ന് മാത്രം വരുന്നതാണ്.",
              "എപ്പോഴും സഹായിക്കില്ല: city, state പോലെ രണ്ട് columns തമ്മിൽ ബന്ധമുണ്ടെങ്കിൽ planner-ന് അതറിയില്ല, വളരെ കുറച്ച് rows പ്രതീക്ഷിക്കും. ഇതിനാണ് CREATE STATISTICS.",
            ],
          },
          {
            heading: "Join ചെയ്യാനുള്ള മൂന്ന് വഴികൾ: nested loop, hash join, merge join",
            body: "നിങ്ങൾ JOIN എന്ന് എഴുതും, എങ്ങനെ ചെയ്യണമെന്ന് planner തീരുമാനിക്കും. മൂന്ന് വഴികളുണ്ട്, മൂന്നും JavaScript-ൽ നിന്ന് നിങ്ങൾക്ക് അറിയാം.\n\nNested loop: loop-നുള്ളിൽ ഒരു loop. Hash join: ചെറിയ table ഒരു Map-ൽ ഇടുക, പിന്നെ വലിയതിലൂടെ ഒരു തവണ നടക്കുക. Merge join: രണ്ട് lists-ഉം ക്രമത്തിലാണ്, രണ്ടിലൂടെയും ഒരേസമയം താഴേക്ക് നടക്കുക.\n\nഒന്നും മോശമല്ല. എത്ര rows ഉണ്ടെന്നതിനെ ആശ്രയിച്ചിരിക്കും. അതുകൊണ്ടാണ് ഊഹം ഇത്ര പ്രധാനം.",
            table: {
              columns: ["വഴി", "എപ്പോൾ നല്ലത്", "1,000,000 orders-ഉം users-ഉം മുഴുവനായി"],
              rows: [
                [
                  "Nested loop",
                  "ഒരു വശത്ത് കുറച്ച് rows, മറുവശത്ത് index",
                  "ഏകദേശം 700 ms, 1,300,150 blocks",
                ],
                ["Hash join", "ഒരുപാട് rows, = കൊണ്ടുള്ള join", "ഏകദേശം 360 ms, 8,187 blocks"],
                ["Merge join", "രണ്ട് വശവും നേരത്തെ ക്രമത്തിൽ", "ഏകദേശം 640 ms, ഏകദേശം 1,000,000 blocks"],
              ],
            },
            code: {
              language: "js",
              title: "joins.mjs: the three ways in JavaScript",
              code: `const users = [{ id: 1, name: "Asha" }, { id: 2, name: "Ravi" }];
const orders = [{ id: 101, userId: 1 }, { id: 102, userId: 2 }, { id: 103, userId: 1 }];

// Nested loop: for each user, search the orders.
for (const user of users) {
  for (const order of orders) {
    if (order.userId === user.id) console.log("nested", user.name, order.id);
  }
}

// Hash join: the small side goes into a Map, then one walk over the big side.
const byId = new Map(users.map((user) => [user.id, user]));
for (const order of orders) {
  const user = byId.get(order.userId);
  if (user) console.log("hash", user.name, order.id);
}

// Merge join: both lists are sorted by user id. Walk down both together.
const sorted = orders.toSorted((a, b) => a.userId - b.userId);
let u = 0;
for (const order of sorted) {
  while (u < users.length && users[u].id < order.userId) u++;
  if (users[u]?.id === order.userId) console.log("merge", users[u].name, order.id);
}`,
            },

            points: [
              "Asha മാത്രമാണെങ്കിൽ nested loop ഏറ്റവും നല്ലത്: ഒരു user-നെ കണ്ടെത്തുക, പിന്നെ index വഴി അവളുടെ 9 orders. 15 blocks, 0.1 ms-ൽ താഴെ.",
              "Postgres-ൽ ഉള്ളിലെ loop സാധാരണ ഒരു index ഉപയോഗിക്കും. അതില്ലെങ്കിൽ table മുഴുവൻ വീണ്ടും വീണ്ടും വായിക്കും. അതാണ് ശരിക്കും മോശമായ സാഹചര്യം.",
              "ഈ ടെസ്റ്റിനായി പതുക്കെയുള്ള വഴികൾ ഞങ്ങൾ നിർബന്ധിച്ചതാണ്, enable_hashjoin = off പോലുള്ള settings കൊണ്ട്. പരീക്ഷിച്ചുനോക്കാൻ കൊള്ളാം, ആപ്പിൽ വേണ്ട.",
            ],
          },
          {
            heading: "Sort RAM-ൽ കൊള്ളാതെ വരുമ്പോൾ",
            body: "ക്ലാർക്ക് folders ക്രമത്തിലാക്കുന്നത് ഒരു മേശപ്പുറത്താണ്. ഒരുപാടുണ്ടെങ്കിൽ മേശ നിറയും. അപ്പോൾ ഭാഗങ്ങളായി ക്രമത്തിലാക്കി, നിലത്തെ കൊട്ടകളിൽ വെച്ച്, അവസാനം ഒന്നിച്ച് ചേർക്കും.\n\nPostgres-ൽ ഈ മേശയുടെ പേര് work_mem. സാധാരണ ഓരോ sort-നും 4 MB. അത് പോരെങ്കിൽ Postgres disk-ൽ temporary files എഴുതും. Plan-ൽ കാണുന്നത്: external merge Disk.",
            table: {
              columns: ["1,000,000 orders total വെച്ച് sort ചെയ്യുന്നത്", "Plan-ലെ Sort Method", "സമയം"],
              rows: [
                ["work_mem 4 MB", "external merge, Disk: 17,704 kB", "ഏകദേശം 310 ms"],
                ["work_mem 64 MB", "quicksort, Memory: 48,014 kB", "ഏകദേശം 265 ms"],
                [
                  "ആദ്യത്തെ 10 rows മാത്രം (LIMIT 10)",
                  "top-N heapsort, Memory: 25 kB",
                  "ഏകദേശം 125 ms",
                ],
                ["LIMIT 10, total-ൽ ഒരു index-ഉം", "Sort ഇല്ല", "0.1 ms-ൽ താഴെ"],
              ],
            },
            code: {
              language: "sql",
              title: "More memory for one report only",
              code: `BEGIN;
SET LOCAL work_mem = '64MB';   -- only until COMMIT
SELECT id, total FROM orders ORDER BY total;
COMMIT;`,
            },

            points: [
              "പേടിക്കേണ്ട: വേഗമുള്ള SSD-യുള്ള, തിരക്കില്ലാത്ത ഞങ്ങളുടെ കമ്പ്യൂട്ടറിൽ disk ഉണ്ടാക്കിയ വ്യത്യാസം ചെറുതായിരുന്നു. തിരക്കുള്ള server-ലോ പതുക്കെയുള്ള disk-ലോ ഇത് വളരെ കൂടാം. അളന്നുനോക്കുക.",
              "കൂടുതൽ നല്ല ചോദ്യം: എല്ലാ rows-ഉം ക്രമത്തിൽ വേണോ? LIMIT-ഉം ചേരുന്ന ഒരു index-ഉം ഉണ്ടെങ്കിൽ sort ചെയ്യാൻ ഒന്നുമില്ല.",
              "എല്ലാവർക്കുമായി work_mem കൂട്ടരുത്. അത് server-ന് മൊത്തമായല്ല, ഓരോ query-യിലെയും ഓരോ sort-നുമാണ്. ഒരേസമയം 100 users ഉണ്ടെങ്കിൽ അത് കൂടിക്കൂടി വരും.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "Query ഡാറ്റ മാറ്റുന്നുണ്ടോ?",
            ifYes:
              "BEGIN, EXPLAIN ANALYZE, ROLLBACK എന്നിങ്ങനെ ഉപയോഗിക്കുക, പറ്റുമെങ്കിൽ ഒരു പകർപ്പിൽ. അല്ലെങ്കിൽ EXPLAIN മാത്രം.",
            ifNo: "EXPLAIN (ANALYZE, BUFFERS) കുഴപ്പമില്ല. Query-യുടെ അത്ര സമയം എടുക്കും.",
          },
          {
            question: "പ്രതീക്ഷിച്ച rows-ഉം യഥാർത്ഥ rows-ഉം തമ്മിൽ വലിയ വ്യത്യാസമുണ്ടോ?",
            ifYes: "ആദ്യം ഈ table-ന് ANALYZE ഓടിച്ച് plan വീണ്ടും നോക്കുക.",
            ifNo: "Planner-ന് കാര്യങ്ങൾ അറിയാമായിരുന്നു. ഏറ്റവും സമയം എടുക്കുന്ന ഘട്ടം തിരയുക.",
          },
          {
            question: "ഒരുപാട് rows വായിച്ച് കളയുന്നുണ്ടോ (Rows Removed by Filter)?",
            ifYes: "Filter-ന് ചേരുന്ന ഒരു index സഹായിക്കാം.",
            ifNo: "ഈ rows query-ക്ക് ശരിക്കും വേണം. കുറച്ച് ചോദിക്കുക, അല്ലെങ്കിൽ ഫലം മുൻകൂട്ടി കണക്കാക്കുക.",
          },
        ],
        howItWorks: [
          "നിങ്ങളുടെ SQL എത്തുന്നു, അത് ശരിയാണോ എന്ന് Postgres പരിശോധിക്കുന്നു.",
          "Planner statistics വായിച്ച് ഓരോ ഘട്ടത്തിലും എത്ര rows വരുമെന്ന് ഊഹിക്കുന്നു.",
          "വഴികൾ താരതമ്യം ചെയ്യുന്നു: ഏത് scan, tables-ന്റെ ഏത് ക്രമം, ഏത് തരം join.",
          "ഏറ്റവും കുറഞ്ഞ cost ഉള്ള വഴിയാണ് plan.",
          "Postgres plan ഓടിക്കുന്നു. ഉള്ളിലെ ഘട്ടങ്ങൾ rows പുറത്തുള്ളവയ്ക്ക് കൊടുക്കുന്നു.",
          "EXPLAIN ANALYZE രണ്ടും കാണിക്കും: ഊഹിച്ചതും ശരിക്കും നടന്നതും.",
        ],
        wordsToKnow: [
          { term: "Planner", plain: "ഓരോ query-ക്കും വഴി തിരഞ്ഞെടുക്കുന്ന Postgres-ന്റെ ഭാഗം." },
          {
            term: "Query plan",
            plain: "ഒരു query-ക്കായി Postgres എടുക്കുന്ന ഘട്ടങ്ങൾ, ഒരു tree ആയി എഴുതിയത്.",
          },
          { term: "EXPLAIN", plain: "Plan കാണിക്കും, query ഓടിക്കില്ല." },
          { term: "EXPLAIN ANALYZE", plain: "Query ഓടിച്ച് യഥാർത്ഥ സമയവും rows-ന്റെ എണ്ണവും കാണിക്കും." },
          {
            term: "Statistics",
            plain: "Table-ന്റെ ചെറിയ സംഗ്രഹം: എത്ര rows, ഏതൊക്കെ വിലകൾ സാധാരണം.",
          },
          { term: "ANALYZE", plain: "Table-ന്റെ ഒരു സാമ്പിളിൽ നിന്ന് പുതിയ statistics ഉണ്ടാക്കും." },
          { term: "Nested loop", plain: "ഒരു വശത്തെ ഓരോ row-നും വേണ്ടി മറുവശത്ത് തിരയുന്നത്." },
          {
            term: "Hash join",
            plain: "ഒരു വശം Map പോലെ RAM-ൽ വെച്ച്, മറ്റേ വശത്തെ ഓരോന്നും അതിൽ നോക്കുന്നത്.",
          },
          { term: "Merge join", plain: "ക്രമത്തിലുള്ള രണ്ട് lists-ലൂടെ ഒരേസമയം നടക്കുന്നത്." },
          {
            term: "work_mem",
            plain: "Disk-ലേക്ക് പോകുന്നതിന് മുൻപ് ഒരു sort-നോ hash-നോ ഉപയോഗിക്കാവുന്ന RAM.",
          },
        ],
        whenToUse:
          "ഒരു query പതുക്കെയാണെങ്കിൽ എന്തെങ്കിലും മാറ്റുന്നതിന് മുൻപ് EXPLAIN ഉപയോഗിക്കുക. മാറ്റിയശേഷം വീണ്ടും, സഹായിച്ചോ എന്നറിയാൻ.\n\nനിങ്ങളുടെ എല്ലാ queries-ന്റെയും plans വായിക്കേണ്ട. ആകെ ഏറ്റവും കൂടുതൽ സമയം എടുക്കുന്നവ ആദ്യം കണ്ടെത്തുക.\n\nINSERT, UPDATE, DELETE എന്നിവയിൽ EXPLAIN ANALYZE ശ്രദ്ധിച്ച് ഉപയോഗിക്കുക. അത് അവ ശരിക്കും ഓടിക്കും.",
        complexityOrCost:
          "ഒരു plan ഉണ്ടാക്കാൻ സാധാരണ 1 ms-ൽ താഴെ മതി. EXPLAIN മാത്രമാണെങ്കിൽ അത്രയേ ചെലവുള്ളൂ.\n\nEXPLAIN ANALYZE-ന് query-യുടെ അത്ര തന്നെ സമയം വേണം, അളക്കാൻ അല്പം കൂടി. Query-ക്ക് പത്ത് മിനിറ്റ് വേണമെങ്കിൽ നിങ്ങളും പത്ത് മിനിറ്റ് കാത്തിരിക്കും.",
        commonTrap:
          "ഒന്ന് നോക്കാൻ വേണ്ടി DELETE-ന് മുന്നിൽ EXPLAIN ANALYZE എഴുതി ഓടിക്കുന്നത്.\n\nRows ശരിക്കും പോയി. അതിന് മുൻപ് BEGIN, ശേഷം ROLLBACK എഴുതുക, അല്ലെങ്കിൽ ANALYZE ഇല്ലാതെ EXPLAIN ഉപയോഗിക്കുക.",
        realWork: [
          {
            situation: "ആപ്പ് പതുക്കെയാണെന്ന് users പറയുന്നു, പക്ഷേ ഏത് query ആണെന്ന് ആർക്കും അറിയില്ല",
            notice: "Database എപ്പോഴും തിരക്കിലാണ്. 200 വ്യത്യസ്ത queries ഉണ്ട്.",
            think:
              "ശരിയായ query കൈയിലുണ്ടെങ്കിലേ plan സഹായിക്കൂ. പത്തുലക്ഷം തവണ ഓടുന്ന വേഗമുള്ള query-ക്ക് പതുക്കെയുള്ള ഒന്നിനേക്കാൾ ചെലവ് വരാം.",
            act: "pg_stat_statements എന്ന extension ഓണാക്കുക. അത് ഓരോ query-യുടെയും സമയം കൂട്ടിവെക്കും. ആകെ സമയം ഏറ്റവും കൂടുതലുള്ളത് എടുത്ത് യഥാർത്ഥ വിലകൾ വെച്ച് EXPLAIN (ANALYZE, BUFFERS) ഓടിക്കുക.",
          },
          {
            situation: "ഇന്നലെ രാത്രിയിലെ import കഴിഞ്ഞശേഷം ഒരു page പത്ത് മടങ്ങ് പതുക്കെ",
            notice: "കോഡ് അതുതന്നെ, indexes-ഉം അതുതന്നെ.",
            think:
              "ഡാറ്റ മാറി, statistics പഴയതായിരിക്കാം. പഴയ table-ന് ചേരുന്ന വഴിയാണ് planner തിരഞ്ഞെടുക്കുന്നത്.",
            act: "പ്രതീക്ഷിച്ച rows-ഉം യഥാർത്ഥ rows-ഉം താരതമ്യം ചെയ്യുക. വലിയ വ്യത്യാസമുണ്ടെങ്കിൽ table-ന് ANALYZE ഓടിക്കുക, import script-ന്റെ അവസാനത്തിലും അത് ചേർക്കുക. അടുത്താണെങ്കിൽ കാരണം മറ്റൊന്നാണ്: table ശരിക്കും വലുതായി.",
          },
          {
            situation: "Plan-ൽ Seq Scan കാണുന്നു, ഉടനെ ഒരു index വേണമെന്ന് കൂടെ ജോലി ചെയ്യുന്നയാൾ",
            notice: "Plan-ൽ Seq Scan എന്ന് എഴുതിയിരിക്കുന്നു, അതൊരു തെറ്റുപോലെ തോന്നുന്നു.",
            think: "എത്ര rows എടുക്കുന്നു, എത്ര കളയുന്നു?",
            act: "Rows Removed by Filter നോക്കുക. മിക്കവാറും എല്ലാം കളയുകയാണെങ്കിൽ index ഉണ്ടാക്കുക. മിക്ക rows-ഉം വേണമെങ്കിലോ table-ൽ കുറച്ച് blocks മാത്രമെങ്കിലോ മാറ്റേണ്ട. ഒരു index-ഉം അതിനേക്കാൾ വേഗമാകില്ല.",
          },
          {
            situation: "നിങ്ങൾ ഓടിച്ചാൽ query വേഗം, ആപ്പിൽ പതുക്കെ",
            notice: "നിങ്ങളുടെ ടെസ്റ്റിൽ 2 ms. ആപ്പിന്റെ log-ൽ 900 ms.",
            think:
              "അതേ വിലകളാണോ ഉപയോഗിച്ചത്? നിങ്ങളുടെ test user-ന് 5 orders, പതുക്കെയുള്ള customer-ന് 50,000.",
            act: "Log-ൽ നിന്ന് വിലകൾ എടുത്ത് അവ വെച്ച് പരിശോധിക്കുക. എന്നിട്ടും വേഗമാണെങ്കിൽ സമയം പോകുന്നത് മറ്റെവിടെയോ ആണ്: ചെറിയ ഒരുപാട് queries, മറ്റൊരാൾ lock ചെയ്തുവെച്ച row, അല്ലെങ്കിൽ pool-ൽ ഒഴിവുള്ള connection ഇല്ല.",
          },
          {
            situation: "പഴയ ഇരുപത് ലക്ഷം rows delete ചെയ്യണം, എത്ര സമയം എടുക്കുമെന്ന് അറിയണം",
            notice: "EXPLAIN കാണിക്കുന്നത് cost മാത്രം, സമയമല്ല.",
            think: "EXPLAIN ANALYZE അവ ശരിക്കും delete ചെയ്യും, ഓടുന്നിടത്തോളം locks-ഉം പിടിക്കും.",
            act: "ഒരു പകർപ്പിൽ പരീക്ഷിക്കുക, അല്ലെങ്കിൽ BEGIN-നും ROLLBACK-നും ഇടയിൽ ഒരു ചെറിയ ഭാഗം. യഥാർത്ഥ system-ൽ ഒരു തവണ ഏതാനും ആയിരം rows വീതം delete ചെയ്യുക.",
          },
          {
            situation: "മാസാവസാന report ഒരുപാട് temporary files എഴുതുന്നു",
            notice: "Plan-ൽ external merge Disk: 900 MB. Disk തിരക്കിലാണ്, മറ്റുള്ളവർ കാത്തിരിക്കുന്നു.",
            think: "Sort work_mem-ൽ കൊള്ളുന്നില്ല.",
            act: "എല്ലാ rows-ഉം വേണോ എന്ന് ആദ്യം ചോദിക്കുക. പിന്നെ ഈ report-ന് മാത്രം SET LOCAL work_mem കൊടുത്ത് വീണ്ടും അളക്കുക. രാത്രിയിൽ ഓടി ആരെയും ശല്യപ്പെടുത്തുന്നില്ലെങ്കിൽ മാറ്റേണ്ട.",
          },
        ],
        realWorldUse:
          "നമ്മുടെ കടയുടെ ഒരു page ശരിയാക്കാം. കടയുടെ ഓഫീസിൽ ഒരു list കാണും: ഏറ്റവും വലിയ പത്ത് pending orders, customer-ന്റെ പേര് സഹിതം. പത്തുലക്ഷം orders ഉള്ളപ്പോൾ ഓരോ തവണയും ഏകദേശം 70 ms, 50 പേർ ഈ page തുറന്നുവെച്ചിരിക്കുന്നു.\n\nഘട്ടം 1, അളക്കുക. EXPLAIN (ANALYZE, BUFFERS) കാണിക്കുന്നത് 8,187 blocks. ഏറ്റവും പാഴാകുന്നത് orders-ലെ Seq Scan ആണ്, Rows Removed by Filter: 949925.\n\nഘട്ടം 2, ചിന്തിക്കുക. പ്രതീക്ഷിച്ചത് 50,500 rows, വന്നത് 50,075: ഊഹം നല്ലതായിരുന്നു, അതുകൊണ്ട് ANALYZE സഹായിക്കില്ല. Filter status ആണ്, sort total ആണ്. അപ്പോൾ index (status, total).\n\nഘട്ടം 3, വീണ്ടും അളക്കുക. ഇപ്പോൾ plan തുടങ്ങുന്നത് പത്ത് orders കഴിഞ്ഞാൽ നിൽക്കുന്ന ഒരു Index Scan-ലാണ്. പിന്നെ പേരുകൾക്കായി പത്ത് ചെറിയ തിരയലുകൾ, ഒരു nested loop ആയി. 43 blocks, ഏകദേശം 0.1 ms. Sort എന്ന ഘട്ടമേ ഇല്ല.",
        edgeCases: [
          "നോക്കിയപ്പോൾ എല്ലാം പോയി: EXPLAIN ANALYZE DELETE ആ DELETE ശരിക്കും ഓടിക്കും. ഞങ്ങളുടെ ടെസ്റ്റിൽ transaction-നുള്ളിൽ 50,067 rows പോയി, ROLLBACK അവ തിരികെ കൊണ്ടുവന്നു. പരിഹാരം: എപ്പോഴും ആദ്യം BEGIN എഴുതുക, അല്ലെങ്കിൽ EXPLAIN മാത്രം.",
          "0.001 ms, എന്നിട്ടും പതുക്കെ: ഒരു ഘട്ടത്തിൽ actual time=0.001, പക്ഷേ loops=200000. സമയം ഒരു തവണത്തെ ശരാശരിയാണ്. പരിഹാരം: രണ്ടും ഗുണിക്കുക. ഇവിടെ അത് ഏകദേശം 200 ms.",
          "ആദ്യം പതുക്കെ, രണ്ടാമത് വേഗം: ആദ്യത്തെ തവണ blocks SSD-യിൽ നിന്ന് എടുക്കേണ്ടിവന്നു, രണ്ടാമത്തേതിന് അവ RAM-ൽ കിട്ടി. പരിഹാരം: സമയം മാത്രമല്ല, blocks-ന്റെ എണ്ണം താരതമ്യം ചെയ്യുക. Hit-ഉം read-ഉം ഒന്നിച്ച് എണ്ണുക.",
          "നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ മറ്റൊരു plan: 50 test rows മാത്രമെങ്കിൽ planner എപ്പോഴും table മുഴുവൻ വായിക്കും. യഥാർത്ഥ system-നെക്കുറിച്ച് അത് ഒന്നും പറയുന്നില്ല. പരിഹാരം: അവിടത്തെ അത്ര rows വെച്ച് പരിശോധിക്കുക, table നിറച്ചശേഷം ANALYZE ഓടിക്കുക.",
        ],
        seniorEdgeCases: [
          "തമ്മിൽ ബന്ധമുള്ള രണ്ട് columns: Kochi-യിലെ ഓരോ address-ഉം Kerala-യിലാണ്. Planner-ന് അതറിയില്ല, രണ്ട് സാധ്യതകളും തമ്മിൽ ഗുണിക്കും. ഞങ്ങളുടെ ടെസ്റ്റിൽ 26 rows പ്രതീക്ഷിച്ചു, വന്നത് 500. രണ്ട് columns-നും CREATE STATISTICS കൊടുത്ത് വീണ്ടും ANALYZE ഓടിച്ചപ്പോൾ 498 പ്രതീക്ഷിച്ചു.",
          "LIMIT കെണി: November 20-ന് ശേഷമുള്ള orders-ൽ id വെച്ച് ആദ്യത്തെ പത്തെണ്ണം ഞങ്ങൾ ചോദിച്ചു. Planner id-യുടെ ക്രമത്തിൽ നടന്ന് വേഗം പത്തെണ്ണം കിട്ടുമെന്ന് പ്രതീക്ഷിച്ചു. പക്ഷേ പുതിയവ എല്ലാം അവസാനത്തിലാണ്. 990,720 rows കളഞ്ഞു, ഏകദേശം 80 ms എടുത്തു. തീയതിയിൽ ഒരു index ഉണ്ടായിരുന്നു, പക്ഷേ ഉപയോഗിച്ചില്ല. ORDER BY id + 0 എന്ന് എഴുതിയാൽ planner-ന് id-യുടെ ക്രമത്തിൽ നടക്കാൻ പറ്റില്ല. അത് തീയതിയിലെ index എടുത്തു: 2 ms.",
          "work_mem പല തവണ എണ്ണും: ഒരു query-യിൽ പല sorts-ഉം hashes-ഉം ഉണ്ടാകാം, ഓരോന്നിനും അത്രയും ഉപയോഗിക്കാം. ഒരു hash-ന് അതിന്റെ ഇരട്ടി പോലും ആകാം, ഒരുമിച്ച് ഓടുന്ന ഓരോ സഹായിക്കും വേറെയും. 256 MB വീതമുള്ള 100 connections-ന് server-നെ വീഴ്ത്താൻ കഴിയും.",
          "എല്ലാ വിലകൾക്കും ഒരൊറ്റ plan: prepared statements ആണെങ്കിൽ അഞ്ച് തവണ ഓടിയശേഷം Postgres പൊതുവായ ഒരു plan സൂക്ഷിച്ചേക്കാം. Rows-ന്റെ 90% paid-ഉം കുറച്ച് മാത്രം pending-ഉം ആണെങ്കിൽ ആ plan രണ്ടിനും ചേരില്ല. EXPLAIN (GENERIC_PLAN) അത് കാണിക്കും, plan_cache_mode = force_custom_plan അത് ഓഫാക്കും.",
          "ഒരു ചാട്ടത്തിന്റെ വില: random_page_cost സാധാരണ 4 ആണ്. കറങ്ങുന്ന ഭാഗങ്ങളുള്ള പഴയ disks-ന്റെ കാലത്തെ സംഖ്യയാണിത്. SSD ആണെങ്കിൽ പല teams-ഉം ഇത് ഏകദേശം 1.1 ആക്കും, അപ്പോൾ planner indexes കൂടുതൽ ഉപയോഗിക്കും. നിങ്ങളുടെ ഏറ്റവും പ്രധാനപ്പെട്ട queries മുൻപും ശേഷവും അളക്കുക.",
        ],
        fadedCode: {
          title: "Planner 1 row പ്രതീക്ഷിച്ചു, വന്നത് 200,000",
          prompt:
            "നിങ്ങൾ ഒരുപാട് orders import ചെയ്തു. Plan-ൽ rows=1, actual rows=200000. ആദ്യം എന്ത് ഓടിക്കും?",
          codeBefore: `-- after the import
`,
          codeAfter: `

EXPLAIN (ANALYZE, BUFFERS)
SELECT u.name, o.total
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'refunded';`,
          options: [
            {
              label: "SET work_mem = '4GB';",
              isCorrect: false,
              feedback: "കൂടുതൽ മെമ്മറി തെറ്റായ ഊഹം ശരിയാക്കില്ല, ഇത്രയധികം കൊടുക്കുന്നത് അപകടവുമാണ്.",
            },
            {
              label: "SET enable_nestloop = off;",
              isCorrect: false,
              feedback:
                "ഇത് ഒരു query-ക്ക് വേണ്ടി പ്രശ്നം മറയ്ക്കും, മറ്റുള്ളവ പതുക്കെയാക്കും. ഊഹം തെറ്റായിത്തന്നെ ഇരിക്കും.",
            },
            {
              label: "ANALYZE orders;",
              isCorrect: true,
              feedback:
                "പുതിയ statistics. ഇപ്പോൾ planner-ന് പുതിയ status അറിയാം, hash join തിരഞ്ഞെടുക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Plan-ൽ rows=1, പക്ഷേ actual rows=200000.",
            choices: ["Run ANALYZE on the table", "Buy more RAM", "Rewrite the app"],
            answer: "Run ANALYZE on the table",
            why: "ഊഹം തെറ്റി, മിക്കവാറും പഴയ statistics കാരണം.",
          },
          {
            scenario: "Seq Scan, Rows Removed by Filter: 949925, ബാക്കി 10 rows.",
            choices: ["More work_mem", "An index that fits the filter", "This is fine"],
            answer: "An index that fits the filter",
            why: "മിക്കവാറും എല്ലാം വെറുതെ വായിച്ചതാണ്.",
          },
          {
            scenario: "യഥാർത്ഥ database-ൽ ഒരു DELETE-ന്റെ plan കാണണം, ഒരു അപകടവുമില്ലാതെ.",
            choices: ["EXPLAIN ANALYZE", "EXPLAIN ANALYZE, then COMMIT", "EXPLAIN without ANALYZE"],
            answer: "EXPLAIN without ANALYZE",
            why: "അത് plan മാത്രം കാണിക്കും, query ഓടിക്കില്ല.",
          },
          {
            scenario:
              "ഒരു user-നെ അവളുടെ ഒൻപത് orders-മായി join ചെയ്യുന്നു. orders.user_id-യിൽ index ഉണ്ട്.",
            choices: ["Hash join", "Nested loop", "Merge join"],
            answer: "Nested loop",
            why: "ഒരു വശത്ത് ഒരു row, മറുവശത്ത് ഒരു index: ഇതിലും വേഗമുള്ളത് ഇല്ല.",
          },
          {
            scenario: "പത്തുലക്ഷം orders 100,000 users-മായി join ചെയ്യുന്നു. ഒന്നും ക്രമത്തിലല്ല.",
            choices: ["Hash join", "Nested loop", "No join is possible"],
            answer: "Hash join",
            why: "Users RAM-ലെ ഒരു table-ലേക്ക്, പിന്നെ orders-ലൂടെ ഒരു തവണ നടന്നാൽ മതി.",
          },
          {
            scenario: "Plan പറയുന്നു: Sort Method: external merge Disk: 82400kB. എന്താണ് സംഭവിച്ചത്?",
            choices: [
              "The table is damaged",
              "The index is too large",
              "The sort did not fit into work_mem",
            ],
            answer: "The sort did not fit into work_mem",
            why: "Postgres ഭാഗങ്ങളായി sort ചെയ്തു, disk-ൽ temporary files ഉപയോഗിച്ചു.",
          },
        ],
        interview: {
          howItIsAsked: [
            "ഒരു query പതുക്കെയാണ്. എന്ത് ചെയ്യും?",
            "EXPLAIN-ഉം EXPLAIN ANALYZE-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "ഒരു query plan എങ്ങനെ വായിക്കും?",
            "Nested loop, hash join, merge join: ഓരോന്നും എപ്പോൾ നല്ലത്?",
            "Estimated rows യഥാർത്ഥ rows-ൽ നിന്ന് വളരെ അകലെയാണ്. എന്താണ് അർത്ഥം?",
            "External merge Disk എന്നാൽ എന്ത്?",
          ],
          qa: [
            {
              question: "Query planner എന്താണ് ചെയ്യുന്നത്?",
              sampleAnswer:
                "SQL പറയുന്നത് എനിക്ക് എന്ത് വേണമെന്ന് മാത്രം. എങ്ങനെ എടുക്കണമെന്ന് planner തീരുമാനിക്കും: ഏത് index, ഏത് table ആദ്യം, ഏത് തരം join. Tables-നെക്കുറിച്ചുള്ള statistics വെച്ച് rows-ന്റെ എണ്ണം ഊഹിക്കും, ഓരോ വഴിക്കും ഒരു cost കൊടുക്കും, ഏറ്റവും കുറഞ്ഞത് എടുക്കും.\n\nഅതുകൊണ്ട് ഊഹം എത്ര നല്ലതാണോ, അത്രയേ plan-ഉം നല്ലതാകൂ. Statistics പഴയതാണെങ്കിൽ നല്ല index ഉണ്ടായിട്ടും മോശം വഴി തിരഞ്ഞെടുക്കാം.",
            },
            {
              question: "ഒരു query പതുക്കെയാണ്. കാരണം എങ്ങനെ കണ്ടെത്തും?",
              sampleAnswer:
                "ആപ്പിലെ അതേ വിലകൾ വെച്ച് EXPLAIN (ANALYZE, BUFFERS) ഓടിക്കും. Plan ഉള്ളിൽ നിന്ന് പുറത്തേക്ക് വായിച്ച് മൂന്ന് കാര്യം നോക്കും: ഒരുപാട് സമയം എടുക്കുന്ന ഘട്ടം, filter കളയുന്ന ഒരുപാട് rows, പ്രതീക്ഷിച്ച rows-ഉം യഥാർത്ഥ rows-ഉം തമ്മിലുള്ള വലിയ വ്യത്യാസം.\n\nപിന്നെ ഒരു കാര്യം മാത്രം മാറ്റും, ഉദാഹരണത്തിന് ഒരു index, വീണ്ടും അളക്കും. ഡാറ്റ മാറ്റുന്ന query ആണെങ്കിൽ BEGIN-നും ROLLBACK-നും ഇടയിൽ, കാരണം ANALYZE അത് ശരിക്കും ഓടിക്കും.",
            },
            {
              question: "Estimated rows-ഉം actual rows-ഉം തമ്മിൽ വലിയ വ്യത്യാസമുണ്ടെങ്കിൽ എന്താണ് അർത്ഥം?",
              sampleAnswer:
                "ഡാറ്റയെക്കുറിച്ച് planner-ന് തെറ്റായ ധാരണയായിരുന്നു. ഒരു row പ്രതീക്ഷിച്ചാൽ പലപ്പോഴും nested loop എടുക്കും. 200,000 rows വന്നാൽ ആ loop 200,000 തവണ ഓടും.\n\nമിക്കപ്പോഴും statistics പഴയതാണ്, ഉദാഹരണത്തിന് ഒരു import കഴിഞ്ഞ്, അപ്പോൾ ANALYZE സഹായിക്കും. ഇല്ലെങ്കിൽ രണ്ട് columns തമ്മിൽ ബന്ധമുണ്ടാകാം, അപ്പോൾ CREATE STATISTICS കൊണ്ട് കൂടുതൽ വിവരം കൊടുക്കും.",
            },
            {
              question: "Postgres എപ്പോഴാണ് nested loop, hash join, merge join ഉപയോഗിക്കുന്നത്?",
              sampleAnswer:
                "ഒരു വശത്ത് കുറച്ച് rows, മറുവശത്ത് index എങ്കിൽ nested loop ആണ് ഏറ്റവും നല്ലത്. = കൊണ്ട് താരതമ്യം ചെയ്യുന്ന ഒരുപാട് rows-ന് hash join. ചെറിയ വശം RAM-ലെ ഒരു hash table-ൽ വെക്കും. Merge join-ന് രണ്ട് വശവും ക്രമത്തിൽ വേണം, അതുകൊണ്ട് indexes ആ ക്രമം തരുമ്പോൾ ചേരും.\n\nഞാൻ ഇത് SQL-ൽ തിരഞ്ഞെടുക്കുന്നില്ല. Planner മോശമായി തിരഞ്ഞെടുത്താൽ ആദ്യം rows-ന്റെ എണ്ണങ്ങൾ നോക്കും.",
            },
            {
              question: "ഒരു sort disk ഉപയോഗിക്കുന്നു. എന്ത് ചെയ്യും?",
              sampleAnswer:
                "Plan-ൽ external merge Disk കണ്ടാൽ sort work_mem-നേക്കാൾ വലുതായിരുന്നു. എല്ലാ rows-ഉം sort ചെയ്യണോ എന്ന് ആദ്യം ചോദിക്കും. LIMIT-ഉം ശരിയായ ക്രമത്തിലുള്ള index-ഉം ഉണ്ടെങ്കിൽ sort തന്നെ ഇല്ല.\n\nReport-ന് എല്ലാം വേണമെങ്കിൽ ഈ transaction-ന് മാത്രം SET LOCAL കൊണ്ട് work_mem കൂട്ടും. Server-ന് മുഴുവനായി കൂട്ടില്ല, കാരണം ഓരോ connection-ന്റെയും ഓരോ sort-നും അത് വേറെ വേറെയാണ്.",
            },
          ],
        },
        quiz: {
          question: "ഒരു DELETE-ന് EXPLAIN ANALYZE ഓടിച്ചാൽ എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "Postgres plan മാത്രം കാണിക്കും",
              isCorrect: false,
              feedback: "അത് ANALYZE ഇല്ലാത്ത EXPLAIN ആണ്.",
            },
            {
              label: "Rows ശരിക്കും delete ആകും",
              isCorrect: true,
              feedback: "ശരി. അളക്കാനായി ANALYZE query ഓടിക്കും. ROLLBACK മാത്രമേ rows തിരികെ കൊണ്ടുവരൂ.",
            },
            {
              label: "Postgres error തരും",
              isCorrect: false,
              feedback: "ഇത് അനുവദനീയമാണ്, അതുകൊണ്ടാണ് അപകടം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How Postgres chooses its way, and when it chooses badly",
    goal: "See the planner compare two ways, read a real plan from the inside out, and watch what one wrong guess and one full desk can do.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "plan-choices",
        label: "1 · Choose",
        badge: "Which way is cheaper?",
        caption:
          "Before it reads anything, the planner compares the ways. Whole table: cost 19,853. Index: cost 47. It takes the cheaper one.",
        mlCaption:
          "എന്തെങ്കിലും വായിക്കുന്നതിന് മുൻപ് planner വഴികൾ താരതമ്യം ചെയ്യും. Table മുഴുവൻ: cost 19,853. Index: cost 47. ചെലവ് കുറഞ്ഞത് എടുക്കും.",
        durationMs: 11000,
        predict: {
          prompt: "EXPLAIN prints several lines. Which step runs first?",
          options: [
            {
              label: "The first line",
              isCorrect: false,
              feedback: "The first line gives you the result, so it is finished last. Press Next.",
            },
            {
              label: "A line further inside, to the right",
              isCorrect: true,
              feedback: "A plan is read from the inside out.",
            },
          ],
        },
      },
      {
        sceneId: "plan-read-tree",
        label: "2 · Read",
        badge: "Where does the time go?",
        caption:
          "Read from the inside out: scan, join, sort, limit. Here Postgres reads a million orders and throws 949,925 away. That is the waste.",
        mlCaption:
          "ഉള്ളിൽ നിന്ന് പുറത്തേക്ക് വായിക്കുക: scan, join, sort, limit. ഇവിടെ Postgres പത്തുലക്ഷം orders വായിച്ച് 949,925 എണ്ണം കളയുന്നു. അതാണ് പാഴാകുന്നത്.",
        durationMs: 11000,
        predict: {
          prompt:
            "The planner expects 1 order, but 200,000 come. It planned one search per order. What now?",
          options: [
            {
              label: "It stops and makes a new plan",
              isCorrect: false,
              feedback: "Postgres keeps the plan until the end. Press Next.",
            },
            {
              label: "It searches 200,000 times",
              isCorrect: true,
              feedback: "A good way for one row becomes a bad way for many.",
            },
          ],
        },
      },
      {
        sceneId: "plan-bad-estimate",
        label: "3 · Wrong guess",
        badge: "What if the guess is wrong?",
        caption:
          "Old statistics said 1 row, but 200,000 came: 601,632 blocks. After ANALYZE, the planner knows better and needs only 2,466 blocks.",
        mlCaption:
          "പഴയ statistics പറഞ്ഞത് 1 row, വന്നത് 200,000: 601,632 blocks. ANALYZE കഴിഞ്ഞപ്പോൾ planner-ന് കാര്യം അറിയാം, 2,466 blocks മതി.",
        durationMs: 11000,
      },
      {
        sceneId: "plan-join-ways",
        label: "4 · Joins",
        badge: "How are two tables joined?",
        caption:
          "Few rows and an index: nested loop. Many rows: hash join, like a Map in JavaScript. Both sides sorted: merge join.",
        mlCaption:
          "കുറച്ച് rows, ഒരു index: nested loop. ഒരുപാട് rows: hash join, JavaScript-ലെ Map പോലെ. രണ്ട് വശവും ക്രമത്തിൽ: merge join.",
        durationMs: 11000,
        predict: {
          prompt: "A sort needs 48 MB of RAM, but it may use only 4 MB. What does Postgres do?",
          options: [
            {
              label: "It gives an error",
              isCorrect: false,
              feedback: "The query still works. Press Next to see how.",
            },
            {
              label: "It uses the disk for the rest",
              isCorrect: true,
              feedback: "It sorts in parts and brings them together at the end.",
            },
          ],
        },
      },
      {
        sceneId: "plan-sort-spill",
        label: "5 · Sort",
        badge: "What if the desk is full?",
        caption:
          "The desk, work_mem, is full after 4 MB. So the clerk sorts in parts and uses the disk. With LIMIT and an index: no sort.",
        mlCaption:
          "work_mem എന്ന മേശ 4 MB-യിൽ നിറഞ്ഞു. അതുകൊണ്ട് ക്ലാർക്ക് ഭാഗങ്ങളായി sort ചെയ്യും, disk ഉപയോഗിക്കും. LIMIT-ഉം index-ഉം ഉണ്ടെങ്കിൽ sort വേണ്ട.",
        durationMs: 11000,
      },
    ],
  },
};
