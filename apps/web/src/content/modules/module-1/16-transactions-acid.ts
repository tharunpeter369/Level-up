import type { StudyCard } from "@skillforge/shared";

export const TRANSACTIONS_ACID_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
  title: "Transactions, ACID & isolation",
  category: "Type: Safety rules for changing data in a database",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
      label: "SQL fluency",
    },
    {
      moduleNumber: 1,
      slug: "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
      label: "Concurrency: races, locks & deadlocks",
    },
  ],
  oneLiner:
    "A transaction is a group of database steps that belong together: either all of them happen, or none. While it runs, other users do not see its unfinished changes. How well it is separated from other transactions is your choice, and this choice is called the isolation level.",
  analogy:
    "The record room of the shop has a clerk. You give the clerk a slip with several steps: write a new order, take one lamp from the stock.\n\nThe clerk first writes everything in pencil. When all steps are done, you say: commit. The clerk stamps the slip, and now the changes are valid for everybody. If something goes wrong, the pencil notes are thrown away, and it is as if the slip never existed.\n\nMany customers stand at the counter at the same time. Isolation is the rule for what one customer may see of the work of another.",
  whenToUse:
    "Use a transaction when two or more changes are only correct together: an order and its stock, money out and money in.\n\nOne single UPDATE or INSERT does not need BEGIN. Postgres makes a small transaction around it by itself.\n\nIf your code reads a value, decides, and writes back, BEGIN alone is not enough. You also need one of the three ways from the last section.",
  complexityOrCost:
    "A normal transaction costs almost nothing extra: two short messages, BEGIN and COMMIT. But it keeps one connection busy until it ends, so keep it short.\n\nThe stricter levels can end your transaction with error 40001. The price is code that tries again.",
  commonTrap:
    "Thinking that BEGIN and COMMIT stop other users.\n\nThey do not. In our test, two transactions both read stock 5, both wrote 4, and both got a success message. Two lamps were sold, but the stock went down by one.",
  guide: {
    whatIsIt:
      "Postgres is a separate program on a server. Your Node.js app talks to it over a connection and sends one SQL command after another.\n\nWith BEGIN you say: the next commands belong together. With COMMIT you say: done, make them valid. With ROLLBACK you say: forget them all. Everything between BEGIN and the end is one transaction. It lives inside Postgres and belongs to one connection.\n\nWhere are the changes before COMMIT? Postgres writes them into the table as new versions of the rows, marked as not finished. The old versions are still there, and all other users keep seeing those.\n\nYou may know this from MongoDB. A change to one document is always complete or not there at all. For several documents, you start a session with a transaction. In Postgres, you need this more often, because an order and its stock are in different tables.",
    whyItMatters:
      "Imagine that a customer buys a lamp. Your app saves the order. Then the server loses power before it changes the stock. Now there is an order, but the stock is wrong. No message tells you about the wrong stock, and you find out weeks later.\n\nThe second danger is other people. Two customers buy at the same moment. Each request alone is correct, but together they give a wrong number. On your own computer you never see this, because you are the only user.\n\nTransactions solve the first problem completely. For the second one, you must know what your isolation level does, and what it does not do.",
    analogyTable: {
      columns: ["In the record room", "In the database", "What it does"],
      rows: [
        ["The clerk", "Postgres", "Does the steps and guards the rules"],
        ["The slip with several steps", "Transaction", "Belongs together: all or nothing"],
        ["Pencil notes", "Changes before COMMIT", "Only you can see them"],
        ["The stamp", "COMMIT", "Valid for everybody from now on"],
        ["Throwing the pencil notes away", "ROLLBACK", "Nothing has happened"],
        [
          "The diary in the safe",
          "WAL, a file on the SSD",
          "Written before the stamp, so a power cut loses nothing",
        ],
        [
          "A photo of the cupboards",
          "Snapshot",
          "You keep looking at one moment, whatever others change",
        ],
      ],
    },
    sections: [
      {
        heading: "ACID, letter by letter",
        body: "ACID is a word made of four promises. Interviewers like it, but it is also a good list for your own work. Take the order again: one new row in orders, one lamp less in products.\n\nNote that the C is partly your job. Postgres can only guard rules that it knows.",
        table: {
          columns: ["Letter", "The promise", "In the shop"],
          rows: [
            [
              "A · Atomicity",
              "All steps or none",
              "There is never an order without the change in stock",
            ],
            [
              "C · Consistency",
              "The rules of the database hold after every COMMIT",
              "With the table rule CHECK (stock >= 0), a stock of -1 is refused",
            ],
            [
              "I · Isolation",
              "Transactions at the same time disturb each other as little as you have chosen",
              "Ravi does not see Asha's half-finished order",
            ],
            [
              "D · Durability",
              "What is committed stays, even after a power cut",
              "Before it says OK, Postgres writes the change to a diary on the SSD",
            ],
          ],
        },
        code: {
          language: "sql",
          title: "One order: two changes that belong together",
          code: `BEGIN;
INSERT INTO orders (user_id, total) VALUES (1, 500);
UPDATE products SET stock = stock - 1 WHERE id = 7;
COMMIT;
-- If anything fails before COMMIT, send ROLLBACK. Then nothing stays.`,
        },
        points: [
          "The diary has a name: WAL, write-ahead log. After a crash, Postgres reads it and repeats what is missing in the tables.",
          "If one command fails, the whole transaction is broken. Postgres answers every further command with error 25P02 until you send ROLLBACK.",
          "If the connection dies in the middle, Postgres rolls back by itself. We cut a connection in our test, and the unfinished order was gone.",
        ],
      },
      {
        heading: "Node.js: BEGIN and COMMIT must use the same connection",
        body: "A transaction belongs to one connection. But an app has a pool: several open connections that all requests share. When you call pool.query, you get any free one.\n\nSo with pool.query, BEGIN can go to connection 1 and COMMIT to connection 2. Alone on your computer it works, because the pool gives you the same connection each time. With two users it breaks.\n\nThe cure is to borrow one connection with pool.connect, do everything on it, and give it back.",
        code: {
          language: "js",
          title: "order.mjs: one connection for the whole transaction",
          code: `export async function placeOrder(pool, userId, productId, price) {
  const client = await pool.connect(); // borrow one connection for the whole job
  try {
    await client.query("BEGIN");
    await client.query("INSERT INTO orders (user_id, total) VALUES ($1, $2)", [userId, price]);
    const sold = await client.query(
      "UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0",
      [productId],
    );
    if (sold.rowCount === 0) throw new Error("sold out"); // catch sends ROLLBACK
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {}); // the connection may be gone
    throw error;
  } finally {
    client.release(); // give it back, also after an error
  }
}`,
        },
        points: [
          "We tried the wrong way with two callers. Asha's ROLLBACK landed on Ravi's connection. Ravi's sale was thrown away although he got no error, and Asha's transaction stayed open.",
          "Many libraries have a helper for this, for example db.transaction in Drizzle. Inside it, use only the object that it gives you, not the global one.",
        ],
      },
      {
        heading: "The isolation levels",
        body: "The simplest full separation would be: everyone waits for everyone. That is safe but slow. So the SQL standard has four levels, from loose to strict. You choose one per transaction. If you say nothing, Postgres uses READ COMMITTED.\n\nThe standard describes each level by the mistakes that may happen. Such a mistake is called an anomaly. The next section shows each one. Postgres is stricter than the standard asks, so its column is different.",
        table: {
          columns: ["Level", "The standard allows", "In Postgres"],
          rows: [
            [
              "READ UNCOMMITTED",
              "Dirty read, non-repeatable read, phantom",
              "The same as READ COMMITTED. There are no dirty reads",
            ],
            [
              "READ COMMITTED (default)",
              "Non-repeatable read, phantom",
              "The same two. Lost update and write skew are possible too",
            ],
            [
              "REPEATABLE READ",
              "Phantom",
              "No phantoms. A lost update is stopped with error 40001. Write skew is still possible",
            ],
            ["SERIALIZABLE", "Nothing", "Nothing. Dangerous cases end with error 40001"],
          ],
        },
        code: {
          language: "sql",
          title: "Choose the level at the start",
          code: `BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*), sum(total) FROM orders;
SELECT status, count(*) FROM orders GROUP BY status;
COMMIT;
-- Both queries see the same moment, so the numbers fit together.`,
        },
        points: [
          "A snapshot is the picture of the data that a query sees. In READ COMMITTED, every command gets a new one. In REPEATABLE READ and SERIALIZABLE, the whole transaction keeps one.",
          "The snapshot is not a copy of the tables. Postgres keeps old versions of changed rows and knows which version belongs to which moment. This is called MVCC.",
          "SERIALIZABLE means: the result is as if the transactions had run one after the other. They still run at the same time. Postgres watches who has read what, and stops one if this might not be true. Sometimes it stops one that was harmless. Trying again is enough.",
        ],
      },
      {
        heading: "The anomalies, one by one",
        body: "Five things can go wrong. The first three are about reading. The last two are about writing, and these are the ones that cost money.\n\nWe tried all five in Postgres 18, with two connections open at the same time.",
        numbered: true,
        points: [
          "Dirty read. Asha changes the stock to 0 but has not committed. Ravi already sees 0. Then Asha rolls back, and Ravi has seen something that never existed. In Postgres this cannot happen: Ravi still saw 5.",
          "Non-repeatable read. Your transaction reads stock 5. Somebody else commits 4. You read the same row again and get 4. In READ COMMITTED this is normal. From REPEATABLE READ on, you see 5 both times.",
          "Phantom read. Your transaction counts the orders: 0. Somebody adds one and commits. You count again: 1. No row has changed, a new one has appeared. From REPEATABLE READ on, you count 0 both times.",
          "Lost update. Asha and Ravi both read stock 5. Both apps calculate 5 - 1. Both write 4. One sale is lost. In READ COMMITTED there is no error at all.",
          "Write skew. The rule says: at least one person must be on call, which means ready to help if something breaks. Asha and Ravi are both on call, and both want to leave. Each transaction sees two people, so each one says yes. Each changes only its own row. Now nobody is on call.",
        ],
        table: {
          columns: ["Compare", "Lost update", "Write skew"],
          rows: [
            ["Which rows are written?", "The same row", "Two different rows"],
            ["What is broken?", "One change is overwritten", "A rule about several rows"],
            ["Does REPEATABLE READ stop it?", "Yes, with error 40001", "No"],
            ["Does SERIALIZABLE stop it?", "Yes, with error 40001", "Yes, with error 40001"],
          ],
        },
      },
      {
        heading: "How to stay safe: three ways",
        body: "The dangerous pattern is always the same: read, decide in your code, write. Between the reading and the writing, somebody else can change the data.\n\nTake the first way that fits. It is the simplest and usually the fastest.",
        table: {
          columns: ["Way", "How", "Good for"],
          rows: [
            [
              "1 · One UPDATE that calculates by itself",
              "SET stock = stock - 1 WHERE id = 7 AND stock > 0",
              "Counters, stock, balances",
            ],
            [
              "2 · Row lock",
              "SELECT ... FOR UPDATE, then decide, then write",
              "A decision that needs your code. The next user waits",
            ],
            [
              "3 · SERIALIZABLE and try again",
              "Catch 40001 and repeat the whole transaction",
              "Rules about several rows",
            ],
          ],
        },
        code: {
          language: "sql",
          title: "The lost update, and its cure",
          code: `-- Wrong: 4 was calculated in the app, from an old value.
UPDATE products SET stock = 4 WHERE id = 7;

-- Right: Postgres calculates with the newest value.
UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0;
-- 0 rows changed means: nothing left.`,
        },
        points: [
          "Why is way 1 safe? The second UPDATE waits until the first one has ended. Then it looks at the row again and calculates with the new value. In our test, two sales gave 5 - 2 = 3.",
          "Error 40001 is not a bug. It means: somebody was in the way, please start again. Nothing was saved, so you can repeat it. Repeat everything, also the reading.",
          "Way 3 works only if all transactions that touch this rule use SERIALIZABLE. We ran one with it and one without, and the write skew came back.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Are there two or more changes that are only correct together?",
        ifYes: "Put them into one transaction, on one connection.",
        ifNo: "One single command is already safe from half-done work. No BEGIN is needed.",
      },
      {
        question: "Does your code read a value, decide, and write back?",
        ifYes:
          "BEGIN is not enough. Let one UPDATE do it, lock the row, or use SERIALIZABLE and try again.",
        ifNo: "READ COMMITTED, the default, is usually fine.",
      },
      {
        question: "Does the rule look at several rows, such as: at least one must stay?",
        ifYes: "Think of write skew. Use SERIALIZABLE, or lock all rows that the rule reads.",
        ifNo: "Protecting the one row is enough.",
      },
      {
        question: "Does a report read several times, and must the numbers fit together?",
        ifYes: "Use REPEATABLE READ, so that all queries see the same moment.",
        ifNo: "Stay with the default.",
      },
    ],
    howItWorks: [
      "Your app borrows one connection from the pool and sends BEGIN.",
      "Each change creates a new version of the row, marked as not finished. Others still see the old one.",
      "If another transaction wants to change the same row, it waits.",
      "On COMMIT, Postgres first makes sure that the WAL is on the SSD.",
      "Then the new versions become valid, all at once, and your app gets OK.",
      "On ROLLBACK or a lost connection, the new versions are ignored and cleaned up later.",
    ],
    wordsToKnow: [
      { term: "Transaction", plain: "A group of database steps: all happen, or none." },
      { term: "COMMIT", plain: "The command that makes the changes valid for everybody." },
      { term: "ROLLBACK", plain: "The command that throws all changes of the transaction away." },
      {
        term: "ACID",
        plain:
          "Four promises: all or nothing, the rules hold, users do not disturb each other, saved is saved.",
      },
      {
        term: "Isolation level",
        plain: "How strictly a transaction is separated from others that run at the same time.",
      },
      {
        term: "Anomaly",
        plain: "A wrong result that appears only because two transactions ran at the same time.",
      },
      { term: "Dirty read", plain: "Seeing a change that is not committed yet." },
      {
        term: "Non-repeatable read",
        plain: "Reading the same row twice in one transaction and getting two answers.",
      },
      {
        term: "Phantom read",
        plain: "Running the same search twice, and new rows have appeared.",
      },
      {
        term: "Lost update",
        plain: "Two users write the same row, and one change overwrites the other.",
      },
      {
        term: "Write skew",
        plain: "Two users change different rows, and together they break a rule.",
      },
      {
        term: "Snapshot",
        plain: "The state of the data at one moment, which a query keeps looking at.",
      },
      {
        term: "Row lock",
        plain: "A sign on one row: I am changing this, everyone else who wants to change it waits.",
      },
      {
        term: "Error 40001",
        plain: "Postgres says: another transaction was in the way. Start yours again.",
      },
    ],
    realWork: [
      {
        situation: "Some orders exist, but their stock was never reduced",
        notice: "It happens rarely, often after a deploy or a crash.",
        think: "Two changes that belong together are not in one transaction.",
        act: "Count such orders with a query first. Then look for two pool.query calls in a row and put them into one transaction.",
      },
      {
        situation: "The stock is too high after a busy evening",
        notice: "There are 40 orders, but the stock went down by only 37. The log shows no error.",
        think: "A lost update: read in the app, calculated there, written back.",
        act: "Run the purchase twice at the same time in a test to confirm it. Then let the UPDATE calculate: stock = stock - 1.",
      },
      {
        situation: "A report shows a total that does not fit its own list",
        notice: "The sum says 101 orders, but the list has 100.",
        think: "Two queries, two snapshots. An order came in between.",
        act: "Compare both numbers in a quiet hour. If they fit then, use REPEATABLE READ for this report. For a live counter on a dashboard, leave it: nobody needs this.",
      },
      {
        situation: "You switched to SERIALIZABLE, and now users see errors",
        notice: "The log is full of: could not serialize access.",
        think: "This is error 40001. The level does its job, but the code does not try again.",
        act: "Count how often it comes. Repeat the whole transaction up to about five times, with a short random wait. If it comes all the time, too many users want the same rows: use a row lock.",
      },
      {
        situation: "The app hangs, and the database seems to do nothing",
        notice:
          "In pg_stat_activity, the list of connections, some show the state idle in transaction for minutes.",
        think:
          "Somebody sent BEGIN and never ended it. Its locks and its connection are still taken.",
        act: "Look at the last query of this connection to find the code. Put release into a finally block, and set idle_in_transaction_session_timeout as a safety net.",
      },
      {
        situation: "A colleague wants SERIALIZABLE for the whole app, to be safe",
        notice: "There is no wrong data, only a worry.",
        think: "Which transactions read, decide and write? Usually only a few.",
        act: "List those few and fix each one with the simplest way. For all the others, do nothing: READ COMMITTED is fine.",
      },
    ],
    realWorldUse:
      "Take pg_dump, the backup tool that comes with Postgres. A backup of a large shop can run for an hour, and people keep buying during that time.\n\nIf it read one table after the other in READ COMMITTED, the backup could contain an order from 10:50 whose customer signed up at 10:45, after the users table was already copied. The parts would not fit together.\n\nSo pg_dump opens one transaction with REPEATABLE READ and reads everything in it. All tables are seen as they were at the start. The shop does not stop, and the backup is complete in itself.",
    edgeCases: [
      "The mail that cannot come back: you send a confirmation mail inside the transaction, and then it is rolled back. The order is gone, but the mail is not. Fix: send mails after COMMIT.",
      "The swallowed error: a command fails, your code catches the error and goes on to COMMIT. Postgres does not complain. It answers ROLLBACK, and nothing is saved. Fix: do not hide errors inside a transaction.",
      "Holes in the numbers: order 1 was rolled back, and the next order gets number 2. Automatic numbers are not given back. Fix: none is needed. Do not use them where a law asks for numbers without gaps, for example on invoices.",
      "The same time everywhere: now() gives the start of the transaction, not the present moment. After a pause of 300 ms, it still gave us the same time. Fix: use clock_timestamp() if you want to measure.",
    ],
    seniorEdgeCases: [
      "The snapshot is taken late: BEGIN ISOLATION LEVEL REPEATABLE READ does not take the photo yet. The first query does. A change that is committed between BEGIN and the first SELECT is visible.",
      "Old transactions hold up the cleaning: Postgres may not remove old row versions that an open snapshot could still need. In our test, 50 dead versions stayed until the old transaction ended. A report that runs for hours lets tables grow.",
      "Where 40001 appears: for a lost update, it comes at the UPDATE. For write skew, it came at the COMMIT in our test. So your try block must include the COMMIT.",
      "Names differ between databases: REPEATABLE READ in MySQL is not the same as in Postgres. A lost update can pass there without an error. Read the page about isolation for your database before you trust a name.",
    ],
    codeExample: {
      language: "js",
      title: "leave.mjs: one person must stay on call, with SERIALIZABLE and trying again",
      code: `import { setTimeout as sleep } from "node:timers/promises";

export async function leaveShift(pool, userId) {
  for (let attempt = 1; ; attempt++) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
      const { rows } = await client.query("SELECT user_id FROM on_call WHERE active");
      const othersStay = rows.some((row) => row.user_id !== userId);
      if (othersStay) {
        await client.query("UPDATE on_call SET active = false WHERE user_id = $1", [userId]);
      }
      await client.query("COMMIT"); // 40001 can also come here
      return othersStay ? "you can go" : "please stay, you are the last one";
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {}); // the connection may be gone
      if (error.code !== "40001" || attempt === 5) throw error;
    } finally {
      client.release();
    }
    await sleep(Math.random() * 50 * attempt); // a short random wait, then all again
  }
}
// Asha and Ravi called it at the same time: one could go, the other had to stay.
// Without SERIALIZABLE, both could go.`,
    },
    fadedCode: {
      title: "One connection for the whole transaction",
      prompt: "All commands must reach the same connection. Which line is missing?",
      codeBefore: `async function cancelOrder(pool, orderId, productId) {
`,
      codeAfter: `
  try {
    await client.query("BEGIN");
    const done = await client.query(
      "UPDATE orders SET status = 'cancelled' WHERE id = $1 AND status <> 'cancelled'",
      [orderId],
    );
    if (done.rowCount === 1) { // a second click changes 0 rows
      await client.query("UPDATE products SET stock = stock + 1 WHERE id = $1", [productId]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}`,
      options: [
        {
          label: "  const client = await pool.connect();",
          isCorrect: true,
          feedback:
            "You borrow one connection, use it for everything, and give it back at the end.",
        },
        {
          label: "  const client = pool;",
          isCorrect: false,
          feedback:
            "Then each query can take another connection. BEGIN and COMMIT may not meet. And a pool has no release.",
        },
        {
          label: "  const client = new Pool();",
          isCorrect: false,
          feedback: "A new pool for each call. It opens new connections and shares nothing.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Two people are on call. Both click on leave at the same moment, and both succeed. Each changed only their own row.",
        choices: ["Dirty read", "Write skew", "Lost update"],
        answer: "Write skew",
        why: "Two different rows, one broken rule. If both had written the same row, it would be a lost update.",
      },
      {
        scenario:
          "In one transaction, you read a price twice. In between, somebody commits a new price, and you get another number.",
        choices: ["Phantom read", "Dirty read", "Non-repeatable read"],
        answer: "Non-repeatable read",
        why: "The same row gave two answers. The new price was committed, so it is not a dirty read.",
      },
      {
        scenario: "A page counter reads the number, adds 1 in JavaScript and writes it back.",
        choices: [
          "UPDATE ... SET views = views + 1",
          "Put BEGIN and COMMIT around it",
          "Add an index",
        ],
        answer: "UPDATE ... SET views = views + 1",
        why: "Postgres calculates with the newest value. BEGIN alone would not stop the lost update.",
      },
      {
        scenario: "Your transaction ends with error 40001.",
        choices: [
          "Repeat only the last command",
          "Repeat the whole transaction",
          "Tell the user that the data is damaged",
        ],
        answer: "Repeat the whole transaction",
        why: "Nothing was saved. What you had read may be old, so start from the beginning.",
      },
      {
        scenario:
          "A monthly report runs six queries, and all numbers must come from the same moment.",
        choices: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ"],
        answer: "REPEATABLE READ",
        why: "The whole transaction keeps one snapshot. In READ COMMITTED, each query gets a new one.",
      },
      {
        scenario:
          "You run one single UPDATE that changes 500 rows, and the server crashes halfway.",
        choices: ["No row is changed", "250 rows are changed", "The table is locked for ever"],
        answer: "No row is changed",
        why: "One command is a small transaction of its own: all or nothing.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What does ACID mean? Give an example for each letter.",
        "Which isolation levels do you know, and which one does Postgres use by default?",
        "What is the difference between a non-repeatable read and a phantom read?",
        "Two users buy at the same time and the stock is wrong. Why, although you use a transaction?",
        "What is write skew, and how do you stop it?",
        "What do you do when Postgres returns error 40001?",
      ],
      qa: [
        {
          question: "Explain ACID with an example.",
          sampleAnswer:
            "I take an order in a shop: a new order row and one item less in stock. Atomicity: both changes happen or none. Consistency: rules such as stock not below zero hold after the commit.\n\nIsolation: other users do not see my half-finished order. Durability: once the database says OK, the order survives a power cut, because the change was first written to the log on disk.",
        },
        {
          question: "How do you use a transaction correctly in Node.js?",
          sampleAnswer:
            "I take one client from the pool with pool.connect and send BEGIN, all queries and COMMIT on this client. On an error I send ROLLBACK, and in finally I release the client.\n\nI do not use pool.query for this, because each call may get a different connection. It seems to work with one user and fails with several.",
        },
        {
          question: "What are the isolation levels, and what is special about Postgres?",
          sampleAnswer:
            "The standard has four: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ and SERIALIZABLE. Postgres uses READ COMMITTED by default, where each statement gets a new snapshot.\n\nPostgres is stricter than the standard. It never shows dirty reads, and its REPEATABLE READ has no phantoms. But REPEATABLE READ still allows write skew. Only SERIALIZABLE stops that, and it does so by ending one transaction with error 40001.",
        },
        {
          question: "What is the difference between a lost update and write skew?",
          sampleAnswer:
            "In a lost update, two transactions read the same row and both write it. The second one overwrites the first. In write skew, they read the same data but write different rows, and together they break a rule, for example that one person must stay on call.\n\nPostgres stops a lost update from REPEATABLE READ on. Write skew needs SERIALIZABLE, or a lock on all rows that the rule reads.",
        },
        {
          question:
            "Your code reads the stock, checks it and writes it back. How do you make it safe?",
          sampleAnswer:
            "First I try to do it in one statement: UPDATE products SET stock = stock - 1 WHERE id = ... AND stock > 0, and I check if a row was changed. If the decision needs application code, I lock the row with SELECT ... FOR UPDATE.\n\nFor rules about several rows, I use SERIALIZABLE and repeat the whole transaction on 40001, a limited number of times with a short random wait. Calls to other services stay outside, because they would be repeated too.",
        },
      ],
    },
    quiz: {
      question:
        "The stock is 5. Two transactions run at the same time in READ COMMITTED. Both read 5 with SELECT, both calculate 5 - 1 in the app and write the result. Both commit. What is the stock?",
      options: [
        {
          label: "3, because both are in a transaction",
          isCorrect: false,
          feedback:
            "A transaction does not refresh the number in your app. Both had read 5, so both wrote 4.",
        },
        {
          label: "5, because Postgres stops both",
          isCorrect: false,
          feedback: "Nobody is stopped at this level. The second one only waits for a moment.",
        },
        {
          label: "4, and there is no error",
          isCorrect: true,
          feedback:
            "Right. This is a lost update. With SET stock = stock - 1, the result would be 3.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database-ലെ ഡാറ്റ മാറ്റുമ്പോഴുള്ള സുരക്ഷാ നിയമങ്ങൾ",
        oneLiner:
          "ഒരുമിച്ച് നടക്കേണ്ട database steps-ന്റെ ഒരു കൂട്ടമാണ് transaction: ഒന്നുകിൽ എല്ലാം നടക്കും, അല്ലെങ്കിൽ ഒന്നും നടക്കില്ല. അത് ഓടുമ്പോൾ അതിന്റെ തീരാത്ത മാറ്റങ്ങൾ മറ്റ് users കാണില്ല. മറ്റ് transactions-ൽ നിന്ന് അതിനെ എത്ര വേർതിരിക്കണം എന്നത് നിങ്ങളുടെ തീരുമാനമാണ്. അതിന്റെ പേരാണ് isolation level.",
        whatIsIt:
          "ഒരു server-ൽ ഓടുന്ന വേറൊരു പ്രോഗ്രാമാണ് Postgres. നിങ്ങളുടെ Node.js ആപ്പ് ഒരു connection വഴി അതിനോട് സംസാരിക്കും, SQL commands ഒന്നിന് പുറകെ ഒന്നായി അയക്കും.\n\nBEGIN എന്നാൽ: ഇനിയുള്ള commands ഒരുമിച്ചുള്ളതാണ്. COMMIT എന്നാൽ: തീർന്നു, ഇത് ഉറപ്പിക്കൂ. ROLLBACK എന്നാൽ: എല്ലാം മറന്നേക്കൂ. BEGIN മുതൽ അവസാനം വരെയുള്ളതെല്ലാം ഒരു transaction ആണ്. അത് Postgres-നുള്ളിലാണ്, ഒരൊറ്റ connection-ന്റേതാണ്.\n\nCOMMIT-ന് മുൻപ് മാറ്റങ്ങൾ എവിടെയാണ്? Postgres അവയെ rows-ന്റെ പുതിയ പതിപ്പുകളായി table-ൽ തന്നെ എഴുതും, തീർന്നിട്ടില്ല എന്ന അടയാളത്തോടെ. പഴയ പതിപ്പുകൾ അവിടെത്തന്നെയുണ്ട്, മറ്റെല്ലാവരും കാണുന്നത് അതാണ്.\n\nMongoDB-യിൽ നിന്ന് ഇത് പരിചയമുണ്ടാകും. ഒരു document-ലെ മാറ്റം മുഴുവനായി നടക്കും, അല്ലെങ്കിൽ നടക്കില്ല. പല documents ആണെങ്കിൽ ഒരു session തുടങ്ങി transaction ഉപയോഗിക്കും. Postgres-ൽ ഇത് കൂടുതൽ തവണ വേണ്ടിവരും, കാരണം order-ഉം stock-ഉം വേറെ tables-ലാണ്.",
        whyItMatters:
          "ഒരാൾ ഒരു lamp വാങ്ങുന്നു എന്ന് കരുതുക. ആപ്പ് order save ചെയ്തു. Stock മാറ്റുന്നതിന് മുൻപ് server-ന്റെ കറന്റ് പോയി. ഇപ്പോൾ order ഉണ്ട്, പക്ഷേ stock തെറ്റാണ്. Stock തെറ്റാണെന്ന് ആരും നിങ്ങളോട് പറയില്ല, ആഴ്ചകൾ കഴിഞ്ഞാണ് നിങ്ങൾ അറിയുക.\n\nരണ്ടാമത്തെ അപകടം മറ്റ് ആളുകളാണ്. രണ്ടുപേർ ഒരേ നിമിഷം വാങ്ങുന്നു. ഓരോ request-ഉം ഒറ്റയ്ക്ക് ശരിയാണ്, പക്ഷേ ഒരുമിച്ചാകുമ്പോൾ എണ്ണം തെറ്റും. നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ ഇത് ഒരിക്കലും കാണില്ല, കാരണം അവിടെ user നിങ്ങൾ മാത്രം.\n\nആദ്യത്തെ പ്രശ്നം transactions പൂർണ്ണമായി പരിഹരിക്കും. രണ്ടാമത്തേതിന്, നിങ്ങളുടെ isolation level എന്ത് ചെയ്യും, എന്ത് ചെയ്യില്ല എന്ന് അറിയണം.",
        analogy:
          "കടയിലെ record room-ൽ ഒരു clerk ഉണ്ട്. പല steps ഉള്ള ഒരു slip നിങ്ങൾ clerk-ന് കൊടുക്കുന്നു: പുതിയ order എഴുതുക, stock-ൽ നിന്ന് ഒരു lamp കുറയ്ക്കുക.\n\nClerk ആദ്യം എല്ലാം പെൻസിൽ കൊണ്ട് എഴുതും. എല്ലാം തീരുമ്പോൾ നിങ്ങൾ പറയും: commit. Clerk slip-ൽ സീൽ വെക്കും, അതോടെ മാറ്റങ്ങൾ എല്ലാവർക്കും ബാധകമായി. എന്തെങ്കിലും തെറ്റിയാൽ പെൻസിൽ കുറിപ്പുകൾ കളയും, അങ്ങനെയൊരു slip ഉണ്ടായിരുന്നില്ല എന്ന പോലെ.\n\nCounter-ൽ ഒരേ സമയം പലരും നിൽക്കുന്നുണ്ട്. ഒരാളുടെ ജോലിയിൽ നിന്ന് മറ്റൊരാൾക്ക് എന്ത് കാണാം എന്ന നിയമമാണ് isolation.",
        analogyTable: {
          columns: ["Record room-ൽ", "Database-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["Clerk", "Postgres", "Steps ചെയ്യും, നിയമങ്ങൾ കാക്കും"],
            ["പല steps ഉള്ള slip", "Transaction", "ഒരുമിച്ചുള്ളത്: എല്ലാം, അല്ലെങ്കിൽ ഒന്നുമില്ല"],
            ["പെൻസിൽ കുറിപ്പുകൾ", "COMMIT-ന് മുൻപുള്ള മാറ്റങ്ങൾ", "നിങ്ങൾക്ക് മാത്രം കാണാം"],
            ["സീൽ", "COMMIT", "ഇനി മുതൽ എല്ലാവർക്കും ബാധകം"],
            ["പെൻസിൽ കുറിപ്പുകൾ കളയുന്നത്", "ROLLBACK", "ഒന്നും നടന്നിട്ടില്ല"],
            [
              "അലമാരയിൽ പൂട്ടിവെച്ച ഡയറി",
              "WAL, SSD-യിലെ ഒരു ഫയൽ",
              "സീലിന് മുൻപ് എഴുതും, അതുകൊണ്ട് കറന്റ് പോയാലും ഒന്നും നഷ്ടമാകില്ല",
            ],
            ["Cupboards-ന്റെ ഒരു ഫോട്ടോ", "Snapshot", "മറ്റുള്ളവർ എന്ത് മാറ്റിയാലും നിങ്ങൾ കാണുന്നത് ഒരേ നിമിഷം"],
          ],
        },
        sections: [
          {
            heading: "ACID, ഓരോ അക്ഷരമായി",
            body: "നാല് ഉറപ്പുകൾ ചേർന്ന വാക്കാണ് ACID. Interview-ൽ ഇത് ഇഷ്ടമുള്ള ചോദ്യമാണ്, പക്ഷേ സ്വന്തം ജോലിക്കും നല്ലൊരു പട്ടികയാണ്. ആ order തന്നെ എടുക്കാം: orders-ൽ ഒരു പുതിയ row, products-ൽ ഒരു lamp കുറവ്.\n\nC ഭാഗികമായി നിങ്ങളുടെ ജോലിയാണെന്ന് ശ്രദ്ധിക്കുക. അറിയാവുന്ന നിയമങ്ങൾ മാത്രമേ Postgres-ന് കാക്കാൻ കഴിയൂ.",
            table: {
              columns: ["അക്ഷരം", "ഉറപ്പ്", "കടയിൽ"],
              rows: [
                [
                  "A · Atomicity",
                  "എല്ലാ steps-ഉം, അല്ലെങ്കിൽ ഒന്നുമില്ല",
                  "Stock മാറാതെ ഒരു order ഒരിക്കലും ഉണ്ടാകില്ല",
                ],
                [
                  "C · Consistency",
                  "ഓരോ COMMIT-ന് ശേഷവും database-ന്റെ നിയമങ്ങൾ ശരിയായിരിക്കും",
                  "Table-ൽ CHECK (stock >= 0) എന്ന നിയമം ഉണ്ടെങ്കിൽ stock -1 ആക്കാൻ സമ്മതിക്കില്ല",
                ],
                [
                  "I · Isolation",
                  "ഒരേ സമയത്തെ transactions തമ്മിലുള്ള ശല്യം നിങ്ങൾ തിരഞ്ഞെടുത്ത അത്രയും കുറവായിരിക്കും",
                  "Asha-യുടെ പകുതിയായ order Ravi കാണില്ല",
                ],
                [
                  "D · Durability",
                  "Commit ചെയ്തത് നിലനിൽക്കും, കറന്റ് പോയാലും",
                  "OK പറയുന്നതിന് മുൻപ് Postgres മാറ്റം SSD-യിലെ ഒരു ഡയറിയിൽ എഴുതും",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "One order: two changes that belong together",
              code: `BEGIN;
INSERT INTO orders (user_id, total) VALUES (1, 500);
UPDATE products SET stock = stock - 1 WHERE id = 7;
COMMIT;
-- If anything fails before COMMIT, send ROLLBACK. Then nothing stays.`,
            },
            points: [
              "ആ ഡയറിക്ക് ഒരു പേരുണ്ട്: WAL, write-ahead log. Crash-ന് ശേഷം Postgres അത് വായിച്ച് tables-ൽ ഇല്ലാത്തത് വീണ്ടും ചെയ്യും.",
              "ഒരു command പരാജയപ്പെട്ടാൽ transaction മുഴുവൻ കേടായി. നിങ്ങൾ ROLLBACK അയക്കുന്നത് വരെ പിന്നെയുള്ള എല്ലാ command-നും Postgres error 25P02 തരും.",
              "ഇടയ്ക്ക് connection പോയാൽ Postgres സ്വയം rollback ചെയ്യും. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരു connection മുറിച്ചു, തീരാത്ത order ഇല്ലാതായി.",
            ],
          },
          {
            heading: "Node.js: BEGIN-ഉം COMMIT-ഉം ഒരേ connection-ൽ വേണം",
            body: "ഒരു transaction ഒരു connection-ന്റേതാണ്. പക്ഷേ ആപ്പിന് ഒരു pool ഉണ്ട്: എല്ലാ requests-ഉം പങ്കിടുന്ന കുറച്ച് തുറന്ന connections. pool.query വിളിക്കുമ്പോൾ ഒഴിവുള്ള ഏതെങ്കിലും ഒന്ന് കിട്ടും.\n\nഅതുകൊണ്ട് pool.query ഉപയോഗിച്ചാൽ BEGIN connection 1-ലേക്കും COMMIT connection 2-ലേക്കും പോകാം. നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ ഒറ്റയ്ക്ക് ഇത് ശരിയാകും, കാരണം pool ഓരോ തവണയും ഒരേ connection തരും. രണ്ട് users ആയാൽ തെറ്റും.\n\nപരിഹാരം: pool.connect കൊണ്ട് ഒരു connection കടമെടുക്കുക, എല്ലാം അതിൽ ചെയ്യുക, തിരികെ കൊടുക്കുക.",
            code: {
              language: "js",
              title: "order.mjs: one connection for the whole transaction",
              code: `export async function placeOrder(pool, userId, productId, price) {
  const client = await pool.connect(); // borrow one connection for the whole job
  try {
    await client.query("BEGIN");
    await client.query("INSERT INTO orders (user_id, total) VALUES ($1, $2)", [userId, price]);
    const sold = await client.query(
      "UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0",
      [productId],
    );
    if (sold.rowCount === 0) throw new Error("sold out"); // catch sends ROLLBACK
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {}); // the connection may be gone
    throw error;
  } finally {
    client.release(); // give it back, also after an error
  }
}`,
            },
            points: [
              "തെറ്റായ വഴി രണ്ടുപേരെ വെച്ച് ഞങ്ങൾ പരീക്ഷിച്ചു. Asha-യുടെ ROLLBACK എത്തിയത് Ravi-യുടെ connection-ൽ. Error ഒന്നും കിട്ടാതെ Ravi-യുടെ വിൽപ്പന പോയി, Asha-യുടെ transaction തുറന്നുതന്നെ കിടന്നു.",
              "പല libraries-ലും ഇതിനൊരു helper ഉണ്ട്, ഉദാഹരണത്തിന് Drizzle-ൽ db.transaction. അതിനുള്ളിൽ അത് തരുന്ന object മാത്രം ഉപയോഗിക്കുക, പുറത്തുള്ള പൊതുവായത് അല്ല.",
            ],
          },
          {
            heading: "Isolation levels",
            body: "പൂർണ്ണമായി വേർതിരിക്കാൻ ഏറ്റവും ലളിതമായ വഴി എല്ലാവരും എല്ലാവരെയും കാത്തുനിൽക്കുന്നതാണ്. സുരക്ഷിതമാണ്, പക്ഷേ പതുക്കെയാണ്. അതുകൊണ്ട് SQL standard-ൽ അയഞ്ഞത് മുതൽ കർശനമായത് വരെ നാല് levels ഉണ്ട്. ഓരോ transaction-നും ഒന്ന് തിരഞ്ഞെടുക്കാം. ഒന്നും പറഞ്ഞില്ലെങ്കിൽ Postgres READ COMMITTED ഉപയോഗിക്കും.\n\nസംഭവിക്കാവുന്ന തെറ്റുകൾ വെച്ചാണ് standard ഓരോ level-ഉം വിവരിക്കുന്നത്. അത്തരം തെറ്റിനെ anomaly എന്ന് വിളിക്കും. അടുത്ത ഭാഗത്ത് ഓരോന്നും കാണാം. Standard ചോദിക്കുന്നതിനേക്കാൾ കർശനമാണ് Postgres, അതുകൊണ്ട് അതിന്റെ കോളം വേറെയാണ്.",
            table: {
              columns: ["Level", "Standard അനുവദിക്കുന്നത്", "Postgres-ൽ"],
              rows: [
                [
                  "READ UNCOMMITTED",
                  "Dirty read, non-repeatable read, phantom",
                  "READ COMMITTED പോലെ തന്നെ. Dirty reads ഇല്ല",
                ],
                [
                  "READ COMMITTED (default)",
                  "Non-repeatable read, phantom",
                  "അതേ രണ്ടും. Lost update, write skew എന്നിവയും സംഭവിക്കാം",
                ],
                [
                  "REPEATABLE READ",
                  "Phantom",
                  "Phantom ഇല്ല. Lost update-നെ error 40001 കൊണ്ട് നിർത്തും. Write skew ഇപ്പോഴും സംഭവിക്കാം",
                ],
                ["SERIALIZABLE", "ഒന്നുമില്ല", "ഒന്നുമില്ല. അപകടമുള്ളത് error 40001-ൽ തീരും"],
              ],
            },
            code: {
              language: "sql",
              title: "Choose the level at the start",
              code: `BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT count(*), sum(total) FROM orders;
SELECT status, count(*) FROM orders GROUP BY status;
COMMIT;
-- Both queries see the same moment, so the numbers fit together.`,
            },
            points: [
              "ഒരു query കാണുന്ന ഡാറ്റയുടെ ചിത്രമാണ് snapshot. READ COMMITTED-ൽ ഓരോ command-നും പുതിയത് കിട്ടും. REPEATABLE READ-ലും SERIALIZABLE-ലും transaction മുഴുവൻ ഒരെണ്ണം തന്നെ.",
              "Snapshot tables-ന്റെ copy അല്ല. മാറിയ rows-ന്റെ പഴയ പതിപ്പുകൾ Postgres സൂക്ഷിക്കും, ഏത് പതിപ്പ് ഏത് നിമിഷത്തിന്റേതാണെന്ന് അതിനറിയാം. ഇതിന് MVCC എന്ന് പറയും.",
              "SERIALIZABLE എന്നാൽ: transactions ഒന്നിന് പുറകെ ഒന്നായി ഓടിയ പോലെയുള്ള ഫലം. ഓടുന്നത് ഒരേ സമയം തന്നെയാണ്. ആര് എന്ത് വായിച്ചെന്ന് Postgres നോക്കും, ഫലം അങ്ങനെയാകില്ലെന്ന് സംശയം വന്നാൽ ഒന്നിനെ നിർത്തും. ചിലപ്പോൾ കുഴപ്പമില്ലാത്ത ഒന്നിനെയും നിർത്തും. വീണ്ടും ശ്രമിച്ചാൽ മതി.",
            ],
          },
          {
            heading: "Anomalies, ഓരോന്നായി",
            body: "അഞ്ച് കാര്യങ്ങൾ തെറ്റാം. ആദ്യത്തെ മൂന്ന് വായനയെക്കുറിച്ചാണ്. അവസാനത്തെ രണ്ടെണ്ണം എഴുത്തിനെക്കുറിച്ചാണ്, പണം നഷ്ടപ്പെടുത്തുന്നത് അവയാണ്.\n\nരണ്ട് connections ഒരേ സമയം തുറന്നുവെച്ച് അഞ്ചും ഞങ്ങൾ Postgres 18-ൽ പരീക്ഷിച്ചു.",
            numbered: true,
            points: [
              "Dirty read. Asha stock 0 ആക്കി, പക്ഷേ commit ചെയ്തിട്ടില്ല. Ravi അപ്പോഴേ 0 കാണുന്നു. പിന്നെ Asha rollback ചെയ്യുന്നു. ഒരിക്കലും ഇല്ലാതിരുന്ന ഒന്നാണ് Ravi കണ്ടത്. Postgres-ൽ ഇത് സംഭവിക്കില്ല: Ravi കണ്ടത് 5 തന്നെ.",
              "Non-repeatable read. നിങ്ങളുടെ transaction stock 5 എന്ന് വായിക്കുന്നു. മറ്റൊരാൾ 4 commit ചെയ്യുന്നു. അതേ row വീണ്ടും വായിക്കുമ്പോൾ 4. READ COMMITTED-ൽ ഇത് സാധാരണമാണ്. REPEATABLE READ മുതൽ രണ്ട് തവണയും 5 കാണും.",
              "Phantom read. നിങ്ങളുടെ transaction orders എണ്ണുന്നു: 0. ആരോ ഒന്ന് ചേർത്ത് commit ചെയ്യുന്നു. വീണ്ടും എണ്ണുമ്പോൾ 1. ഒരു row-ഉം മാറിയിട്ടില്ല, പുതിയത് വന്നതാണ്. REPEATABLE READ മുതൽ രണ്ട് തവണയും 0 കിട്ടും.",
              "Lost update. Asha-യും Ravi-യും stock 5 എന്ന് വായിക്കുന്നു. രണ്ട് ആപ്പും 5 - 1 കണക്കാക്കുന്നു. രണ്ടും 4 എഴുതുന്നു. ഒരു വിൽപ്പന കാണാനില്ല. READ COMMITTED-ൽ ഒരു error-ഉം വരില്ല.",
              "Write skew. നിയമം: ഒരാളെങ്കിലും on call ആയിരിക്കണം, അതായത് വിളിച്ചാൽ വരാൻ തയ്യാർ. Asha-യും Ravi-യും on call ആണ്, രണ്ടുപേർക്കും പോകണം. ഓരോ transaction-ഉം രണ്ടുപേരെ കാണുന്നു, അതുകൊണ്ട് ശരി പറയുന്നു. ഓരോന്നും മാറ്റുന്നത് സ്വന്തം row മാത്രം. ഇപ്പോൾ on call ആയി ആരുമില്ല.",
            ],
            table: {
              columns: ["താരതമ്യം", "Lost update", "Write skew"],
              rows: [
                ["ഏത് rows-ലാണ് എഴുതുന്നത്?", "ഒരേ row", "രണ്ട് വേറെ rows"],
                ["എന്താണ് തെറ്റുന്നത്?", "ഒരു മാറ്റത്തിന് മുകളിൽ മറ്റൊന്ന് എഴുതി", "പല rows ചേർന്ന ഒരു നിയമം"],
                ["REPEATABLE READ തടയുമോ?", "തടയും, error 40001", "ഇല്ല"],
                ["SERIALIZABLE തടയുമോ?", "തടയും, error 40001", "തടയും, error 40001"],
              ],
            },
          },
          {
            heading: "സുരക്ഷിതമാകാൻ മൂന്ന് വഴികൾ",
            body: "അപകടമുള്ള രീതി എപ്പോഴും ഒന്നുതന്നെ: വായിക്കുക, കോഡിൽ തീരുമാനിക്കുക, എഴുതുക. വായനയ്ക്കും എഴുത്തിനും ഇടയിൽ മറ്റൊരാൾക്ക് ഡാറ്റ മാറ്റാം.\n\nനിങ്ങൾക്ക് ചേരുന്ന ആദ്യത്തെ വഴി എടുക്കുക. അതാണ് ഏറ്റവും ലളിതം, മിക്കപ്പോഴും ഏറ്റവും വേഗം.",
            table: {
              columns: ["വഴി", "എങ്ങനെ", "എന്തിന് നല്ലത്"],
              rows: [
                [
                  "1 · സ്വയം കണക്കാക്കുന്ന ഒരൊറ്റ UPDATE",
                  "SET stock = stock - 1 WHERE id = 7 AND stock > 0",
                  "Counters, stock, balance",
                ],
                [
                  "2 · Row lock",
                  "SELECT ... FOR UPDATE, പിന്നെ തീരുമാനം, പിന്നെ എഴുത്ത്",
                  "നിങ്ങളുടെ കോഡ് വേണ്ട തീരുമാനം. അടുത്ത user കാത്തിരിക്കും",
                ],
                [
                  "3 · SERIALIZABLE, പിന്നെ വീണ്ടും ശ്രമിക്കുക",
                  "40001 പിടിച്ച് transaction മുഴുവൻ വീണ്ടും ചെയ്യുക",
                  "പല rows ചേർന്ന നിയമങ്ങൾ",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "The lost update, and its cure",
              code: `-- Wrong: 4 was calculated in the app, from an old value.
UPDATE products SET stock = 4 WHERE id = 7;

-- Right: Postgres calculates with the newest value.
UPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0;
-- 0 rows changed means: nothing left.`,
            },
            points: [
              "വഴി 1 എന്തുകൊണ്ട് സുരക്ഷിതം? ആദ്യത്തെ UPDATE തീരുന്നത് വരെ രണ്ടാമത്തേത് കാത്തിരിക്കും. പിന്നെ row വീണ്ടും നോക്കി പുതിയ സംഖ്യ വെച്ച് കണക്കാക്കും. ഞങ്ങളുടെ ടെസ്റ്റിൽ രണ്ട് വിൽപ്പന കഴിഞ്ഞപ്പോൾ 5 - 2 = 3.",
              "Error 40001 ഒരു bug അല്ല. അർത്ഥം ഇതാണ്: ഇടയിൽ മറ്റൊരാൾ വന്നു, വീണ്ടും തുടങ്ങൂ. ഒന്നും save ആയിട്ടില്ല, അതുകൊണ്ട് വീണ്ടും ചെയ്യാം. എല്ലാം വീണ്ടും ചെയ്യുക, വായനയും.",
              "ഈ നിയമത്തെ തൊടുന്ന എല്ലാ transactions-ഉം SERIALIZABLE ആണെങ്കിൽ മാത്രമേ വഴി 3 ഫലിക്കൂ. ഒന്ന് അതോടെയും മറ്റൊന്ന് അതില്ലാതെയും ഞങ്ങൾ ഓടിച്ചു, write skew തിരിച്ചുവന്നു.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഒരുമിച്ച് മാത്രം ശരിയാകുന്ന രണ്ടോ അതിലധികമോ മാറ്റങ്ങളുണ്ടോ?",
            ifYes: "അവ ഒരൊറ്റ transaction-ൽ, ഒരൊറ്റ connection-ൽ വെക്കുക.",
            ifNo: "ഒരൊറ്റ command പകുതിയിൽ നിൽക്കില്ല. BEGIN വേണ്ട.",
          },
          {
            question: "കോഡ് ഒരു സംഖ്യ വായിച്ച്, തീരുമാനിച്ച്, തിരികെ എഴുതുന്നുണ്ടോ?",
            ifYes:
              "BEGIN പോരാ. ഒരൊറ്റ UPDATE അത് ചെയ്യട്ടെ, അല്ലെങ്കിൽ row lock ചെയ്യുക, അല്ലെങ്കിൽ SERIALIZABLE ഉപയോഗിച്ച് വീണ്ടും ശ്രമിക്കുക.",
            ifNo: "Default ആയ READ COMMITTED സാധാരണ മതി.",
          },
          {
            question: "നിയമം പല rows നോക്കുന്നുണ്ടോ, ഉദാഹരണത്തിന്: ഒരാളെങ്കിലും വേണം?",
            ifYes:
              "Write skew ഓർക്കുക. SERIALIZABLE, അല്ലെങ്കിൽ നിയമം വായിക്കുന്ന എല്ലാ rows-ഉം lock ചെയ്യുക.",
            ifNo: "ആ ഒരു row സംരക്ഷിച്ചാൽ മതി.",
          },
          {
            question: "ഒരു report പല തവണ വായിക്കുന്നുണ്ടോ, എണ്ണങ്ങൾ തമ്മിൽ ഒത്തുപോകണോ?",
            ifYes: "REPEATABLE READ ഉപയോഗിക്കുക, എല്ലാ queries-ഉം ഒരേ നിമിഷം കാണും.",
            ifNo: "Default തന്നെ മതി.",
          },
        ],
        howItWorks: [
          "ആപ്പ് pool-ൽ നിന്ന് ഒരു connection കടമെടുത്ത് BEGIN അയക്കുന്നു.",
          "ഓരോ മാറ്റവും row-ന്റെ ഒരു പുതിയ പതിപ്പ് ഉണ്ടാക്കും, തീർന്നിട്ടില്ല എന്ന അടയാളത്തോടെ. മറ്റുള്ളവർ കാണുന്നത് പഴയത് തന്നെ.",
          "മറ്റൊരു transaction-ന് അതേ row മാറ്റണമെങ്കിൽ അത് കാത്തിരിക്കും.",
          "COMMIT വരുമ്പോൾ, WAL SSD-യിൽ എത്തിയെന്ന് Postgres ആദ്യം ഉറപ്പാക്കും.",
          "പിന്നെ പുതിയ പതിപ്പുകൾ എല്ലാം ഒരുമിച്ച് ബാധകമാകും, ആപ്പിന് OK കിട്ടും.",
          "ROLLBACK വന്നാലോ connection പോയാലോ പുതിയ പതിപ്പുകൾ കണക്കിലെടുക്കില്ല, പിന്നീട് വൃത്തിയാക്കും.",
        ],
        wordsToKnow: [
          {
            term: "Transaction",
            plain: "Database steps-ന്റെ ഒരു കൂട്ടം: എല്ലാം നടക്കും, അല്ലെങ്കിൽ ഒന്നുമില്ല.",
          },
          { term: "COMMIT", plain: "മാറ്റങ്ങൾ എല്ലാവർക്കും ബാധകമാക്കുന്ന command." },
          { term: "ROLLBACK", plain: "Transaction-ലെ എല്ലാ മാറ്റങ്ങളും കളയുന്ന command." },
          {
            term: "ACID",
            plain:
              "നാല് ഉറപ്പുകൾ: എല്ലാം അല്ലെങ്കിൽ ഒന്നുമില്ല, നിയമങ്ങൾ തെറ്റില്ല, users തമ്മിൽ ശല്യമില്ല, save ചെയ്തത് പോകില്ല.",
          },
          {
            term: "Isolation level",
            plain: "ഒരേ സമയം ഓടുന്ന മറ്റ് transactions-ൽ നിന്ന് ഇതിനെ എത്ര കർശനമായി വേർതിരിക്കുന്നു എന്നത്.",
          },
          {
            term: "Anomaly",
            plain: "രണ്ട് transactions ഒരേ സമയം ഓടിയത് കൊണ്ട് മാത്രം ഉണ്ടാകുന്ന തെറ്റായ ഫലം.",
          },
          { term: "Dirty read", plain: "ഇനിയും commit ചെയ്യാത്ത മാറ്റം കാണുന്നത്." },
          {
            term: "Non-repeatable read",
            plain: "ഒരു transaction-ൽ ഒരേ row രണ്ട് തവണ വായിച്ച് രണ്ട് ഉത്തരം കിട്ടുന്നത്.",
          },
          {
            term: "Phantom read",
            plain: "ഒരേ തിരച്ചിൽ രണ്ട് തവണ ഓടിക്കുമ്പോൾ പുതിയ rows വന്നിരിക്കുന്നത്.",
          },
          {
            term: "Lost update",
            plain: "രണ്ട് users ഒരേ row എഴുതുന്നു, ഒരാളുടെ മാറ്റം മറ്റേയാളുടേതിന് അടിയിൽ പോകുന്നു.",
          },
          {
            term: "Write skew",
            plain: "രണ്ട് users വേറെ rows മാറ്റുന്നു, രണ്ടും ചേർന്ന് ഒരു നിയമം തെറ്റിക്കുന്നു.",
          },
          {
            term: "Snapshot",
            plain: "ഒരു നിമിഷത്തെ ഡാറ്റയുടെ അവസ്ഥ. Query അത് തന്നെ നോക്കിക്കൊണ്ടിരിക്കും.",
          },
          {
            term: "Row lock",
            plain: "ഒരു row-ലെ അടയാളം: ഞാൻ ഇത് മാറ്റുകയാണ്, മാറ്റേണ്ട മറ്റുള്ളവർ കാത്തിരിക്കുക.",
          },
          {
            term: "Error 40001",
            plain: "Postgres പറയുന്നു: ഇടയിൽ മറ്റൊരു transaction വന്നു. നിങ്ങളുടേത് വീണ്ടും തുടങ്ങൂ.",
          },
        ],
        whenToUse:
          "രണ്ടോ അതിലധികമോ മാറ്റങ്ങൾ ഒരുമിച്ച് മാത്രം ശരിയാകുമ്പോൾ transaction ഉപയോഗിക്കുക: order-ഉം അതിന്റെ stock-ഉം, പണം പോകുന്നതും വരുന്നതും.\n\nഒരൊറ്റ UPDATE-നോ INSERT-നോ BEGIN വേണ്ട. Postgres സ്വയം അതിന് ചുറ്റും ഒരു ചെറിയ transaction ഉണ്ടാക്കും.\n\nകോഡ് ഒരു സംഖ്യ വായിച്ച്, തീരുമാനിച്ച്, തിരികെ എഴുതുന്നുണ്ടെങ്കിൽ BEGIN മാത്രം പോരാ. അവസാന ഭാഗത്തെ മൂന്ന് വഴികളിൽ ഒന്ന് കൂടി വേണം.",
        complexityOrCost:
          "സാധാരണ transaction-ന് അധികച്ചെലവ് മിക്കവാറും ഇല്ല: BEGIN, COMMIT എന്ന രണ്ട് ചെറിയ messages. പക്ഷേ തീരുന്നത് വരെ ഒരു connection തിരക്കിലായിരിക്കും, അതുകൊണ്ട് ചെറുതാക്കി വെക്കുക.\n\nകർശനമായ levels നിങ്ങളുടെ transaction-നെ error 40001 കൊണ്ട് അവസാനിപ്പിക്കാം. വീണ്ടും ശ്രമിക്കുന്ന കോഡാണ് അതിന്റെ വില.",
        commonTrap:
          "BEGIN-ഉം COMMIT-ഉം മറ്റ് users-നെ തടയുമെന്ന് കരുതുന്നത്.\n\nതടയില്ല. ഞങ്ങളുടെ ടെസ്റ്റിൽ രണ്ട് transactions stock 5 വായിച്ചു, രണ്ടും 4 എഴുതി, രണ്ടിനും വിജയിച്ചെന്ന് മറുപടി കിട്ടി. രണ്ട് lamp വിറ്റു, പക്ഷേ stock കുറഞ്ഞത് ഒന്ന് മാത്രം.",
        realWork: [
          {
            situation: "ചില orders ഉണ്ട്, പക്ഷേ അവയുടെ stock കുറഞ്ഞിട്ടില്ല",
            notice: "അപൂർവ്വമായേ ഉണ്ടാകൂ, പലപ്പോഴും deploy-നോ crash-നോ ശേഷം.",
            think: "ഒരുമിച്ച് വേണ്ട രണ്ട് മാറ്റങ്ങൾ ഒരു transaction-ൽ അല്ല.",
            act: "ആദ്യം അത്തരം orders ഒരു query കൊണ്ട് എണ്ണുക. പിന്നെ അടുത്തടുത്തുള്ള രണ്ട് pool.query വിളികൾ കണ്ടെത്തി ഒരു transaction-ൽ ആക്കുക.",
          },
          {
            situation: "തിരക്കുള്ള വൈകുന്നേരത്തിന് ശേഷം stock കൂടുതലായി കാണുന്നു",
            notice: "40 orders ഉണ്ട്, stock കുറഞ്ഞത് 37 മാത്രം. Log-ൽ error ഇല്ല.",
            think: "Lost update: ആപ്പിൽ വായിച്ചു, അവിടെ കണക്കാക്കി, തിരികെ എഴുതി.",
            act: "ഉറപ്പാക്കാൻ ഒരു ടെസ്റ്റിൽ വാങ്ങൽ ഒരേ സമയം രണ്ട് തവണ ഓടിക്കുക. പിന്നെ കണക്ക് UPDATE ചെയ്യട്ടെ: stock = stock - 1.",
          },
          {
            situation: "ഒരു report-ലെ ആകെ എണ്ണം അതിലെ പട്ടികയുമായി ഒത്തുപോകുന്നില്ല",
            notice: "ആകെ 101 orders എന്ന് പറയുന്നു, പട്ടികയിൽ 100.",
            think: "രണ്ട് queries, രണ്ട് snapshots. ഇടയിൽ ഒരു order വന്നു.",
            act: "തിരക്കില്ലാത്ത സമയത്ത് രണ്ട് എണ്ണവും താരതമ്യം ചെയ്യുക. അപ്പോൾ ശരിയാണെങ്കിൽ ഈ report-ന് REPEATABLE READ ഉപയോഗിക്കുക. Dashboard-ലെ live എണ്ണത്തിന് ഒന്നും ചെയ്യേണ്ട: അവിടെ ഇത് ആർക്കും ആവശ്യമില്ല.",
          },
          {
            situation: "SERIALIZABLE-ലേക്ക് മാറി, ഇപ്പോൾ users errors കാണുന്നു",
            notice: "Log നിറയെ: could not serialize access.",
            think: "ഇത് error 40001 ആണ്. Level അതിന്റെ ജോലി ചെയ്യുന്നു, പക്ഷേ കോഡ് വീണ്ടും ശ്രമിക്കുന്നില്ല.",
            act: "എത്ര തവണ വരുന്നു എന്ന് എണ്ണുക. ചെറിയ ക്രമമില്ലാത്ത ഇടവേളയോടെ ഏകദേശം അഞ്ച് തവണ വരെ transaction മുഴുവൻ വീണ്ടും ചെയ്യുക. എപ്പോഴും വരുന്നുണ്ടെങ്കിൽ ഒരേ rows വേണ്ടവർ കൂടുതലാണ്: row lock ഉപയോഗിക്കുക.",
          },
          {
            situation: "ആപ്പ് നിൽക്കുന്നു, database ഒന്നും ചെയ്യാത്ത പോലെ",
            notice:
              "Connections-ന്റെ പട്ടികയായ pg_stat_activity-യിൽ ചിലത് മിനിറ്റുകളായി idle in transaction എന്ന് കാണിക്കുന്നു.",
            think:
              "ആരോ BEGIN അയച്ചു, അവസാനിപ്പിച്ചില്ല. അതിന്റെ locks-ഉം connection-ഉം ഇപ്പോഴും വിട്ടിട്ടില്ല.",
            act: "ഈ connection-ന്റെ അവസാനത്തെ query നോക്കി കോഡ് കണ്ടെത്തുക. release ഒരു finally block-ൽ വെക്കുക, കരുതലിന് idle_in_transaction_session_timeout-ഉം വെക്കുക.",
          },
          {
            situation: "സുരക്ഷയ്ക്കായി ആപ്പ് മുഴുവൻ SERIALIZABLE ആക്കണമെന്ന് കൂടെ ജോലി ചെയ്യുന്നയാൾ പറയുന്നു",
            notice: "തെറ്റായ ഡാറ്റ ഒന്നുമില്ല, ഒരു പേടി മാത്രം.",
            think: "വായിച്ച്, തീരുമാനിച്ച്, എഴുതുന്ന transactions ഏതൊക്കെ? സാധാരണ കുറച്ചേ ഉള്ളൂ.",
            act: "ആ കുറച്ചെണ്ണം എഴുതിവെച്ച് ഓരോന്നും ഏറ്റവും ലളിതമായ വഴിയിൽ ശരിയാക്കുക. ബാക്കിയുള്ളവയിൽ ഒന്നും ചെയ്യേണ്ട: READ COMMITTED മതി.",
          },
        ],
        realWorldUse:
          "Postgres-ന്റെ കൂടെ വരുന്ന backup tool ആയ pg_dump എടുക്കാം. വലിയ കടയുടെ backup-ന് ഒരു മണിക്കൂർ എടുക്കാം, ആ സമയത്തും ആളുകൾ വാങ്ങിക്കൊണ്ടിരിക്കും.\n\nREAD COMMITTED-ൽ tables ഒന്നിന് പുറകെ ഒന്നായി വായിച്ചാലോ? 10:50-ന് വന്ന ഒരു order backup-ൽ ഉണ്ടാകാം, പക്ഷേ അത് വാങ്ങിയ ആൾ 10:45-നാണ് ചേർന്നത്, users table അതിന് മുൻപേ copy ചെയ്തുകഴിഞ്ഞു. ഭാഗങ്ങൾ തമ്മിൽ ഒത്തുപോകില്ല.\n\nഅതുകൊണ്ട് pg_dump REPEATABLE READ ഉള്ള ഒരു transaction തുറന്ന് എല്ലാം അതിൽ വായിക്കും. തുടക്കത്തിൽ എങ്ങനെയായിരുന്നോ അങ്ങനെയാണ് എല്ലാ tables-ഉം കാണുക. കട നിർത്തേണ്ട, backup-ലെ ഭാഗങ്ങൾ തമ്മിൽ ചേരും.",
        edgeCases: [
          "തിരിച്ചെടുക്കാൻ പറ്റാത്ത mail: transaction-നുള്ളിൽ നിങ്ങൾ mail അയച്ചു, പിന്നെ അത് rollback ആയി. Order ഇല്ലാതായി, പക്ഷേ mail user-ന് കിട്ടിക്കഴിഞ്ഞു. പരിഹാരം: COMMIT-ന് ശേഷം mail അയക്കുക.",
          "ഒളിപ്പിച്ച error: ഒരു command പരാജയപ്പെട്ടു, കോഡ് error പിടിച്ച് മിണ്ടാതെ COMMIT-ലേക്ക് പോയി. Postgres പരാതി പറയില്ല. ROLLBACK എന്ന് മറുപടി തരും, ഒന്നും save ആകില്ല. പരിഹാരം: transaction-നുള്ളിൽ errors ഒളിപ്പിക്കരുത്.",
          "നമ്പറുകളിലെ വിടവ്: order 1 rollback ആയി, അടുത്ത order-ന് നമ്പർ 2 കിട്ടി. തനിയെ വരുന്ന നമ്പറുകൾ തിരികെ കിട്ടില്ല. പരിഹാരം വേണ്ട. വിടവില്ലാത്ത നമ്പർ നിയമപ്രകാരം വേണ്ടിടത്ത്, ഉദാഹരണത്തിന് invoices-ൽ, ഇത് ഉപയോഗിക്കരുത്.",
          "എല്ലായിടത്തും ഒരേ സമയം: now() തരുന്നത് transaction തുടങ്ങിയ സമയമാണ്, ഈ നിമിഷമല്ല. 300 ms കഴിഞ്ഞും ഞങ്ങൾക്ക് അതേ സമയം കിട്ടി. പരിഹാരം: അളക്കാനാണെങ്കിൽ clock_timestamp() ഉപയോഗിക്കുക.",
        ],
        seniorEdgeCases: [
          "Snapshot എടുക്കുന്നത് വൈകിയാണ്: BEGIN ISOLATION LEVEL REPEATABLE READ അപ്പോൾ ഫോട്ടോ എടുക്കില്ല. ആദ്യത്തെ query ആണ് എടുക്കുന്നത്. BEGIN-നും ആദ്യത്തെ SELECT-നും ഇടയിൽ commit ചെയ്ത മാറ്റം കാണാം.",
          "പഴയ transactions വൃത്തിയാക്കൽ തടയും: തുറന്നിരിക്കുന്ന ഒരു snapshot-ന് വേണ്ടിവന്നേക്കാവുന്ന പഴയ row പതിപ്പുകൾ Postgres-ന് കളയാൻ പറ്റില്ല. ഞങ്ങളുടെ ടെസ്റ്റിൽ പഴയ transaction തീരുന്നത് വരെ 50 പഴയ പതിപ്പുകൾ കിടന്നു. മണിക്കൂറുകൾ ഓടുന്ന report tables-നെ വലുതാക്കും.",
          "40001 എവിടെ വരും: lost update-ൽ UPDATE-ലാണ് വരുന്നത്. Write skew-ൽ ഞങ്ങളുടെ ടെസ്റ്റിൽ COMMIT-ലാണ് വന്നത്. അതുകൊണ്ട് COMMIT-ഉം try block-നുള്ളിൽ വേണം.",
          "പേര് ഒന്ന്, അർത്ഥം വേറെ: MySQL-ലെ REPEATABLE READ Postgres-ലേത് പോലെയല്ല. അവിടെ lost update error ഇല്ലാതെ കടന്നുപോകാം. പേര് വിശ്വസിക്കുന്നതിന് മുൻപ് നിങ്ങളുടെ database-ന്റെ isolation രേഖ വായിക്കുക.",
        ],
        fadedCode: {
          title: "Transaction-ന് മുഴുവൻ ഒരൊറ്റ connection",
          prompt: "എല്ലാ commands-ഉം ഒരേ connection-ൽ എത്തണം. ഏത് വരിയാണ് ഇല്ലാത്തത്?",
          codeBefore: `async function cancelOrder(pool, orderId, productId) {
`,
          codeAfter: `
  try {
    await client.query("BEGIN");
    const done = await client.query(
      "UPDATE orders SET status = 'cancelled' WHERE id = $1 AND status <> 'cancelled'",
      [orderId],
    );
    if (done.rowCount === 1) { // a second click changes 0 rows
      await client.query("UPDATE products SET stock = stock + 1 WHERE id = $1", [productId]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}`,
          options: [
            {
              label: "  const client = await pool.connect();",
              isCorrect: true,
              feedback: "ഒരു connection കടമെടുക്കും, എല്ലാത്തിനും അത് ഉപയോഗിക്കും, അവസാനം തിരികെ കൊടുക്കും.",
            },
            {
              label: "  const client = pool;",
              isCorrect: false,
              feedback:
                "അപ്പോൾ ഓരോ query-ക്കും വേറെ connection കിട്ടാം. BEGIN-ഉം COMMIT-ഉം ഒരേയിടത്ത് എത്തണമെന്നില്ല. Pool-ന് release-ഉം ഇല്ല.",
            },
            {
              label: "  const client = new Pool();",
              isCorrect: false,
              feedback: "ഓരോ വിളിക്കും പുതിയ pool. പുതിയ connections തുറക്കും, ഒന്നും പങ്കിടില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "രണ്ടുപേർ on call ആണ്. രണ്ടുപേരും ഒരേ നിമിഷം leave അമർത്തി, രണ്ടും വിജയിച്ചു. ഓരോരുത്തരും മാറ്റിയത് സ്വന്തം row മാത്രം.",
            choices: ["Dirty read", "Write skew", "Lost update"],
            answer: "Write skew",
            why: "രണ്ട് വേറെ rows, തെറ്റിയത് ഒരു നിയമം. രണ്ടുപേരും ഒരേ row ആണ് എഴുതിയതെങ്കിൽ lost update ആകും.",
          },
          {
            scenario:
              "ഒരു transaction-ൽ നിങ്ങൾ വില രണ്ട് തവണ വായിക്കുന്നു. ഇടയിൽ ആരോ പുതിയ വില commit ചെയ്തു, നിങ്ങൾക്ക് വേറെ സംഖ്യ കിട്ടി.",
            choices: ["Phantom read", "Dirty read", "Non-repeatable read"],
            answer: "Non-repeatable read",
            why: "ഒരേ row രണ്ട് ഉത്തരം തന്നു. പുതിയ വില commit ചെയ്തതാണ്, അതുകൊണ്ട് dirty read അല്ല.",
          },
          {
            scenario: "ഒരു page counter സംഖ്യ വായിച്ച്, JavaScript-ൽ 1 കൂട്ടി, തിരികെ എഴുതുന്നു.",
            choices: [
              "UPDATE ... SET views = views + 1",
              "Put BEGIN and COMMIT around it",
              "Add an index",
            ],
            answer: "UPDATE ... SET views = views + 1",
            why: "ഏറ്റവും പുതിയ സംഖ്യ വെച്ച് Postgres കണക്കാക്കും. BEGIN മാത്രം lost update തടയില്ല.",
          },
          {
            scenario: "നിങ്ങളുടെ transaction error 40001-ൽ അവസാനിച്ചു.",
            choices: [
              "Repeat only the last command",
              "Repeat the whole transaction",
              "Tell the user that the data is damaged",
            ],
            answer: "Repeat the whole transaction",
            why: "ഒന്നും save ആയിട്ടില്ല. വായിച്ചത് പഴയതാകാം, അതുകൊണ്ട് തുടക്കം മുതൽ ചെയ്യുക.",
          },
          {
            scenario: "മാസ report ആറ് queries ഓടിക്കുന്നു, എല്ലാ എണ്ണങ്ങളും ഒരേ നിമിഷത്തെ ആകണം.",
            choices: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ"],
            answer: "REPEATABLE READ",
            why: "Transaction മുഴുവൻ ഒരൊറ്റ snapshot. READ COMMITTED-ൽ ഓരോ query-ക്കും പുതിയത് കിട്ടും.",
          },
          {
            scenario: "500 rows മാറ്റുന്ന ഒരൊറ്റ UPDATE ഓടിക്കുന്നു, പകുതിയിൽ server crash ആയി.",
            choices: ["No row is changed", "250 rows are changed", "The table is locked for ever"],
            answer: "No row is changed",
            why: "ഒരു command സ്വന്തമായി ഒരു ചെറിയ transaction ആണ്: എല്ലാം, അല്ലെങ്കിൽ ഒന്നുമില്ല.",
          },
        ],
        interview: {
          howItIsAsked: [
            "ACID എന്നാൽ എന്ത്? ഓരോ അക്ഷരത്തിനും ഒരു ഉദാഹരണം പറയാമോ?",
            "ഏതൊക്കെ isolation levels അറിയാം, Postgres-ന്റെ default ഏത്?",
            "Non-repeatable read-ഉം phantom read-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "രണ്ട് users ഒരേ സമയം വാങ്ങി, stock തെറ്റി. Transaction ഉണ്ടായിട്ടും എന്തുകൊണ്ട്?",
            "Write skew എന്താണ്, എങ്ങനെ തടയും?",
            "Postgres error 40001 തന്നാൽ എന്ത് ചെയ്യും?",
          ],
          qa: [
            {
              question: "ഒരു ഉദാഹരണം വെച്ച് ACID വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "കടയിലെ ഒരു order എടുക്കാം: ഒരു പുതിയ order row, stock-ൽ ഒന്ന് കുറവ്. Atomicity: രണ്ട് മാറ്റവും നടക്കും, അല്ലെങ്കിൽ ഒന്നുമില്ല. Consistency: stock പൂജ്യത്തിൽ താഴെ പോകരുത് പോലുള്ള നിയമങ്ങൾ commit-ന് ശേഷവും ശരിയായിരിക്കും.\n\nIsolation: എന്റെ പകുതിയായ order മറ്റുള്ളവർ കാണില്ല. Durability: database OK പറഞ്ഞാൽ കറന്റ് പോയാലും order ഉണ്ടാകും, കാരണം മാറ്റം ആദ്യം disk-ലെ log-ൽ എഴുതിയിട്ടുണ്ട്.",
            },
            {
              question: "Node.js-ൽ transaction ശരിയായി എങ്ങനെ ഉപയോഗിക്കും?",
              sampleAnswer:
                "pool.connect കൊണ്ട് ഒരു client എടുക്കും, BEGIN-ഉം എല്ലാ queries-ഉം COMMIT-ഉം ആ client-ൽ അയക്കും. Error വന്നാൽ ROLLBACK, finally-ൽ client തിരികെ കൊടുക്കും.\n\nഇതിന് pool.query ഉപയോഗിക്കില്ല, കാരണം ഓരോ വിളിക്കും വേറെ connection കിട്ടാം. ഒരു user ഉള്ളപ്പോൾ ശരിയാണെന്ന് തോന്നും, പലരായാൽ തെറ്റും.",
            },
            {
              question: "Isolation levels ഏതൊക്കെ, Postgres-ന് എന്താണ് പ്രത്യേകത?",
              sampleAnswer:
                "Standard-ൽ നാലെണ്ണം: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE. Postgres-ന്റെ default READ COMMITTED ആണ്, അതിൽ ഓരോ statement-നും പുതിയ snapshot കിട്ടും.\n\nPostgres standard-നേക്കാൾ കർശനമാണ്. Dirty reads ഒരിക്കലും കാണിക്കില്ല, അതിന്റെ REPEATABLE READ-ൽ phantom-ഉം ഇല്ല. പക്ഷേ REPEATABLE READ-ൽ write skew സംഭവിക്കാം. അത് തടയുന്നത് SERIALIZABLE മാത്രം, ഒരു transaction-നെ error 40001 കൊണ്ട് അവസാനിപ്പിച്ചാണ് അത് ചെയ്യുന്നത്.",
            },
            {
              question: "Lost update-ഉം write skew-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
              sampleAnswer:
                "Lost update-ൽ രണ്ട് transactions ഒരേ row വായിച്ച് രണ്ടും അത് എഴുതും. രണ്ടാമത്തേത് ആദ്യത്തേതിന് മുകളിൽ എഴുതും. Write skew-ൽ ഒരേ ഡാറ്റ വായിക്കും, പക്ഷേ വേറെ rows എഴുതും, രണ്ടും ചേർന്ന് ഒരു നിയമം തെറ്റിക്കും. ഉദാഹരണം: ഒരാളെങ്കിലും on call വേണം.\n\nREPEATABLE READ മുതൽ Postgres lost update തടയും. Write skew-ന് SERIALIZABLE വേണം, അല്ലെങ്കിൽ നിയമം വായിക്കുന്ന എല്ലാ rows-ലും lock.",
            },
            {
              question: "കോഡ് stock വായിക്കുന്നു, പരിശോധിക്കുന്നു, തിരികെ എഴുതുന്നു. എങ്ങനെ സുരക്ഷിതമാക്കും?",
              sampleAnswer:
                "ആദ്യം ഒരൊറ്റ statement-ൽ ചെയ്യാൻ നോക്കും: UPDATE products SET stock = stock - 1 WHERE id = ... AND stock > 0, ഒരു row മാറിയോ എന്നും നോക്കും. തീരുമാനത്തിന് ആപ്പിലെ കോഡ് വേണമെങ്കിൽ SELECT ... FOR UPDATE കൊണ്ട് row lock ചെയ്യും.\n\nപല rows ചേർന്ന നിയമങ്ങൾക്ക് SERIALIZABLE. 40001 വന്നാൽ ചെറിയ ക്രമമില്ലാത്ത ഇടവേളയോടെ, പരിധി വെച്ച്, transaction മുഴുവൻ വീണ്ടും ചെയ്യും. മറ്റ് services-നെ വിളിക്കുന്നത് പുറത്ത് വെക്കും, കാരണം അതും ആവർത്തിക്കും.",
            },
          ],
        },
        quiz: {
          question:
            "Stock 5 ആണ്. READ COMMITTED-ൽ രണ്ട് transactions ഒരേ സമയം ഓടുന്നു. രണ്ടും SELECT കൊണ്ട് 5 വായിക്കുന്നു, ആപ്പിൽ 5 - 1 കണക്കാക്കി ഫലം എഴുതുന്നു. രണ്ടും commit ചെയ്യുന്നു. Stock എത്ര?",
          options: [
            {
              label: "3, കാരണം രണ്ടും transaction-ലാണ്",
              isCorrect: false,
              feedback: "ആപ്പിലുള്ള സംഖ്യ transaction പുതുക്കില്ല. രണ്ടും 5 വായിച്ചു, അതുകൊണ്ട് രണ്ടും 4 എഴുതി.",
            },
            {
              label: "5, കാരണം Postgres രണ്ടിനെയും നിർത്തും",
              isCorrect: false,
              feedback: "ഈ level-ൽ ആരെയും നിർത്തില്ല. രണ്ടാമത്തേത് അല്പനേരം കാത്തിരിക്കും, അത്രമാത്രം.",
            },
            {
              label: "4, ഒരു error-ഉം ഇല്ല",
              isCorrect: true,
              feedback: "ശരി. ഇതാണ് lost update. SET stock = stock - 1 ആയിരുന്നെങ്കിൽ 3 കിട്ടിയേനെ.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Two customers, one database",
    goal: "See what a transaction promises, what each isolation level hides from you, and which two mistakes still get through.",
    durationSeconds: 56,
    steps: [
      {
        sceneId: "txn-all-or-nothing",
        label: "1 · All or nothing",
        badge: "What if it crashes in the middle?",
        caption:
          "A new order needs two changes: the order and the stock. If the server crashes after the first one, neither stays.",
        mlCaption:
          "പുതിയ order-ന് രണ്ട് മാറ്റം വേണം: order-ഉം stock-ഉം. ആദ്യത്തേത് കഴിഞ്ഞ് server crash ആയാൽ ഒന്നും നിലനിൽക്കില്ല.",
        durationMs: 11000,
        predict: {
          prompt:
            "Asha changes the stock from 5 to 4 but has not committed yet. What does Ravi read?",
          options: [
            {
              label: "4, the new value",
              isCorrect: false,
              feedback: "Asha could still roll back. Press Next to see what Postgres does.",
            },
            {
              label: "5, the old value",
              isCorrect: true,
              feedback: "Unfinished changes stay hidden from others.",
            },
          ],
        },
      },
      {
        sceneId: "txn-dirty-read",
        label: "2 · Not finished yet",
        badge: "Can others see my unfinished work?",
        caption:
          "Asha has written 4 but has not committed. Ravi still reads 5. Postgres never shows unfinished changes. Seeing them would be a dirty read.",
        mlCaption:
          "Asha 4 എന്ന് എഴുതി, പക്ഷേ commit ചെയ്തിട്ടില്ല. Ravi വായിക്കുന്നത് ഇപ്പോഴും 5. തീരാത്ത മാറ്റം Postgres ഒരിക്കലും കാണിക്കില്ല. കണ്ടാൽ അത് dirty read ആണ്.",
        durationMs: 11000,
      },
      {
        sceneId: "txn-snapshot",
        label: "3 · Snapshot",
        badge: "Same question, same answer?",
        caption:
          "A report reads twice. In between, somebody commits. READ COMMITTED shows 5, then 4. REPEATABLE READ keeps one snapshot and shows 5 twice.",
        mlCaption:
          "ഒരു report രണ്ട് തവണ വായിക്കുന്നു. ഇടയിൽ ആരോ commit ചെയ്യുന്നു. READ COMMITTED ആദ്യം 5, പിന്നെ 4 കാണിക്കും. REPEATABLE READ ഒരൊറ്റ snapshot വെക്കും, രണ്ട് തവണയും 5.",
        durationMs: 11000,
        predict: {
          prompt:
            "Stock is 5. Asha's app and Ravi's app both read it, both subtract 1, and both write their result. What is the stock now?",
          options: [
            {
              label: "3",
              isCorrect: false,
              feedback: "This would be right, but each app only knows the 5. Press Next.",
            },
            {
              label: "4",
              isCorrect: true,
              feedback: "Both write the same number. One sale is lost.",
            },
          ],
        },
      },
      {
        sceneId: "txn-lost-update",
        label: "4 · Lost update",
        badge: "Where did one sale go?",
        caption:
          "Both read 5, both write 4. Two lamps are sold, but the stock drops by one. Let Postgres calculate instead, and you get 3.",
        mlCaption:
          "രണ്ടുപേരും 5 വായിച്ചു, രണ്ടുപേരും 4 എഴുതി. രണ്ട് lamp വിറ്റു, stock കുറഞ്ഞത് ഒന്ന് മാത്രം. കണക്ക് Postgres ചെയ്യട്ടെ, അപ്പോൾ 3 കിട്ടും.",
        durationMs: 11000,
        predict: {
          prompt:
            "One person must stay on call. Asha and Ravi both check: two are here, so I can go. Each changes only their own row. The isolation level is the default. Who stays?",
          options: [
            {
              label: "One of them. The database notices it",
              isCorrect: false,
              feedback: "Only at the strictest level. Press Next.",
            },
            {
              label: "Nobody",
              isCorrect: true,
              feedback: "They changed different rows, so nobody was in the way.",
            },
          ],
        },
      },
      {
        sceneId: "txn-write-skew",
        label: "5 · Write skew",
        badge: "Why is nobody on call?",
        caption:
          "Each saw two people and left. Different rows, one broken rule: write skew. SERIALIZABLE stops one of them with error 40001. Then try again.",
        mlCaption:
          "ഓരോരുത്തരും രണ്ടുപേരെ കണ്ടു, പോയി. വേറെ rows, പക്ഷേ നിയമം തെറ്റി: write skew. SERIALIZABLE ഒരാളെ error 40001 കൊണ്ട് നിർത്തും. പിന്നെ വീണ്ടും ശ്രമിക്കുക.",
        durationMs: 12000,
      },
    ],
  },
};
