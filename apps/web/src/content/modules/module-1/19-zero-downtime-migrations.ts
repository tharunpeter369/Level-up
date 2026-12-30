import type { StudyCard } from "@skillforge/shared";

export const ZERO_DOWNTIME_MIGRATIONS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "zero-downtime-database-migrations-expand-and-contract-pattern-safe-indexes-backfills",
  title: "Zero-downtime DB migrations",
  category: "Type: Changing tables while people use the app",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
      label: "Postgres index vs full scan",
    },
    {
      moduleNumber: 1,
      slug: "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
      label: "Row locking",
    },
  ],
  oneLiner:
    "A migration is a change to the tables of your database. During a release, old and new code use the same tables for some minutes. So you change them in small steps that both can live with: add the new part, fill it, move over, and remove the old part last.",
  analogy:
    "In the record room of the shop, each customer folder has a line called Name. The shop wants to call it Full name. The helpers at the counter learn the new word one after another. So for a while, some ask for Name and others for Full name.\n\nIf the clerk paints over the old line, the helpers who ask for Name get nothing. So he adds a second line. From now on, everybody writes on both. In quiet moments, he fills the new line in the old folders.\n\nWhen all helpers use Full name, the old line is removed. Nobody had to wait outside.",
  whenToUse:
    "Use the slow, safe way when people use the app while you change it, and for each rename, type change or removal.\n\nFor a large table, also use it for a new index and for NOT NULL.\n\nYou do not need it for a new table, for a small app that may stop for a minute at night, or on your own computer.",
  complexityOrCost:
    "A rename needs three releases of the code and a later clean-up instead of one release, and for some days you have two columns.\n\nIn return, no user sees an error, and until the old column is removed you can always go back one version. Only the very first code stops fitting earlier: when the new column gets NOT NULL, or when the old one is no longer written.",
  commonTrap:
    "Thinking that a quick ALTER TABLE is always harmless.\n\nThe change itself takes a millisecond. But if it has to wait for a long query, all others must wait behind it.",
  guide: {
    whatIsIt:
      "Your app usually runs on several servers, but they all share one database. The tables live there. A migration is a script that changes them, for example with ALTER TABLE.\n\nA new version of the app is not everywhere at once. The servers are replaced one after another. This is called a rolling deploy. For some minutes, old code and new code ask the same database.\n\nThe database has only one set of tables at a time. So these tables must fit both versions.\n\nThe safe way is called expand and contract. First you add something new, which hurts nobody. At the end you remove the old part, when nobody uses it. In between, both exist.",
    whyItMatters:
      "Imagine that you rename a column at noon. The command is done in a millisecond. But three old servers are still running and ask for the old name. Until they are replaced, each of their requests fails.\n\nThe second danger is waiting. Some commands need a table for themselves. While they wait or work, no order can be saved. For the user, the shop is down.\n\nBoth problems do not show up on your computer, because there is one server, little data and no traffic. That is why you must know them before.",
    analogyTable: {
      columns: ["In the record room", "In your system", "What it does"],
      rows: [
        ["The helpers at the counter", "App servers", "Ask for data and send changes"],
        ["The clerk", "The database program", "Fetches and changes folders"],
        ["A line on each folder", "Column", "Holds one fact"],
        ["Adding a second line", "Expand", "New and old exist side by side"],
        ["Filling the line in old folders", "Backfill", "Gives old rows the new value"],
        ["Removing the old line", "Contract", "The last step, when nobody needs it"],
        [
          "The sign: this cupboard is closed for a moment",
          "Table lock",
          "Others must wait until the change is done",
        ],
      ],
    },
    sections: [
      {
        heading: "Why old and new code run together",
        body: "In a rolling deploy, one server gets the new version while the others go on working. So users notice nothing. But for that time, two versions of your code are alive.\n\nThis is also true when you go back. If the new version has a bug, you start the old one again. Then the old code meets the tables that you have already changed.\n\nSo ask before each change: can the code that is running now live with it? And can the old code live with it, if we must go back?",
        code: {
          language: "sql",
          title: "A rename breaks every old server",
          code: `-- The quick way. It takes about a millisecond, and then:
ALTER TABLE users RENAME COLUMN name TO full_name;

-- An old server is still running and asks:
SELECT name FROM users WHERE id = 1;
-- ERROR: column "name" does not exist`,
        },
        table: {
          columns: ["Change", "What happens to the old code", "Safe in one step?"],
          rows: [
            ["Add a column that may be empty", "Does not notice it", "Yes"],
            [
              "Add a column with NOT NULL and no default value",
              "On a table with rows, the command itself fails. On an empty table, the inserts of the old code fail",
              "No",
            ],
            ["Rename a column", "Asks for a name that is gone", "No"],
            ["Remove a column", "Fails if it still uses it", "Only when no code uses it"],
            ["Add a table", "Does not notice it", "Yes"],
          ],
        },
        points: [
          "MongoDB has no ALTER TABLE, but the problem is the same. Old documents have name, new ones have fullName, and the code must be able to read both for a while.",
        ],
      },
      {
        heading: "Expand and contract: rename a column in six steps",
        body: "We want users.name to become users.full_name. Each step is small, and after each step the app works. You can stop for a day between two steps.\n\nThe order matters most at step 3. Start to fill old rows only when every server writes both columns. Otherwise an old server changes only name, and full_name keeps the old value.",
        numbered: true,
        points: [
          "Expand: add the column full_name. It may be empty.",
          "Release code that writes both columns and still reads name. Wait until no old server is left.",
          "Backfill: copy name to full_name in all old rows, a few thousand at a time. Then check that both are equal everywhere.",
          "Release code that reads full_name. It still writes both, so you can go back.",
          "Allow name to be empty, then release code that no longer uses name.",
          "Contract: in a later release, remove the column name.",
        ],
        code: {
          language: "sql",
          title: "The SQL parts of the six steps",
          code: `-- Step 1. The new column is empty. Old code does not notice it.
SET lock_timeout = '2s';
ALTER TABLE users ADD COLUMN full_name text;

-- Step 2. The new code writes both columns, here for a new name.
UPDATE users SET name = 'Asha K', full_name = 'Asha K' WHERE id = 1;

-- Step 3. After the backfill, this count must be 0.
SELECT count(*) FROM users WHERE full_name IS DISTINCT FROM name;

-- Before step 5. New code will not fill the old column any more.
ALTER TABLE users ALTER COLUMN name DROP NOT NULL;

-- Step 6. In a later release, when no code uses the old column.
ALTER TABLE users DROP COLUMN name;`,
        },
      },
      {
        heading: "Backfill: fill old rows in small batches",
        body: "A backfill gives old rows their new value. One UPDATE for the whole table looks easiest. But it is one long transaction. Every row that it has changed stays locked until the end.\n\nSo take a few thousand rows, save, wait a moment, and take the next ones. Each lock is short, and other work gets its turn.\n\nThe script must be able to start again. It only changes rows in which the two columns differ. That finds the empty rows, and also those that an old server changed during the release. After a crash, the next start does the rest. The Practice part shows it.",
        table: {
          columns: ["Our test on 2 million rows", "Time", "How long is a changed row locked?"],
          rows: [
            ["One UPDATE for all", "13 seconds", "Up to 13 seconds"],
            ["One batch of 5,000 rows", "About 30 ms", "About 30 ms"],
          ],
        },
        points: [
          "We stopped our script in the middle with kill -9. 30,000 rows were done. The next start did the rest.",
          "Then we ran it twice at once, while names were changed about 4,000 times. At the end, no row was different. A name that an old server had changed before the start was right too.",
          "Go forward by id: WHERE id > last one. With OFFSET, the database must walk over all earlier rows again each time.",
          "When may it run? From the moment when every server writes both columns (step 2 is complete) until step 5 begins. After that, new code no longer writes name, and the script would copy an old or empty name over the good one.",
        ],
      },
      {
        heading: "The lock queue: why a quick change can stop everything",
        body: "ALTER TABLE needs the table for itself for a moment. It takes the strongest table lock. So it must wait until all running transactions that have touched this table are finished, even a simple report.\n\nNow comes the surprise. Whoever arrives after the ALTER must wait behind it. A small SELECT would get along well with the report, but it stands in the queue behind the ALTER.\n\nThe cure is lock_timeout. It says: if I do not get the lock in 2 seconds, I give up. The queue moves on, and you try again later.",
        table: {
          columns: ["Our test with three connections", "Without a limit", "lock_timeout = 2s"],
          rows: [
            [
              "Second 0: a report starts. We held it open on purpose",
              "Open for 6 s",
              "Open for 6 s",
            ],
            ["Second 1: ALTER TABLE", "Waits 5 s", "Gives up after 2 s"],
            ["Second 2: a small SELECT", "Waits 4 s", "Waits 1 s"],
          ],
        },
        code: {
          language: "sql",
          title: "Give up early, and see who is waiting",
          code: `-- Give up after 2 seconds instead of holding up everybody.
SET lock_timeout = '2s';
ALTER TABLE users ADD COLUMN phone text;
-- If it fails: ERROR: canceling statement due to lock timeout
-- Nothing has changed. Try again a little later.

-- Who is waiting, and for whom?
SELECT pid, pg_blocking_pids(pid) AS waits_for, left(query, 60) AS query
FROM pg_stat_activity
WHERE wait_event_type = 'Lock';`,
        },
        points: [
          "Do not put many changes into one transaction. A lock is kept until COMMIT, so the first ALTER blocks the table until the last one is done.",
          "Some changes write the whole table again, for example int to bigint, or a new column with a random default. For 2 million rows, this took 8 seconds in our test, and nobody could read. A fixed default such as 'IN' took 3 ms.",
        ],
      },
      {
        heading: "Safe indexes: CREATE INDEX CONCURRENTLY",
        body: "A plain CREATE INDEX lets others read, but nobody can write until it is done. On a large table, no order can be saved for many seconds or even minutes.\n\nWith CONCURRENTLY, Postgres builds the index while reading and writing go on. It goes through the table twice and also waits for older transactions. So it takes longer, but nobody has to stop.\n\nHere the rule for lock_timeout is the other way round. The waiting is part of the plan and does not block normal reads and writes. A short limit would break off the work. So set it to 0, which means no limit.",
        table: {
          columns: [
            "Our test: an index on 2 million emails",
            "Building takes",
            "An INSERT meanwhile waits",
          ],
          rows: [
            ["CREATE INDEX", "About 3 s", "About 3 s, until the end"],
            ["CREATE INDEX CONCURRENTLY", "About 3.5 s", "Not at all"],
          ],
        },
        code: {
          language: "sql",
          title: "Build it, then check it",
          code: `-- Run these one by one, not between BEGIN and COMMIT.
SET lock_timeout = 0; -- 0 means: wait as long as needed
CREATE INDEX CONCURRENTLY orders_user_id_idx ON orders (user_id);

-- Did it work? This must return no rows.
SELECT indexrelid::regclass AS broken_index
FROM pg_index
WHERE NOT indisvalid;

-- If it is in the list, remove it and start again:
-- DROP INDEX CONCURRENTLY orders_user_id_idx;`,
        },
        points: [
          "The time depends on the column. For 2 million plain numbers such as user_id, the index was ready in less than a second.",
          "It cannot run inside a transaction. Many migration tools open one for each file, so look for the setting that turns this off.",
          "If it is broken off, an index marked INVALID stays behind. Queries do not use it, and it can still slow down writes. Remove it and start again.",
          "IF NOT EXISTS does not help here. In our test, Postgres saw the name of the broken index, skipped the work and reported success.",
        ],
      },
      {
        heading: "NOT NULL without a long stop",
        body: "NOT NULL means that a column may never be empty. When you set it directly, Postgres reads the whole table to be sure. Meanwhile nobody can read or write.\n\nThe safe way uses a check with the words NOT VALID. This means: check every new and every changed row from now on, but leave the old rows for later. Then VALIDATE checks the old rows, while others go on working.\n\nThe order is important. First the app writes the column, then the backfill, and only then the check. If the check comes first, even a harmless change to an old row fails, because its full_name is still empty.",
        numbered: true,
        points: [
          "Release code that always writes full_name.",
          "Backfill the old rows, and check that no empty one is left.",
          "Add the check with NOT VALID. This is done in a moment.",
          "Run VALIDATE CONSTRAINT. It reads the whole table, but reading and writing go on.",
          "Run SET NOT NULL. Postgres sees the finished check and does not read the table again. Then remove the check.",
        ],
        code: {
          language: "sql",
          title: "Run these one by one, each as its own transaction",
          code: `-- First: every server writes full_name, and the backfill is done.
SET lock_timeout = '2s';

-- 1. Check new and changed rows from now on. Old rows: later.
ALTER TABLE users ADD CONSTRAINT full_name_set
  CHECK (full_name IS NOT NULL) NOT VALID;

-- 2. Now check the old rows. Others can read and write meanwhile.
ALTER TABLE users VALIDATE CONSTRAINT full_name_set;

-- 3. Postgres trusts the check and does not read the table again.
ALTER TABLE users ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE users DROP CONSTRAINT full_name_set;`,
        },
        table: {
          columns: ["Our test on 2 million rows", "Time", "Must others wait?"],
          rows: [
            ["SET NOT NULL directly", "0.15 s to 2.5 s", "Yes, all of them"],
            ["Add the check with NOT VALID", "A few ms", "Only for this moment"],
            ["VALIDATE CONSTRAINT", "0.1 s to 0.2 s", "No"],
            ["SET NOT NULL after that", "About 1 ms", "Only for this moment"],
          ],
        },
      },
    ],
    thinkFirst: [
      {
        question: "Does code that is running now still use the old column or table?",
        ifYes: "Do not rename or remove it yet. Add the new one next to it.",
        ifNo: "You may remove it, in a release of its own.",
      },
      {
        question: "Does the command read or write the whole table?",
        ifYes: "Look for the way in small steps: batches, CONCURRENTLY, or NOT VALID and VALIDATE.",
        ifNo: "It is quick, but it still needs the lock. Set lock_timeout.",
      },
      {
        question: "Is a long transaction running on this table right now?",
        ifYes: "Wait for its end, or let your ALTER give up after 2 seconds and try again.",
        ifNo: "Go ahead, with lock_timeout anyway. One can start at any moment.",
      },
      {
        question: "Could you go back to the old code after this step?",
        ifYes: "Good. Go on when the numbers look right.",
        ifNo: "Wait some days before you do it, and make sure that you have a backup.",
      },
    ],
    howItWorks: [
      "Add the new column. It may be empty, so nobody notices it.",
      "Release code that writes both columns.",
      "Fill the old rows in small batches, then compare.",
      "Release code that reads the new column.",
      "Set the strict rules, such as NOT NULL, on the new column.",
      "Release code that no longer uses the old column, and remove it later.",
    ],
    wordsToKnow: [
      { term: "Migration", plain: "A script that changes the tables of a database." },
      {
        term: "Rolling deploy",
        plain: "Servers get the new version one after another, so old and new run together.",
      },
      {
        term: "Expand and contract",
        plain: "Add the new part first, remove the old part at the very end.",
      },
      { term: "Backfill", plain: "Giving old rows the value for a new column." },
      { term: "Batch", plain: "A small group of rows that is changed and saved together." },
      {
        term: "Idempotent",
        plain: "You can run it twice, and the result is the same as after one time.",
      },
      {
        term: "Table lock",
        plain: "A sign on a whole table that makes certain other commands wait.",
      },
      { term: "lock_timeout", plain: "How long a command waits for a lock before it gives up." },
      {
        term: "CONCURRENTLY",
        plain: "Build the index while others go on reading and writing.",
      },
      {
        term: "INVALID index",
        plain: "A half-built index that stays after a failure. Remove it.",
      },
      {
        term: "NOT VALID",
        plain: "Check new and changed rows from now on, old rows later.",
      },
    ],
    realWork: [
      {
        situation: "A release that renames a column is planned for today",
        notice: "The migration has one line: RENAME COLUMN.",
        think: "Old servers will still ask for the old name.",
        act: "Search the code for the old name to see who uses it. Then divide the work into the six steps. If the new name is only nicer, ask if the rename is worth it at all. You can also change the name only in your code.",
      },
      {
        situation: "During a migration, all requests hang",
        notice: "The database has little to do, but dozens of queries are waiting.",
        think: "An ALTER is waiting for a long query, and all others are waiting behind it.",
        act: "Look at pg_stat_activity with pg_blocking_pids to confirm it. Stop the waiting ALTER with pg_cancel_backend, not the whole database. Next time, set lock_timeout.",
      },
      {
        situation: "An index was created, but the query is still slow",
        notice: "EXPLAIN does not show the new index.",
        think: "Perhaps the build was broken off, and the index is INVALID.",
        act: "Ask pg_index for rows with indisvalid = false. If yours is there, remove it with DROP INDEX CONCURRENTLY and build it again without a time limit.",
      },
      {
        situation: "A backfill has to change 80 million rows",
        notice:
          "The first try with one UPDATE ran for an hour and was then stopped. All of it was lost.",
        think: "One transaction is saved completely or not at all.",
        act: "Measure one batch first. Then run batches with a short pause. Watch the response time of the app and how far copies of the database are behind, and make the pause longer if they suffer.",
      },
      {
        situation: "After a release, the old servers cannot save new users",
        notice: "The error says: null value in column country.",
        think: "The new column is NOT NULL, and the old code does not know it.",
        act: "Confirm in the log that only old servers have the error. Give the column a default value, or allow it to be empty until all servers are new.",
      },
      {
        situation: "Your table has 5,000 rows, and the app has ten users",
        notice: "Somebody asks for the full plan with six steps for a new index.",
        think: "How long does the simple command really take?",
        act: "Try it on a copy of the data. If a plain index takes a few milliseconds, use it. For a rename, the steps still matter as long as two versions run together.",
      },
    ],
    realWorldUse:
      "Think of a food app such as Swiggy at dinner time. People order all the time, so there is no quiet minute for closing the app. We do not know their exact tools, but any app like this has the problem of this lesson.\n\nSay the team wants to divide the address into street and pin code. They add two empty columns. The new code writes the old address and both new columns. A script fills the old rows during the night, in batches.\n\nThen the app starts to read the new columns. Some weeks later, the old column is removed. The person who orders dinner has noticed nothing.",
    edgeCases: [
      "The backfill started too early: one old server was still running and changed only name. So full_name kept the old value, although the backfill was done. Fix: first make sure that all servers write both columns. Then fill every row in which the two differ, not only the empty ones, and compare.",
      "The old column still says NOT NULL: the new code no longer writes name, and each insert fails. Fix: allow name to be empty before you release that code.",
      "The index that was never finished: the migration file ran inside a transaction, and Postgres refused CONCURRENTLY. Fix: put it into a file of its own and switch the transaction off for this file.",
      "Removed too soon: the column is gone, and then the new version has a bug. The old code no longer works, because it needs the column. Fix: remove it in a later release, when going back is no longer planned.",
    ],
    seniorEdgeCases: [
      "Prepared statements and SELECT *: some apps let Postgres keep a prepared query on the open connection. After a new column, SELECT * failed in our test with: cached plan must not change result type. A query that names its columns went on working. So name your columns.",
      "Postgres 18 has a shorter way to NOT NULL: ALTER TABLE users ADD CONSTRAINT full_name_nn NOT NULL full_name NOT VALID, and then VALIDATE CONSTRAINT. It worked in our test. For older versions, use the way with CHECK.",
      "Foreign keys: adding one directly checks all old rows while writing is blocked on both tables. With NOT VALID and a later VALIDATE, writing goes on. Remember the index on the pointing column.",
      "From int to bigint: a plain int ends at about 2.1 billion. Changing the type writes the whole table again under the strongest lock. For a large table, use the same six steps: a new bigint column, write both, backfill, build a unique index concurrently, set NOT NULL in the safe way, and then change over in one short transaction.",
      "Work for others: a large backfill leaves many old row versions behind and sends many changes to the copies of the database. Pauses between batches give the clean-up and the copies time to keep up.",
    ],
    codeExample: {
      language: "js",
      title: "backfill.mjs: small batches, safe to stop and start again",
      code: `import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const SIZE = 5000;

// Start it when every server writes both columns (step 2 is complete).
// Never run it once step 5 begins: name is old then and would be copied back.
let lastId = 0;
let total = 0;
while (true) {
  const { rows } = await pool.query(
    \`WITH batch AS (
       SELECT id FROM users WHERE id > $1 ORDER BY id LIMIT $2
     ), filled AS (
       UPDATE users u SET full_name = u.name
       FROM batch b
       WHERE u.id = b.id AND u.full_name IS DISTINCT FROM u.name
       RETURNING u.id
     )
     SELECT (SELECT max(id) FROM batch) AS last_id,
            (SELECT count(*) FROM filled) AS filled\`,
    [lastId, SIZE],
  );
  if (rows[0].last_id === null) break; // no more rows
  lastId = rows[0].last_id;
  total += Number(rows[0].filled);
  await new Promise((done) => setTimeout(done, 50)); // let others work
}
console.log("filled", total);
await pool.end();`,
    },
    fadedCode: {
      title: "An index on a busy table",
      prompt:
        "Customers are ordering while you build this index. Which first line lets them go on writing?",
      codeBefore: `SET lock_timeout = 0;
`,
      codeAfter: `
  ON orders (user_id);`,
      options: [
        {
          label: "CREATE INDEX orders_user_id_idx",
          isCorrect: false,
          feedback: "This works, but nobody can write to orders until it is done.",
        },
        {
          label: "BEGIN; CREATE INDEX CONCURRENTLY orders_user_id_idx",
          isCorrect: false,
          feedback: "Postgres refuses this. CONCURRENTLY cannot run inside a transaction.",
        },
        {
          label: "CREATE INDEX CONCURRENTLY orders_user_id_idx",
          isCorrect: true,
          feedback: "It takes a little longer, but reading and writing go on.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "You want to rename a column. Three servers are updated one after another.",
        choices: [
          "RENAME COLUMN at night",
          "Add a new column and move over in steps",
          "Rename first, then deploy quickly",
        ],
        answer: "Add a new column and move over in steps",
        why: "As long as an old server runs, the old name must exist.",
      },
      {
        scenario:
          "An ALTER TABLE waited for a long report, and all other queries hung. What prevents this next time?",
        choices: ["Set lock_timeout", "Add more servers", "Use CONCURRENTLY for the ALTER"],
        answer: "Set lock_timeout",
        why: "The ALTER gives up soon, and the queue behind it can move.",
      },
      {
        scenario: "After a failed CREATE INDEX CONCURRENTLY, you run it again with IF NOT EXISTS.",
        choices: [
          "The index is repaired",
          "The table is locked for ever",
          "Nothing is built, the broken one stays",
        ],
        answer: "Nothing is built, the broken one stays",
        why: "Postgres only looks at the name. Remove the INVALID index first.",
      },
      {
        scenario: "Old rows are still empty, and you add a NOT NULL check with NOT VALID.",
        choices: [
          "Changing an old row can fail",
          "Nothing happens to old rows",
          "All empty rows are deleted",
        ],
        answer: "Changing an old row can fail",
        why: "Each changed row is checked. So the backfill must come first.",
      },
      {
        scenario: "A backfill over 80 million rows was stopped after one hour.",
        choices: [
          "Use one larger UPDATE",
          "Use batches that skip finished rows",
          "Lock the table first",
        ],
        answer: "Use batches that skip finished rows",
        why: "What is saved stays saved, and the next start does the rest.",
      },
      {
        scenario: "You add a new, empty column that no code uses yet.",
        choices: [
          "Six steps are needed",
          "The app must be stopped",
          "One quick ALTER with lock_timeout",
        ],
        answer: "One quick ALTER with lock_timeout",
        why: "Old code does not notice the column. Only the short lock matters.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How do you rename a column without downtime?",
        "Why can a one-millisecond ALTER TABLE stop a whole app?",
        "How do you add an index to a table with 100 million rows?",
        "How do you add NOT NULL to a large table?",
        "How do you write a safe backfill?",
        "Can you roll back a migration?",
      ],
      qa: [
        {
          question: "Why must the tables fit two versions of the code?",
          sampleAnswer:
            "Because servers are replaced one after another. For some minutes, old and new code use the same database. And if I have to go back, the old code meets the new tables.\n\nSo each change must be harmless for the code that is running now. Adding an empty column is harmless. Renaming or removing one is not.",
        },
        {
          question: "How would you rename a column without downtime?",
          sampleAnswer:
            "With expand and contract. I add the new column. I release code that writes both. When all servers do that, I backfill the old rows in batches and compare.\n\nThen I release code that reads the new column. After that comes code that no longer uses the old one. I remove the old column in a later release. Until then, I can always go back one version.",
        },
        {
          question: "Can you roll back a migration?",
          sampleAnswer:
            "Adding a column can be undone. A removed column is gone with its data, and only a backup brings it back. So I keep each step small enough that the code can go back one version, and I remove the old part last.",
        },
        {
          question: "How do you write a backfill that is safe?",
          sampleAnswer:
            "In batches of a few thousand rows, each one its own transaction, with a short pause. So locks are short, and the database can keep up.\n\nIt only touches rows in which the old and the new column differ. So I can stop it, start it again, or run it twice. At the end, a query must show that no row is different.",
        },
        {
          question: "Why can a quick ALTER TABLE block the whole app?",
          sampleAnswer:
            "It needs the strongest lock on the table. If a long transaction is using the table, the ALTER waits. And everybody who comes later waits behind the ALTER, even simple reads.\n\nSo I set lock_timeout to about 2 seconds. If it does not get the lock, it gives up, the others go on, and I try again later.",
        },
        {
          question: "How do you add an index to a large table that is in use?",
          sampleAnswer:
            "With CREATE INDEX CONCURRENTLY, because the plain command blocks all writes. It must run outside a transaction, and I set lock_timeout to 0, because it has to wait for older transactions.\n\nAfterwards I check that the index is valid. If the build was broken off, I drop the INVALID index and start again.",
        },
        {
          question: "How do you add NOT NULL to a large table?",
          sampleAnswer:
            "First the app must always write the column. Then I backfill the old rows. Only then do I add a CHECK with NOT VALID, which is quick, and validate it, which does not block reads or writes.\n\nAt the end, SET NOT NULL is quick, because Postgres trusts the check. If I add the check before the backfill, changes to old rows fail.",
        },
      ],
    },
    quiz: {
      question:
        "A report reads the table users for 60 seconds. After 5 seconds you start ALTER TABLE users without a lock_timeout. What happens to a small SELECT on users that comes at second 10?",
      options: [
        {
          label: "It waits until the report and the ALTER are done",
          isCorrect: true,
          feedback: "Right. It stands in the queue behind the ALTER, so it waits about 50 seconds.",
        },
        {
          label: "It runs at once, because reading never waits",
          isCorrect: false,
          feedback: "Normally yes. But behind a waiting ALTER TABLE, even a read must wait.",
        },
        {
          label: "It fails with an error",
          isCorrect: false,
          feedback: "There is no error. It waits silently, and that makes it hard to find.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ആളുകൾ ആപ്പ് ഉപയോഗിക്കുമ്പോൾ tables മാറ്റുന്നത്",
        oneLiner:
          "Database-ലെ tables-ൽ വരുത്തുന്ന മാറ്റമാണ് migration. Release നടക്കുമ്പോൾ ഏതാനും മിനിറ്റ് പഴയ കോഡും പുതിയ കോഡും ഒരേ tables ഉപയോഗിക്കും. അതുകൊണ്ട് രണ്ടിനും പറ്റുന്ന ചെറിയ ചുവടുകളായി മാറ്റുക: പുതിയത് ചേർക്കുക, നിറയ്ക്കുക, അതിലേക്ക് മാറുക, പഴയത് അവസാനം കളയുക.",
        whatIsIt:
          "ആപ്പ് സാധാരണ പല servers-ൽ ഓടും, പക്ഷേ എല്ലാവർക്കും കൂടി ഒരു database. Tables അവിടെയാണ്. അവ മാറ്റുന്ന script ആണ് migration, ഉദാഹരണത്തിന് ALTER TABLE കൊണ്ട്.\n\nആപ്പിന്റെ പുതിയ version എല്ലായിടത്തും ഒരേ നിമിഷം എത്തില്ല. Servers ഓരോന്നായാണ് മാറുന്നത്. ഇതിന് rolling deploy എന്ന് പറയും. ഏതാനും മിനിറ്റ് പഴയ കോഡും പുതിയ കോഡും ഒരേ database-നോട് ചോദിക്കും.\n\nDatabase-ൽ ഒരു സമയം ഒരു കൂട്ടം tables മാത്രം. അതുകൊണ്ട് അവ രണ്ട് version-നും പറ്റണം.\n\nസുരക്ഷിതമായ വഴിയുടെ പേര് expand and contract. ആദ്യം ആർക്കും ദോഷമില്ലാത്ത പുതിയത് ചേർക്കും. ആരും ഉപയോഗിക്കാതാകുമ്പോൾ അവസാനം പഴയത് കളയും. ഇടയിൽ രണ്ടും ഉണ്ടാകും.",
        whyItMatters:
          "ഉച്ചയ്ക്ക് നിങ്ങൾ ഒരു column-ന്റെ പേര് മാറ്റുന്നു എന്ന് കരുതുക. Command ഒരു മില്ലിസെക്കൻഡിൽ തീർന്നു. പക്ഷേ മൂന്ന് പഴയ servers ഇപ്പോഴും ഓടുന്നു, പഴയ പേര് ചോദിക്കുന്നു. അവ മാറുന്നതുവരെ അവയുടെ ഓരോ request-ഉം പരാജയപ്പെടും.\n\nരണ്ടാമത്തെ അപകടം കാത്തിരിപ്പാണ്. ചില commands-ന് table മുഴുവനായി ഒറ്റയ്ക്ക് വേണം. അവ കാത്തിരിക്കുമ്പോഴോ പണിയെടുക്കുമ്പോഴോ ഒരു order-ഉം save ആകില്ല. User-ന് shop അടഞ്ഞതുപോലെ.\n\nനിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ ഈ രണ്ട് പ്രശ്നവും കാണില്ല, കാരണം അവിടെ ഒരു server, കുറച്ച് ഡാറ്റ, തിരക്കില്ല. അതുകൊണ്ടാണ് ഇത് മുൻകൂട്ടി അറിയേണ്ടത്.",
        analogy:
          "Shop-ന്റെ record room-ൽ ഓരോ customer folder-ലും Name എന്നൊരു വരിയുണ്ട്. അത് Full name എന്നാക്കണം. കൗണ്ടറിലെ സഹായികൾ പുതിയ വാക്ക് ഓരോരുത്തരായാണ് പഠിക്കുന്നത്. അതുകൊണ്ട് കുറച്ചുനേരം ചിലർ Name ചോദിക്കും, മറ്റുള്ളവർ Full name ചോദിക്കും.\n\nക്ലർക്ക് പഴയ വരി മായ്ച്ചാൽ Name ചോദിക്കുന്നവർക്ക് ഒന്നും കിട്ടില്ല. അതുകൊണ്ട് അയാൾ രണ്ടാമതൊരു വരി ചേർക്കുന്നു. ഇനി എല്ലാവരും രണ്ടിലും എഴുതും. തിരക്കില്ലാത്തപ്പോൾ അയാൾ പഴയ folders-ൽ പുതിയ വരി നിറയ്ക്കും.\n\nഎല്ലാ സഹായികളും Full name ഉപയോഗിച്ചുതുടങ്ങിയാൽ പഴയ വരി കളയും. ആർക്കും പുറത്ത് കാത്തുനിൽക്കേണ്ടിവന്നില്ല.",
        analogyTable: {
          columns: ["Record room-ൽ", "നിങ്ങളുടെ system-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["കൗണ്ടറിലെ സഹായികൾ", "App servers", "ഡാറ്റ ചോദിക്കും, മാറ്റങ്ങൾ അയക്കും"],
            ["ക്ലർക്ക്", "Database പ്രോഗ്രാം", "Folders എടുക്കും, മാറ്റും"],
            ["ഓരോ folder-ലെയും ഒരു വരി", "Column", "ഒരു വിവരം സൂക്ഷിക്കും"],
            ["രണ്ടാമതൊരു വരി ചേർക്കുന്നത്", "Expand", "പുതിയതും പഴയതും അടുത്തടുത്ത്"],
            ["പഴയ folders-ൽ ആ വരി നിറയ്ക്കുന്നത്", "Backfill", "പഴയ rows-ന് പുതിയ value കൊടുക്കും"],
            ["പഴയ വരി കളയുന്നത്", "Contract", "അവസാനത്തെ ചുവട്, ആർക്കും വേണ്ടാതാകുമ്പോൾ"],
            [
              "ഈ അലമാര അല്പനേരം അടച്ചിരിക്കുന്നു എന്ന ബോർഡ്",
              "Table lock",
              "മാറ്റം തീരുന്നതുവരെ മറ്റുള്ളവർ കാത്തിരിക്കണം",
            ],
          ],
        },
        sections: [
          {
            heading: "പഴയ കോഡും പുതിയ കോഡും ഒരുമിച്ച് ഓടുന്നത് എന്തുകൊണ്ട്",
            body: "Rolling deploy-ൽ ഒരു server-ന് പുതിയ version കിട്ടുമ്പോൾ മറ്റുള്ളവ ജോലി തുടരും. അതുകൊണ്ട് users ഒന്നും അറിയില്ല. പക്ഷേ ആ സമയം കോഡിന്റെ രണ്ട് versions ജീവനോടെയുണ്ട്.\n\nതിരിച്ചുപോകുമ്പോഴും ഇതുതന്നെ. പുതിയ version-ൽ bug ഉണ്ടെങ്കിൽ പഴയത് വീണ്ടും തുടങ്ങും. അപ്പോൾ നിങ്ങൾ മാറ്റിക്കഴിഞ്ഞ tables-ന് മുന്നിലാണ് പഴയ കോഡ്.\n\nഅതുകൊണ്ട് ഓരോ മാറ്റത്തിനും മുൻപ് ചോദിക്കുക: ഇപ്പോൾ ഓടുന്ന കോഡിന് ഇത് പറ്റുമോ? തിരിച്ചുപോകേണ്ടിവന്നാൽ പഴയ കോഡിന് പറ്റുമോ?",
            code: {
              language: "sql",
              title: "A rename breaks every old server",
              code: `-- The quick way. It takes about a millisecond, and then:
ALTER TABLE users RENAME COLUMN name TO full_name;

-- An old server is still running and asks:
SELECT name FROM users WHERE id = 1;
-- ERROR: column "name" does not exist`,
            },
            table: {
              columns: ["മാറ്റം", "പഴയ കോഡിന് എന്ത് സംഭവിക്കും", "ഒറ്റ ചുവടിൽ സുരക്ഷിതമാണോ?"],
              rows: [
                ["ഒഴിഞ്ഞിരിക്കാവുന്ന ഒരു column ചേർക്കുക", "അത് അറിയുകയേയില്ല", "അതെ"],
                [
                  "Default value ഇല്ലാതെ NOT NULL ഉള്ള column ചേർക്കുക",
                  "Rows ഉള്ള table-ൽ command തന്നെ പരാജയപ്പെടും. ഒഴിഞ്ഞ table-ൽ പഴയ കോഡിന്റെ inserts പരാജയപ്പെടും",
                  "അല്ല",
                ],
                ["Column-ന്റെ പേര് മാറ്റുക", "ഇല്ലാതായ പേര് ചോദിക്കും", "അല്ല"],
                [
                  "Column കളയുക",
                  "ഇപ്പോഴും ഉപയോഗിക്കുന്നുണ്ടെങ്കിൽ പരാജയപ്പെടും",
                  "ഒരു കോഡും ഉപയോഗിക്കാത്തപ്പോൾ മാത്രം",
                ],
                ["Table ചേർക്കുക", "അത് അറിയുകയേയില്ല", "അതെ"],
              ],
            },
            points: [
              "MongoDB-യിൽ ALTER TABLE ഇല്ല, പക്ഷേ പ്രശ്നം ഒന്നുതന്നെ. പഴയ documents-ൽ name, പുതിയവയിൽ fullName, കുറച്ചുകാലം കോഡിന് രണ്ടും വായിക്കാൻ കഴിയണം.",
            ],
          },
          {
            heading: "Expand and contract: ഒരു column-ന്റെ പേര് ആറ് ചുവടിൽ മാറ്റാം",
            body: "users.name എന്നത് users.full_name ആക്കണം. ഓരോ ചുവടും ചെറുതാണ്, ഓരോന്നിന് ശേഷവും ആപ്പ് പ്രവർത്തിക്കും. രണ്ട് ചുവടുകൾക്കിടയിൽ ഒരു ദിവസം നിർത്തിയാലും കുഴപ്പമില്ല.\n\nക്രമം ഏറ്റവും പ്രധാനം മൂന്നാമത്തെ ചുവടിലാണ്. എല്ലാ servers-ഉം രണ്ട് columns-ലും എഴുതിത്തുടങ്ങിയശേഷം മാത്രം പഴയ rows നിറയ്ക്കുക. അല്ലെങ്കിൽ ഒരു പഴയ server, name എന്ന column മാത്രം മാറ്റും, full_name-ൽ പഴയ value തന്നെ കിടക്കും.",
            numbered: true,
            points: [
              "Expand: full_name എന്ന column ചേർക്കുക. അത് ഒഴിഞ്ഞിരിക്കാം.",
              "രണ്ട് columns-ലും എഴുതുന്ന, എന്നാൽ name തന്നെ വായിക്കുന്ന കോഡ് release ചെയ്യുക. പഴയ servers ഒന്നും ബാക്കിയില്ലാതാകുന്നതുവരെ കാത്തിരിക്കുക.",
              "Backfill: എല്ലാ പഴയ rows-ലും name full_name-ലേക്ക് copy ചെയ്യുക, ഒരു സമയം ഏതാനും ആയിരം. പിന്നെ രണ്ടും എല്ലായിടത്തും ഒന്നാണെന്ന് ഉറപ്പാക്കുക.",
              "full_name വായിക്കുന്ന കോഡ് release ചെയ്യുക. അത് ഇപ്പോഴും രണ്ടിലും എഴുതും, അതുകൊണ്ട് തിരിച്ചുപോകാം.",
              "name ഒഴിഞ്ഞിരിക്കാൻ അനുവദിക്കുക, പിന്നെ name ഉപയോഗിക്കാത്ത കോഡ് release ചെയ്യുക.",
              "Contract: പിന്നീടുള്ള ഒരു release-ൽ name എന്ന column കളയുക.",
            ],
            code: {
              language: "sql",
              title: "The SQL parts of the six steps",
              code: `-- Step 1. The new column is empty. Old code does not notice it.
SET lock_timeout = '2s';
ALTER TABLE users ADD COLUMN full_name text;

-- Step 2. The new code writes both columns, here for a new name.
UPDATE users SET name = 'Asha K', full_name = 'Asha K' WHERE id = 1;

-- Step 3. After the backfill, this count must be 0.
SELECT count(*) FROM users WHERE full_name IS DISTINCT FROM name;

-- Before step 5. New code will not fill the old column any more.
ALTER TABLE users ALTER COLUMN name DROP NOT NULL;

-- Step 6. In a later release, when no code uses the old column.
ALTER TABLE users DROP COLUMN name;`,
            },
          },
          {
            heading: "Backfill: പഴയ rows ചെറിയ കൂട്ടങ്ങളായി നിറയ്ക്കുക",
            body: "പഴയ rows-ന് പുതിയ value കൊടുക്കുന്നതാണ് backfill. Table മുഴുവനും ഒരൊറ്റ UPDATE ചെയ്യുന്നതാണ് എളുപ്പമെന്ന് തോന്നും. പക്ഷേ അത് നീണ്ട ഒരു transaction ആണ്. അത് മാറ്റിയ ഓരോ row-യും അവസാനം വരെ lock ആയി കിടക്കും.\n\nഅതുകൊണ്ട് ഏതാനും ആയിരം rows എടുക്കുക, save ചെയ്യുക, അല്പം കാത്തിരിക്കുക, അടുത്തത് എടുക്കുക. ഓരോ lock-ഉം ചെറുതാണ്, മറ്റ് ജോലികൾക്കും അവസരം കിട്ടും.\n\nScript വീണ്ടും തുടങ്ങാൻ പറ്റണം. രണ്ട് columns-ഉം തമ്മിൽ വ്യത്യാസമുള്ള rows മാത്രമേ അത് മാറ്റൂ. ഒഴിഞ്ഞ rows-ഉം, release സമയത്ത് ഒരു പഴയ server മാറ്റിയ rows-ഉം അങ്ങനെ കിട്ടും. Crash ആയാൽ അടുത്ത തവണ ബാക്കി ചെയ്യും. Practice ഭാഗത്ത് അത് കാണാം.",
            table: {
              columns: ["20 ലക്ഷം rows-ൽ ഞങ്ങളുടെ ടെസ്റ്റ്", "സമയം", "മാറ്റിയ row എത്ര നേരം lock ആകും?"],
              rows: [
                ["എല്ലാത്തിനും ഒരു UPDATE", "13 സെക്കൻഡ്", "13 സെക്കൻഡ് വരെ"],
                ["5,000 rows-ന്റെ ഒരു batch", "ഏകദേശം 30 ms", "ഏകദേശം 30 ms"],
              ],
            },
            points: [
              "ഞങ്ങൾ script ഇടയ്ക്കുവെച്ച് kill -9 കൊണ്ട് നിർത്തി. 30,000 rows കഴിഞ്ഞിരുന്നു. അടുത്ത തവണ ബാക്കി ചെയ്തു.",
              "പിന്നെ ഒരേ സമയം രണ്ടെണ്ണം ഓടിച്ചു, അതിനിടയിൽ ഏകദേശം 4,000 തവണ പേരുകൾ മാറ്റി. അവസാനം ഒരു row-യിലും വ്യത്യാസമില്ലായിരുന്നു. തുടങ്ങുന്നതിന് മുൻപ് ഒരു പഴയ server മാറ്റിയ പേരും ശരിയായി.",
              "id വെച്ച് മുന്നോട്ട് പോകുക: WHERE id > അവസാനത്തേത്. OFFSET ആണെങ്കിൽ ഓരോ തവണയും database മുൻപുള്ള എല്ലാ rows-ഉം വീണ്ടും കടന്നുപോകണം.",
              "എപ്പോൾ ഓടിക്കാം? എല്ലാ servers-ഉം രണ്ട് columns-ലും എഴുതിത്തുടങ്ങിയശേഷം (ചുവട് 2 പൂർത്തിയായി), ചുവട് 5 തുടങ്ങുന്നതുവരെ മാത്രം. അതിനുശേഷം പുതിയ കോഡ് name എഴുതില്ല, അപ്പോൾ script പഴയതോ ഒഴിഞ്ഞതോ ആയ name ശരിയായ പേരിന് മുകളിൽ എഴുതും.",
            ],
          },
          {
            heading: "Lock-ന് മുന്നിലെ ക്യൂ: വേഗമുള്ള മാറ്റം എല്ലാം നിർത്തുന്നത് എങ്ങനെ",
            body: "ALTER TABLE-ന് ഒരു നിമിഷം table ഒറ്റയ്ക്ക് വേണം. ഏറ്റവും ശക്തമായ table lock ആണ് അത് എടുക്കുന്നത്. അതുകൊണ്ട് ഈ table തൊട്ട, ഇപ്പോൾ ഓടുന്ന എല്ലാ transactions-ഉം തീരണം, വെറുമൊരു report ആണെങ്കിൽ പോലും.\n\nഇനിയാണ് അത്ഭുതം. ALTER-ന് ശേഷം വരുന്നവരെല്ലാം അതിന് പിന്നിൽ കാത്തിരിക്കണം. ഒരു ചെറിയ SELECT-ന് report-നൊപ്പം ഓടാൻ പ്രശ്നമില്ല, പക്ഷേ അത് ALTER-ന് പിന്നിൽ ക്യൂവിലാണ്.\n\nപരിഹാരം lock_timeout ആണ്. അത് പറയുന്നു: 2 സെക്കൻഡിൽ lock കിട്ടിയില്ലെങ്കിൽ ഞാൻ പിന്മാറും. ക്യൂ നീങ്ങും, നിങ്ങൾ പിന്നീട് വീണ്ടും ശ്രമിക്കും.",
            table: {
              columns: ["മൂന്ന് connections ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റ്", "പരിധിയില്ലാതെ", "lock_timeout = 2s"],
              rows: [
                [
                  "സെക്കൻഡ് 0: ഒരു report തുടങ്ങുന്നു. ഞങ്ങൾ അത് മനഃപൂർവം തുറന്നുവെച്ചു",
                  "6 s തുറന്നിരിക്കുന്നു",
                  "6 s തുറന്നിരിക്കുന്നു",
                ],
                ["സെക്കൻഡ് 1: ALTER TABLE", "5 s കാത്തിരിക്കുന്നു", "2 s കഴിഞ്ഞ് പിന്മാറുന്നു"],
                ["സെക്കൻഡ് 2: ഒരു ചെറിയ SELECT", "4 s കാത്തിരിക്കുന്നു", "1 s കാത്തിരിക്കുന്നു"],
              ],
            },
            code: {
              language: "sql",
              title: "Give up early, and see who is waiting",
              code: `-- Give up after 2 seconds instead of holding up everybody.
SET lock_timeout = '2s';
ALTER TABLE users ADD COLUMN phone text;
-- If it fails: ERROR: canceling statement due to lock timeout
-- Nothing has changed. Try again a little later.

-- Who is waiting, and for whom?
SELECT pid, pg_blocking_pids(pid) AS waits_for, left(query, 60) AS query
FROM pg_stat_activity
WHERE wait_event_type = 'Lock';`,
            },
            points: [
              "ഒരു transaction-ൽ ഒരുപാട് മാറ്റങ്ങൾ ഇടരുത്. COMMIT വരെ lock പിടിച്ചുവെക്കും, അതുകൊണ്ട് അവസാനത്തെ മാറ്റം തീരുന്നതുവരെ ആദ്യത്തെ ALTER table തടയും.",
              "ചില മാറ്റങ്ങൾ table മുഴുവൻ വീണ്ടും എഴുതും, ഉദാഹരണത്തിന് int-ൽ നിന്ന് bigint, അല്ലെങ്കിൽ random default ഉള്ള പുതിയ column. 20 ലക്ഷം rows-ന് ഞങ്ങളുടെ ടെസ്റ്റിൽ 8 സെക്കൻഡ് എടുത്തു, ആർക്കും വായിക്കാൻ പറ്റിയില്ല. 'IN' പോലെ മാറാത്ത default-ന് 3 ms മതിയായി.",
            ],
          },
          {
            heading: "സുരക്ഷിതമായ indexes: CREATE INDEX CONCURRENTLY",
            body: "സാധാരണ CREATE INDEX വായന അനുവദിക്കും, പക്ഷേ തീരുന്നതുവരെ ആർക്കും എഴുതാൻ പറ്റില്ല. വലിയ table ആണെങ്കിൽ പല സെക്കൻഡുകൾ, ചിലപ്പോൾ മിനിറ്റുകൾ, ഒരു order-ഉം save ആകില്ല.\n\nCONCURRENTLY ചേർത്താൽ വായനയും എഴുത്തും തുടരുമ്പോൾ തന്നെ Postgres index ഉണ്ടാക്കും. അത് table-ലൂടെ രണ്ടുതവണ പോകും, പഴയ transactions തീരാൻ കാത്തിരിക്കുകയും ചെയ്യും. അതുകൊണ്ട് കൂടുതൽ സമയമെടുക്കും, പക്ഷേ ആരും നിൽക്കേണ്ട.\n\nഇവിടെ lock_timeout-ന്റെ നിയമം നേരെ മറിച്ചാണ്. കാത്തിരിപ്പ് പ്ലാനിന്റെ ഭാഗമാണ്, സാധാരണ വായനയെയും എഴുത്തിനെയും തടയില്ല. ചെറിയ പരിധി വെച്ചാൽ ജോലി പകുതിയിൽ നിൽക്കും. അതുകൊണ്ട് 0 വെക്കുക, അതിനർത്ഥം പരിധിയില്ല.",
            table: {
              columns: [
                "ഞങ്ങളുടെ ടെസ്റ്റ്: 20 ലക്ഷം emails-ന് ഒരു index",
                "ഉണ്ടാക്കാൻ",
                "ഇതിനിടയിൽ ഒരു INSERT കാത്തിരിക്കുന്നത്",
              ],
              rows: [
                ["CREATE INDEX", "ഏകദേശം 3 s", "ഏകദേശം 3 s, അവസാനം വരെ"],
                ["CREATE INDEX CONCURRENTLY", "ഏകദേശം 3.5 s", "ഒട്ടുമില്ല"],
              ],
            },
            code: {
              language: "sql",
              title: "Build it, then check it",
              code: `-- Run these one by one, not between BEGIN and COMMIT.
SET lock_timeout = 0; -- 0 means: wait as long as needed
CREATE INDEX CONCURRENTLY orders_user_id_idx ON orders (user_id);

-- Did it work? This must return no rows.
SELECT indexrelid::regclass AS broken_index
FROM pg_index
WHERE NOT indisvalid;

-- If it is in the list, remove it and start again:
-- DROP INDEX CONCURRENTLY orders_user_id_idx;`,
            },
            points: [
              "സമയം column അനുസരിച്ച് മാറും. user_id പോലെയുള്ള 20 ലക്ഷം സംഖ്യകൾക്ക് ഒരു സെക്കൻഡിൽ താഴെ സമയത്തിൽ index തയ്യാറായി.",
              "Transaction-നുള്ളിൽ ഇത് ഓടില്ല. പല migration tools-ഉം ഓരോ ഫയലിനും ഒരു transaction തുറക്കും, അത് ഓഫ് ചെയ്യാനുള്ള setting കണ്ടെത്തുക.",
              "പകുതിയിൽ നിന്നാൽ INVALID എന്ന അടയാളമുള്ള ഒരു index ബാക്കിയാകും. Queries അത് ഉപയോഗിക്കില്ല, എന്നാലും അത് writes പതുക്കെയാക്കാം. അത് കളഞ്ഞ് വീണ്ടും തുടങ്ങുക.",
              "IF NOT EXISTS ഇവിടെ സഹായിക്കില്ല. ഞങ്ങളുടെ ടെസ്റ്റിൽ Postgres കേടായ index-ന്റെ പേര് കണ്ട് ജോലി ഒഴിവാക്കി, വിജയിച്ചെന്ന് പറഞ്ഞു.",
            ],
          },
          {
            heading: "നീണ്ട നിർത്തലില്ലാതെ NOT NULL",
            body: "ഒരു column ഒരിക്കലും ഒഴിഞ്ഞിരിക്കരുത് എന്നാണ് NOT NULL. നേരിട്ട് വെച്ചാൽ ഉറപ്പാക്കാൻ Postgres table മുഴുവൻ വായിക്കും. ആ സമയം ആർക്കും വായിക്കാനോ എഴുതാനോ പറ്റില്ല.\n\nസുരക്ഷിതമായ വഴി NOT VALID എന്ന വാക്കുള്ള ഒരു check ആണ്. അർത്ഥം: ഇനിമുതൽ പുതിയതും മാറ്റുന്നതുമായ ഓരോ row-യും പരിശോധിക്കുക, പഴയ rows പിന്നീട്. ശേഷം VALIDATE പഴയ rows പരിശോധിക്കും, അപ്പോൾ മറ്റുള്ളവർ ജോലി തുടരും.\n\nക്രമം പ്രധാനമാണ്. ആദ്യം ആപ്പ് ആ column എഴുതണം, പിന്നെ backfill, അതിനുശേഷം മാത്രം check. Check ആദ്യം വന്നാൽ പഴയ row-യിലെ ഒരു സാധാരണ മാറ്റം പോലും പരാജയപ്പെടും, കാരണം അതിന്റെ full_name ഇപ്പോഴും ഒഴിഞ്ഞതാണ്.",
            numbered: true,
            points: [
              "എപ്പോഴും full_name എഴുതുന്ന കോഡ് release ചെയ്യുക.",
              "പഴയ rows backfill ചെയ്യുക, ഒഴിഞ്ഞത് ഒന്നും ബാക്കിയില്ലെന്ന് നോക്കുക.",
              "NOT VALID ചേർത്ത് check ഉണ്ടാക്കുക. ഒരു നിമിഷം മതി.",
              "VALIDATE CONSTRAINT ഓടിക്കുക. അത് table മുഴുവൻ വായിക്കും, പക്ഷേ വായനയും എഴുത്തും തുടരും.",
              "SET NOT NULL ഓടിക്കുക. കഴിഞ്ഞ check കണ്ട് Postgres table വീണ്ടും വായിക്കില്ല. പിന്നെ check കളയുക.",
            ],
            code: {
              language: "sql",
              title: "Run these one by one, each as its own transaction",
              code: `-- First: every server writes full_name, and the backfill is done.
SET lock_timeout = '2s';

-- 1. Check new and changed rows from now on. Old rows: later.
ALTER TABLE users ADD CONSTRAINT full_name_set
  CHECK (full_name IS NOT NULL) NOT VALID;

-- 2. Now check the old rows. Others can read and write meanwhile.
ALTER TABLE users VALIDATE CONSTRAINT full_name_set;

-- 3. Postgres trusts the check and does not read the table again.
ALTER TABLE users ALTER COLUMN full_name SET NOT NULL;
ALTER TABLE users DROP CONSTRAINT full_name_set;`,
            },
            table: {
              columns: ["20 ലക്ഷം rows-ൽ ഞങ്ങളുടെ ടെസ്റ്റ്", "സമയം", "മറ്റുള്ളവർ കാത്തിരിക്കണോ?"],
              rows: [
                ["നേരിട്ട് SET NOT NULL", "0.15 s മുതൽ 2.5 s വരെ", "വേണം, എല്ലാവരും"],
                ["NOT VALID ചേർത്ത് check", "ഏതാനും ms", "ആ നിമിഷം മാത്രം"],
                ["VALIDATE CONSTRAINT", "0.1 s മുതൽ 0.2 s വരെ", "വേണ്ട"],
                ["അതിനുശേഷം SET NOT NULL", "ഏകദേശം 1 ms", "ആ നിമിഷം മാത്രം"],
              ],
            },
          },
        ],
        thinkFirst: [
          {
            question: "ഇപ്പോൾ ഓടുന്ന ഏതെങ്കിലും കോഡ് പഴയ column-ഓ table-ഓ ഉപയോഗിക്കുന്നുണ്ടോ?",
            ifYes: "ഇപ്പോൾ പേര് മാറ്റരുത്, കളയരുത്. പുതിയത് അടുത്ത് ചേർക്കുക.",
            ifNo: "അത് കളയാം, അതിനുമാത്രമായ ഒരു release-ൽ.",
          },
          {
            question: "Command table മുഴുവൻ വായിക്കുകയോ എഴുതുകയോ ചെയ്യുമോ?",
            ifYes:
              "ചെറിയ ചുവടുകളുള്ള വഴി നോക്കുക: batches, CONCURRENTLY, അല്ലെങ്കിൽ NOT VALID-ഉം VALIDATE-ഉം.",
            ifNo: "വേഗം തീരും, എന്നാലും lock വേണം. lock_timeout വെക്കുക.",
          },
          {
            question: "ഈ table-ൽ ഇപ്പോൾ നീണ്ട ഒരു transaction ഓടുന്നുണ്ടോ?",
            ifYes: "അത് തീരാൻ കാത്തിരിക്കുക, അല്ലെങ്കിൽ ALTER 2 സെക്കൻഡിൽ പിന്മാറി വീണ്ടും ശ്രമിക്കട്ടെ.",
            ifNo: "മുന്നോട്ട് പോകാം, എന്നാലും lock_timeout വേണം. ഏത് നിമിഷവും ഒരെണ്ണം തുടങ്ങാം.",
          },
          {
            question: "ഈ ചുവടിന് ശേഷം പഴയ കോഡിലേക്ക് തിരിച്ചുപോകാൻ പറ്റുമോ?",
            ifYes: "നല്ലത്. സംഖ്യകൾ ശരിയെന്ന് കണ്ടാൽ തുടരുക.",
            ifNo: "ചെയ്യുന്നതിന് മുൻപ് കുറച്ച് ദിവസം കാത്തിരിക്കുക, backup ഉണ്ടെന്ന് ഉറപ്പാക്കുക.",
          },
        ],
        howItWorks: [
          "പുതിയ column ചേർക്കുക. ഒഴിഞ്ഞിരിക്കാം, അതുകൊണ്ട് ആരും അറിയില്ല.",
          "രണ്ട് columns-ലും എഴുതുന്ന കോഡ് release ചെയ്യുക.",
          "പഴയ rows ചെറിയ batches ആയി നിറയ്ക്കുക, പിന്നെ താരതമ്യം ചെയ്യുക.",
          "പുതിയ column വായിക്കുന്ന കോഡ് release ചെയ്യുക.",
          "NOT NULL പോലുള്ള കർശന നിയമങ്ങൾ പുതിയ column-ൽ വെക്കുക.",
          "പഴയ column ഉപയോഗിക്കാത്ത കോഡ് release ചെയ്യുക, പിന്നീട് അത് കളയുക.",
        ],
        wordsToKnow: [
          { term: "Migration", plain: "Database-ലെ tables മാറ്റുന്ന script." },
          {
            term: "Rolling deploy",
            plain: "Servers-ന് പുതിയ version ഓരോന്നായി കിട്ടും, അതുകൊണ്ട് പഴയതും പുതിയതും ഒരുമിച്ച് ഓടും.",
          },
          {
            term: "Expand and contract",
            plain: "പുതിയത് ആദ്യം ചേർക്കുക, പഴയത് ഏറ്റവും അവസാനം കളയുക.",
          },
          { term: "Backfill", plain: "പുതിയ column-ന്റെ value പഴയ rows-ന് കൊടുക്കുന്നത്." },
          { term: "Batch", plain: "ഒരുമിച്ച് മാറ്റി save ചെയ്യുന്ന rows-ന്റെ ചെറിയ കൂട്ടം." },
          {
            term: "Idempotent",
            plain: "രണ്ടുതവണ ഓടിച്ചാലും ഫലം ഒരു തവണ ഓടിച്ചതുപോലെ തന്നെ.",
          },
          {
            term: "Table lock",
            plain: "മറ്റ് ചില commands-നെ കാത്തിരിപ്പിക്കുന്ന, table മുഴുവനുമുള്ള അടയാളം.",
          },
          { term: "lock_timeout", plain: "Lock കിട്ടാൻ എത്ര നേരം കാത്തിരുന്ന ശേഷം പിന്മാറണം എന്നത്." },
          {
            term: "CONCURRENTLY",
            plain: "മറ്റുള്ളവർ വായിക്കുകയും എഴുതുകയും ചെയ്യുമ്പോൾ തന്നെ index ഉണ്ടാക്കുക.",
          },
          {
            term: "INVALID index",
            plain: "പരാജയത്തിന് ശേഷം ബാക്കിയാകുന്ന, പകുതി പണിത index. അത് കളയുക.",
          },
          {
            term: "NOT VALID",
            plain: "പുതിയതും മാറ്റുന്നതുമായ rows ഇനിമുതൽ പരിശോധിക്കുക, പഴയത് പിന്നീട്.",
          },
        ],
        realWork: [
          {
            situation: "ഒരു column-ന്റെ പേര് മാറ്റുന്ന release ഇന്ന് നടത്താൻ പ്ലാൻ ചെയ്തിരിക്കുന്നു",
            notice: "Migration-ൽ ഒരു വരി മാത്രം: RENAME COLUMN.",
            think: "പഴയ servers ഇപ്പോഴും പഴയ പേര് ചോദിക്കും.",
            act: "ആര് ഉപയോഗിക്കുന്നു എന്നറിയാൻ കോഡിൽ പഴയ പേര് തിരയുക. പിന്നെ ജോലി ആറ് ചുവടായി വിഭജിക്കുക. പുതിയ പേര് കാണാൻ ഭംഗി മാത്രമാണെങ്കിൽ, അത് വേണോ എന്ന് ചോദിക്കുക. കോഡിൽ മാത്രം പേര് മാറ്റുകയും ചെയ്യാം.",
          },
          {
            situation: "Migration നടക്കുമ്പോൾ എല്ലാ requests-ഉം നിൽക്കുന്നു",
            notice: "Database-ന് കാര്യമായ പണിയില്ല, പക്ഷേ ഡസൻ കണക്കിന് queries കാത്തിരിക്കുന്നു.",
            think: "ഒരു ALTER നീണ്ട query-ക്കായി കാത്തിരിക്കുന്നു, മറ്റെല്ലാവരും അതിന് പിന്നിൽ.",
            act: "ഉറപ്പാക്കാൻ pg_blocking_pids ചേർത്ത് pg_stat_activity നോക്കുക. കാത്തിരിക്കുന്ന ALTER മാത്രം pg_cancel_backend കൊണ്ട് നിർത്തുക, database മുഴുവനല്ല. അടുത്ത തവണ lock_timeout വെക്കുക.",
          },
          {
            situation: "Index ഉണ്ടാക്കി, എന്നിട്ടും query പതുക്കെ",
            notice: "EXPLAIN പുതിയ index കാണിക്കുന്നില്ല.",
            think: "ഒരുപക്ഷേ അത് പകുതിയിൽ നിന്നു, index INVALID ആണ്.",
            act: "pg_index-ൽ indisvalid = false ഉള്ള rows നോക്കുക. നിങ്ങളുടേത് അവിടെയുണ്ടെങ്കിൽ DROP INDEX CONCURRENTLY കൊണ്ട് കളഞ്ഞ്, സമയപരിധിയില്ലാതെ വീണ്ടും ഉണ്ടാക്കുക.",
          },
          {
            situation: "ഒരു backfill 8 കോടി rows മാറ്റണം",
            notice:
              "ഒരൊറ്റ UPDATE ആയി ആദ്യം ശ്രമിച്ചു, ഒരു മണിക്കൂർ ഓടി, പിന്നെ നിർത്തേണ്ടിവന്നു. എല്ലാം നഷ്ടപ്പെട്ടു.",
            think: "ഒരു transaction മുഴുവനായി save ആകും, അല്ലെങ്കിൽ ഒന്നും ആകില്ല.",
            act: "ആദ്യം ഒരു batch അളക്കുക. പിന്നെ ചെറിയ ഇടവേളയോടെ batches ഓടിക്കുക. ആപ്പിന്റെ response time-ഉം database-ന്റെ copies എത്ര പിന്നിലാണെന്നതും നോക്കുക, അവ ബുദ്ധിമുട്ടുന്നെങ്കിൽ ഇടവേള കൂട്ടുക.",
          },
          {
            situation: "Release-ന് ശേഷം പഴയ servers-ന് പുതിയ users-നെ save ചെയ്യാൻ പറ്റുന്നില്ല",
            notice: "Error പറയുന്നു: null value in column country.",
            think: "പുതിയ column NOT NULL ആണ്, പഴയ കോഡിന് അത് അറിയില്ല.",
            act: "പഴയ servers-ൽ മാത്രമാണ് error എന്ന് log നോക്കി ഉറപ്പാക്കുക. Column-ന് ഒരു default value കൊടുക്കുക, അല്ലെങ്കിൽ എല്ലാ servers-ഉം പുതിയതാകുന്നതുവരെ ഒഴിഞ്ഞിരിക്കാൻ അനുവദിക്കുക.",
          },
          {
            situation: "Table-ൽ 5,000 rows, ആപ്പിന് പത്ത് users",
            notice: "ഒരു പുതിയ index-ന് ആറ് ചുവടുള്ള മുഴുവൻ പ്ലാൻ വേണമെന്ന് ഒരാൾ പറയുന്നു.",
            think: "ലളിതമായ command-ന് ശരിക്കും എത്ര സമയം വേണം?",
            act: "ഡാറ്റയുടെ ഒരു copy-യിൽ പരീക്ഷിക്കുക. സാധാരണ index-ന് ഏതാനും മില്ലിസെക്കൻഡ് മതിയെങ്കിൽ അത് ഉപയോഗിക്കുക. പേര് മാറ്റുന്നതിന്, രണ്ട് versions ഒരുമിച്ച് ഓടുന്നിടത്തോളം ആ ചുവടുകൾ അപ്പോഴും വേണം.",
          },
        ],
        realWorldUse:
          "രാത്രി ഭക്ഷണസമയത്തെ Swiggy പോലൊരു food ആപ്പ് ചിന്തിക്കുക. ആളുകൾ എപ്പോഴും order ചെയ്യുന്നു, ആപ്പ് അടച്ചിടാൻ പറ്റിയ ഒരു മിനിറ്റുമില്ല. അവരുടെ കൃത്യമായ tools ഞങ്ങൾക്കറിയില്ല, പക്ഷേ ഇതുപോലുള്ള ഏത് ആപ്പിനും ഈ പാഠത്തിലെ പ്രശ്നമുണ്ട്.\n\nAddress-നെ street, pin code എന്നിങ്ങനെ രണ്ടാക്കണമെന്ന് team തീരുമാനിച്ചു എന്ന് കരുതുക. അവർ ഒഴിഞ്ഞ രണ്ട് columns ചേർക്കും. പുതിയ കോഡ് പഴയ address-ഉം രണ്ട് പുതിയ columns-ഉം എഴുതും. രാത്രിയിൽ ഒരു script പഴയ rows batches ആയി നിറയ്ക്കും.\n\nപിന്നെ ആപ്പ് പുതിയ columns വായിച്ചുതുടങ്ങും. ഏതാനും ആഴ്ച കഴിഞ്ഞ് പഴയ column കളയും. ഭക്ഷണം order ചെയ്യുന്നയാൾ ഒന്നും അറിഞ്ഞില്ല.",
        whenToUse:
          "ആളുകൾ ആപ്പ് ഉപയോഗിക്കുമ്പോൾ മാറ്റം വരുത്തുകയാണെങ്കിൽ പതുക്കെയുള്ള സുരക്ഷിതമായ വഴി ഉപയോഗിക്കുക. പേര് മാറ്റൽ, type മാറ്റൽ, കളയൽ എന്നിവയ്ക്കെല്ലാം.\n\nTable വലുതാണെങ്കിൽ പുതിയ index-നും NOT NULL-നും ഇതുതന്നെ.\n\nപുതിയ table-നും, രാത്രി ഒരു മിനിറ്റ് നിർത്താവുന്ന ചെറിയ ആപ്പിനും, നിങ്ങളുടെ സ്വന്തം കമ്പ്യൂട്ടറിലും ഇത് വേണ്ട.",
        complexityOrCost:
          "പേര് മാറ്റാൻ ഒരു release-ന് പകരം കോഡിന്റെ മൂന്ന് releases-ഉം പിന്നീട് ഒരു വൃത്തിയാക്കലും വേണം, കുറച്ച് ദിവസം രണ്ട് columns ഉണ്ടാകും.\n\nപകരം, ഒരു user-ഉം error കാണില്ല, പഴയ column കളയുന്നതുവരെ എപ്പോഴും ഒരു version പിന്നിലേക്ക് പോകാം. ഏറ്റവും ആദ്യത്തെ കോഡ് മാത്രം നേരത്തെ പറ്റാതാകും: പുതിയ column-ന് NOT NULL വരുമ്പോൾ, അല്ലെങ്കിൽ പഴയതിൽ എഴുത്ത് നിൽക്കുമ്പോൾ.",
        commonTrap:
          "വേഗം തീരുന്ന ALTER TABLE എപ്പോഴും നിരുപദ്രവമാണെന്ന് കരുതുന്നത്.\n\nമാറ്റത്തിന് ഒരു മില്ലിസെക്കൻഡ് മതി. പക്ഷേ നീണ്ട ഒരു query-ക്കായി അത് കാത്തിരിക്കേണ്ടിവന്നാൽ മറ്റെല്ലാവരും അതിന് പിന്നിൽ കാത്തിരിക്കണം.",
        edgeCases: [
          "Backfill നേരത്തെ തുടങ്ങി: ഒരു പഴയ server അപ്പോഴും ഓടുന്നുണ്ടായിരുന്നു, അത് name മാത്രം മാറ്റി. Backfill കഴിഞ്ഞിട്ടും full_name-ൽ പഴയ value തന്നെ. പരിഹാരം: എല്ലാ servers-ഉം രണ്ടിലും എഴുതുന്നു എന്ന് ആദ്യം ഉറപ്പാക്കുക. പിന്നെ ഒഴിഞ്ഞവ മാത്രമല്ല, വ്യത്യാസമുള്ള എല്ലാ rows-ഉം നിറയ്ക്കുക, ശേഷം താരതമ്യം ചെയ്യുക.",
          "പഴയ column ഇപ്പോഴും NOT NULL: പുതിയ കോഡ് name എഴുതുന്നില്ല, ഓരോ insert-ഉം പരാജയപ്പെടുന്നു. പരിഹാരം: ആ കോഡ് release ചെയ്യുന്നതിന് മുൻപ് name ഒഴിഞ്ഞിരിക്കാൻ അനുവദിക്കുക.",
          "ഒരിക്കലും തീരാത്ത index: migration ഫയൽ transaction-നുള്ളിൽ ഓടി, Postgres CONCURRENTLY സമ്മതിച്ചില്ല. പരിഹാരം: അത് സ്വന്തം ഫയലിൽ ഇടുക, ആ ഫയലിന് transaction ഓഫ് ചെയ്യുക.",
          "വേഗം കളഞ്ഞു: column പോയി, പിന്നെ പുതിയ version-ൽ ഒരു bug. പഴയ കോഡിന് ആ column വേണം, അതുകൊണ്ട് അതിന്റെ queries പരാജയപ്പെടും. പരിഹാരം: തിരിച്ചുപോകേണ്ടെന്ന് ഉറപ്പായശേഷം, പിന്നീടുള്ള ഒരു release-ൽ കളയുക.",
        ],
        seniorEdgeCases: [
          "Prepared statements-ഉം SELECT *-ഉം: ചില ആപ്പുകൾ തയ്യാറാക്കിയ query തുറന്ന connection-ൽ സൂക്ഷിക്കാൻ Postgres-നോട് പറയും. പുതിയ column വന്നശേഷം ഞങ്ങളുടെ ടെസ്റ്റിൽ SELECT * പരാജയപ്പെട്ടു: cached plan must not change result type. Columns-ന്റെ പേര് പറഞ്ഞ query പ്രവർത്തിച്ചു. അതുകൊണ്ട് columns-ന്റെ പേര് എഴുതുക.",
          "Postgres 18-ൽ NOT NULL-ന് ചെറിയ വഴിയുണ്ട്: ALTER TABLE users ADD CONSTRAINT full_name_nn NOT NULL full_name NOT VALID, പിന്നെ VALIDATE CONSTRAINT. ഞങ്ങളുടെ ടെസ്റ്റിൽ അത് ശരിയായി. പഴയ versions-ൽ CHECK ഉള്ള വഴി ഉപയോഗിക്കുക.",
          "Foreign keys: നേരിട്ട് ചേർത്താൽ പഴയ rows എല്ലാം പരിശോധിക്കും, ആ സമയം രണ്ട് tables-ലും എഴുത്ത് നിൽക്കും. NOT VALID-ഉം പിന്നീട് VALIDATE-ഉം ആണെങ്കിൽ എഴുത്ത് തുടരും. ചൂണ്ടുന്ന column-ന് index വേണമെന്ന് ഓർക്കുക.",
          "int-ൽ നിന്ന് bigint-ലേക്ക്: സാധാരണ int ഏകദേശം 210 കോടിയിൽ തീരും. Type മാറ്റിയാൽ ഏറ്റവും ശക്തമായ lock പിടിച്ച് table മുഴുവൻ വീണ്ടും എഴുതും. വലിയ table-ന് അതേ ആറ് ചുവടുകൾ: പുതിയ bigint column, രണ്ടിലും എഴുതുക, backfill, unique index concurrently ഉണ്ടാക്കുക, സുരക്ഷിതമായ വഴിയിൽ NOT NULL വെക്കുക, പിന്നെ ചെറിയ ഒരു transaction-ൽ മാറുക.",
          "മറ്റുള്ളവർക്കുള്ള ജോലി: വലിയ backfill ഒരുപാട് പഴയ row versions ബാക്കിയാക്കും, database-ന്റെ copies-ലേക്ക് ഒരുപാട് മാറ്റങ്ങൾ അയക്കും. Batches-ന് ഇടയിലെ ഇടവേള വൃത്തിയാക്കലിനും copies-നും ഒപ്പമെത്താൻ സമയം കൊടുക്കും.",
        ],
        interview: {
          howItIsAsked: [
            "Downtime ഇല്ലാതെ column-ന്റെ പേര് എങ്ങനെ മാറ്റും?",
            "ഒരു മില്ലിസെക്കൻഡ് മാത്രം വേണ്ട ALTER TABLE ആപ്പ് മുഴുവൻ നിർത്തുന്നത് എങ്ങനെ?",
            "10 കോടി rows ഉള്ള table-ൽ index എങ്ങനെ ചേർക്കും?",
            "വലിയ table-ൽ NOT NULL എങ്ങനെ ചേർക്കും?",
            "സുരക്ഷിതമായ backfill എങ്ങനെ എഴുതും?",
            "Migration തിരിച്ചാക്കാൻ പറ്റുമോ?",
          ],
          qa: [
            {
              question: "Tables കോഡിന്റെ രണ്ട് versions-നും പറ്റണം എന്ന് പറയുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "Servers ഓരോന്നായാണ് മാറുന്നത്. ഏതാനും മിനിറ്റ് പഴയ കോഡും പുതിയ കോഡും ഒരേ database ഉപയോഗിക്കും. തിരിച്ചുപോകേണ്ടിവന്നാൽ പഴയ കോഡ് പുതിയ tables കാണും.\n\nഅതുകൊണ്ട് ഓരോ മാറ്റവും ഇപ്പോൾ ഓടുന്ന കോഡിന് ദോഷം ചെയ്യരുത്. ഒഴിഞ്ഞ column ചേർക്കുന്നത് കുഴപ്പമില്ല. പേര് മാറ്റുന്നതും കളയുന്നതും അങ്ങനെയല്ല.",
            },
            {
              question: "Downtime ഇല്ലാതെ ഒരു column-ന്റെ പേര് എങ്ങനെ മാറ്റും?",
              sampleAnswer:
                "Expand and contract കൊണ്ട്. പുതിയ column ചേർക്കും. രണ്ടിലും എഴുതുന്ന കോഡ് release ചെയ്യും. എല്ലാ servers-ഉം അങ്ങനെയായാൽ പഴയ rows batches ആയി backfill ചെയ്ത് താരതമ്യം ചെയ്യും.\n\nപിന്നെ പുതിയ column വായിക്കുന്ന കോഡ്. അതിനുശേഷം പഴയത് ഉപയോഗിക്കാത്ത കോഡ്. പഴയ column പിന്നീടുള്ള ഒരു release-ൽ കളയും. അതുവരെ എനിക്ക് എപ്പോഴും ഒരു version പിന്നിലേക്ക് പോകാം.",
            },
            {
              question: "Migration തിരിച്ചാക്കാൻ പറ്റുമോ?",
              sampleAnswer:
                "Column ചേർത്തത് തിരിച്ചാക്കാം. കളഞ്ഞ column അതിലെ ഡാറ്റയോടെ പോകും, backup-ൽ നിന്ന് മാത്രമേ തിരികെ കിട്ടൂ. അതുകൊണ്ട് കോഡിന് ഒരു version പിന്നിലേക്ക് പോകാൻ പറ്റുന്നത്ര ചെറുതായി ഓരോ ചുവടും വെക്കും, പഴയത് അവസാനം മാത്രം കളയും.",
            },
            {
              question: "സുരക്ഷിതമായ backfill എങ്ങനെ എഴുതും?",
              sampleAnswer:
                "ഏതാനും ആയിരം rows വീതമുള്ള batches, ഓരോന്നും സ്വന്തം transaction, ഇടയിൽ ചെറിയ ഇടവേള. അപ്പോൾ locks ചെറുതാകും, database-ന് ഒപ്പമെത്താൻ പറ്റും.\n\nപഴയ column-ഉം പുതിയതും തമ്മിൽ വ്യത്യാസമുള്ള rows മാത്രമേ അത് തൊടൂ. അതുകൊണ്ട് നിർത്താം, വീണ്ടും തുടങ്ങാം, രണ്ടുതവണ ഓടിക്കാം. അവസാനം ഒരു row-യിലും വ്യത്യാസമില്ലെന്ന് ഒരു query കാണിക്കണം.",
            },
            {
              question: "വേഗം തീരുന്ന ALTER TABLE ആപ്പ് മുഴുവൻ തടയുന്നത് എങ്ങനെ?",
              sampleAnswer:
                "അതിന് table-ലെ ഏറ്റവും ശക്തമായ lock വേണം. നീണ്ട ഒരു transaction table ഉപയോഗിക്കുന്നുണ്ടെങ്കിൽ ALTER കാത്തിരിക്കും. പിന്നീട് വരുന്നവരെല്ലാം ALTER-ന് പിന്നിൽ കാത്തിരിക്കും, വെറും വായന പോലും.\n\nഅതുകൊണ്ട് lock_timeout ഏകദേശം 2 സെക്കൻഡ് വെക്കും. Lock കിട്ടിയില്ലെങ്കിൽ അത് പിന്മാറും, മറ്റുള്ളവർ തുടരും, ഞാൻ പിന്നീട് വീണ്ടും ശ്രമിക്കും.",
            },
            {
              question: "ഉപയോഗത്തിലുള്ള വലിയ table-ൽ index എങ്ങനെ ചേർക്കും?",
              sampleAnswer:
                "CREATE INDEX CONCURRENTLY കൊണ്ട്, കാരണം സാധാരണ command എല്ലാ writes-ഉം തടയും. അത് transaction-ന് പുറത്ത് ഓടിക്കണം. പഴയ transactions-നായി കാത്തിരിക്കേണ്ടതുകൊണ്ട് lock_timeout 0 വെക്കും.\n\nശേഷം index valid ആണോ എന്ന് നോക്കും. പകുതിയിൽ നിന്നെങ്കിൽ INVALID index കളഞ്ഞ് വീണ്ടും തുടങ്ങും.",
            },
            {
              question: "വലിയ table-ൽ NOT NULL എങ്ങനെ ചേർക്കും?",
              sampleAnswer:
                "ആദ്യം ആപ്പ് എപ്പോഴും ആ column എഴുതണം. പിന്നെ പഴയ rows backfill ചെയ്യും. അതിനുശേഷം മാത്രം NOT VALID ഉള്ള CHECK ചേർക്കും, അത് വേഗം തീരും. പിന്നെ validate ചെയ്യും, അത് വായനയോ എഴുത്തോ തടയില്ല.\n\nഅവസാനം SET NOT NULL വേഗം തീരും, കാരണം Postgres ആ check വിശ്വസിക്കും. Backfill-ന് മുൻപ് check ചേർത്താൽ പഴയ rows-ലെ മാറ്റങ്ങൾ പരാജയപ്പെടും.",
            },
          ],
        },
        fadedCode: {
          title: "തിരക്കുള്ള table-ൽ ഒരു index",
          prompt:
            "നിങ്ങൾ ഈ index ഉണ്ടാക്കുമ്പോൾ customers order ചെയ്യുന്നുണ്ട്. അവർക്ക് എഴുത്ത് തുടരാൻ ഏത് വരി വേണം?",
          codeBefore: `SET lock_timeout = 0;
`,
          codeAfter: `
  ON orders (user_id);`,
          options: [
            {
              label: "CREATE INDEX orders_user_id_idx",
              isCorrect: false,
              feedback: "ഇത് പ്രവർത്തിക്കും, പക്ഷേ തീരുന്നതുവരെ ആർക്കും orders-ൽ എഴുതാൻ പറ്റില്ല.",
            },
            {
              label: "BEGIN; CREATE INDEX CONCURRENTLY orders_user_id_idx",
              isCorrect: false,
              feedback: "Postgres ഇത് സമ്മതിക്കില്ല. CONCURRENTLY transaction-നുള്ളിൽ ഓടില്ല.",
            },
            {
              label: "CREATE INDEX CONCURRENTLY orders_user_id_idx",
              isCorrect: true,
              feedback: "അല്പം കൂടുതൽ സമയമെടുക്കും, പക്ഷേ വായനയും എഴുത്തും തുടരും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു column-ന്റെ പേര് മാറ്റണം. മൂന്ന് servers ഓരോന്നായാണ് പുതുക്കുന്നത്.",
            choices: [
              "RENAME COLUMN at night",
              "Add a new column and move over in steps",
              "Rename first, then deploy quickly",
            ],
            answer: "Add a new column and move over in steps",
            why: "ഒരു പഴയ server ഓടുന്നിടത്തോളം പഴയ പേര് അവിടെ വേണം.",
          },
          {
            scenario:
              "ALTER TABLE ഒരു നീണ്ട report-നായി കാത്തിരുന്നു, മറ്റെല്ലാ queries-ഉം നിന്നു. അടുത്ത തവണ ഇത് എങ്ങനെ തടയാം?",
            choices: ["Set lock_timeout", "Add more servers", "Use CONCURRENTLY for the ALTER"],
            answer: "Set lock_timeout",
            why: "ALTER വേഗം പിന്മാറും, പിന്നിലെ ക്യൂ നീങ്ങും.",
          },
          {
            scenario:
              "CREATE INDEX CONCURRENTLY പരാജയപ്പെട്ടു, IF NOT EXISTS ചേർത്ത് നിങ്ങൾ വീണ്ടും ഓടിക്കുന്നു.",
            choices: [
              "The index is repaired",
              "The table is locked for ever",
              "Nothing is built, the broken one stays",
            ],
            answer: "Nothing is built, the broken one stays",
            why: "Postgres പേര് മാത്രമേ നോക്കൂ. ആദ്യം INVALID index കളയുക.",
          },
          {
            scenario: "പഴയ rows ഇപ്പോഴും ഒഴിഞ്ഞതാണ്, നിങ്ങൾ NOT VALID ഉള്ള NOT NULL check ചേർക്കുന്നു.",
            choices: [
              "Changing an old row can fail",
              "Nothing happens to old rows",
              "All empty rows are deleted",
            ],
            answer: "Changing an old row can fail",
            why: "മാറ്റുന്ന ഓരോ row-യും പരിശോധിക്കും. അതുകൊണ്ട് backfill ആദ്യം വേണം.",
          },
          {
            scenario: "8 കോടി rows-ന്റെ ഒരു backfill ഒരു മണിക്കൂർ കഴിഞ്ഞ് നിർത്തേണ്ടിവന്നു.",
            choices: [
              "Use one larger UPDATE",
              "Use batches that skip finished rows",
              "Lock the table first",
            ],
            answer: "Use batches that skip finished rows",
            why: "Save ആയത് അവിടെ നിൽക്കും, അടുത്ത തവണ ബാക്കി ചെയ്യും.",
          },
          {
            scenario: "ഒരു കോഡും ഇതുവരെ ഉപയോഗിക്കാത്ത, ഒഴിഞ്ഞ ഒരു പുതിയ column ചേർക്കുന്നു.",
            choices: [
              "Six steps are needed",
              "The app must be stopped",
              "One quick ALTER with lock_timeout",
            ],
            answer: "One quick ALTER with lock_timeout",
            why: "പഴയ കോഡ് ആ column അറിയില്ല. ചെറിയ lock മാത്രമേ ശ്രദ്ധിക്കാനുള്ളൂ.",
          },
        ],
        quiz: {
          question:
            "ഒരു report 60 സെക്കൻഡ് users table വായിക്കുന്നു. 5 സെക്കൻഡ് കഴിഞ്ഞ് നിങ്ങൾ lock_timeout ഇല്ലാതെ ALTER TABLE users തുടങ്ങുന്നു. 10-ാം സെക്കൻഡിൽ users-ലേക്ക് വരുന്ന ചെറിയ SELECT-ന് എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "Report-ഉം ALTER-ഉം തീരുന്നതുവരെ കാത്തിരിക്കും",
              isCorrect: true,
              feedback: "ശരി. അത് ALTER-ന് പിന്നിൽ ക്യൂവിലാണ്, ഏകദേശം 50 സെക്കൻഡ് കാത്തിരിക്കും.",
            },
            {
              label: "ഉടനെ ഓടും, കാരണം വായന ഒരിക്കലും കാത്തിരിക്കില്ല",
              isCorrect: false,
              feedback:
                "സാധാരണ അങ്ങനെയാണ്. പക്ഷേ കാത്തിരിക്കുന്ന ALTER TABLE-ന് പിന്നിൽ വായനയും കാത്തിരിക്കണം.",
            },
            {
              label: "Error വന്ന് പരാജയപ്പെടും",
              isCorrect: false,
              feedback: "Error ഇല്ല. അത് മിണ്ടാതെ കാത്തിരിക്കും, അതുകൊണ്ടാണ് കണ്ടെത്താൻ പ്രയാസം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Rename a column while the shop stays open",
    goal: "See why old and new code meet, how to change a table in small steps, and why a quick change can still stop everybody.",
    durationSeconds: 56,
    steps: [
      {
        sceneId: "migrate-two-versions",
        label: "1 · Two versions",
        badge: "Why not rename it at once?",
        caption:
          "Servers are replaced one by one. The column was renamed to full_name, but an old server still asks for name. It gets an error.",
        mlCaption:
          "Servers ഓരോന്നായാണ് മാറുന്നത്. Column-ന്റെ പേര് full_name ആക്കി, പക്ഷേ ഒരു പഴയ server ഇപ്പോഴും name ചോദിക്കുന്നു. അതിന് error കിട്ടും.",
        durationMs: 11000,
        predict: {
          prompt: "Which first step hurts neither the old nor the new servers?",
          options: [
            {
              label: "Add a second, empty column",
              isCorrect: true,
              feedback: "Old code does not notice it.",
            },
            {
              label: "Remove the old column first",
              isCorrect: false,
              feedback: "Then the old servers would fail at once. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "migrate-expand",
        label: "2 · Expand",
        badge: "What is the safe first step?",
        caption:
          "The table gets a second column, full_name. The old server still uses name. The new server writes both. Nobody gets an error.",
        mlCaption:
          "Table-ന് full_name എന്ന രണ്ടാമത്തെ column കിട്ടുന്നു. പഴയ server ഇപ്പോഴും name ഉപയോഗിക്കും. പുതിയ server രണ്ടിലും എഴുതും. ആർക്കും error ഇല്ല.",
        durationMs: 11000,
        predict: {
          prompt: "Now every server writes both columns. How do we fill 2 million old rows?",
          options: [
            {
              label: "One UPDATE for all rows",
              isCorrect: false,
              feedback: "That kept rows locked for up to 13 seconds in our test. Press Next.",
            },
            {
              label: "A few thousand rows at a time",
              isCorrect: true,
              feedback: "Each lock is short, and other work gets its turn.",
            },
          ],
        },
      },
      {
        sceneId: "migrate-backfill",
        label: "3 · Backfill",
        badge: "What about the old rows?",
        caption:
          "A script fills 5,000 rows, saves, waits a moment and goes on. If it stops, it can start again and skips the finished rows.",
        mlCaption:
          "ഒരു script 5,000 rows നിറയ്ക്കും, save ചെയ്യും, അല്പം കാത്തിരിക്കും, തുടരും. നിന്നുപോയാൽ വീണ്ടും തുടങ്ങാം, കഴിഞ്ഞ rows ഒഴിവാക്കും.",
        durationMs: 11000,
        predict: {
          prompt:
            "A long report is reading the table. An ALTER TABLE waits for it. What happens to a small SELECT that comes next?",
          options: [
            {
              label: "It passes the ALTER",
              isCorrect: false,
              feedback: "The queue is fair: first come, first served. Press Next.",
            },
            {
              label: "It waits behind the ALTER",
              isCorrect: true,
              feedback: "So one waiting command can stop everybody.",
            },
          ],
        },
      },
      {
        sceneId: "migrate-lock-queue",
        label: "4 · The queue",
        badge: "Can a quick change stop the app?",
        caption:
          "ALTER TABLE waits for a long report, and a small SELECT waits behind it. With lock_timeout, the ALTER gives up after 2 seconds, and the SELECT runs.",
        mlCaption:
          "ALTER TABLE നീണ്ട report-നായി കാത്തിരിക്കുന്നു, ചെറിയ SELECT അതിന് പിന്നിൽ. lock_timeout ഉണ്ടെങ്കിൽ ALTER 2 സെക്കൻഡിൽ പിന്മാറും, SELECT ഓടും.",
        durationMs: 12000,
      },
      {
        sceneId: "migrate-contract",
        label: "5 · Contract",
        badge: "When may the old column go?",
        caption:
          "All servers now read and write only full_name. In a later release, the old column is removed. Nobody notices it.",
        mlCaption:
          "ഇപ്പോൾ എല്ലാ servers-ഉം full_name മാത്രം വായിക്കുന്നു, എഴുതുന്നു. പിന്നീടുള്ള ഒരു release-ൽ പഴയ column കളയുന്നു. ആരും അറിയുന്നില്ല.",
        durationMs: 11000,
      },
    ],
  },
};
