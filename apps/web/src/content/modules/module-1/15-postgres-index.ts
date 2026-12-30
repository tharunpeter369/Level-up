import type { StudyCard } from "@skillforge/shared";

export const POSTGRES_INDEX_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
  title: "Postgres index vs full scan",
  category: "Type: Finding a few rows without reading them all",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
      label: "SQL fluency",
    },
  ],
  oneLiner:
    "An index is a small sorted list next to a table. It says where to find each value. With it, Postgres reads a few blocks and not the whole table, so a search takes a moment even with millions of rows. The price: every new or changed row must be added to the index too.",
  analogy:
    "We are in the record room of the online shop again. The folders with the orders stand on long shelves, in the order in which they came in.\n\nYou ask for all orders of Asha. Without help, the clerk must take out every folder on every shelf. This is a full scan.\n\nSo the clerk makes a box of small cards. Each card has a user number on it and the shelf where the folder stands. The cards are sorted. Now the clerk finds Asha's cards in seconds and walks only to those shelves. The box of cards is the index.\n\nBut when a new order comes in, a new card must be written and put into the right place.",
  whenToUse:
    "Create an index for columns that you often use in WHERE, in a JOIN or in ORDER BY, when the query needs only a small part of a large table.\n\nDo not create one for tiny tables, for a value that most rows have, or because it may be useful one day.\n\nFirst look at the slow query with EXPLAIN. Then create the index for this query, and look again.",
  complexityOrCost:
    "In our test with one million orders, a full scan read 7,353 blocks in about 25 ms. With an index, the same query read 12 blocks in less than 0.1 ms. All blocks were already in RAM. If they must come from the SSD, the difference is larger.\n\nThe price: adding 200,000 orders took about 0.25 seconds with one index, and about 1.4 seconds with six.",
  commonTrap:
    "Creating an index on email and then searching with LOWER(email).\n\nThe index is sorted by email, not by the result of a function. Postgres cannot use it and reads the whole table. There is no error, only a slow query.",
  guide: {
    whatIsIt:
      "The rows of a table are in a file on the SSD of the database server. This file is divided into blocks of 8 KB. Postgres calls such a block a page. In our test table, about 136 orders fit into one block.\n\nPostgres never reads a single row from the SSD. It reads the whole block and keeps it in RAM for a while. So the work of a query is counted in blocks.\n\nAn index is a second, smaller file. It holds only the values of one or more columns, in sorted order, and for each value the address of the row: the block and the place in it.\n\nYour query does not change. You create the index once, and Postgres decides for each query whether using it is worth it. MongoDB works in the same way, and what you know about indexes there helps you here.",
    whyItMatters:
      "A missing index hides well. On your computer the table has 50 rows, and everything is fast. A year later it has a million, and the same page is slow. Nobody has changed the code.\n\nWhy not put an index on every column? Because each one costs space and makes every INSERT slower. It also makes many updates slower. An index that no query uses costs as much as a useful one.\n\nSo you need to know two things: how an index finds a row, and when it cannot help. Both follow from one fact. It is a sorted list.",
    analogyTable: {
      columns: ["In the record room", "In Postgres", "What it does"],
      rows: [
        ["A folder", "Row", "One order"],
        ["A shelf", "Block of 8 KB", "Many rows. It is always read as a whole"],
        ["Looking through all shelves", "Seq Scan (full scan)", "Reads every block of the table"],
        ["The box of sorted cards", "Index", "Values in order, with addresses"],
        ["What is written on a card", "Index entry", "One value and the address of its row"],
        ["Divider cards with numbers", "Upper levels of the tree", "Show where to look next"],
        ["Cards sorted by user, then by date", "Composite index", "Sorted by several columns"],
        ["The total is also on the card", "Covering index", "No need to walk to the shelf"],
      ],
    },
    sections: [
      {
        heading: "The B-tree: three steps to any value",
        body: "A sorted list of a million entries is still long. So Postgres builds a small tree above it. The top block says: numbers up to 25,000 are over there, the next ones over here. You follow the right way down until you reach the block with your value. This kind of tree is called a B-tree.\n\nEach block has room for hundreds of ways. So the tree is wide and flat. In our test, three levels were enough for one million orders.\n\nThen comes the last step. The entry says where the row is, and Postgres gets that block from the table.",
        table: {
          columns: ["Our test: the 9 orders of Asha in 1,000,000", "Blocks read", "Time"],
          rows: [
            ["Without an index", "7,353", "About 25 ms"],
            ["With an index on user_id", "12: 3 in the index, 9 in the table", "Less than 0.1 ms"],
          ],
        },
        code: {
          language: "sql",
          title: "Create an index and see if it is used",
          code: `CREATE INDEX orders_user_idx ON orders (user_id);

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE user_id = 1;

-- Before:  Seq Scan on orders          Buffers: shared hit=7353
-- After:   Bitmap Heap Scan on orders  Buffers: shared hit=12
--            -> Bitmap Index Scan on orders_user_idx`,
        },
        points: [
          "EXPLAIN shows how Postgres runs a query. Seq Scan means: the whole table. Index Scan, Bitmap Index Scan and Index Only Scan mean: an index is used. Bitmap Heap Scan is the step after that, getting the rows from the table. Buffers is the number of blocks.",
          "You may see Gather and Parallel Seq Scan instead. On a large table, Postgres often lets some helpers read at the same time. It is still the whole table. For our tests we switched the helpers off with SET max_parallel_workers_per_gather = 0, so that the plans stay short.",
          "Sorted is good for more than equals: it also helps with <, >, BETWEEN and ORDER BY.",
          "You have some already: a PRIMARY KEY and a UNIQUE column always get an index. A column that points to another table, such as orders.user_id, does not. You must create that one yourself.",
        ],
      },
      {
        heading: "Composite index: the order of the columns decides",
        body: "An index can have several columns. With (user_id, created_at), the cards are sorted by user first. The cards of one user are then sorted by date. The newest five orders of Asha are next to each other, and Postgres reads them off without sorting.\n\nBut with this box, you cannot quickly find all orders of yesterday. They are spread over all users. An index helps from its first column on. This is called the leftmost prefix.\n\nWhich order is best? First the columns you compare with =. Then the column you sort by. Then the columns with < or >. The short name is ESR: Equality, Sort, Range. The MongoDB documentation teaches the same guideline.",
        table: {
          columns: ["The 20 newest pending orders over 1500", "Blocks read", "Time"],
          rows: [
            ["No index", "7,353", "About 35 ms"],
            ["(status, total, created_at)", "6,195", "About 5 ms"],
            ["(status, created_at, total)", "12", "Less than 0.1 ms"],
          ],
        },
        code: {
          language: "sql",
          title: "Equality, sort, range",
          code: `SELECT * FROM orders
WHERE status = 'pending'     -- E: equality
  AND total > 1500           -- R: range
ORDER BY created_at DESC     -- S: sort
LIMIT 20;

CREATE INDEX orders_pending_idx
ON orders (status, created_at, total);`,
        },
        points: [
          "Why is total in the middle so bad? The index then gives all 12,908 orders over 1500, sorted by total. Postgres must get all of them and sort them by date, only to keep 20.",
          "Why is it good at the end? The index is read from the newest date backwards. Entries with a small total are skipped, and after 20 hits it is finished.",
          "One is often enough: an index on (user_id, created_at) can also answer WHERE user_id = 1. Then you do not need another one on user_id alone.",
          "ESR is a good start, not a law. If only very few rows pass the < or >, put that column before the sort column. In a test with total > 1998, only 22 orders were left: 26 blocks with total first, 257 blocks with the date first.",
        ],
      },
      {
        heading: "Covering index: the answer is already on the card",
        body: "Normally there are two steps: find the entry in the index, then get the row from the table. The second step is often the expensive one, because the rows are spread over many blocks.\n\nIf the index already contains every column the query needs, the second step is not necessary. This is a covering index. In the plan you see: Index Only Scan. With INCLUDE, you add a column that is only carried along and not used for sorting.",
        table: {
          columns: ["Sum of 10,055 orders of 1,000 users", "Blocks read", "Time"],
          rows: [
            ["Index on (user_id)", "5,507", "About 4 ms"],
            ["Index on (user_id) INCLUDE (total)", "31", "About 1 ms"],
          ],
        },
        code: {
          language: "sql",
          title: "Carry the total along",
          code: `CREATE INDEX orders_user_total_idx
ON orders (user_id) INCLUDE (total);

SELECT sum(total) FROM orders
WHERE user_id BETWEEN 1 AND 1000;

-- Index Only Scan using orders_user_total_idx on orders
--   Heap Fetches: 0`,
        },
        points: [
          "Heap Fetches is the number of times Postgres still had to look into the table. After many changes it goes up, until the automatic cleaning (VACUUM) has been there.",
          "SELECT * takes this advantage away: as soon as you ask for a column that is not in the index, Postgres must go to the table again.",
          "It is not free: with total in it, the index grew from 9 MB to 21 MB. Do it for a query that runs very often, not for all.",
        ],
      },
      {
        heading: "When an index does not help",
        body: "Always ask the same question: does the sorted list help me here? If the query asks for something the list is not sorted by, the answer is no.\n\nThere is a second reason. If a query needs most of the rows, reading the table from start to end is the better way. Walking back and forth between index and table would be more work. Postgres knows this and leaves the index alone. That is not a mistake.",
        table: {
          columns: ["The query", "Why the index does not help", "What to do"],
          rows: [
            [
              "LOWER(email) = 'asha@example.com'",
              "Sorted by email, not by LOWER(email)",
              "Create an index on (LOWER(email))",
            ],
            [
              "email LIKE '%asha%'",
              "The beginning is unknown, so sorting is useless",
              "A GIN index for text parts (pg_trgm)",
            ],
            [
              "status = 'paid', 90% of all rows",
              "Almost every block is needed anyway",
              "Nothing. The full scan is right",
            ],
            ["A table with 50 rows", "It is one single block", "Nothing"],
            [
              "id::text = '123' or id = 123::numeric",
              "Every id must first be changed into another type",
              "Compare with the type of the column",
            ],
            [
              "created_at::date = '2026-01-01'",
              "Sorted by the full time, not by the day",
              "created_at >= '2026-01-01' AND created_at < '2026-01-02'",
            ],
          ],
        },
        code: {
          language: "sql",
          title: "An index on the result of a function",
          code: `-- 100,000 users, index on email: about 25 ms, full scan
SELECT * FROM users WHERE LOWER(email) = 'asha@example.com';

CREATE UNIQUE INDEX users_email_lower_idx ON users (LOWER(email));

-- The same query now: less than 0.1 ms.
-- And Asha@Example.com cannot sign up a second time.`,
        },
        points: [
          "A text such as '123' is fine for a number column. Postgres turns it into a number once, before it starts. Only when the column itself must be changed is the index lost.",
          "The rare value: few orders are pending. A partial index holds only those: CREATE INDEX ON orders (created_at) WHERE status = 'pending'. In our test it had 1.1 MB. An index on status for all rows had 6.8 MB.",
        ],
      },
      {
        heading: "What an index costs",
        body: "The clerk must keep every box of cards up to date. If there are six boxes, a new folder means six new cards. The user who sends an order waits for that.\n\nAn update also costs something if it changes a column that is in an index. And all boxes need space, on the SSD and in RAM, where they push other data out.",
        table: {
          columns: ["Our test: 200,000 new orders", "Time"],
          rows: [
            ["Only the primary key", "About 0.25 seconds"],
            ["Primary key and five more indexes", "About 1.4 seconds"],
          ],
        },
        points: [
          "Find the useless ones: SELECT indexrelname, idx_scan FROM pg_stat_user_indexes shows how often each index was used. But look at a long period. The report for the end of the year runs only once.",
          "Creating one in a live system: a normal CREATE INDEX lets others read, but stops all writes to the table until it is finished. CREATE INDEX CONCURRENTLY does not. The lesson about migrations shows how.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Does the query need only a small part of a large table?",
        ifYes: "An index can help. Create it for the columns in WHERE and ORDER BY.",
        ifNo: "The full scan is probably right. Ask for fewer rows, or calculate the result in advance.",
      },
      {
        question: "Is there something around the column: a function, a calculation, another type?",
        ifYes: "The normal index is not used. Rewrite the condition, or index the function.",
        ifNo: "Good. Then look at the order of the columns.",
      },
      {
        question: "Does the query have =, a sort and < or > together?",
        ifYes: "One composite index: equality first, then sort, then range.",
        ifNo: "Often an index on one column is enough.",
      },
      {
        question: "Does an index already exist that begins with this column?",
        ifYes: "Use that one, or make it longer. Do not add a second one.",
        ifNo: "Create a new one, and check with EXPLAIN that it is used.",
      },
    ],
    howItWorks: [
      "Your query arrives, for example WHERE user_id = 1.",
      "Postgres estimates: how many rows will this be, and which way needs less work?",
      "It starts at the top block of the B-tree and follows the right way down.",
      "In the lowest level it finds the entries, next to each other and sorted.",
      "Each entry has the address of a row. Postgres gets those blocks from the table.",
      "If everything needed is already in the index, it can leave out this last step.",
    ],
    wordsToKnow: [
      { term: "Index", plain: "A sorted extra list that says where each value is in the table." },
      {
        term: "8 KB block",
        plain: "The smallest piece that Postgres reads. Postgres calls it a page.",
      },
      {
        term: "Seq Scan",
        plain: "Reading the whole table, block by block. Also called full scan.",
      },
      {
        term: "B-tree",
        plain: "A wide, flat tree above the sorted entries. Few steps lead to any value.",
      },
      {
        term: "Composite index",
        plain: "An index with several columns, sorted by the first one first.",
      },
      {
        term: "Leftmost prefix",
        plain: "An index helps from its first column on, not from the middle.",
      },
      { term: "ESR", plain: "The order of columns: Equality, then Sort, then Range." },
      {
        term: "Covering index",
        plain: "An index that contains everything a query needs, so the table is not read.",
      },
      {
        term: "Heap Fetches",
        plain: "How often an Index Only Scan still had to look into the table.",
      },
      {
        term: "Partial index",
        plain: "An index with only some of the rows, for example pending orders.",
      },
      { term: "EXPLAIN", plain: "Shows how Postgres will run a query, and if an index is used." },
    ],
    realWork: [
      {
        situation: "The login gets slower every month",
        notice: "With 1,000 users it was fast. With a million, one CPU core is busy all the time.",
        think: "Each login searches for an email. Without an index, that means reading all users.",
        act: "Run EXPLAIN (ANALYZE, BUFFERS) for the query. If you see Seq Scan and many blocks, create a unique index on the email, or on LOWER(email) if you search with that.",
      },
      {
        situation: "There is an index, but the query does not use it",
        notice: "EXPLAIN still shows Seq Scan.",
        think:
          "Is there a function around the column? Another type? Or does the query need most of the rows?",
        act: "Look at the Filter line in the plan. If you find something like lower(email) or (id)::numeric there, fix the condition. If the query really needs half of the table, leave it. Postgres is right.",
      },
      {
        situation: "The page with my last orders is slow for big customers",
        notice:
          "For most users it is fast. For a company with 50,000 orders, it is many times slower.",
        think: "The index on user_id finds the orders, but all 50,000 must be sorted to show ten.",
        act: "Test with the id of a big customer, not with your own. If you see a Sort step in the plan, replace the index with one on (user_id, created_at). Then the first ten are ready.",
      },
      {
        situation: "Users want to search for a word anywhere in a product name",
        notice: "LIKE '%lamp%' is fine with 500 products and slow with 500,000.",
        think: "The beginning is unknown, so a B-tree cannot help.",
        act: "First measure. With a few thousand products, the full scan takes a few ms, and nothing needs to be done. With more, use a GIN index with the extension pg_trgm, or the full-text search of Postgres.",
      },
      {
        situation: "Deleting old users takes very long",
        notice: "Each DELETE on users needs 25 ms and more, although the user is found by id.",
        think:
          "orders.user_id points to users. Before a user is deleted, Postgres checks that no order needs this user. Without an index, it reads all orders for that.",
        act: "EXPLAIN ANALYZE inside BEGIN and ROLLBACK shows the time as Trigger for constraint. Create an index on orders.user_id. In our test, one delete went from 25 ms to about 0.1 ms.",
      },
      {
        situation: "The nightly import takes longer and longer",
        notice: "The table has eleven indexes. Nobody knows what they are for.",
        think: "Every new row must be added to all eleven.",
        act: "Look at idx_scan in pg_stat_user_indexes, also on the read copies of your database. Remove those that nobody has used for months. Never remove one that protects a UNIQUE rule or a primary key.",
      },
    ],
    realWorldUse:
      "This site, SkillForge, stores your study sessions in a table. The page with your last sessions asks: all sessions of this user, newest first.\n\nFor exactly this question there is one index on (user_id, started_at). First the user, because it is compared with =. Then the time, because the list is sorted by it. The newest entries are next to each other, and nothing must be sorted.\n\nThere is also an index on topic_id. This column points to the table of topics, and Postgres does not create an index for such a column by itself.\n\nA third one is small and clever. It is a unique index on user_id with WHERE ended_at IS NULL, so it contains only sessions that are still running. This way, the database itself makes sure that nobody has two running timers.\n\nThere is no index on the note you write. No query searches for it, so an index would only cost something.",
    edgeCases: [
      "Fast on your computer: with 50 rows, Postgres reads the whole table, although your index is there. You think that the index is broken. Fix: test with as many rows as in the real system. generate_series makes a million rows in seconds.",
      "Page 25,000: LIMIT 20 OFFSET 500000 still walks over 500,000 entries and throws them away. In our test: about 60 ms. Fix: remember the last id you showed and write WHERE id > 500000 ORDER BY id LIMIT 20. That took less than 0.1 ms.",
      "Two accounts with one address: the UNIQUE rule on email sees Asha@x.com and asha@x.com as two different values. Fix: a unique index on LOWER(email).",
      "The wrong half: there is an index on (user_id, created_at), and you search only by created_at. In our test, Postgres read the whole table. Fix: a separate index on created_at, if this query is important.",
    ],
    seniorEdgeCases: [
      "LIKE 'asha%' without an index: the beginning is known, and still we saw a full scan. The reason is the sorting rule of the language. In many databases, for example with en_US, a normal index cannot be used for LIKE. An index with text_pattern_ops can.",
      "Skip scan in Postgres 18: an index on (status, user_id) can now sometimes answer WHERE user_id = 1. Postgres jumps from status to status. This helps only if the first column has few different values. We had three, and it needed four searches. Do not plan with it.",
      "Index Only Scan that still reads the table: an index does not know if a row is already visible for you. Postgres looks at a small map that says which blocks have only old, finished rows. If a block was changed a moment ago, it must look into the table. So these scans get slower on tables with many updates.",
      "Random ids: with uuid v4, each new entry belongs in a random place of the index. On large tables, many blocks must be in RAM for that. With uuidv7(), which is new in Postgres 18, or with counting numbers, new entries go to the end.",
      "Updates without index work: if no indexed column changes and there is space in the same block, Postgres does not touch the indexes at all. This is called a HOT update. An extra index on a column that changes often, such as updated_at, takes this away.",
    ],
    codeExample: {
      language: "sql",
      title: "My last orders: one index for the filter, the sort and the answer",
      code: `CREATE INDEX orders_user_created_idx
ON orders (user_id, created_at DESC)
INCLUDE (total);

EXPLAIN (ANALYZE, BUFFERS)
SELECT created_at, total
FROM orders
WHERE user_id = 1
ORDER BY created_at DESC
LIMIT 5;

-- Limit
--   -> Index Only Scan using orders_user_created_idx on orders
--        Index Cond: (user_id = 1)
--        Heap Fetches: 0
--        Buffers: shared hit=4
-- There is no Sort step, and the table is not read.`,
    },
    fadedCode: {
      title: "The right order of the columns",
      prompt:
        "The query says: WHERE user_id = 1 AND total > 500 ORDER BY created_at DESC LIMIT 10. Which index fits best?",
      codeBefore: `CREATE INDEX orders_fast_idx
ON orders `,
      codeAfter: `;`,
      options: [
        {
          label: "(user_id, created_at, total)",
          isCorrect: true,
          feedback:
            "Equality, sort, range. The entries of this user are sorted by date, and small totals are skipped.",
        },
        {
          label: "(user_id, total, created_at)",
          isCorrect: false,
          feedback: "The entries come sorted by total. All of them must be sorted again by date.",
        },
        {
          label: "(created_at, user_id, total)",
          isCorrect: false,
          feedback: "The entries of this user are spread over the whole index.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "WHERE LOWER(email) = 'asha@example.com' is slow. There is an index on email.",
        choices: ["More RAM", "An index on (LOWER(email))", "A second index on email"],
        answer: "An index on (LOWER(email))",
        why: "The index must be sorted by exactly the thing you search for.",
      },
      {
        scenario: "90% of all orders are paid. Postgres does not use the index on status for them.",
        choices: ["This is right", "The index is broken", "Create the index again"],
        answer: "This is right",
        why: "Almost every block is needed. Reading the table from start to end is less work.",
      },
      {
        scenario: "Users search for a word in the middle of a name: LIKE '%lamp%'.",
        choices: ["A B-tree on name", "A UNIQUE index", "A GIN index with pg_trgm"],
        answer: "A GIN index with pg_trgm",
        why: "A sorted list helps only if you know how the text begins.",
      },
      {
        scenario: "There is an index on (user_id, created_at). Which query can use it well?",
        choices: [
          "WHERE created_at > '2026-06-01'",
          "WHERE user_id = 7 ORDER BY created_at",
          "WHERE total > 100",
        ],
        answer: "WHERE user_id = 7 ORDER BY created_at",
        why: "It starts with the first column, and the dates of this user are already sorted.",
      },
      {
        scenario: "A table receives thousands of new rows per second and is hardly ever read.",
        choices: [
          "As few indexes as possible",
          "An index on every column",
          "Only covering indexes",
        ],
        answer: "As few indexes as possible",
        why: "Every index must be changed for every new row.",
      },
      {
        scenario: "The plan shows Index Only Scan with Heap Fetches: 0. What does that mean?",
        choices: ["No rows were found", "The index is empty", "The table was not read"],
        answer: "The table was not read",
        why: "Everything the query needs was in the index.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is an index, and why does it make a query faster?",
        "How does a B-tree work?",
        "In which order do you put the columns of a composite index?",
        "What is a covering index?",
        "There is an index, but Postgres does a Seq Scan. Why?",
        "Why not put an index on every column?",
      ],
      qa: [
        {
          question: "How does an index make a query faster?",
          sampleAnswer:
            "An index is a sorted copy of one or more columns, with the address of each row. Postgres builds it as a B-tree. From the top block, each step goes down one level, and each block has hundreds of ways. So three or four steps are enough for millions of rows.\n\nWithout it, Postgres must read the whole table. In a test with a million rows, I saw 7,353 blocks without the index and 12 with it.",
        },
        {
          question: "How do you choose the order of columns in a composite index?",
          sampleAnswer:
            "First the columns with =, then the column in ORDER BY, then the ones with < or >. So all entries that fit are next to each other and already in the right order, and LIMIT can stop early.\n\nI also remember that the index helps from its first column on. An index on user_id and created_at is good for user_id alone, but not for created_at alone. After that I check the plan with EXPLAIN.",
        },
        {
          question: "What is a covering index, and when is it worth it?",
          sampleAnswer:
            "It contains every column that a query needs, so Postgres does not have to read the table. The plan shows Index Only Scan. In Postgres, I add extra columns with INCLUDE.\n\nIt is worth it for a query that runs very often and reads many rows that are spread over the table. The price is a larger index. And on a table with many updates, it helps less, because Postgres must often check the table again.",
        },
        {
          question: "Why does Postgres not use my index?",
          sampleAnswer:
            "Often the condition does not fit: a function around the column, LIKE with a percent sign at the beginning, another type, or a column that is not the first one in the index.\n\nOr the index would not help: the table is tiny, or the query needs a large part of the rows. Then the full scan is the better plan. Sometimes the statistics are old, and ANALYZE helps. I look at EXPLAIN before I change anything.",
        },
        {
          question: "What does an index cost?",
          sampleAnswer:
            "Every INSERT must also write into every index, and so must an update that changes an indexed column. In my test, six indexes made a large insert about six times slower. They also need space on disk and in RAM.\n\nSo I create indexes for real queries, and from time to time I look for those that nobody uses.",
        },
      ],
    },
    quiz: {
      question: "There is an index on (user_id, created_at). Which query cannot use it well?",
      options: [
        {
          label: "WHERE user_id = 1",
          isCorrect: false,
          feedback: "This works well. user_id is the first column.",
        },
        {
          label: "WHERE user_id = 1 ORDER BY created_at DESC",
          isCorrect: false,
          feedback: "This is the best case. The dates of this user are already sorted.",
        },
        {
          label: "WHERE created_at > '2026-06-01'",
          isCorrect: true,
          feedback:
            "Right. The dates are sorted only inside each user, so they are spread over the index.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: എല്ലാം വായിക്കാതെ കുറച്ച് rows കണ്ടെത്തുന്നത്",
        oneLiner:
          "Table-ന് അടുത്തുള്ള ക്രമത്തിലാക്കിയ ഒരു ചെറിയ list ആണ് index. ഓരോ വിലയും എവിടെയാണെന്ന് അത് പറയും. അതുണ്ടെങ്കിൽ Postgres മുഴുവൻ table-ഉം വായിക്കില്ല, കുറച്ച് blocks മാത്രം. ദശലക്ഷക്കണക്കിന് rows ഉണ്ടെങ്കിലും തിരയാൻ ഒരു നിമിഷം മതി. ഇതിനൊരു ചെലവുണ്ട്: പുതിയതോ മാറിയതോ ആയ ഓരോ row-ഉം index-ലും ചേർക്കണം.",
        whatIsIt:
          "ഒരു table-ന്റെ rows database server-ന്റെ SSD-യിലെ ഒരു ഫയലിലാണ്. ഈ ഫയൽ 8 KB വീതമുള്ള blocks ആയി വിഭജിച്ചിരിക്കുന്നു. Postgres ഇതിനെ page എന്ന് വിളിക്കും. ഞങ്ങളുടെ ടെസ്റ്റ് table-ൽ ഒരു block-ൽ ഏകദേശം 136 orders കൊള്ളും.\n\nPostgres ഒരിക്കലും SSD-യിൽ നിന്ന് ഒരൊറ്റ row വായിക്കില്ല. Block മുഴുവനായി വായിച്ച് കുറച്ചുനേരം RAM-ൽ വെക്കും. അതുകൊണ്ട് ഒരു query-യുടെ ജോലി എണ്ണുന്നത് blocks-ലാണ്.\n\nIndex രണ്ടാമതൊരു ചെറിയ ഫയലാണ്. അതിൽ ഒന്നോ അതിലധികമോ columns-ന്റെ വിലകൾ മാത്രം, ക്രമത്തിൽ. ഓരോ വിലയ്ക്കൊപ്പവും row-യുടെ address ഉണ്ട്: ഏത് block, അതിൽ എവിടെ.\n\nനിങ്ങളുടെ query മാറില്ല. Index ഒരിക്കൽ ഉണ്ടാക്കിയാൽ മതി, ഉപയോഗിക്കുന്നത് ഗുണമുണ്ടോ എന്ന് ഓരോ query-ക്കും Postgres തീരുമാനിക്കും. MongoDB-യും ഇതുപോലെയാണ്. അവിടത്തെ indexes-നെക്കുറിച്ച് അറിയാവുന്നത് ഇവിടെ സഹായിക്കും.",
        whyItMatters:
          "ഇല്ലാത്ത index ഒളിച്ചിരിക്കും. നിങ്ങളുടെ കമ്പ്യൂട്ടറിലെ table-ൽ 50 rows മാത്രം, എല്ലാം വേഗം. ഒരു വർഷം കഴിഞ്ഞ് പത്തുലക്ഷം, അതേ page പതുക്കെ. കോഡ് ആരും മാറ്റിയിട്ടില്ല.\n\nഎല്ലാ column-ലും index ഇട്ടാൽ പോരേ? ഓരോന്നിനും സ്ഥലം വേണം, ഓരോ INSERT-ഉം പതുക്കെയാകും. പല updates-ഉം പതുക്കെയാകും. ഒരു query-യും ഉപയോഗിക്കാത്ത index-ന്റെ ചെലവും ഉപകാരമുള്ളതിന്റെ ചെലവും ഒന്നുതന്നെ.\n\nഅതുകൊണ്ട് രണ്ട് കാര്യം അറിയണം: index എങ്ങനെയാണ് ഒരു row കണ്ടെത്തുന്നത്, എപ്പോഴാണ് അതിന് സഹായിക്കാൻ പറ്റാത്തത്. രണ്ടും വരുന്നത് ഒരേ കാര്യത്തിൽ നിന്നാണ്. അത് ക്രമത്തിലാക്കിയ ഒരു list ആണ്.",
        analogy:
          "നമ്മൾ വീണ്ടും online shop-ന്റെ record room-ലാണ്. Orders-ന്റെ folders നീണ്ട തട്ടുകളിൽ ഇരിക്കുന്നു, വന്ന ക്രമത്തിൽ.\n\nAsha-യുടെ എല്ലാ orders-ഉം നിങ്ങൾ ചോദിക്കുന്നു. സഹായമൊന്നുമില്ലെങ്കിൽ ക്ലാർക്ക് എല്ലാ തട്ടിലെയും എല്ലാ folders-ഉം എടുത്തുനോക്കണം. ഇതാണ് full scan.\n\nഅതുകൊണ്ട് ക്ലാർക്ക് ചെറിയ കാർഡുകളുടെ ഒരു പെട്ടി ഉണ്ടാക്കുന്നു. ഓരോ കാർഡിലും user-ന്റെ നമ്പറും folder ഇരിക്കുന്ന തട്ടും ഉണ്ട്. കാർഡുകൾ ക്രമത്തിലാണ്. ഇപ്പോൾ Asha-യുടെ കാർഡുകൾ സെക്കൻഡുകൾക്കുള്ളിൽ കിട്ടും, ആ തട്ടുകളിലേക്ക് മാത്രം നടന്നാൽ മതി. ഈ കാർഡ് പെട്ടിയാണ് index.\n\nപക്ഷേ പുതിയൊരു order വന്നാൽ പുതിയൊരു കാർഡ് എഴുതി ശരിയായ സ്ഥാനത്ത് വെക്കണം.",
        analogyTable: {
          columns: ["Record room-ൽ", "Postgres-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു folder", "Row", "ഒരു order"],
            ["ഒരു തട്ട്", "8 KB block", "പല rows. എപ്പോഴും മുഴുവനായി വായിക്കും"],
            ["എല്ലാ തട്ടുകളും നോക്കുന്നത്", "Seq Scan (full scan)", "Table-ലെ എല്ലാ blocks-ഉം വായിക്കും"],
            ["ക്രമത്തിലുള്ള കാർഡുകളുടെ പെട്ടി", "Index", "ക്രമത്തിലുള്ള വിലകൾ, addresses സഹിതം"],
            ["ഒരു കാർഡിൽ എഴുതിയത്", "Index entry", "ഒരു വിലയും അതിന്റെ row-യുടെ address-ഉം"],
            ["നമ്പറെഴുതിയ ഇടക്കാർഡുകൾ", "Tree-യുടെ മുകൾ നിലകൾ", "അടുത്തത് എവിടെ നോക്കണമെന്ന് കാണിക്കും"],
            [
              "ആദ്യം user, പിന്നെ തീയതി വെച്ച് ക്രമത്തിലാക്കിയ കാർഡുകൾ",
              "Composite index",
              "പല columns വെച്ച് ക്രമത്തിലാക്കിയത്",
            ],
            ["Total-ഉം കാർഡിൽ തന്നെയുണ്ട്", "Covering index", "തട്ടിലേക്ക് നടക്കേണ്ട"],
          ],
        },
        sections: [
          {
            heading: "B-tree: ഏത് value-ലേക്കും മൂന്ന് ചുവട്",
            body: "പത്തുലക്ഷം വിലകളുടെ ക്രമത്തിലുള്ള list-ഉം നീണ്ടതുതന്നെ. അതുകൊണ്ട് Postgres അതിന് മുകളിൽ ഒരു ചെറിയ tree ഉണ്ടാക്കും. ഏറ്റവും മുകളിലെ block പറയും: 25,000 വരെയുള്ള നമ്പറുകൾ അവിടെ, അടുത്തവ ഇവിടെ. ശരിയായ വഴിയിലൂടെ താഴേക്ക് പോയാൽ നിങ്ങളുടെ വിലയുള്ള block-ൽ എത്തും. ഇത്തരം tree-യുടെ പേരാണ് B-tree.\n\nഓരോ block-ലും നൂറുകണക്കിന് വഴികൾക്ക് സ്ഥലമുണ്ട്. അതുകൊണ്ട് tree വീതിയുള്ളതും ഉയരം കുറഞ്ഞതുമാണ്. ഞങ്ങളുടെ ടെസ്റ്റിൽ പത്തുലക്ഷം orders-ന് മൂന്ന് നില മതിയായി.\n\nപിന്നെ അവസാനത്തെ ചുവട്. Row എവിടെയാണെന്ന് ആ entry പറയും, Postgres table-ൽ നിന്ന് ആ block എടുക്കും.",
            table: {
              columns: ["ഞങ്ങളുടെ ടെസ്റ്റ്: 1,000,000-ൽ Asha-യുടെ 9 orders", "വായിച്ച blocks", "സമയം"],
              rows: [
                ["Index ഇല്ലാതെ", "7,353", "ഏകദേശം 25 ms"],
                ["user_id-യിൽ index ഉള്ളപ്പോൾ", "12: index-ൽ 3, table-ൽ 9", "0.1 ms-ൽ താഴെ"],
              ],
            },
            code: {
              language: "sql",
              title: "Create an index and see if it is used",
              code: `CREATE INDEX orders_user_idx ON orders (user_id);

EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE user_id = 1;

-- Before:  Seq Scan on orders          Buffers: shared hit=7353
-- After:   Bitmap Heap Scan on orders  Buffers: shared hit=12
--            -> Bitmap Index Scan on orders_user_idx`,
            },

            points: [
              "Postgres ഒരു query എങ്ങനെ ഓടിക്കുന്നു എന്ന് EXPLAIN കാണിക്കും. Seq Scan എന്നാൽ table മുഴുവൻ. Index Scan, Bitmap Index Scan, Index Only Scan എന്നാൽ index ഉപയോഗിക്കുന്നു. Bitmap Heap Scan അതിനുശേഷമുള്ള ഘട്ടമാണ്, table-ൽ നിന്ന് rows എടുക്കുന്നത്. Buffers എന്നത് blocks-ന്റെ എണ്ണം.",
              "ചിലപ്പോൾ Gather, Parallel Seq Scan എന്നാകും കാണുക. വലിയ table ആണെങ്കിൽ Postgres പലപ്പോഴും ചില സഹായികളെക്കൊണ്ട് ഒരേസമയം വായിപ്പിക്കും. അപ്പോഴും വായിക്കുന്നത് table മുഴുവനാണ്. Plans ചെറുതായിരിക്കാൻ ഞങ്ങളുടെ ടെസ്റ്റിൽ SET max_parallel_workers_per_gather = 0 കൊണ്ട് സഹായികളെ ഓഫാക്കി.",
              "ക്രമം കൊണ്ട് കൂടുതൽ ഗുണമുണ്ട്: = മാത്രമല്ല, <, >, BETWEEN, ORDER BY എന്നിവയ്ക്കും സഹായിക്കും.",
              "ചിലത് നിങ്ങൾക്ക് ഇപ്പോഴേ ഉണ്ട്: PRIMARY KEY-ക്കും UNIQUE column-നും എപ്പോഴും index കിട്ടും. orders.user_id പോലെ മറ്റൊരു table-ലേക്ക് ചൂണ്ടുന്ന column-ന് കിട്ടില്ല. അത് നിങ്ങൾ തന്നെ ഉണ്ടാക്കണം.",
            ],
          },
          {
            heading: "Composite index: columns-ന്റെ ക്രമമാണ് തീരുമാനിക്കുന്നത്",
            body: "ഒരു index-ൽ പല columns ആകാം. (user_id, created_at) ആണെങ്കിൽ കാർഡുകൾ ആദ്യം user വെച്ച് ക്രമത്തിൽ. ഒരു user-ന്റെ കാർഡുകൾ പിന്നെ തീയതി വെച്ച് ക്രമത്തിൽ. Asha-യുടെ ഏറ്റവും പുതിയ അഞ്ച് orders അടുത്തടുത്താണ്, Postgres അവ sort ചെയ്യാതെ വായിച്ചെടുക്കും.\n\nപക്ഷേ ഈ പെട്ടി വെച്ച് ഇന്നലത്തെ എല്ലാ orders-ഉം വേഗം കണ്ടെത്താൻ പറ്റില്ല. അവ എല്ലാ users-ലുമായി ചിതറിക്കിടക്കുന്നു. Index സഹായിക്കുന്നത് അതിന്റെ ആദ്യത്തെ column മുതലാണ്. ഇതിന് leftmost prefix എന്ന് പറയും.\n\nഏറ്റവും നല്ല ക്രമം ഏത്? ആദ്യം = കൊണ്ട് താരതമ്യം ചെയ്യുന്ന columns. പിന്നെ sort ചെയ്യുന്ന column. അതിനുശേഷം < അല്ലെങ്കിൽ > ഉള്ളവ. ചുരുക്കപ്പേര് ESR: Equality, Sort, Range. MongoDB documentation-ഉം ഇതേ മാർഗ്ഗനിർദേശം പഠിപ്പിക്കുന്നു.",
            table: {
              columns: ["1500-ൽ കൂടുതലുള്ള ഏറ്റവും പുതിയ 20 pending orders", "വായിച്ച blocks", "സമയം"],
              rows: [
                ["Index ഇല്ല", "7,353", "ഏകദേശം 35 ms"],
                ["(status, total, created_at)", "6,195", "ഏകദേശം 5 ms"],
                ["(status, created_at, total)", "12", "0.1 ms-ൽ താഴെ"],
              ],
            },
            code: {
              language: "sql",
              title: "Equality, sort, range",
              code: `SELECT * FROM orders
WHERE status = 'pending'     -- E: equality
  AND total > 1500           -- R: range
ORDER BY created_at DESC     -- S: sort
LIMIT 20;

CREATE INDEX orders_pending_idx
ON orders (status, created_at, total);`,
            },

            points: [
              "Total നടുവിൽ വന്നാൽ എന്താണിത്ര മോശം? അപ്പോൾ index 1500-ൽ കൂടുതലുള്ള 12,908 orders-ഉം total വെച്ചുള്ള ക്രമത്തിൽ തരും. Postgres എല്ലാം എടുത്ത് തീയതി വെച്ച് sort ചെയ്യണം, 20 എണ്ണം മാത്രം കിട്ടാൻ.",
              "അവസാനം വന്നാൽ എന്താണ് നല്ലത്? ഏറ്റവും പുതിയ തീയതിയിൽ നിന്ന് പിന്നോട്ട് index വായിക്കും. ചെറിയ total ഉള്ളവ വിട്ടുകളയും, 20 എണ്ണം കിട്ടിയാൽ തീർന്നു.",
              "പലപ്പോഴും ഒന്ന് മതി: (user_id, created_at) എന്ന index-ന് WHERE user_id = 1 എന്നതിനും ഉത്തരം പറയാം. അപ്പോൾ user_id-ക്ക് മാത്രമായി മറ്റൊന്ന് വേണ്ട.",
              "ESR നല്ലൊരു തുടക്കമാണ്, മാറ്റമില്ലാത്ത നിയമമല്ല. < അല്ലെങ്കിൽ > കഴിഞ്ഞ് വളരെ കുറച്ച് rows മാത്രമേ ബാക്കിയുള്ളൂ എങ്കിൽ ആ column sort column-ന് മുൻപ് വെക്കുക. total > 1998 വെച്ചുള്ള ടെസ്റ്റിൽ 22 orders മാത്രം ബാക്കി: total ആദ്യം വെച്ചപ്പോൾ 26 blocks, തീയതി ആദ്യം വെച്ചപ്പോൾ 257.",
            ],
          },
          {
            heading: "Covering index: ഉത്തരം കാർഡിൽ തന്നെയുണ്ട്",
            body: "സാധാരണ രണ്ട് ഘട്ടങ്ങളുണ്ട്: index-ൽ entry കണ്ടെത്തുക, പിന്നെ table-ൽ നിന്ന് row എടുക്കുക. പലപ്പോഴും രണ്ടാമത്തേതിനാണ് ചെലവ് കൂടുതൽ, കാരണം rows പല blocks-ലായി ചിതറിക്കിടക്കുന്നു.\n\nQuery-ക്ക് വേണ്ട എല്ലാ columns-ഉം index-ൽ തന്നെ ഉണ്ടെങ്കിൽ രണ്ടാമത്തെ ഘട്ടം വേണ്ട. ഇതാണ് covering index. Plan-ൽ കാണുന്നത്: Index Only Scan. INCLUDE ഉപയോഗിച്ച് ഒരു column ചേർക്കാം. അത് കൂടെ കൊണ്ടുനടക്കുന്നതേയുള്ളൂ, ക്രമത്തിലാക്കാൻ ഉപയോഗിക്കില്ല.",
            table: {
              columns: ["1,000 users-ന്റെ 10,055 orders-ന്റെ തുക", "വായിച്ച blocks", "സമയം"],
              rows: [
                ["(user_id)-യിൽ index", "5,507", "ഏകദേശം 4 ms"],
                ["(user_id) INCLUDE (total) index", "31", "ഏകദേശം 1 ms"],
              ],
            },
            code: {
              language: "sql",
              title: "Carry the total along",
              code: `CREATE INDEX orders_user_total_idx
ON orders (user_id) INCLUDE (total);

SELECT sum(total) FROM orders
WHERE user_id BETWEEN 1 AND 1000;

-- Index Only Scan using orders_user_total_idx on orders
--   Heap Fetches: 0`,
            },

            points: [
              "Heap Fetches: എത്ര തവണ Postgres-ന് പിന്നെയും table-ൽ നോക്കേണ്ടിവന്നു എന്നാണ്. ഒരുപാട് മാറ്റങ്ങൾ വന്നാൽ ഇത് കൂടും, തനിയെ നടക്കുന്ന വൃത്തിയാക്കൽ (VACUUM) വരുന്നത് വരെ.",
              "SELECT * എഴുതിയാൽ ഈ ഗുണം പോകും: index-ൽ ഇല്ലാത്ത ഒരു column ചോദിച്ചാൽ ഉടനെ Postgres-ന് വീണ്ടും table-ലേക്ക് പോകണം.",
              "ഇത് സൗജന്യമല്ല: total ചേർത്തപ്പോൾ index 9 MB-യിൽ നിന്ന് 21 MB ആയി. വളരെ കൂടുതൽ ഓടുന്ന query-ക്ക് വേണ്ടി ചെയ്യുക, എല്ലാത്തിനും വേണ്ട.",
            ],
          },
          {
            heading: "Index സഹായിക്കാത്തപ്പോൾ",
            body: "എപ്പോഴും ഒരേ ചോദ്യം ചോദിക്കുക: ക്രമത്തിലുള്ള ഈ list എനിക്കിവിടെ സഹായിക്കുമോ? List ഏത് ക്രമത്തിലാണോ, അതല്ല query ചോദിക്കുന്നതെങ്കിൽ ഉത്തരം ഇല്ല എന്നാണ്.\n\nരണ്ടാമതൊരു കാരണമുണ്ട്. Query-ക്ക് മിക്ക rows-ഉം വേണമെങ്കിൽ table തുടക്കം മുതൽ ഒടുക്കം വരെ വായിക്കുന്നതാണ് നല്ലത്. Index-നും table-നും ഇടയിൽ അങ്ങോട്ടുമിങ്ങോട്ടും നടക്കുന്നത് കൂടുതൽ ജോലിയാണ്. Postgres-ന് ഇതറിയാം, അതുകൊണ്ട് index എടുക്കില്ല. അതൊരു തെറ്റല്ല.",
            table: {
              columns: ["Query", "Index എന്തുകൊണ്ട് സഹായിക്കില്ല", "എന്ത് ചെയ്യണം"],
              rows: [
                [
                  "LOWER(email) = 'asha@example.com'",
                  "ക്രമം email വെച്ചാണ്, LOWER(email) വെച്ചല്ല",
                  "(LOWER(email))-ൽ ഒരു index",
                ],
                [
                  "email LIKE '%asha%'",
                  "തുടക്കം അറിയില്ല, അതുകൊണ്ട് ക്രമം ഉപകാരപ്പെടില്ല",
                  "Text കഷണങ്ങൾക്കുള്ള GIN index (pg_trgm)",
                ],
                [
                  "status = 'paid', എല്ലാ rows-ന്റെയും 90%",
                  "മിക്കവാറും എല്ലാ blocks-ഉം എന്തായാലും വേണം",
                  "ഒന്നും വേണ്ട. Full scan ആണ് ശരി",
                ],
                ["50 rows ഉള്ള table", "അത് ഒരൊറ്റ block ആണ്", "ഒന്നും വേണ്ട"],
                [
                  "id::text = '123' അല്ലെങ്കിൽ id = 123::numeric",
                  "ആദ്യം എല്ലാ id-യും മറ്റൊരു type ആക്കി മാറ്റണം",
                  "Column-ന്റെ അതേ type വെച്ച് താരതമ്യം ചെയ്യുക",
                ],
                [
                  "created_at::date = '2026-01-01'",
                  "ക്രമം മുഴുവൻ സമയം വെച്ചാണ്, ദിവസം വെച്ചല്ല",
                  "created_at >= '2026-01-01' AND created_at < '2026-01-02'",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "An index on the result of a function",
              code: `-- 100,000 users, index on email: about 25 ms, full scan
SELECT * FROM users WHERE LOWER(email) = 'asha@example.com';

CREATE UNIQUE INDEX users_email_lower_idx ON users (LOWER(email));

-- The same query now: less than 0.1 ms.
-- And Asha@Example.com cannot sign up a second time.`,
            },

            points: [
              "Number column-ന് '123' എന്ന text കുഴപ്പമില്ല. തുടങ്ങുന്നതിന് മുൻപ് Postgres അത് ഒരു തവണ number ആക്കും. Column തന്നെ മാറ്റേണ്ടിവരുമ്പോൾ മാത്രമാണ് index നഷ്ടപ്പെടുന്നത്.",
              "അപൂർവമായ വില: pending ആയ orders കുറവാണ്. Partial index-ൽ അവ മാത്രം: CREATE INDEX ON orders (created_at) WHERE status = 'pending'. ഞങ്ങളുടെ ടെസ്റ്റിൽ അതിന് 1.1 MB. എല്ലാ rows-നുമുള്ള status index-ന് 6.8 MB.",
            ],
          },
          {
            heading: "Index-ന്റെ ചെലവ്",
            body: "ക്ലാർക്ക് എല്ലാ കാർഡ് പെട്ടികളും പുതുക്കിവെക്കണം. ആറ് പെട്ടികളുണ്ടെങ്കിൽ പുതിയ ഒരു folder-ന് ആറ് പുതിയ കാർഡുകൾ. Order അയച്ച user അതിനായി കാത്തിരിക്കും.\n\nIndex-ലുള്ള ഒരു column മാറ്റുന്ന update-നും ചെലവുണ്ട്. എല്ലാ പെട്ടികൾക്കും സ്ഥലവും വേണം, SSD-യിലും RAM-ലും. RAM-ൽ അവ മറ്റ് ഡാറ്റയെ പുറത്താക്കും.",
            table: {
              columns: ["ഞങ്ങളുടെ ടെസ്റ്റ്: 200,000 പുതിയ orders", "സമയം"],
              rows: [
                ["Primary key മാത്രം", "ഏകദേശം 0.25 സെക്കൻഡ്"],
                ["Primary key-യും വേറെ അഞ്ച് indexes-ഉം", "ഏകദേശം 1.4 സെക്കൻഡ്"],
              ],
            },
            points: [
              "ഉപയോഗമില്ലാത്തവ കണ്ടെത്തുക: SELECT indexrelname, idx_scan FROM pg_stat_user_indexes ഓരോ index-ഉം എത്ര തവണ ഉപയോഗിച്ചു എന്ന് കാണിക്കും. പക്ഷേ നീണ്ട കാലം നോക്കണം. വർഷാവസാന report വർഷത്തിൽ ഒരിക്കലേ ഓടൂ.",
              "ഓടിക്കൊണ്ടിരിക്കുന്ന system-ൽ ഉണ്ടാക്കുമ്പോൾ: സാധാരണ CREATE INDEX മറ്റുള്ളവരെ വായിക്കാൻ അനുവദിക്കും, പക്ഷേ തീരുന്നത് വരെ ആ table-ലേക്കുള്ള എല്ലാ writes-ഉം നിർത്തും. CREATE INDEX CONCURRENTLY നിർത്തില്ല. Migrations-ന്റെ പാഠത്തിൽ ഇത് കാണാം.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "വലിയ table-ന്റെ ഒരു ചെറിയ ഭാഗം മാത്രമാണോ query-ക്ക് വേണ്ടത്?",
            ifYes: "Index സഹായിക്കാം. WHERE-ലും ORDER BY-യിലുമുള്ള columns-ന് ഉണ്ടാക്കുക.",
            ifNo: "Full scan ആയിരിക്കും ശരി. കുറച്ച് rows ചോദിക്കുക, അല്ലെങ്കിൽ ഫലം മുൻകൂട്ടി കണക്കാക്കുക.",
          },
          {
            question: "Column-ന് ചുറ്റും എന്തെങ്കിലുമുണ്ടോ: function, കണക്ക്, മറ്റൊരു type?",
            ifYes:
              "സാധാരണ index ഉപയോഗിക്കില്ല. നിബന്ധന മാറ്റി എഴുതുക, അല്ലെങ്കിൽ function-ന് index ഉണ്ടാക്കുക.",
            ifNo: "നല്ലത്. ഇനി columns-ന്റെ ക്രമം നോക്കുക.",
          },
          {
            question: "Query-യിൽ =, sort, < അല്ലെങ്കിൽ > എന്നിവ ഒരുമിച്ചുണ്ടോ?",
            ifYes: "ഒരു composite index: ആദ്യം equality, പിന്നെ sort, അതിനുശേഷം range.",
            ifNo: "പലപ്പോഴും ഒരു column-ലെ index മതി.",
          },
          {
            question: "ഈ column-ൽ തുടങ്ങുന്ന ഒരു index ഇപ്പോഴേ ഉണ്ടോ?",
            ifYes: "അത് ഉപയോഗിക്കുക, അല്ലെങ്കിൽ അതിൽ ഒരു column കൂടി ചേർക്കുക. രണ്ടാമതൊന്ന് വേണ്ട.",
            ifNo: "പുതിയത് ഉണ്ടാക്കുക, ഉപയോഗിക്കുന്നുണ്ടോ എന്ന് EXPLAIN കൊണ്ട് നോക്കുക.",
          },
        ],
        howItWorks: [
          "നിങ്ങളുടെ query എത്തുന്നു, ഉദാഹരണത്തിന് WHERE user_id = 1.",
          "Postgres ഊഹിക്കുന്നു: ഇത് എത്ര rows വരും, ഏത് വഴിക്കാണ് ജോലി കുറവ്?",
          "B-tree-യുടെ ഏറ്റവും മുകളിലെ block-ൽ തുടങ്ങി ശരിയായ വഴിയിലൂടെ താഴേക്ക്.",
          "ഏറ്റവും താഴത്തെ നിലയിൽ entries കണ്ടെത്തുന്നു, അടുത്തടുത്ത്, ക്രമത്തിൽ.",
          "ഓരോ entry-യിലും ഒരു row-യുടെ address ഉണ്ട്. Postgres table-ൽ നിന്ന് ആ blocks എടുക്കുന്നു.",
          "വേണ്ടതെല്ലാം index-ൽ തന്നെ ഉണ്ടെങ്കിൽ ഈ അവസാനത്തെ ഘട്ടം ഒഴിവാക്കാം.",
        ],
        wordsToKnow: [
          { term: "Index", plain: "ഓരോ വിലയും table-ൽ എവിടെയാണെന്ന് പറയുന്ന, ക്രമത്തിലുള്ള ഒരു list." },
          {
            term: "8 KB block",
            plain: "Postgres വായിക്കുന്ന ഏറ്റവും ചെറിയ കഷണം. Postgres ഇതിനെ page എന്ന് വിളിക്കും.",
          },
          { term: "Seq Scan", plain: "Table മുഴുവൻ, ഓരോ block ആയി വായിക്കുന്നത്. Full scan എന്നും പറയും." },
          {
            term: "B-tree",
            plain: "ക്രമത്തിലുള്ള entries-ന് മുകളിലെ വീതിയുള്ള tree. കുറച്ച് ചുവടിൽ ഏത് വിലയിലും എത്താം.",
          },
          { term: "Composite index", plain: "പല columns ഉള്ള index. ആദ്യത്തേത് വെച്ചാണ് ആദ്യം ക്രമം." },
          { term: "Leftmost prefix", plain: "Index സഹായിക്കുന്നത് ആദ്യത്തെ column മുതൽ, നടുവിൽ നിന്നല്ല." },
          { term: "ESR", plain: "Columns-ന്റെ ക്രമം: Equality, പിന്നെ Sort, പിന്നെ Range." },
          {
            term: "Covering index",
            plain: "Query-ക്ക് വേണ്ടതെല്ലാം ഉള്ള index. അതുകൊണ്ട് table വായിക്കേണ്ട.",
          },
          {
            term: "Heap Fetches",
            plain: "ഒരു Index Only Scan-ന് എത്ര തവണ പിന്നെയും table-ൽ നോക്കേണ്ടിവന്നു.",
          },
          { term: "Partial index", plain: "ചില rows മാത്രമുള്ള index, ഉദാഹരണത്തിന് pending orders." },
          {
            term: "EXPLAIN",
            plain: "Postgres ഒരു query എങ്ങനെ ഓടിക്കുമെന്നും index ഉപയോഗിക്കുമോ എന്നും കാണിക്കും.",
          },
        ],
        whenToUse:
          "WHERE-ലോ JOIN-ലോ ORDER BY-യിലോ പലപ്പോഴും ഉപയോഗിക്കുന്ന columns-ന് index ഉണ്ടാക്കുക, വലിയ table-ന്റെ ചെറിയൊരു ഭാഗം മാത്രം query-ക്ക് വേണ്ടപ്പോൾ.\n\nചെറിയ tables-ന് വേണ്ട, മിക്ക rows-ലും ഉള്ള ഒരു വിലയ്ക്ക് വേണ്ട, എന്നെങ്കിലും ഉപകരിച്ചേക്കാം എന്ന് കരുതിയും വേണ്ട.\n\nആദ്യം പതുക്കെയുള്ള query EXPLAIN കൊണ്ട് നോക്കുക. പിന്നെ ആ query-ക്ക് വേണ്ടി index ഉണ്ടാക്കുക, വീണ്ടും നോക്കുക.",
        complexityOrCost:
          "പത്തുലക്ഷം orders ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റിൽ full scan 7,353 blocks വായിച്ചു, ഏകദേശം 25 ms. Index ഉള്ളപ്പോൾ അതേ query 12 blocks മാത്രം വായിച്ചു, 0.1 ms-ൽ താഴെ. എല്ലാ blocks-ഉം നേരത്തെ RAM-ൽ ഉണ്ടായിരുന്നു. SSD-യിൽ നിന്ന് എടുക്കണമെങ്കിൽ വ്യത്യാസം ഇനിയും കൂടും.\n\nഇതിന്റെ ചെലവ്: 200,000 orders ചേർക്കാൻ ഒരു index ഉള്ളപ്പോൾ ഏകദേശം 0.25 സെക്കൻഡ്, ആറെണ്ണം ഉള്ളപ്പോൾ ഏകദേശം 1.4 സെക്കൻഡ്.",
        commonTrap:
          "Email-ൽ index ഉണ്ടാക്കിയിട്ട് LOWER(email) വെച്ച് തിരയുന്നത്.\n\nIndex-ന്റെ ക്രമം email വെച്ചാണ്, ഒരു function-ന്റെ ഫലം വെച്ചല്ല. Postgres-ന് അത് ഉപയോഗിക്കാൻ പറ്റില്ല, table മുഴുവൻ വായിക്കും. Error ഒന്നുമില്ല, query പതുക്കെയാണെന്ന് മാത്രം.",
        realWork: [
          {
            situation: "Login ഓരോ മാസവും കൂടുതൽ പതുക്കെയാകുന്നു",
            notice: "1,000 users ഉള്ളപ്പോൾ വേഗമായിരുന്നു. പത്തുലക്ഷം ആയപ്പോൾ ഒരു CPU core എപ്പോഴും തിരക്കിൽ.",
            think: "ഓരോ login-ഉം ഒരു email തിരയുന്നു. Index ഇല്ലെങ്കിൽ എല്ലാ users-നെയും വായിക്കണം.",
            act: "Query-ക്ക് EXPLAIN (ANALYZE, BUFFERS) ഓടിക്കുക. Seq Scan-ഉം ഒരുപാട് blocks-ഉം കണ്ടാൽ email-ൽ ഒരു unique index ഉണ്ടാക്കുക. LOWER(email) വെച്ചാണ് തിരയുന്നതെങ്കിൽ അതിൽ.",
          },
          {
            situation: "Index ഉണ്ട്, പക്ഷേ query അത് ഉപയോഗിക്കുന്നില്ല",
            notice: "EXPLAIN ഇപ്പോഴും Seq Scan കാണിക്കുന്നു.",
            think: "Column-ന് ചുറ്റും function ഉണ്ടോ? മറ്റൊരു type? അതോ query-ക്ക് മിക്ക rows-ഉം വേണോ?",
            act: "Plan-ലെ Filter എന്ന വരി നോക്കുക. lower(email), (id)::numeric പോലെ എന്തെങ്കിലും കണ്ടാൽ നിബന്ധന ശരിയാക്കുക. Query-ക്ക് ശരിക്കും table-ന്റെ പകുതി വേണമെങ്കിൽ മാറ്റേണ്ട. Postgres പറയുന്നതാണ് ശരി.",
          },
          {
            situation: "എന്റെ അവസാന orders എന്ന page വലിയ customers-ന് പതുക്കെയാണ്",
            notice: "മിക്ക users-നും വേഗം. 50,000 orders ഉള്ള ഒരു കമ്പനിക്ക് പല മടങ്ങ് പതുക്കെ.",
            think:
              "user_id-യിലെ index orders കണ്ടെത്തും, പക്ഷേ പത്തെണ്ണം കാണിക്കാൻ 50,000-ഉം sort ചെയ്യണം.",
            act: "നിങ്ങളുടെ id വെച്ചല്ല, ഒരു വലിയ customer-ന്റെ id വെച്ച് പരിശോധിക്കുക. Plan-ൽ Sort കണ്ടാൽ ആ index-ന് പകരം (user_id, created_at) ഉണ്ടാക്കുക. അപ്പോൾ ആദ്യത്തെ പത്തെണ്ണം തയ്യാറായിരിക്കും.",
          },
          {
            situation: "Product-ന്റെ പേരിൽ എവിടെയുമുള്ള ഒരു വാക്ക് users-ന് തിരയണം",
            notice: "LIKE '%lamp%' 500 products ഉള്ളപ്പോൾ കുഴപ്പമില്ല, 500,000 ആയാൽ പതുക്കെ.",
            think: "തുടക്കം അറിയില്ല, അതുകൊണ്ട് B-tree-ക്ക് സഹായിക്കാൻ പറ്റില്ല.",
            act: "ആദ്യം അളക്കുക. ഏതാനും ആയിരം products ആണെങ്കിൽ full scan-ന് കുറച്ച് ms മതി, ഒന്നും ചെയ്യേണ്ട. കൂടുതലുണ്ടെങ്കിൽ pg_trgm എന്ന extension-ഉള്ള GIN index, അല്ലെങ്കിൽ Postgres-ന്റെ full-text search.",
          },
          {
            situation: "പഴയ users-നെ delete ചെയ്യാൻ വളരെ സമയം എടുക്കുന്നു",
            notice: "User-നെ id വെച്ചാണ് കണ്ടെത്തുന്നത്, എന്നിട്ടും ഓരോ DELETE-നും 25 ms-ഉം അതിലധികവും.",
            think:
              "orders.user_id ചൂണ്ടുന്നത് users-ലേക്കാണ്. ഒരു user-നെ കളയുന്നതിന് മുൻപ്, ഒരു order-നും ആ user വേണ്ടെന്ന് Postgres ഉറപ്പാക്കും. Index ഇല്ലെങ്കിൽ അതിനായി എല്ലാ orders-ഉം വായിക്കും.",
            act: "BEGIN-നും ROLLBACK-നും ഇടയിൽ EXPLAIN ANALYZE ഓടിച്ചാൽ Trigger for constraint എന്ന പേരിൽ ആ സമയം കാണാം. orders.user_id-യിൽ index ഉണ്ടാക്കുക. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരു delete 25 ms-ൽ നിന്ന് ഏകദേശം 0.1 ms ആയി.",
          },
          {
            situation: "രാത്രിയിലെ import-ന് ഓരോ ദിവസവും കൂടുതൽ സമയം വേണം",
            notice: "Table-ന് പതിനൊന്ന് indexes ഉണ്ട്. എന്തിനാണെന്ന് ആർക്കും അറിയില്ല.",
            think: "ഓരോ പുതിയ row-ഉം പതിനൊന്നിലും ചേർക്കണം.",
            act: "pg_stat_user_indexes-ലെ idx_scan നോക്കുക, database-ന്റെ വായിക്കാൻ മാത്രമുള്ള പകർപ്പുകളിലും. മാസങ്ങളായി ആരും ഉപയോഗിക്കാത്തവ കളയുക. UNIQUE നിയമമോ primary key-യോ കാക്കുന്ന ഒന്ന് ഒരിക്കലും കളയരുത്.",
          },
        ],
        realWorldUse:
          "ഈ site, SkillForge, നിങ്ങളുടെ study sessions ഒരു table-ൽ സൂക്ഷിക്കുന്നു. അവസാനത്തെ sessions കാണിക്കുന്ന page ചോദിക്കുന്നത്: ഈ user-ന്റെ എല്ലാ sessions-ഉം, പുതിയത് ആദ്യം.\n\nകൃത്യം ഈ ചോദ്യത്തിന് (user_id, started_at)-ൽ ഒരു index ഉണ്ട്. ആദ്യം user, കാരണം അത് = കൊണ്ടാണ് താരതമ്യം. പിന്നെ സമയം, കാരണം list അത് വെച്ചാണ് ക്രമം. ഏറ്റവും പുതിയവ അടുത്തടുത്താണ്, ഒന്നും sort ചെയ്യേണ്ട.\n\ntopic_id-യിലും ഒരു index ഉണ്ട്. ഈ column topics table-ലേക്ക് ചൂണ്ടുന്നു, അത്തരം column-ന് Postgres തനിയെ index ഉണ്ടാക്കില്ല.\n\nമൂന്നാമത്തേത് ചെറുതും സമർത്ഥവുമാണ്. user_id-യിലെ ഒരു unique index, കൂടെ WHERE ended_at IS NULL. അതുകൊണ്ട് അതിൽ ഇപ്പോഴും ഓടുന്ന sessions മാത്രം. ഒരാൾക്കും ഒരേസമയം രണ്ട് timers ഓടുന്നില്ലെന്ന് അങ്ങനെ database തന്നെ ഉറപ്പാക്കുന്നു.\n\nനിങ്ങൾ എഴുതുന്ന note-ന് index ഇല്ല. ഒരു query-യും അത് തിരയുന്നില്ല, അതുകൊണ്ട് index ഒരു ചെലവ് മാത്രമാകും.",
        edgeCases: [
          "നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ വേഗം: 50 rows മാത്രമെങ്കിൽ index ഉണ്ടെങ്കിലും Postgres table മുഴുവൻ വായിക്കും. Index കേടാണെന്ന് നിങ്ങൾ കരുതും. പരിഹാരം: യഥാർത്ഥ system-ലുള്ളത്ര rows വെച്ച് പരിശോധിക്കുക. generate_series പത്തുലക്ഷം rows സെക്കൻഡുകൾക്കുള്ളിൽ ഉണ്ടാക്കും.",
          "Page 25,000: LIMIT 20 OFFSET 500000 എന്നത് 500,000 entries നടന്നുതീർത്ത് കളയും. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഏകദേശം 60 ms. പരിഹാരം: അവസാനം കാണിച്ച id ഓർത്തുവെച്ച് WHERE id > 500000 ORDER BY id LIMIT 20 എന്ന് എഴുതുക. അതിന് 0.1 ms-ൽ താഴെ മതിയായി.",
          "ഒരു address, രണ്ട് accounts: email-ലെ UNIQUE നിയമത്തിന് Asha@x.com-ഉം asha@x.com-ഉം രണ്ട് വ്യത്യസ്ത വിലകളാണ്. പരിഹാരം: LOWER(email)-ൽ ഒരു unique index.",
          "തെറ്റായ പകുതി: (user_id, created_at)-ൽ index ഉണ്ട്, നിങ്ങൾ തിരയുന്നത് created_at വെച്ച് മാത്രം. ഞങ്ങളുടെ ടെസ്റ്റിൽ Postgres table മുഴുവൻ വായിച്ചു. പരിഹാരം: ഈ query പ്രധാനമാണെങ്കിൽ created_at-ന് വേറെ ഒരു index.",
        ],
        seniorEdgeCases: [
          "Index ഉപയോഗിക്കാത്ത LIKE 'asha%': തുടക്കം അറിയാം, എന്നിട്ടും ഞങ്ങൾ കണ്ടത് full scan. കാരണം ഭാഷയുടെ ക്രമനിയമമാണ്. പല databases-ലും, ഉദാഹരണത്തിന് en_US ഉള്ളവയിൽ, LIKE-ന് സാധാരണ index ഉപയോഗിക്കാൻ പറ്റില്ല. text_pattern_ops ഉള്ള index-ന് പറ്റും.",
          "Postgres 18-ലെ skip scan: (status, user_id) എന്ന index-ന് ഇപ്പോൾ ചിലപ്പോൾ WHERE user_id = 1 എന്നതിനും ഉത്തരം പറയാം. Postgres ഒരു status-ൽ നിന്ന് അടുത്തതിലേക്ക് ചാടും. ആദ്യത്തെ column-ൽ വ്യത്യസ്ത വിലകൾ കുറവാണെങ്കിൽ മാത്രമേ ഗുണമുള്ളൂ. ഞങ്ങൾക്ക് മൂന്നെണ്ണം ഉണ്ടായിരുന്നു, നാല് തവണ തിരയേണ്ടിവന്നു. ഇത് കണക്കാക്കി design ചെയ്യരുത്.",
          "Table വായിക്കുന്ന Index Only Scan: ഒരു row നിങ്ങൾക്ക് കാണാൻ പറ്റുമോ എന്ന് index-ന് അറിയില്ല. ഏത് blocks-ലാണ് പഴയ, പൂർത്തിയായ rows മാത്രമുള്ളതെന്ന് പറയുന്ന ഒരു ചെറിയ map Postgres നോക്കും. ഒരു block ഇപ്പോൾ മാറിയതാണെങ്കിൽ table-ൽ തന്നെ നോക്കണം. അതുകൊണ്ട് ഒരുപാട് updates ഉള്ള tables-ൽ ഇത് പതുക്കെയാകും.",
          "ക്രമമില്ലാത്ത ids: uuid v4 ആണെങ്കിൽ ഓരോ പുതിയ entry-യുടെയും സ്ഥാനം index-ൽ എവിടെയെങ്കിലുമാകും. വലിയ tables-ൽ അതിന് ഒരുപാട് blocks RAM-ൽ വേണം. Postgres 18-ൽ പുതിയതായി വന്ന uuidv7() അല്ലെങ്കിൽ എണ്ണിവരുന്ന നമ്പറുകൾ ആണെങ്കിൽ പുതിയവ അവസാനത്തിലേക്ക് പോകും.",
          "Index തൊടാത്ത updates: index-ലുള്ള ഒരു column-ഉം മാറുന്നില്ല, അതേ block-ൽ സ്ഥലവുമുണ്ട് എങ്കിൽ Postgres indexes തൊടുകയേയില്ല. ഇതിന് HOT update എന്ന് പറയും. updated_at പോലെ എപ്പോഴും മാറുന്ന column-ൽ index ഇട്ടാൽ ഈ ഗുണം പോകും.",
        ],
        fadedCode: {
          title: "Columns-ന്റെ ശരിയായ ക്രമം",
          prompt:
            "Query പറയുന്നത്: WHERE user_id = 1 AND total > 500 ORDER BY created_at DESC LIMIT 10. ഏത് index ആണ് ഏറ്റവും യോജിക്കുന്നത്?",
          codeBefore: `CREATE INDEX orders_fast_idx
ON orders `,
          codeAfter: `;`,
          options: [
            {
              label: "(user_id, created_at, total)",
              isCorrect: true,
              feedback:
                "Equality, sort, range. ഈ user-ന്റെ entries തീയതി വെച്ച് ക്രമത്തിലാണ്, ചെറിയ totals വിട്ടുകളയും.",
            },
            {
              label: "(user_id, total, created_at)",
              isCorrect: false,
              feedback: "Entries കിട്ടുന്നത് total വെച്ചുള്ള ക്രമത്തിൽ. എല്ലാം വീണ്ടും തീയതി വെച്ച് sort ചെയ്യണം.",
            },
            {
              label: "(created_at, user_id, total)",
              isCorrect: false,
              feedback: "ഈ user-ന്റെ entries index മുഴുവനും ചിതറിക്കിടക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "WHERE LOWER(email) = 'asha@example.com' പതുക്കെയാണ്. Email-ൽ index ഉണ്ട്.",
            choices: ["More RAM", "An index on (LOWER(email))", "A second index on email"],
            answer: "An index on (LOWER(email))",
            why: "നിങ്ങൾ തിരയുന്നത് എന്താണോ, അതേ കാര്യം വെച്ചാകണം index-ന്റെ ക്രമം.",
          },
          {
            scenario:
              "എല്ലാ orders-ന്റെയും 90% paid ആണ്. അവയ്ക്ക് Postgres status-ലെ index ഉപയോഗിക്കുന്നില്ല.",
            choices: ["This is right", "The index is broken", "Create the index again"],
            answer: "This is right",
            why: "മിക്കവാറും എല്ലാ blocks-ഉം വേണം. Table തുടക്കം മുതൽ ഒടുക്കം വരെ വായിക്കുന്നതാണ് കുറഞ്ഞ ജോലി.",
          },
          {
            scenario: "പേരിന്റെ നടുവിലുള്ള ഒരു വാക്ക് users തിരയുന്നു: LIKE '%lamp%'.",
            choices: ["A B-tree on name", "A UNIQUE index", "A GIN index with pg_trgm"],
            answer: "A GIN index with pg_trgm",
            why: "Text എങ്ങനെ തുടങ്ങുന്നു എന്നറിഞ്ഞാൽ മാത്രമേ ക്രമത്തിലുള്ള list സഹായിക്കൂ.",
          },
          {
            scenario: "(user_id, created_at)-ൽ index ഉണ്ട്. ഏത് query-ക്കാണ് അത് നന്നായി ഉപയോഗിക്കാൻ പറ്റുക?",
            choices: [
              "WHERE created_at > '2026-06-01'",
              "WHERE user_id = 7 ORDER BY created_at",
              "WHERE total > 100",
            ],
            answer: "WHERE user_id = 7 ORDER BY created_at",
            why: "അത് ആദ്യത്തെ column-ൽ തുടങ്ങുന്നു, ഈ user-ന്റെ തീയതികൾ ഇപ്പോഴേ ക്രമത്തിലാണ്.",
          },
          {
            scenario: "ഒരു table-ലേക്ക് സെക്കൻഡിൽ ആയിരക്കണക്കിന് പുതിയ rows വരുന്നു, വായിക്കുന്നത് വളരെ അപൂർവം.",
            choices: [
              "As few indexes as possible",
              "An index on every column",
              "Only covering indexes",
            ],
            answer: "As few indexes as possible",
            why: "ഓരോ പുതിയ row-നും എല്ലാ index-ഉം മാറ്റണം.",
          },
          {
            scenario: "Plan-ൽ Index Only Scan, Heap Fetches: 0. എന്താണ് അർത്ഥം?",
            choices: ["No rows were found", "The index is empty", "The table was not read"],
            answer: "The table was not read",
            why: "Query-ക്ക് വേണ്ടതെല്ലാം index-ൽ ഉണ്ടായിരുന്നു.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Index എന്താണ്, അത് query വേഗത്തിലാക്കുന്നത് എന്തുകൊണ്ട്?",
            "B-tree എങ്ങനെ പ്രവർത്തിക്കുന്നു?",
            "Composite index-ൽ columns ഏത് ക്രമത്തിൽ വെക്കും?",
            "Covering index എന്താണ്?",
            "Index ഉണ്ട്, എന്നിട്ടും Postgres Seq Scan ചെയ്യുന്നു. എന്തുകൊണ്ട്?",
            "എല്ലാ column-ലും index ഇടാത്തത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "Index എങ്ങനെയാണ് query വേഗത്തിലാക്കുന്നത്?",
              sampleAnswer:
                "ഒന്നോ അതിലധികമോ columns-ന്റെ ക്രമത്തിലുള്ള ഒരു പകർപ്പാണ് index, ഓരോ row-യുടെയും address സഹിതം. Postgres അത് B-tree ആയി ഉണ്ടാക്കും. മുകളിലെ block-ൽ നിന്ന് ഓരോ ചുവടിലും ഒരു നില താഴേക്ക്, ഓരോ block-ലും നൂറുകണക്കിന് വഴികൾ. അതുകൊണ്ട് ദശലക്ഷക്കണക്കിന് rows-ന് മൂന്നോ നാലോ ചുവട് മതി.\n\nഅതില്ലെങ്കിൽ table മുഴുവൻ വായിക്കണം. പത്തുലക്ഷം rows ഉള്ള ഒരു ടെസ്റ്റിൽ index ഇല്ലാതെ 7,353 blocks, index ഉള്ളപ്പോൾ 12.",
            },
            {
              question: "Composite index-ൽ columns-ന്റെ ക്രമം എങ്ങനെ തീരുമാനിക്കും?",
              sampleAnswer:
                "ആദ്യം = ഉള്ള columns, പിന്നെ ORDER BY-യിലെ column, അതിനുശേഷം < അല്ലെങ്കിൽ > ഉള്ളവ. അപ്പോൾ ചേരുന്ന entries എല്ലാം അടുത്തടുത്ത്, ശരിയായ ക്രമത്തിൽ. LIMIT-ന് നേരത്തെ നിർത്താം.\n\nIndex സഹായിക്കുന്നത് ആദ്യത്തെ column മുതലാണെന്നും ഓർക്കും. user_id, created_at എന്ന index user_id മാത്രമുള്ള query-ക്കും നല്ലതാണ്, created_at മാത്രമുള്ളതിന് അല്ല. അതിനുശേഷം EXPLAIN കൊണ്ട് plan നോക്കും.",
            },
            {
              question: "Covering index എന്താണ്, എപ്പോഴാണ് അത് ഗുണമുള്ളത്?",
              sampleAnswer:
                "ഒരു query-ക്ക് വേണ്ട എല്ലാ columns-ഉം അതിലുണ്ട്, അതുകൊണ്ട് Postgres-ന് table വായിക്കേണ്ട. Plan-ൽ Index Only Scan എന്ന് കാണും. Postgres-ൽ INCLUDE ഉപയോഗിച്ച് കൂടുതൽ columns ചേർക്കാം.\n\nവളരെ കൂടുതൽ ഓടുന്ന, table-ൽ ചിതറിക്കിടക്കുന്ന ഒരുപാട് rows വായിക്കുന്ന query-ക്കാണ് ഗുണം. ചെലവ്: index വലുതാകും. ഒരുപാട് updates ഉള്ള table-ൽ സഹായം കുറയും, കാരണം Postgres-ന് പലപ്പോഴും table വീണ്ടും നോക്കേണ്ടിവരും.",
            },
            {
              question: "Postgres എന്റെ index ഉപയോഗിക്കാത്തത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "പലപ്പോഴും നിബന്ധന ചേരുന്നില്ല: column-ന് ചുറ്റും function, തുടക്കത്തിൽ percent അടയാളമുള്ള LIKE, മറ്റൊരു type, അല്ലെങ്കിൽ index-ലെ ആദ്യത്തേതല്ലാത്ത column.\n\nഅല്ലെങ്കിൽ index കൊണ്ട് ഗുണമില്ല: table വളരെ ചെറുതാണ്, അല്ലെങ്കിൽ query-ക്ക് rows-ന്റെ വലിയൊരു ഭാഗം വേണം. അപ്പോൾ full scan ആണ് നല്ല plan. ചിലപ്പോൾ statistics പഴയതാണ്, ANALYZE സഹായിക്കും. എന്തെങ്കിലും മാറ്റുന്നതിന് മുൻപ് ഞാൻ EXPLAIN നോക്കും.",
            },
            {
              question: "ഒരു index-ന്റെ ചെലവ് എന്താണ്?",
              sampleAnswer:
                "ഓരോ INSERT-ഉം എല്ലാ index-ലും എഴുതണം. Index-ലുള്ള column മാറ്റുന്ന update-ഉം അങ്ങനെതന്നെ. എന്റെ ടെസ്റ്റിൽ ആറ് indexes ഒരു വലിയ insert-നെ ഏകദേശം ആറ് മടങ്ങ് പതുക്കെയാക്കി. Disk-ലും RAM-ലും സ്ഥലവും വേണം.\n\nഅതുകൊണ്ട് യഥാർത്ഥ queries-ന് വേണ്ടി മാത്രം ഉണ്ടാക്കും, ആരും ഉപയോഗിക്കാത്തവ ഇടയ്ക്കിടെ തിരയും.",
            },
          ],
        },
        quiz: {
          question:
            "(user_id, created_at)-ൽ ഒരു index ഉണ്ട്. ഏത് query-ക്കാണ് അത് നന്നായി ഉപയോഗിക്കാൻ പറ്റാത്തത്?",
          options: [
            {
              label: "WHERE user_id = 1",
              isCorrect: false,
              feedback: "ഇത് നന്നായി പറ്റും. user_id ആണ് ആദ്യത്തെ column.",
            },
            {
              label: "WHERE user_id = 1 ORDER BY created_at DESC",
              isCorrect: false,
              feedback: "ഇതാണ് ഏറ്റവും നല്ല സാഹചര്യം. ഈ user-ന്റെ തീയതികൾ ഇപ്പോഴേ ക്രമത്തിലാണ്.",
            },
            {
              label: "WHERE created_at > '2026-06-01'",
              isCorrect: true,
              feedback:
                "ശരി. തീയതികൾ ക്രമത്തിലുള്ളത് ഓരോ user-നുള്ളിലും മാത്രം, അതുകൊണ്ട് അവ index-ൽ ചിതറിക്കിടക്കുന്നു.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How Postgres finds 9 orders in a million",
    goal: "See how much must be read without an index, follow the steps down the tree, and learn why the order of columns matters and when an index stays unused.",
    durationSeconds: 54,
    steps: [
      {
        sceneId: "index-full-scan",
        label: "1 · Full scan",
        badge: "Where are Asha's orders?",
        caption:
          "Asha has 9 orders in a table with one million. Without an index, Postgres must read all 7,353 blocks to find them.",
        mlCaption:
          "പത്തുലക്ഷം orders ഉള്ള table-ൽ Asha-യ്ക്ക് 9 orders. Index ഇല്ലെങ്കിൽ അവ കണ്ടെത്താൻ Postgres 7,353 blocks-ഉം വായിക്കണം.",
        durationMs: 10000,
        predict: {
          prompt: "Now there is a sorted index on user_id. How many blocks will Postgres read?",
          options: [
            {
              label: "About half of them",
              isCorrect: false,
              feedback: "Much less. A sorted list lets you skip almost everything. Press Next.",
            },
            {
              label: "About a dozen",
              isCorrect: true,
              feedback: "A few in the index, and one for each order.",
            },
          ],
        },
      },
      {
        sceneId: "index-tree-walk",
        label: "2 · B-tree",
        badge: "How does the index find them?",
        caption:
          "The index is a sorted tree. Three steps lead down to Asha's entries. They say where her 9 orders are: 12 blocks in all.",
        mlCaption:
          "Index ക്രമത്തിലുള്ള ഒരു tree ആണ്. മൂന്ന് ചുവടിൽ Asha-യുടെ entries-ൽ എത്തും. അവളുടെ 9 orders എവിടെയെന്ന് അവ പറയും: ആകെ 12 blocks.",
        durationMs: 11000,
      },
      {
        sceneId: "index-composite-order",
        label: "3 · Order",
        badge: "Which column comes first?",
        caption:
          "The 20 newest pending orders over 1500. Status first, then date, then total: 12 blocks. With total before the date: 6,195 blocks.",
        mlCaption:
          "1500-ൽ കൂടുതലുള്ള ഏറ്റവും പുതിയ 20 pending orders. Status, പിന്നെ തീയതി, പിന്നെ total: 12 blocks. Total തീയതിക്ക് മുൻപ് വന്നാൽ: 6,195 blocks.",
        durationMs: 11000,
        predict: {
          prompt:
            "You only need the sum of the totals, and total is also in the index. What happens?",
          options: [
            {
              label: "Postgres still reads each row in the table",
              isCorrect: false,
              feedback: "It does not need them any more. Press Next.",
            },
            {
              label: "Postgres can leave the table alone",
              isCorrect: true,
              feedback: "The whole answer is already in the index.",
            },
          ],
        },
      },
      {
        sceneId: "index-covering",
        label: "4 · Covering",
        badge: "Can we skip the table?",
        caption:
          "The total is already in the index. So Postgres adds up 10,055 orders without opening the table: 31 blocks, not 5,507.",
        mlCaption:
          "Total index-ൽ തന്നെയുണ്ട്. അതുകൊണ്ട് table തുറക്കാതെ Postgres 10,055 orders കൂട്ടും: 5,507 അല്ല, 31 blocks.",
        durationMs: 11000,
        predict: {
          prompt: "There is an index on email. You search with LOWER(email). Is it used?",
          options: [
            {
              label: "Yes, it is the same column",
              isCorrect: false,
              feedback: "The list is sorted by email, not by LOWER(email). Press Next.",
            },
            {
              label: "No, the list is sorted by something else",
              isCorrect: true,
              feedback: "Postgres would have to calculate it for every row.",
            },
          ],
        },
      },
      {
        sceneId: "index-not-used",
        label: "5 · Not used",
        badge: "When does it not help?",
        caption:
          "A function around the column, an unknown beginning, or almost all rows: here a sorted list does not help, and Postgres reads the table.",
        mlCaption:
          "Column-ന് ചുറ്റും function, അറിയാത്ത തുടക്കം, അല്ലെങ്കിൽ മിക്കവാറും എല്ലാ rows-ഉം: ഇവിടെ ക്രമത്തിലുള്ള list സഹായിക്കില്ല, Postgres table വായിക്കും.",
        durationMs: 11000,
      },
    ],
  },
};
