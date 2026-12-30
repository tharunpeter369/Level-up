import type { StudyCard } from "@skillforge/shared";

export const ROW_LOCKING_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
  title: "Row locking (SELECT ... FOR UPDATE)",
  category: "Type: Safety tool for users who change the same data",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
      label: "Transactions, ACID & isolation",
    },
    {
      moduleNumber: 1,
      slug: "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
      label: "Concurrency: races, locks & deadlocks",
    },
  ],
  oneLiner:
    "Two customers want the last lamp at the same moment. A row lock makes them take turns: the first one finishes, and only then the second one looks at the stock and sees 0. The lock is on one row in Postgres, so it works even if your app runs on ten servers.",
  analogy:
    "In the record room, each folder can carry one name tag. Asha tells the clerk: I want to change folder 7. The clerk puts her tag on it.\n\nRavi wants to change the same folder. He must wait until Asha is finished and her tag is removed. Then he gets the folder with her changes in it, not the old one.\n\nSomebody who only wants to read does not wait. The clerk shows him the last finished version. And folder 8 has no tag, so nobody waits there.",
  whenToUse:
    "One UPDATE with a condition, such as WHERE stock > 0, is the first choice for counters and stock.\n\nUse SELECT ... FOR UPDATE when your code must look at the row before it decides, and many users want the same row.\n\nUse a version number when people edit something for minutes and seldom collide. Do not lock for data that you only read and show.",
  complexityOrCost:
    "The lock itself is cheap. The waiting is what costs: everyone who wants this row stands behind you until your COMMIT.\n\nIn our test, 10 buyers wanted one row, and each one held the lock during a payment call of 300 ms. The last one was done after about 3 seconds. With the call outside the lock, it took about 0.3 seconds.",
  commonTrap:
    "Thinking that a normal SELECT inside BEGIN protects the row.\n\nIt does not. In our test, two transactions both read stock 1, both sold the lamp, and the stock was -1. Only FOR UPDATE, or the UPDATE itself, takes the lock.",
  guide: {
    whatIsIt:
      "Your app may run on several servers. A lock in a JavaScript variable protects only one of them. But all servers talk to the same Postgres, so this is the right place for a lock.\n\nA row lock is a mark on one row. It says: this transaction is about to change me. Postgres writes the mark into the row itself. Who waits for whom is kept in the RAM of the database server.\n\nYou get the lock in two ways. Every UPDATE and DELETE takes it by itself. With SELECT ... FOR UPDATE you take it earlier, already while reading. The lock ends when the transaction ends, with COMMIT or ROLLBACK. There is no unlock command.\n\nThe lock stops others who want to change or lock this row. It does not stop a normal SELECT, and it does not touch the other rows of the table.",
    whyItMatters:
      "Check, then act: this is where money is lost. Two requests check the stock, both see 1, and both sell. Each request alone was correct. You sold a lamp that you do not have, and you must write a sorry mail.\n\nThe same happens with a balance, a coupon that may be used once, or a seat in a cinema.\n\nBut locks have their own dangers. If you hold one too long, everybody waits. If two transactions wait for each other, neither can go on. So you should know three things: how to lock, how to do without, and how to keep it short.",
    analogyTable: {
      columns: ["In the record room", "In Postgres", "What it does"],
      rows: [
        ["Folder", "Row", "The thing that two people want"],
        ["Name tag on the folder", "Row lock", "One owner at a time"],
        [
          "Asking for the tag while reading",
          "SELECT ... FOR UPDATE",
          "Nobody changes it before me",
        ],
        ["Tag is removed", "COMMIT or ROLLBACK", "The next one may go on"],
        ["Looking at the last finished version", "Normal SELECT", "Needs no tag and does not wait"],
        [
          "A note on the folder: changed 3 times",
          "Version column",
          "Shows if somebody changed it since I looked",
        ],
        [
          "The clerk sends one of two stuck people away",
          "Deadlock error 40P01",
          "The other one can finish",
        ],
        [
          "Taking the next folder without a tag",
          "SKIP LOCKED",
          "No waiting when any folder will do",
        ],
      ],
    },
    sections: [
      {
        heading: "SELECT ... FOR UPDATE: lock first, then decide",
        body: "This is called pessimistic locking. Pessimistic means: I expect trouble, so I lock before I look.\n\nAsha's transaction reads the lamp with FOR UPDATE and gets the lock. Ravi's does the same a moment later and waits. When Asha commits, Ravi's SELECT goes on, and it returns the new stock, 0. He does not see the old 1.",
        code: {
          language: "sql",
          title: "Read and lock in one step",
          code: `BEGIN;
SELECT stock FROM products WHERE id = 7 FOR UPDATE;
-- Your code looks at the stock and decides.
UPDATE products SET stock = stock - 1 WHERE id = 7;
COMMIT; -- the lock is gone`,
        },
        table: {
          columns: ["While Asha holds the lock on row 7", "What happens"],
          rows: [
            ["Normal SELECT of row 7", "Does not wait. It sees the last committed value"],
            ["SELECT ... FOR UPDATE of row 7", "Waits"],
            ["UPDATE or DELETE of row 7", "Waits"],
            ["Anything with row 8", "Does not wait"],
          ],
        },
        points: [
          "FOR UPDATE needs BEGIN. Without it, each command is its own transaction, and the lock is gone at once. So use one connection for all of it, as in the lesson about transactions.",
          "Lock first, then decide. A value that you read before the lock can be old. In our test, the first read said 5, and the locked read said 0.",
          "A row that does not exist cannot be locked. Two people sign up with the same email, both look for it with FOR UPDATE, both find nothing, and both insert. The cure is a UNIQUE rule on the column. Then the second INSERT fails with error 23505.",
        ],
      },
      {
        heading: "One UPDATE with a condition: often you need no more",
        body: "Look at the lamp again. What does your code decide? Only: is there still one left? Postgres can check this itself, in the same step in which it changes the row.\n\nThe UPDATE takes the lock, checks the condition with the newest value, and changes the row. If two come at once, the second one waits a moment and then checks again.",
        code: {
          language: "sql",
          title: "Check and change in one step",
          code: `UPDATE products SET stock = stock - 1
WHERE id = 7 AND stock > 0
RETURNING stock;
-- 1 row: you got it. 0 rows: sold out.`,
        },
        table: {
          columns: ["50 buyers at once, 10 lamps", "Sold", "Stock at the end"],
          rows: [
            ["UPDATE ... WHERE stock > 0", "10", "0"],
            ["SELECT ... FOR UPDATE, then UPDATE", "10", "0"],
          ],
        },
        points: [
          "Both are correct. The single UPDATE is shorter, needs one trip to the database, and holds the lock for less time.",
          "Always look at the number of changed rows. 0 rows is not an error for Postgres. Only your code knows that it means sold out.",
          "Add CHECK (stock >= 0) to the table as a last guard. Then a forgotten condition gives an error and not a stock of -1.",
        ],
      },
      {
        heading: "Optimistic locking: a version number and no waiting",
        body: "Asha opens the edit page of a product, and then she drinks a coffee. You cannot hold a lock for ten minutes. And most of the time, nobody else edits this product anyway.\n\nSo you do not lock. You give each row a version number. When Asha saves, she says: change it, but only if it is still version 1. If somebody was faster, the number is now 2, and 0 rows are changed.\n\nThis is called optimistic locking. Optimistic means: I expect no trouble, but I check at the end.",
        code: {
          language: "js",
          title: "price.mjs: save only if nobody was faster",
          code: `export async function savePrice(pool, id, newPrice, versionISaw) {
  const result = await pool.query(
    \`UPDATE products SET price = $1, version = version + 1
     WHERE id = $2 AND version = $3\`,
    [newPrice, id, versionISaw],
  );
  return result.rowCount === 1 ? "saved" : "somebody was faster";
}
// Two people saved version 1 at the same time: "saved" and "somebody was faster".`,
        },
        table: {
          columns: ["Compare", "Pessimistic: FOR UPDATE", "Optimistic: version"],
          rows: [
            [
              "When is the clash noticed?",
              "Before the work: the second one waits",
              "At the end: 0 rows",
            ],
            [
              "Who has more work?",
              "The database: people wait in line",
              "Your code: ask the person, or read again and repeat",
            ],
            ["Good for", "Many users, same row, short work", "Few clashes, long editing"],
            ["Bad for", "Waiting for people or slow services", "A row that everybody wants"],
          ],
        },
        points: [
          "The version must travel with the page: send it to the browser and get it back with the form. If you read it again just before saving, you check nothing.",
          "In an API, the usual answer to a clash is the status 409 Conflict. If a person typed the text, show the newer data and let the person decide. If your code only calculated a number, it can read the row again, calculate again and save again.",
        ],
      },
      {
        heading: "Deadlock: two transactions wait for each other",
        body: "Asha buys a lamp and a mug. Ravi buys a mug and a lamp. Asha's transaction locks the lamp and wants the mug. Ravi's has locked the mug and wants the lamp. Neither can go on. This is a deadlock.\n\nPostgres helps. If a transaction has waited for one second, it checks if there is such a circle. If yes, it ends one of them with error 40P01. The other one can finish. In our test, this came after 1.0 seconds.\n\nThe cure is a fixed order. If everybody locks the smaller id first, no circle can appear.",
        code: {
          language: "sql",
          title: "Lock all rows of the cart in one order",
          code: `BEGIN;
SELECT id, stock FROM products
WHERE id IN (7, 8)
ORDER BY id
FOR UPDATE;
-- Your code checks: is every stock above 0? If not, send ROLLBACK.
UPDATE products SET stock = stock - 1 WHERE id IN (7, 8);
COMMIT;`,
        },
        points: [
          "Any order is fine, as long as all code uses the same one. By id is the easiest to remember.",
          "One forgotten place is enough for a deadlock. So also catch 40P01 and repeat the whole transaction, as with 40001 in the lesson about transactions. It was rolled back, so nothing is half done.",
          "Waiting in line is not a deadlock. If Ravi waits for Asha, and Asha waits for nobody, it only takes a moment.",
        ],
      },
      {
        heading: "SKIP LOCKED: many workers, one list of jobs",
        body: "Your shop sends mails in the background. The jobs are rows in a table, and several workers take them. A worker is a program that does one job after the other.\n\nWith a plain FOR UPDATE, all workers want the first job, and all but one stand in line. But a worker does not care which job it gets. SKIP LOCKED says: if a row is locked, act as if it were not there and take the next one.",
        code: {
          language: "sql",
          title: "Take one free job",
          code: `UPDATE jobs SET status = 'working'
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'new'
  ORDER BY id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING id;`,
        },
        points: [
          "This needs no BEGIN, because finding and marking the job is one command. The lock is gone right after it. From then on, the status working keeps the other workers away. In our test, 10 workers took 200 jobs, each exactly once.",
          "Do not use it for stock or money. It hides locked rows, so the answer is not complete. For a list of jobs, that is what you want.",
          "A worker can crash after it took a job. Then the status stays on working for ever. Save the start time too, and give the job back if it takes too long. So a job may run twice, and it must be able to bear that.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Can one UPDATE check the rule by itself, for example stock > 0?",
        ifYes: "Do that and look at the number of changed rows. No other lock is needed.",
        ifNo: "Go on with the next question.",
      },
      {
        question: "Do many users want the same row at the same time?",
        ifYes: "Lock it with FOR UPDATE and keep the transaction short.",
        ifNo: "Use a version number. Nobody waits, and a clash is rare.",
      },
      {
        question: "Do you lock more than one row?",
        ifYes: "Lock them in a fixed order, for example by id, and repeat on error 40P01.",
        ifNo: "Keep it that way if you can. Two transactions that lock only one row each cannot block each other in a circle.",
      },
      {
        question: "Is there a slow call between BEGIN and COMMIT, such as a payment or a mail?",
        ifYes: "Move it out. Reserve first, commit, call, and then write the result.",
        ifNo: "Good. The lock is held for a few milliseconds.",
      },
    ],
    howItWorks: [
      "Asha's transaction asks for row 7 with FOR UPDATE. The row is free, so she gets the lock.",
      "Ravi's transaction asks for the same row. Postgres lets it wait. It uses no CPU while it waits.",
      "Asha's code sees stock 1, sells the lamp, and sets the stock to 0.",
      "Asha commits. All her locks are gone.",
      "Ravi's transaction wakes up, gets the lock, and reads the new stock, 0.",
      "Ravi's code says: sold out.",
    ],
    wordsToKnow: [
      { term: "Row lock", plain: "A mark on one row: only its owner may change the row now." },
      {
        term: "FOR UPDATE",
        plain: "Added to a SELECT: read these rows and lock them for me.",
      },
      {
        term: "Pessimistic locking",
        plain: "Lock first, then work. The others wait.",
      },
      {
        term: "Optimistic locking",
        plain: "Do not lock. When you save, check if somebody was faster.",
      },
      {
        term: "Version column",
        plain: "A number in the row that goes up by one with each change.",
      },
      {
        term: "Deadlock",
        plain: "Two transactions, and each one waits for a lock that the other one has.",
      },
      {
        term: "Error 40P01",
        plain: "Postgres says: there was a deadlock, and I ended your transaction.",
      },
      {
        term: "SKIP LOCKED",
        plain: "Leave locked rows out and take the next free one.",
      },
      {
        term: "NOWAIT",
        plain: "Do not wait for a lock. Give me an error at once.",
      },
      {
        term: "Worker",
        plain: "A program in the background that does one job after the other.",
      },
    ],
    realWork: [
      {
        situation: "You sold more than you had",
        notice: "The stock is -2, or there are more orders than items. It happened during a sale.",
        think: "The code checks the stock with a normal SELECT, and many users check at once.",
        act: "Let 20 test buyers run at once with a stock of 5, and count the orders. Then use UPDATE ... WHERE stock > 0, and add a CHECK as a guard.",
      },
      {
        situation: "At busy times, the checkout hangs, and then the whole app",
        notice: "Even pages that have nothing to do with orders are slow.",
        think: "Transactions wait for a lock, and each waiting one keeps a connection of the pool.",
        act: "Ask Postgres who waits for whom: SELECT pid, pg_blocking_pids(pid), query FROM pg_stat_activity. Then look at what the blocking transaction does between BEGIN and COMMIT. Often it is a call to another service.",
      },
      {
        situation: "The log shows now and then: deadlock detected",
        notice: "It happens with carts that have several products.",
        think: "Two places lock the same rows in a different order.",
        act: "The Postgres log names both queries. Sort the ids before you lock, and repeat the transaction on 40P01. One deadlock a month with a repeat is fine. Do not rebuild the app for it.",
      },
      {
        situation: "Two colleagues edit the same product, and one text disappears",
        notice: "Both saw a success message. The later one won.",
        think: "The second save wrote over the first one. Nobody checked.",
        act: "Repeat it with two browser windows. Then add a version column, check it when saving, and answer 409 if 0 rows were changed.",
      },
      {
        situation: "You need background jobs, and somebody suggests a new queue system",
        notice: "You have a few jobs per second and already use Postgres.",
        think: "A table and SKIP LOCKED can do this.",
        act: "Measure how many jobs you have. For a normal shop, the table is enough, and the job can be saved in the same transaction as the order. Look for something bigger only when the table cannot follow.",
      },
      {
        situation: "In a code review, you see FOR UPDATE on a product page",
        notice: "The page only shows the product.",
        think: "Nothing is changed here, so there is nothing to protect.",
        act: "Check that no write follows in the same transaction. Then remove it. A normal SELECT never waits for a row lock.",
      },
    ],
    realWorldUse:
      "Solid Queue is the job system that comes with new Ruby on Rails apps. It keeps its jobs in database tables. Its workers take them with FOR UPDATE SKIP LOCKED if the database supports it, the same words as in this lesson.\n\nThen think of a cinema site where you choose seat A12. The site cannot hold a database lock while you look for your card. That would take minutes.\n\nA good way is to write into the row: reserved until 20:15. This takes a few milliseconds. The payment happens without a lock. After it, a second short transaction writes: sold, but only if the reservation is still yours. If the time is over, the seat is free again, and a late payment is given back. This is why such sites often show you a clock.",
    edgeCases: [
      "Paying with the lock in your hand: you lock the lamp, call the payment service, and it takes 10 seconds. Everybody who wants this lamp waits, and the pool runs empty. Fix: reserve and commit, then pay, then write the result in a second transaction. If the payment fails, put the lamp back.",
      "0 rows, and nobody looked: the save with a version changed nothing, but the page says saved. Fix: check the number of changed rows each time.",
      "The lock that never ends: a request sends BEGIN, locks a row, and an error skips the COMMIT. The connection stays open, and so does the lock. Fix: ROLLBACK in catch. If the connection closes, Postgres removes the lock by itself.",
      "Locking two tables by accident: SELECT with a JOIN and FOR UPDATE locks the rows of both tables. Fix: name the one you mean, for example FOR UPDATE OF orders. If the query gives the table a short name, use that one.",
    ],
    seniorEdgeCases: [
      "FOR UPDATE can stop new orders: if orders.product_id points to products, each new order must make sure that the product stays. FOR UPDATE on the product blocks that INSERT. FOR NO KEY UPDATE does not, and it is enough when you do not delete the row or change its id. A normal UPDATE of the stock uses this weaker lock too.",
      "Do not wait for ever: by default, Postgres waits for a row lock without a limit. SET LOCAL lock_timeout = '2s' ends it with error 55P03. NOWAIT gives the same error at once. A quick message to the user is better than a page that hangs.",
      "Together with REPEATABLE READ: if the row was changed after your snapshot, FOR UPDATE does not return the new value. It fails with error 40001, because your snapshot is too old. So be ready to repeat.",
      "One hot row sets the speed: if all orders update the same total, they run one after the other. If each one holds the lock for 5 ms, about 200 per second is the limit, no matter how many servers you add. Write single rows and add them up later.",
    ],
    codeExample: {
      language: "js",
      title: "buy.mjs: take one from the stock and save the order, all or nothing",
      code: `export async function buy(pool, userId, productId) {
  const client = await pool.connect(); // one connection for the whole transaction
  try {
    await client.query("BEGIN");
    const taken = await client.query(
      \`UPDATE products SET stock = stock - 1
       WHERE id = $1 AND stock > 0
       RETURNING price\`,
      [productId],
    );
    if (taken.rowCount === 0) {
      await client.query("ROLLBACK");
      return "sold out";
    }
    await client.query("INSERT INTO orders (user_id, total) VALUES ($1, $2)", [
      userId,
      taken.rows[0].price,
    ]);
    await client.query("COMMIT");
    return "bought";
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {}); // the connection may be gone
    throw error;
  } finally {
    client.release();
  }
}
// 50 buyers at the same time, 10 lamps: 10 times "bought", 40 times "sold out", stock 0.`,
    },
    fadedCode: {
      title: "Save a text only if nobody was faster",
      prompt: "Two people edit the same document. Which end of the query notices it?",
      codeBefore: `const result = await pool.query(
  \`UPDATE docs SET content = $1, version = version + 1
`,
      codeAfter: `\`,
  [content, id, versionISaw],
);
if (result.rowCount === 0) return reply.code(409).send("Somebody was faster");`,
      options: [
        {
          label: "   WHERE id = $2 AND version >= $3",
          isCorrect: false,
          feedback:
            "A newer version is also greater or equal. You would write over the work of the other person.",
        },
        {
          label: "   WHERE id = $2 AND version = $3",
          isCorrect: true,
          feedback:
            "If somebody saved in between, the number is different, and 0 rows are changed.",
        },
        {
          label: "   WHERE id = $2 OR version = $3",
          isCorrect: false,
          feedback: "OR would change this document in any case, and other documents too.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Eight programs take mails to send from one table. No mail may be taken by two.",
        choices: ["Version column", "Normal SELECT", "FOR UPDATE SKIP LOCKED"],
        answer: "FOR UPDATE SKIP LOCKED",
        why: "Each program takes the next free row. Nobody waits, and nobody gets the same one.",
      },
      {
        scenario: "A wiki page is open in the editor for 20 minutes. Clashes are rare.",
        choices: ["Version column", "FOR UPDATE", "Lock the whole table"],
        answer: "Version column",
        why: "Nobody should hold a lock while a person is typing. Check at the end.",
      },
      {
        scenario: "A coupon may be used 100 times. Thousands of people try it in the same minute.",
        choices: [
          "SELECT, check in JavaScript, UPDATE",
          "UPDATE ... SET used = used + 1 WHERE used < 100",
          "SKIP LOCKED",
        ],
        answer: "UPDATE ... SET used = used + 1 WHERE used < 100",
        why: "Check and change are one step. 0 rows means that the coupon is used up.",
      },
      {
        scenario: "Two people sign up with the same email at the same moment.",
        choices: ["SELECT ... FOR UPDATE", "UNIQUE on the email column", "Sort by id"],
        answer: "UNIQUE on the email column",
        why: "The row does not exist yet, so there is nothing to lock.",
      },
      {
        scenario: "A transfer locks account 5, then account 2. Another one locks 2, then 5.",
        choices: [
          "Always lock the smaller id first",
          "Use a longer timeout",
          "Use two connections",
        ],
        answer: "Always lock the smaller id first",
        why: "With one fixed order, no circle can appear, so there is no deadlock.",
      },
      {
        scenario: "Asha holds a row lock on product 7. Ravi opens the page of product 7.",
        choices: ["He waits", "He gets an error", "He sees it at once"],
        answer: "He sees it at once",
        why: "A normal SELECT does not need the lock. It shows the last committed version.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Two users buy the last item at the same time. How do you prevent selling it twice?",
        "What does SELECT ... FOR UPDATE block, and what does it not block?",
        "Optimistic or pessimistic locking: when do you use which?",
        "What is a deadlock in a database, and how do you avoid it?",
        "How would you build a job queue with Postgres?",
        "Why should you not call a payment service while you hold a lock?",
      ],
      qa: [
        {
          question: "What does SELECT ... FOR UPDATE do?",
          sampleAnswer:
            "It reads rows and locks them until my transaction ends. Others who want to update, delete or lock these rows must wait. After my commit, they see the new values.\n\nNormal SELECTs do not wait, because Postgres shows them the last committed version. Other rows are not affected. And it only works inside a transaction, on one connection.",
        },
        {
          question: "How do you prevent selling the last item twice?",
          sampleAnswer:
            "I use one statement: UPDATE products SET stock = stock - 1 WHERE id = ... AND stock > 0. Postgres checks and changes in one step. If 0 rows were changed, it is sold out.\n\nI do this in the same transaction as the new order, so both happen or none. If the decision needs more code, I use FOR UPDATE. As a last guard, I add a CHECK that the stock cannot be negative.",
        },
        {
          question: "When do you choose optimistic, and when pessimistic locking?",
          sampleAnswer:
            "Pessimistic if many users want the same row and the work is short, for example a wallet. Waiting a few milliseconds is cheaper than repeating again and again.\n\nOptimistic if clashes are rare or a person is editing for minutes. I keep a version number and save with WHERE version = the one I read. 0 rows means that somebody was faster, and my API answers 409.",
        },
        {
          question: "What is a deadlock, and what do you do about it?",
          sampleAnswer:
            "Two transactions each hold a lock that the other one needs. Postgres notices this after about one second and ends one of them with error 40P01.\n\nI avoid it by locking rows in a fixed order, for example by id, and by keeping transactions short. And I repeat the whole transaction when I get 40P01, because it can still happen in a place that I forgot.",
        },
        {
          question: "How do several workers share one table of jobs?",
          sampleAnswer:
            "Each worker takes one row with FOR UPDATE SKIP LOCKED and marks it as working. Locked rows are left out, so the workers do not wait for each other, and none of them gets the same job.\n\nI also save when the job was started. If a worker crashes, the job is given back after some time. So a job can run twice, and I write it so that this does no harm.",
        },
      ],
    },
    quiz: {
      question:
        "Asha's transaction has locked product 7 with FOR UPDATE and changed the stock from 1 to 0, but has not committed. Ravi runs a normal SELECT stock for product 7. What does he get?",
      options: [
        {
          label: "He gets 1, at once",
          isCorrect: true,
          feedback:
            "Right. A normal read does not wait, and it sees the last committed value. So never sell because of a normal read.",
        },
        {
          label: "He waits until Asha commits",
          isCorrect: false,
          feedback: "Only if he also writes FOR UPDATE, or wants to change the row.",
        },
        {
          label: "He gets 0, at once",
          isCorrect: false,
          feedback: "That would be a dirty read. Postgres never shows a change before COMMIT.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഒരേ ഡാറ്റ മാറ്റുന്ന users-നുള്ള സുരക്ഷാ ഉപകരണം",
        oneLiner:
          "രണ്ടുപേർക്ക് ഒരേ നിമിഷം അവസാനത്തെ lamp വേണം. Row lock അവരെ ഊഴത്തിലാക്കും: ആദ്യത്തെയാൾ തീർക്കും, അതിന് ശേഷമേ രണ്ടാമത്തെയാൾ stock നോക്കൂ, അപ്പോൾ 0 കാണും. Lock ഇരിക്കുന്നത് Postgres-ലെ ഒരു row-ലാണ്, അതുകൊണ്ട് ആപ്പ് പത്ത് servers-ൽ ഓടിയാലും ഇത് ഫലിക്കും.",
        whatIsIt:
          "നിങ്ങളുടെ ആപ്പ് പല servers-ൽ ഓടുന്നുണ്ടാകാം. JavaScript variable-ലെ ഒരു lock അതിൽ ഒന്നിനെ മാത്രമേ സംരക്ഷിക്കൂ. പക്ഷേ എല്ലാ servers-ഉം സംസാരിക്കുന്നത് ഒരേ Postgres-നോടാണ്, അതുകൊണ്ട് lock-ന് പറ്റിയ സ്ഥലം അതാണ്.\n\nഒരു row-ലെ അടയാളമാണ് row lock. അത് പറയുന്നു: ഈ transaction എന്നെ മാറ്റാൻ പോകുകയാണ്. അടയാളം Postgres ആ row-ൽ തന്നെ എഴുതും. ആര് ആരെ കാത്തിരിക്കുന്നു എന്നത് database server-ന്റെ RAM-ലാണ്.\n\nLock രണ്ട് വഴിയിൽ കിട്ടും. ഓരോ UPDATE-ഉം DELETE-ഉം സ്വയം lock എടുക്കും. SELECT ... FOR UPDATE ആണെങ്കിൽ നേരത്തെ, വായിക്കുമ്പോൾ തന്നെ എടുക്കാം. Transaction തീരുമ്പോൾ, അതായത് COMMIT-ലോ ROLLBACK-ലോ, lock തീരും. Unlock എന്നൊരു command ഇല്ല.\n\nഈ row മാറ്റാനോ lock ചെയ്യാനോ വരുന്നവരെ lock നിർത്തും. സാധാരണ SELECT-നെ നിർത്തില്ല, table-ലെ മറ്റ് rows-നെ തൊടുകയുമില്ല.",
        whyItMatters:
          "നോക്കുക, പിന്നെ ചെയ്യുക: പണം പോകുന്നത് ഇവിടെയാണ്. രണ്ട് requests stock നോക്കുന്നു, രണ്ടും 1 കാണുന്നു, രണ്ടും വിൽക്കുന്നു. ഓരോ request-ഉം ഒറ്റയ്ക്ക് ശരിയായിരുന്നു. ഇല്ലാത്ത lamp നിങ്ങൾ വിറ്റു, ഇനി ക്ഷമ ചോദിച്ച് mail അയക്കണം.\n\nBalance, ഒരു തവണ മാത്രം ഉപയോഗിക്കാവുന്ന coupon, സിനിമയിലെ seat എന്നിവയിലും ഇതുതന്നെ സംഭവിക്കും.\n\nപക്ഷേ locks-നും അപകടങ്ങളുണ്ട്. ഒരെണ്ണം കൂടുതൽ നേരം പിടിച്ചാൽ എല്ലാവരും കാത്തിരിക്കും. രണ്ട് transactions പരസ്പരം കാത്തിരുന്നാൽ രണ്ടും നിൽക്കും. അതുകൊണ്ട് മൂന്ന് കാര്യം അറിയണം: എങ്ങനെ lock ചെയ്യാം, lock ഇല്ലാതെ എങ്ങനെ ചെയ്യാം, എങ്ങനെ ചെറുതാക്കി വെക്കാം.",
        analogy:
          "Record room-ൽ ഓരോ folder-ലും ഒരു പേര് എഴുതിയ tag വെക്കാം. Asha clerk-നോട് പറയുന്നു: എനിക്ക് folder 7 മാറ്റണം. Clerk അതിൽ Asha-യുടെ tag വെക്കുന്നു.\n\nRavi-ക്കും അതേ folder മാറ്റണം. Asha തീർത്ത് tag എടുത്തുമാറ്റുന്നത് വരെ Ravi കാത്തിരിക്കണം. പിന്നെ Ravi-ക്ക് കിട്ടുന്നത് Asha വരുത്തിയ മാറ്റങ്ങളുള്ള folder ആണ്, പഴയതല്ല.\n\nവായിക്കാൻ മാത്രം വരുന്നയാൾ കാത്തിരിക്കേണ്ട. അവസാനം പൂർത്തിയായ പതിപ്പ് clerk കാണിച്ചുകൊടുക്കും. Folder 8-ൽ tag ഇല്ല, അതുകൊണ്ട് അവിടെ ആരും കാത്തിരിക്കുന്നില്ല.",
        analogyTable: {
          columns: ["Record room-ൽ", "Postgres-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["Folder", "Row", "രണ്ടുപേർക്ക് വേണ്ട സാധനം"],
            ["Folder-ലെ പേര് tag", "Row lock", "ഒരു സമയം ഒരു ഉടമ"],
            ["വായിക്കുമ്പോൾ തന്നെ tag ചോദിക്കുന്നത്", "SELECT ... FOR UPDATE", "എനിക്ക് മുൻപ് ആരും മാറ്റില്ല"],
            ["Tag എടുത്തുമാറ്റുന്നത്", "COMMIT അല്ലെങ്കിൽ ROLLBACK", "അടുത്തയാൾക്ക് തുടരാം"],
            ["അവസാനം പൂർത്തിയായ പതിപ്പ് നോക്കുന്നത്", "സാധാരണ SELECT", "Tag വേണ്ട, കാത്തിരിപ്പില്ല"],
            [
              "Folder-ലെ ഒരു കുറിപ്പ്: 3 തവണ മാറ്റി",
              "Version column",
              "ഞാൻ നോക്കിയ ശേഷം ആരെങ്കിലും മാറ്റിയോ എന്ന് അറിയാം",
            ],
            [
              "കുടുങ്ങിയ രണ്ടുപേരിൽ ഒരാളെ clerk തിരിച്ചയക്കുന്നത്",
              "Deadlock error 40P01",
              "മറ്റേയാൾക്ക് തീർക്കാം",
            ],
            [
              "Tag ഇല്ലാത്ത അടുത്ത folder എടുക്കുന്നത്",
              "SKIP LOCKED",
              "ഏത് folder ആയാലും മതിയെങ്കിൽ കാത്തിരിപ്പില്ല",
            ],
          ],
        },
        sections: [
          {
            heading: "SELECT ... FOR UPDATE: ആദ്യം lock, പിന്നെ തീരുമാനം",
            body: "ഇതിന് pessimistic locking എന്ന് പറയും. Pessimistic എന്നാൽ: പ്രശ്നം വരുമെന്ന് ഞാൻ കരുതുന്നു, അതുകൊണ്ട് നോക്കുന്നതിന് മുൻപ് lock ചെയ്യുന്നു.\n\nAsha-യുടെ transaction FOR UPDATE കൊണ്ട് lamp വായിക്കുന്നു, lock കിട്ടുന്നു. Ravi-യുടേത് അല്പം കഴിഞ്ഞ് അതുതന്നെ ചെയ്യുന്നു, കാത്തിരിക്കുന്നു. Asha commit ചെയ്യുമ്പോൾ Ravi-യുടെ SELECT തുടരും, പുതിയ stock ആയ 0 തരും. പഴയ 1 Ravi കാണില്ല.",
            code: {
              language: "sql",
              title: "Read and lock in one step",
              code: `BEGIN;
SELECT stock FROM products WHERE id = 7 FOR UPDATE;
-- Your code looks at the stock and decides.
UPDATE products SET stock = stock - 1 WHERE id = 7;
COMMIT; -- the lock is gone`,
            },
            table: {
              columns: ["Row 7-ലെ lock Asha-യുടെ കയ്യിലുള്ളപ്പോൾ", "എന്ത് സംഭവിക്കും"],
              rows: [
                ["Row 7-ന്റെ സാധാരണ SELECT", "കാത്തിരിക്കില്ല. അവസാനം commit ചെയ്തത് കാണും"],
                ["Row 7-ന്റെ SELECT ... FOR UPDATE", "കാത്തിരിക്കും"],
                ["Row 7-ന്റെ UPDATE അല്ലെങ്കിൽ DELETE", "കാത്തിരിക്കും"],
                ["Row 8-ൽ എന്തും", "കാത്തിരിക്കില്ല"],
              ],
            },
            points: [
              "FOR UPDATE-ന് BEGIN വേണം. ഇല്ലെങ്കിൽ ഓരോ command-ഉം സ്വന്തം transaction ആണ്, lock അപ്പോൾത്തന്നെ പോകും. അതുകൊണ്ട് transactions-ന്റെ പാഠത്തിലെ പോലെ എല്ലാത്തിനും ഒരൊറ്റ connection ഉപയോഗിക്കുക.",
              "ആദ്യം lock, പിന്നെ തീരുമാനം. Lock-ന് മുൻപ് വായിച്ചത് പഴയതാകാം. ഞങ്ങളുടെ ടെസ്റ്റിൽ ആദ്യത്തെ വായന 5 എന്ന് പറഞ്ഞു, lock ചെയ്തുള്ള വായന 0 എന്നും.",
              "ഇല്ലാത്ത row lock ചെയ്യാൻ പറ്റില്ല. രണ്ടുപേർ ഒരേ email വെച്ച് sign up ചെയ്യുന്നു, രണ്ടും FOR UPDATE കൊണ്ട് തിരയുന്നു, രണ്ടിനും ഒന്നും കിട്ടുന്നില്ല, രണ്ടും insert ചെയ്യുന്നു. പരിഹാരം column-ൽ ഒരു UNIQUE നിയമമാണ്. അപ്പോൾ രണ്ടാമത്തെ INSERT error 23505-ൽ പരാജയപ്പെടും.",
            ],
          },
          {
            heading: "നിബന്ധനയുള്ള ഒരൊറ്റ UPDATE: പലപ്പോഴും ഇത് മതി",
            body: "Lamp വീണ്ടും നോക്കാം. നിങ്ങളുടെ കോഡ് എന്താണ് തീരുമാനിക്കുന്നത്? ഒന്നെങ്കിലും ബാക്കിയുണ്ടോ എന്ന് മാത്രം. ഇത് Postgres-ന് സ്വയം നോക്കാം, row മാറ്റുന്ന അതേ step-ൽ.\n\nUPDATE lock എടുക്കും, ഏറ്റവും പുതിയ സംഖ്യ വെച്ച് നിബന്ധന നോക്കും, row മാറ്റും. രണ്ടെണ്ണം ഒരുമിച്ച് വന്നാൽ രണ്ടാമത്തേത് അല്പം കാത്തിരുന്ന് വീണ്ടും നോക്കും.",
            code: {
              language: "sql",
              title: "Check and change in one step",
              code: `UPDATE products SET stock = stock - 1
WHERE id = 7 AND stock > 0
RETURNING stock;
-- 1 row: you got it. 0 rows: sold out.`,
            },
            table: {
              columns: ["ഒരേ സമയം 50 പേർ, 10 lamps", "വിറ്റത്", "അവസാനത്തെ stock"],
              rows: [
                ["UPDATE ... WHERE stock > 0", "10", "0"],
                ["SELECT ... FOR UPDATE, പിന്നെ UPDATE", "10", "0"],
              ],
            },
            points: [
              "രണ്ടും ശരിയാണ്. ഒരൊറ്റ UPDATE ചെറുതാണ്, database-ലേക്ക് ഒരു യാത്ര മതി, lock പിടിക്കുന്ന സമയവും കുറവ്.",
              "എത്ര rows മാറി എന്ന് എപ്പോഴും നോക്കുക. 0 rows എന്നത് Postgres-ന് error അല്ല. തീർന്നുപോയി എന്നാണ് അർത്ഥമെന്ന് നിങ്ങളുടെ കോഡിന് മാത്രമേ അറിയൂ.",
              "അവസാനത്തെ കാവലായി table-ൽ CHECK (stock >= 0) ചേർക്കുക. അപ്പോൾ നിബന്ധന മറന്നാലും stock -1 ആകില്ല, error വരും.",
            ],
          },
          {
            heading: "Optimistic locking: ഒരു version number, കാത്തിരിപ്പില്ല",
            body: "Asha ഒരു product-ന്റെ edit page തുറക്കുന്നു, എന്നിട്ട് ഒരു ചായ കുടിക്കുന്നു. പത്ത് മിനിറ്റ് lock പിടിച്ചുവെക്കാൻ പറ്റില്ല. മിക്കപ്പോഴും ഈ product മറ്റാരും edit ചെയ്യുന്നുമില്ല.\n\nഅതുകൊണ്ട് lock ചെയ്യില്ല. ഓരോ row-നും ഒരു version number കൊടുക്കും. Save ചെയ്യുമ്പോൾ Asha പറയും: മാറ്റൂ, പക്ഷേ ഇപ്പോഴും version 1 ആണെങ്കിൽ മാത്രം. മറ്റൊരാൾ മുൻപേ എത്തിയെങ്കിൽ നമ്പർ 2 ആയിട്ടുണ്ടാകും, 0 rows മാറും.\n\nഇതിന് optimistic locking എന്ന് പറയും. Optimistic എന്നാൽ: പ്രശ്നം വരില്ലെന്ന് കരുതുന്നു, പക്ഷേ അവസാനം നോക്കും.",
            code: {
              language: "js",
              title: "price.mjs: save only if nobody was faster",
              code: `export async function savePrice(pool, id, newPrice, versionISaw) {
  const result = await pool.query(
    \`UPDATE products SET price = $1, version = version + 1
     WHERE id = $2 AND version = $3\`,
    [newPrice, id, versionISaw],
  );
  return result.rowCount === 1 ? "saved" : "somebody was faster";
}
// Two people saved version 1 at the same time: "saved" and "somebody was faster".`,
            },
            table: {
              columns: ["താരതമ്യം", "Pessimistic: FOR UPDATE", "Optimistic: version"],
              rows: [
                ["കൂട്ടിമുട്ടൽ എപ്പോൾ അറിയും?", "ജോലിക്ക് മുൻപ്: രണ്ടാമത്തെയാൾ കാത്തിരിക്കും", "അവസാനം: 0 rows"],
                [
                  "ആർക്കാണ് കൂടുതൽ ജോലി?",
                  "Database-ന്: ആളുകൾ വരിയിൽ നിൽക്കും",
                  "നിങ്ങളുടെ കോഡിന്: ആളോട് ചോദിക്കണം, അല്ലെങ്കിൽ വീണ്ടും വായിച്ച് ആവർത്തിക്കണം",
                ],
                ["എന്തിന് നല്ലത്", "ഒരുപാട് users, ഒരേ row, ചെറിയ ജോലി", "കൂട്ടിമുട്ടൽ കുറവ്, നീണ്ട editing"],
                [
                  "എന്തിന് പറ്റില്ല",
                  "ആളുകളെയോ പതുക്കെയുള്ള services-നെയോ കാത്തിരിക്കാൻ",
                  "എല്ലാവർക്കും വേണ്ട ഒരു row",
                ],
              ],
            },
            points: [
              "Version page-ന്റെ കൂടെ പോകണം: browser-ലേക്ക് അയക്കുക, form-ന്റെ കൂടെ തിരികെ വാങ്ങുക. Save ചെയ്യുന്നതിന് തൊട്ടുമുൻപ് വീണ്ടും വായിച്ചാൽ നിങ്ങൾ ഒന്നും പരിശോധിക്കുന്നില്ല.",
              "API-യിൽ കൂട്ടിമുട്ടലിനുള്ള സാധാരണ മറുപടി 409 Conflict എന്ന status ആണ്. ഒരാൾ type ചെയ്ത എഴുത്താണെങ്കിൽ പുതിയ ഡാറ്റ കാണിച്ച് തീരുമാനം അയാൾക്ക് വിടുക. കോഡ് ഒരു സംഖ്യ കണക്കാക്കിയത് മാത്രമാണെങ്കിൽ row വീണ്ടും വായിച്ച്, വീണ്ടും കണക്കാക്കി, വീണ്ടും save ചെയ്യാം.",
            ],
          },
          {
            heading: "Deadlock: രണ്ട് transactions പരസ്പരം കാത്തിരിക്കുന്നു",
            body: "Asha ഒരു lamp-ഉം mug-ഉം വാങ്ങുന്നു. Ravi ഒരു mug-ഉം lamp-ഉം. Asha-യുടെ transaction lamp lock ചെയ്തു, ഇനി mug വേണം. Ravi-യുടേത് mug lock ചെയ്തു, ഇനി lamp വേണം. രണ്ടിനും മുന്നോട്ട് പോകാൻ പറ്റില്ല. ഇതാണ് deadlock.\n\nPostgres സഹായിക്കും. ഒരു transaction ഒരു സെക്കൻഡ് കാത്തിരുന്നാൽ ഇങ്ങനെയൊരു വട്ടം ഉണ്ടോ എന്ന് അത് നോക്കും. ഉണ്ടെങ്കിൽ ഒന്നിനെ error 40P01 കൊണ്ട് അവസാനിപ്പിക്കും. മറ്റേതിന് തീർക്കാം. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഇത് 1.0 സെക്കൻഡിൽ വന്നു.\n\nപരിഹാരം ഒരു സ്ഥിരം ക്രമമാണ്. എല്ലാവരും ചെറിയ id ആദ്യം lock ചെയ്താൽ വട്ടം ഉണ്ടാകില്ല.",
            code: {
              language: "sql",
              title: "Lock all rows of the cart in one order",
              code: `BEGIN;
SELECT id, stock FROM products
WHERE id IN (7, 8)
ORDER BY id
FOR UPDATE;
-- Your code checks: is every stock above 0? If not, send ROLLBACK.
UPDATE products SET stock = stock - 1 WHERE id IN (7, 8);
COMMIT;`,
            },
            points: [
              "ഏത് ക്രമമായാലും മതി, എല്ലാ കോഡും അതുതന്നെ ഉപയോഗിക്കണം എന്നേയുള്ളൂ. ഓർക്കാൻ എളുപ്പം id ക്രമമാണ്.",
              "മറന്നുപോയ ഒരൊറ്റ സ്ഥലം മതി deadlock-ന്. അതുകൊണ്ട് 40P01-ഉം പിടിച്ച് transaction മുഴുവൻ വീണ്ടും ചെയ്യുക, transactions-ന്റെ പാഠത്തിലെ 40001 പോലെ. അത് rollback ആയതാണ്, ഒന്നും പകുതിയിൽ കിടക്കുന്നില്ല.",
              "വരിയിൽ കാത്തിരിക്കുന്നത് deadlock അല്ല. Ravi Asha-യെ കാത്തിരിക്കുന്നു, Asha ആരെയും കാത്തിരിക്കുന്നില്ലെങ്കിൽ അല്പസമയം മതി.",
            ],
          },
          {
            heading: "SKIP LOCKED: ഒരുപാട് workers, ഒരൊറ്റ jobs പട്ടിക",
            body: "നിങ്ങളുടെ കട background-ൽ mails അയക്കുന്നു. Jobs ഒരു table-ലെ rows ആണ്, പല workers അവ എടുക്കുന്നു. ഒന്നിന് പുറകെ ഒന്നായി jobs ചെയ്യുന്ന പ്രോഗ്രാമാണ് worker.\n\nവെറും FOR UPDATE ആണെങ്കിൽ എല്ലാ workers-നും ആദ്യത്തെ job വേണം, ഒരാളൊഴികെ എല്ലാവരും വരിയിൽ നിൽക്കും. പക്ഷേ ഏത് job കിട്ടിയാലും worker-ന് കുഴപ്പമില്ല. SKIP LOCKED പറയുന്നു: ഒരു row lock ചെയ്തതാണെങ്കിൽ അത് അവിടെ ഇല്ലെന്ന് കരുതി അടുത്തത് എടുക്കുക.",
            code: {
              language: "sql",
              title: "Take one free job",
              code: `UPDATE jobs SET status = 'working'
WHERE id = (
  SELECT id FROM jobs
  WHERE status = 'new'
  ORDER BY id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
RETURNING id;`,
            },
            points: [
              "ഇതിന് BEGIN വേണ്ട, കാരണം job കണ്ടെത്തുന്നതും അടയാളപ്പെടുത്തുന്നതും ഒരൊറ്റ command ആണ്. അത് കഴിഞ്ഞാൽ lock പോകും. പിന്നെ മറ്റ് workers-നെ മാറ്റിനിർത്തുന്നത് working എന്ന status ആണ്. ഞങ്ങളുടെ ടെസ്റ്റിൽ 10 workers 200 jobs എടുത്തു, ഓരോന്നും കൃത്യം ഒരു തവണ.",
              "Stock-നോ പണത്തിനോ ഇത് ഉപയോഗിക്കരുത്. Lock ചെയ്ത rows ഇത് മറയ്ക്കും, അതുകൊണ്ട് ഉത്തരം പൂർണ്ണമല്ല. Jobs പട്ടികയ്ക്ക് അതാണ് നമുക്ക് വേണ്ടതും.",
              "Job എടുത്ത ശേഷം worker crash ആകാം. അപ്പോൾ status എന്നും working ആയി കിടക്കും. തുടങ്ങിയ സമയവും save ചെയ്യുക, കൂടുതൽ നേരമായാൽ job തിരികെ കൊടുക്കുക. അതായത് ഒരു job രണ്ട് തവണ ഓടാം, അത് പ്രശ്നമാകാത്ത വിധം എഴുതണം.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഒരൊറ്റ UPDATE-ന് നിയമം സ്വയം നോക്കാൻ പറ്റുമോ, ഉദാഹരണത്തിന് stock > 0?",
            ifYes: "അത് ചെയ്യുക, എത്ര rows മാറി എന്ന് നോക്കുക. വേറെ lock വേണ്ട.",
            ifNo: "അടുത്ത ചോദ്യത്തിലേക്ക് പോകുക.",
          },
          {
            question: "ഒരുപാട് users-ന് ഒരേ സമയം ഒരേ row വേണോ?",
            ifYes: "FOR UPDATE കൊണ്ട് lock ചെയ്യുക, transaction ചെറുതാക്കി വെക്കുക.",
            ifNo: "Version number ഉപയോഗിക്കുക. ആരും കാത്തിരിക്കില്ല, കൂട്ടിമുട്ടൽ അപൂർവ്വമാണ്.",
          },
          {
            question: "ഒന്നിലധികം rows lock ചെയ്യുന്നുണ്ടോ?",
            ifYes:
              "സ്ഥിരം ക്രമത്തിൽ, ഉദാഹരണത്തിന് id ക്രമത്തിൽ, lock ചെയ്യുക. Error 40P01 വന്നാൽ വീണ്ടും ചെയ്യുക.",
            ifNo: "പറ്റുമെങ്കിൽ അങ്ങനെത്തന്നെ വെക്കുക. ഓരോ row മാത്രം lock ചെയ്യുന്ന രണ്ട് transactions വട്ടത്തിൽ കുടുങ്ങില്ല.",
          },
          {
            question: "BEGIN-നും COMMIT-നും ഇടയിൽ payment, mail പോലുള്ള പതുക്കെയായ വിളി ഉണ്ടോ?",
            ifYes: "പുറത്തേക്ക് മാറ്റുക. ആദ്യം reserve ചെയ്യുക, commit ചെയ്യുക, വിളിക്കുക, പിന്നെ ഫലം എഴുതുക.",
            ifNo: "നല്ലത്. Lock ഏതാനും milliseconds മാത്രം.",
          },
        ],
        howItWorks: [
          "Asha-യുടെ transaction FOR UPDATE കൊണ്ട് row 7 ചോദിക്കുന്നു. Row ഒഴിവാണ്, lock കിട്ടുന്നു.",
          "Ravi-യുടെ transaction അതേ row ചോദിക്കുന്നു. Postgres അതിനെ കാത്തിരുത്തുന്നു. കാത്തിരിക്കുമ്പോൾ CPU ഉപയോഗിക്കില്ല.",
          "Asha-യുടെ കോഡ് stock 1 കാണുന്നു, lamp വിൽക്കുന്നു, stock 0 ആക്കുന്നു.",
          "Asha commit ചെയ്യുന്നു. Asha-യുടെ എല്ലാ locks-ഉം പോയി.",
          "Ravi-യുടെ transaction ഉണരുന്നു, lock കിട്ടുന്നു, പുതിയ stock ആയ 0 വായിക്കുന്നു.",
          "Ravi-യുടെ കോഡ് പറയുന്നു: തീർന്നുപോയി.",
        ],
        wordsToKnow: [
          { term: "Row lock", plain: "ഒരു row-ലെ അടയാളം: ഇപ്പോൾ ഇത് മാറ്റാൻ ഉടമയ്ക്ക് മാത്രമേ പറ്റൂ." },
          {
            term: "FOR UPDATE",
            plain: "SELECT-ന്റെ കൂടെ ചേർക്കുന്നത്: ഈ rows വായിക്കൂ, എനിക്കായി lock ചെയ്യൂ.",
          },
          {
            term: "Pessimistic locking",
            plain: "ആദ്യം lock, പിന്നെ ജോലി. മറ്റുള്ളവർ കാത്തിരിക്കും.",
          },
          {
            term: "Optimistic locking",
            plain: "Lock ചെയ്യില്ല. Save ചെയ്യുമ്പോൾ മറ്റൊരാൾ മുൻപേ എത്തിയോ എന്ന് നോക്കും.",
          },
          {
            term: "Version column",
            plain: "ഓരോ മാറ്റത്തിലും ഒന്ന് കൂടുന്ന, row-ലെ ഒരു നമ്പർ.",
          },
          {
            term: "Deadlock",
            plain: "രണ്ട് transactions, ഓരോന്നും മറ്റേതിന്റെ കയ്യിലുള്ള lock കാത്തിരിക്കുന്നു.",
          },
          {
            term: "Error 40P01",
            plain: "Postgres പറയുന്നു: ഒരു deadlock ഉണ്ടായി, നിങ്ങളുടെ transaction ഞാൻ നിർത്തി.",
          },
          {
            term: "SKIP LOCKED",
            plain: "Lock ചെയ്ത rows വിട്ട് അടുത്ത ഒഴിവുള്ളത് എടുക്കുക.",
          },
          {
            term: "NOWAIT",
            plain: "Lock-നായി കാത്തിരിക്കേണ്ട. അപ്പോൾത്തന്നെ error തരൂ.",
          },
          {
            term: "Worker",
            plain: "Background-ൽ ഒന്നിന് പുറകെ ഒന്നായി jobs ചെയ്യുന്ന പ്രോഗ്രാം.",
          },
        ],
        whenToUse:
          "Counters-നും stock-നും ആദ്യം നോക്കേണ്ടത് നിബന്ധനയുള്ള ഒരൊറ്റ UPDATE ആണ്, ഉദാഹരണത്തിന് WHERE stock > 0.\n\nതീരുമാനിക്കുന്നതിന് മുൻപ് നിങ്ങളുടെ കോഡിന് row നോക്കണമെങ്കിൽ, ഒരുപാട് users-ന് ഒരേ row വേണമെങ്കിൽ, SELECT ... FOR UPDATE ഉപയോഗിക്കുക.\n\nആളുകൾ മിനിറ്റുകളോളം edit ചെയ്യുകയും അപൂർവ്വമായി മാത്രം കൂട്ടിമുട്ടുകയും ചെയ്യുമ്പോൾ version number ഉപയോഗിക്കുക. വായിച്ച് കാണിക്കുക മാത്രം ചെയ്യുന്ന ഡാറ്റയ്ക്ക് lock വേണ്ട.",
        complexityOrCost:
          "Lock-ന് ചെലവ് കുറവാണ്. ചെലവ് കാത്തിരിപ്പിലാണ്: ഈ row വേണ്ട എല്ലാവരും നിങ്ങളുടെ COMMIT വരെ പുറകിൽ നിൽക്കും.\n\nഞങ്ങളുടെ ടെസ്റ്റിൽ 10 പേർക്ക് ഒരേ row വേണമായിരുന്നു, 300 ms എടുക്കുന്ന payment വിളിക്കിടയിൽ ഓരോരുത്തരും lock പിടിച്ചു. അവസാനത്തെയാളുടെ ഊഴം തീർന്നത് ഏകദേശം 3 സെക്കൻഡ് കഴിഞ്ഞ്. വിളി lock-ന് പുറത്താക്കിയപ്പോൾ ഏകദേശം 0.3 സെക്കൻഡ്.",
        commonTrap:
          "BEGIN-നുള്ളിലെ സാധാരണ SELECT row-നെ സംരക്ഷിക്കുമെന്ന് കരുതുന്നത്.\n\nഇല്ല. ഞങ്ങളുടെ ടെസ്റ്റിൽ രണ്ട് transactions stock 1 വായിച്ചു, രണ്ടും lamp വിറ്റു, stock -1 ആയി. Lock എടുക്കുന്നത് FOR UPDATE, അല്ലെങ്കിൽ UPDATE തന്നെ.",
        realWork: [
          {
            situation: "ഉള്ളതിലും കൂടുതൽ വിറ്റു",
            notice: "Stock -2 ആണ്, അല്ലെങ്കിൽ സാധനങ്ങളേക്കാൾ കൂടുതൽ orders. Sale സമയത്താണ് ഉണ്ടായത്.",
            think: "കോഡ് സാധാരണ SELECT കൊണ്ടാണ് stock നോക്കുന്നത്, ഒരുപാട് users ഒരേ സമയം നോക്കുന്നു.",
            act: "Stock 5 വെച്ച് 20 test buyers-നെ ഒരേ സമയം ഓടിച്ച് orders എണ്ണുക. പിന്നെ UPDATE ... WHERE stock > 0 ഉപയോഗിക്കുക, കാവലായി ഒരു CHECK-ഉം ചേർക്കുക.",
          },
          {
            situation: "തിരക്കുള്ളപ്പോൾ checkout നിൽക്കുന്നു, പിന്നെ ആപ്പ് മുഴുവൻ",
            notice: "Orders-മായി ബന്ധമില്ലാത്ത pages പോലും പതുക്കെയാണ്.",
            think:
              "Transactions ഒരു lock കാത്തിരിക്കുന്നു, കാത്തിരിക്കുന്ന ഓരോന്നും pool-ലെ ഒരു connection പിടിച്ചുവെക്കുന്നു.",
            act: "ആര് ആരെ കാത്തിരിക്കുന്നു എന്ന് Postgres-നോട് ചോദിക്കുക: SELECT pid, pg_blocking_pids(pid), query FROM pg_stat_activity. പിന്നെ തടയുന്ന transaction BEGIN-നും COMMIT-നും ഇടയിൽ എന്ത് ചെയ്യുന്നു എന്ന് നോക്കുക. പലപ്പോഴും അത് മറ്റൊരു service-ലേക്കുള്ള വിളിയാണ്.",
          },
          {
            situation: "Log-ൽ ഇടയ്ക്കിടെ: deadlock detected",
            notice: "പല products ഉള്ള carts-ലാണ് ഇത് ഉണ്ടാകുന്നത്.",
            think: "രണ്ട് സ്ഥലങ്ങൾ ഒരേ rows വേറെ ക്രമത്തിൽ lock ചെയ്യുന്നു.",
            act: "രണ്ട് queries-ഉം Postgres log-ൽ കാണാം. Lock ചെയ്യുന്നതിന് മുൻപ് ids ക്രമത്തിലാക്കുക, 40P01 വന്നാൽ transaction വീണ്ടും ചെയ്യുക. വീണ്ടും ചെയ്യുന്നുണ്ടെങ്കിൽ മാസത്തിൽ ഒരു deadlock കുഴപ്പമില്ല. അതിനായി ആപ്പ് മാറ്റിപ്പണിയേണ്ട.",
          },
          {
            situation: "രണ്ടുപേർ ഒരേ product edit ചെയ്തു, ഒരാളുടെ എഴുത്ത് കാണാനില്ല",
            notice: "രണ്ടുപേരും save ആയെന്ന് കണ്ടു. പിന്നീട് save ചെയ്തയാളുടേത് നിലനിന്നു.",
            think: "രണ്ടാമത്തെ save ആദ്യത്തേതിന് മുകളിൽ എഴുതി. ആരും പരിശോധിച്ചില്ല.",
            act: "രണ്ട് browser windows വെച്ച് ഇത് വീണ്ടും ഉണ്ടാക്കി നോക്കുക. പിന്നെ version column ചേർത്ത് save ചെയ്യുമ്പോൾ പരിശോധിക്കുക, 0 rows ആണ് മാറിയതെങ്കിൽ 409 മറുപടി കൊടുക്കുക.",
          },
          {
            situation: "Background jobs വേണം, ആരോ പുതിയ ഒരു queue system പറയുന്നു",
            notice: "സെക്കൻഡിൽ കുറച്ച് jobs മാത്രം, Postgres ഇപ്പോഴേ ഉപയോഗിക്കുന്നുണ്ട്.",
            think: "ഒരു table-ഉം SKIP LOCKED-ഉം കൊണ്ട് ഇത് നടക്കും.",
            act: "എത്ര jobs ഉണ്ടെന്ന് അളക്കുക. സാധാരണ കടയ്ക്ക് table മതി, order-ന്റെ അതേ transaction-ൽ job save ചെയ്യാനും പറ്റും. Table-ന് ഒപ്പമെത്താൻ കഴിയാതെ വരുമ്പോൾ മാത്രം വലിയ ഒന്ന് നോക്കുക.",
          },
          {
            situation: "Code review-ൽ ഒരു product page-ൽ FOR UPDATE കാണുന്നു",
            notice: "Page product കാണിക്കുക മാത്രമാണ് ചെയ്യുന്നത്.",
            think: "ഇവിടെ ഒന്നും മാറ്റുന്നില്ല, അതുകൊണ്ട് സംരക്ഷിക്കാൻ ഒന്നുമില്ല.",
            act: "അതേ transaction-ൽ പിന്നീട് എഴുത്തൊന്നും ഇല്ലെന്ന് ഉറപ്പാക്കുക. പിന്നെ അത് എടുത്തുകളയുക. സാധാരണ SELECT ഒരിക്കലും row lock കാത്തിരിക്കില്ല.",
          },
        ],
        realWorldUse:
          "പുതിയ Ruby on Rails ആപ്പുകളുടെ കൂടെ വരുന്ന job system ആണ് Solid Queue. അത് jobs database tables-ൽ സൂക്ഷിക്കുന്നു. Database-ന് അറിയാമെങ്കിൽ അതിന്റെ workers jobs എടുക്കുന്നത് FOR UPDATE SKIP LOCKED കൊണ്ടാണ്, ഈ പാഠത്തിലെ അതേ വാക്കുകൾ.\n\nഇനി seat A12 തിരഞ്ഞെടുക്കുന്ന ഒരു സിനിമാ site സങ്കൽപ്പിക്കുക. നിങ്ങൾ card തിരയുമ്പോൾ site-ന് database lock പിടിച്ചുവെക്കാൻ പറ്റില്ല. അതിന് മിനിറ്റുകൾ എടുക്കും.\n\nനല്ല വഴി row-ൽ ഇങ്ങനെ എഴുതുന്നതാണ്: 20:15 വരെ reserved. ഇതിന് ഏതാനും milliseconds മതി. Lock ഇല്ലാതെയാണ് payment. അത് കഴിഞ്ഞ് രണ്ടാമത്തെ ചെറിയ transaction എഴുതും: sold, പക്ഷേ reservation ഇപ്പോഴും നിങ്ങളുടേതാണെങ്കിൽ മാത്രം. സമയം കഴിഞ്ഞാൽ seat വീണ്ടും ഒഴിവാകും, വൈകി വന്ന പണം തിരികെ കൊടുക്കും. ഇത്തരം sites പലപ്പോഴും ഒരു clock കാണിക്കുന്നത് ഇതുകൊണ്ടാണ്.",
        edgeCases: [
          "Lock കയ്യിൽ വെച്ച് പണമടയ്ക്കൽ: lamp lock ചെയ്ത് payment service-നെ വിളിക്കുന്നു, അതിന് 10 സെക്കൻഡ്. ഈ lamp വേണ്ട എല്ലാവരും കാത്തിരിക്കും, pool-ലെ connections തീരും. പരിഹാരം: reserve ചെയ്ത് commit ചെയ്യുക, പിന്നെ പണമടയ്ക്കുക, രണ്ടാമത്തെ transaction-ൽ ഫലം എഴുതുക. Payment പരാജയപ്പെട്ടാൽ lamp stock-ലേക്ക് തിരികെ ചേർക്കുക.",
          "0 rows, ആരും നോക്കിയില്ല: version വെച്ചുള്ള save ഒന്നും മാറ്റിയില്ല, പക്ഷേ page പറയുന്നു saved എന്ന്. പരിഹാരം: ഓരോ തവണയും മാറിയ rows-ന്റെ എണ്ണം നോക്കുക.",
          "ഒരിക്കലും തീരാത്ത lock: ഒരു request BEGIN അയക്കുന്നു, row lock ചെയ്യുന്നു, ഒരു error കാരണം COMMIT-ൽ എത്തുന്നില്ല. Connection തുറന്നുകിടക്കും, lock-ഉം. പരിഹാരം: catch-ൽ ROLLBACK. Connection അടഞ്ഞാൽ Postgres സ്വയം lock എടുത്തുകളയും.",
          "അറിയാതെ രണ്ട് tables lock ചെയ്യുന്നത്: JOIN ഉള്ള SELECT-ൽ FOR UPDATE വെച്ചാൽ രണ്ട് tables-ലെയും rows lock ആകും. പരിഹാരം: ഏതാണെന്ന് പറയുക, ഉദാഹരണത്തിന് FOR UPDATE OF orders. Query-യിൽ table-ന് ചെറിയ പേര് കൊടുത്തിട്ടുണ്ടെങ്കിൽ അത് ഉപയോഗിക്കുക.",
        ],
        seniorEdgeCases: [
          "FOR UPDATE പുതിയ orders തടയാം: orders.product_id products-ലേക്ക് ചൂണ്ടുന്നുണ്ടെങ്കിൽ, product അവിടെത്തന്നെ ഉണ്ടാകുമെന്ന് ഓരോ പുതിയ order-ഉം ഉറപ്പാക്കണം. Product-ലെ FOR UPDATE ആ INSERT-നെ തടയും. FOR NO KEY UPDATE തടയില്ല, row delete ചെയ്യുകയോ id മാറ്റുകയോ ഇല്ലെങ്കിൽ അത് മതി. Stock-ന്റെ സാധാരണ UPDATE-ഉം ഈ ലഘുവായ lock ആണ് ഉപയോഗിക്കുന്നത്.",
          "എന്നെന്നേക്കുമായി കാത്തിരിക്കരുത്: ഒന്നും മാറ്റിയില്ലെങ്കിൽ Postgres row lock-നായി പരിധിയില്ലാതെ കാത്തിരിക്കും. SET LOCAL lock_timeout = '2s' അത് error 55P03 കൊണ്ട് നിർത്തും. NOWAIT അതേ error അപ്പോൾത്തന്നെ തരും. നിന്നുപോയ page-നേക്കാൾ നല്ലത് user-ന് വേഗം ഒരു മറുപടിയാണ്.",
          "REPEATABLE READ-ന്റെ കൂടെ: നിങ്ങളുടെ snapshot-ന് ശേഷം row മാറിയെങ്കിൽ FOR UPDATE പുതിയ സംഖ്യ തരില്ല. നിങ്ങളുടെ snapshot പഴയതായതുകൊണ്ട് error 40001-ൽ പരാജയപ്പെടും. അതുകൊണ്ട് വീണ്ടും ചെയ്യാൻ തയ്യാറായിരിക്കുക.",
          "തിരക്കുള്ള ഒരൊറ്റ row വേഗം തീരുമാനിക്കും: എല്ലാ orders-ഉം ഒരേ ആകെത്തുക മാറ്റുന്നുണ്ടെങ്കിൽ അവ ഒന്നിന് പുറകെ ഒന്നായേ ഓടൂ. ഓരോന്നും 5 ms lock പിടിച്ചാൽ, എത്ര servers ചേർത്താലും സെക്കൻഡിൽ ഏകദേശം 200 ആണ് പരിധി. ഓരോന്നും വേറെ row ആയി എഴുതുക, പിന്നീട് കൂട്ടുക.",
        ],
        fadedCode: {
          title: "മറ്റാരും മുൻപേ എത്തിയില്ലെങ്കിൽ മാത്രം save",
          prompt: "രണ്ടുപേർ ഒരേ document edit ചെയ്യുന്നു. Query-യുടെ ഏത് അവസാനമാണ് അത് കണ്ടെത്തുക?",
          codeBefore: `const result = await pool.query(
  \`UPDATE docs SET content = $1, version = version + 1
`,
          codeAfter: `\`,
  [content, id, versionISaw],
);
if (result.rowCount === 0) return reply.code(409).send("Somebody was faster");`,
          options: [
            {
              label: "   WHERE id = $2 AND version >= $3",
              isCorrect: false,
              feedback: "പുതിയ version-ഉം വലുതോ തുല്യമോ ആണ്. മറ്റേയാളുടെ ജോലിക്ക് മുകളിൽ നിങ്ങൾ എഴുതും.",
            },
            {
              label: "   WHERE id = $2 AND version = $3",
              isCorrect: true,
              feedback: "ഇടയിൽ ആരെങ്കിലും save ചെയ്തെങ്കിൽ നമ്പർ വേറെയാകും, 0 rows മാറും.",
            },
            {
              label: "   WHERE id = $2 OR version = $3",
              isCorrect: false,
              feedback: "OR ആണെങ്കിൽ ഈ document എന്തായാലും മാറും, മറ്റ് documents-ഉം മാറും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "എട്ട് പ്രോഗ്രാമുകൾ ഒരു table-ൽ നിന്ന് അയക്കാനുള്ള mails എടുക്കുന്നു. ഒരു mail രണ്ടുപേർ എടുക്കരുത്.",
            choices: ["Version column", "Normal SELECT", "FOR UPDATE SKIP LOCKED"],
            answer: "FOR UPDATE SKIP LOCKED",
            why: "ഓരോ പ്രോഗ്രാമും അടുത്ത ഒഴിവുള്ള row എടുക്കും. ആരും കാത്തിരിക്കില്ല, രണ്ടുപേർക്ക് ഒന്നുതന്നെ കിട്ടില്ല.",
          },
          {
            scenario: "ഒരു wiki page 20 മിനിറ്റ് editor-ൽ തുറന്നിരിക്കുന്നു. കൂട്ടിമുട്ടൽ അപൂർവ്വമാണ്.",
            choices: ["Version column", "FOR UPDATE", "Lock the whole table"],
            answer: "Version column",
            why: "ഒരാൾ type ചെയ്യുമ്പോൾ ആരും lock പിടിച്ചുവെക്കരുത്. അവസാനം പരിശോധിക്കുക.",
          },
          {
            scenario: "ഒരു coupon 100 തവണ ഉപയോഗിക്കാം. ആയിരക്കണക്കിന് ആളുകൾ ഒരേ മിനിറ്റിൽ ശ്രമിക്കുന്നു.",
            choices: [
              "SELECT, check in JavaScript, UPDATE",
              "UPDATE ... SET used = used + 1 WHERE used < 100",
              "SKIP LOCKED",
            ],
            answer: "UPDATE ... SET used = used + 1 WHERE used < 100",
            why: "പരിശോധനയും മാറ്റവും ഒരൊറ്റ step. 0 rows എന്നാൽ coupon തീർന്നു.",
          },
          {
            scenario: "രണ്ടുപേർ ഒരേ നിമിഷം ഒരേ email വെച്ച് sign up ചെയ്യുന്നു.",
            choices: ["SELECT ... FOR UPDATE", "UNIQUE on the email column", "Sort by id"],
            answer: "UNIQUE on the email column",
            why: "Row ഇതുവരെ ഇല്ല, അതുകൊണ്ട് lock ചെയ്യാൻ ഒന്നുമില്ല.",
          },
          {
            scenario: "ഒരു പണമിടപാട് account 5 lock ചെയ്യുന്നു, പിന്നെ account 2. മറ്റൊന്ന് 2, പിന്നെ 5.",
            choices: [
              "Always lock the smaller id first",
              "Use a longer timeout",
              "Use two connections",
            ],
            answer: "Always lock the smaller id first",
            why: "സ്ഥിരം ഒരു ക്രമമുണ്ടെങ്കിൽ വട്ടം ഉണ്ടാകില്ല, അതുകൊണ്ട് deadlock-ഉം ഇല്ല.",
          },
          {
            scenario: "Product 7-ൽ Asha-യ്ക്ക് row lock ഉണ്ട്. Ravi product 7-ന്റെ page തുറക്കുന്നു.",
            choices: ["He waits", "He gets an error", "He sees it at once"],
            answer: "He sees it at once",
            why: "സാധാരണ SELECT-ന് lock വേണ്ട. അവസാനം commit ചെയ്ത പതിപ്പ് കാണിക്കും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "രണ്ട് users ഒരേ സമയം അവസാനത്തെ സാധനം വാങ്ങുന്നു. രണ്ട് തവണ വിൽക്കുന്നത് എങ്ങനെ തടയും?",
            "SELECT ... FOR UPDATE എന്ത് തടയും, എന്ത് തടയില്ല?",
            "Optimistic-ഓ pessimistic-ഓ: എപ്പോൾ ഏത്?",
            "Database-ൽ deadlock എന്താണ്, എങ്ങനെ ഒഴിവാക്കും?",
            "Postgres കൊണ്ട് ഒരു job queue എങ്ങനെ ഉണ്ടാക്കും?",
            "Lock കയ്യിലുള്ളപ്പോൾ payment service-നെ വിളിക്കരുത് എന്ന് പറയുന്നത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "SELECT ... FOR UPDATE എന്ത് ചെയ്യും?",
              sampleAnswer:
                "Rows വായിക്കും, എന്റെ transaction തീരുന്നത് വരെ അവ lock ചെയ്യും. ഈ rows update, delete, lock ചെയ്യേണ്ടവർ കാത്തിരിക്കണം. എന്റെ commit-ന് ശേഷം അവർ പുതിയ സംഖ്യകൾ കാണും.\n\nസാധാരണ SELECT കാത്തിരിക്കില്ല, കാരണം Postgres അവസാനം commit ചെയ്ത പതിപ്പ് കാണിക്കും. മറ്റ് rows-നെ ബാധിക്കില്ല. ഒരു transaction-നുള്ളിൽ, ഒരൊറ്റ connection-ൽ മാത്രമേ ഇത് ഫലിക്കൂ.",
            },
            {
              question: "അവസാനത്തെ സാധനം രണ്ട് തവണ വിൽക്കുന്നത് എങ്ങനെ തടയും?",
              sampleAnswer:
                "ഒരൊറ്റ statement ഉപയോഗിക്കും: UPDATE products SET stock = stock - 1 WHERE id = ... AND stock > 0. പരിശോധനയും മാറ്റവും Postgres ഒരു step-ൽ ചെയ്യും. 0 rows ആണ് മാറിയതെങ്കിൽ തീർന്നുപോയി.\n\nപുതിയ order-ന്റെ അതേ transaction-ൽ ഇത് ചെയ്യും, രണ്ടും നടക്കും, അല്ലെങ്കിൽ ഒന്നുമില്ല. തീരുമാനത്തിന് കൂടുതൽ കോഡ് വേണമെങ്കിൽ FOR UPDATE. അവസാനത്തെ കാവലായി, stock പൂജ്യത്തിൽ താഴെ പോകാതിരിക്കാൻ ഒരു CHECK ചേർക്കും.",
            },
            {
              question: "എപ്പോൾ optimistic, എപ്പോൾ pessimistic locking?",
              sampleAnswer:
                "ഒരുപാട് users-ന് ഒരേ row വേണം, ജോലി ചെറുതാണ് എങ്കിൽ pessimistic, ഉദാഹരണത്തിന് wallet. വീണ്ടും വീണ്ടും ആവർത്തിക്കുന്നതിനേക്കാൾ ലാഭം കുറച്ച് milliseconds കാത്തിരിക്കുന്നതാണ്.\n\nകൂട്ടിമുട്ടൽ അപൂർവ്വമാണെങ്കിൽ, അല്ലെങ്കിൽ ഒരാൾ മിനിറ്റുകളോളം edit ചെയ്യുകയാണെങ്കിൽ optimistic. ഒരു version number വെക്കും, ഞാൻ വായിച്ച version ആണെങ്കിൽ മാത്രം save ചെയ്യും. 0 rows എന്നാൽ മറ്റൊരാൾ മുൻപേ എത്തി, എന്റെ API 409 മറുപടി തരും.",
            },
            {
              question: "Deadlock എന്താണ്, അതിന് എന്ത് ചെയ്യും?",
              sampleAnswer:
                "രണ്ട് transactions, ഓരോന്നിന്റെയും കയ്യിൽ മറ്റേതിന് വേണ്ട lock ഉണ്ട്. ഏകദേശം ഒരു സെക്കൻഡ് കഴിഞ്ഞ് Postgres ഇത് കണ്ടെത്തി ഒന്നിനെ error 40P01 കൊണ്ട് നിർത്തും.\n\nസ്ഥിരം ക്രമത്തിൽ, ഉദാഹരണത്തിന് id ക്രമത്തിൽ, rows lock ചെയ്തും transactions ചെറുതാക്കിയും ഞാൻ ഇത് ഒഴിവാക്കും. 40P01 കിട്ടിയാൽ transaction മുഴുവൻ വീണ്ടും ചെയ്യും, കാരണം ഞാൻ മറന്ന ഒരു സ്ഥലത്ത് ഇത് പിന്നെയും ഉണ്ടാകാം.",
            },
            {
              question: "പല workers ഒരൊറ്റ jobs table എങ്ങനെ പങ്കിടും?",
              sampleAnswer:
                "ഓരോ worker-ഉം FOR UPDATE SKIP LOCKED കൊണ്ട് ഒരു row എടുത്ത് working എന്ന് അടയാളപ്പെടുത്തും. Lock ചെയ്ത rows വിട്ടുകളയും, അതുകൊണ്ട് workers പരസ്പരം കാത്തിരിക്കില്ല, രണ്ടുപേർക്ക് ഒരേ job കിട്ടുകയുമില്ല.\n\nJob എപ്പോൾ തുടങ്ങി എന്നും save ചെയ്യും. Worker crash ആയാൽ കുറച്ച് കഴിഞ്ഞ് job തിരികെ കൊടുക്കും. അതായത് ഒരു job രണ്ട് തവണ ഓടാം, അത് ദോഷം ചെയ്യാത്ത വിധം ഞാൻ എഴുതും.",
            },
          ],
        },
        quiz: {
          question:
            "Asha-യുടെ transaction FOR UPDATE കൊണ്ട് product 7 lock ചെയ്ത് stock 1-ൽ നിന്ന് 0 ആക്കി, പക്ഷേ commit ചെയ്തിട്ടില്ല. Ravi product 7-ന്റെ stock സാധാരണ SELECT കൊണ്ട് വായിക്കുന്നു. എന്ത് കിട്ടും?",
          options: [
            {
              label: "1 കിട്ടും, അപ്പോൾത്തന്നെ",
              isCorrect: true,
              feedback:
                "ശരി. സാധാരണ വായന കാത്തിരിക്കില്ല, അവസാനം commit ചെയ്തത് കാണും. അതുകൊണ്ട് സാധാരണ വായന വെച്ച് ഒരിക്കലും വിൽക്കരുത്.",
            },
            {
              label: "Asha commit ചെയ്യുന്നത് വരെ കാത്തിരിക്കും",
              isCorrect: false,
              feedback: "Ravi-യും FOR UPDATE എഴുതിയാൽ മാത്രം, അല്ലെങ്കിൽ row മാറ്റണമെങ്കിൽ.",
            },
            {
              label: "0 കിട്ടും, അപ്പോൾത്തന്നെ",
              isCorrect: false,
              feedback: "അത് dirty read ആകും. COMMIT-ന് മുൻപുള്ള മാറ്റം Postgres ഒരിക്കലും കാണിക്കില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "The last lamp, and how to take turns",
    goal: "See how two buyers get the same lamp, and learn four ways to stop such clashes: lock, version, fixed order and skipping.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "lock-last-ticket",
        label: "1 · Sold twice",
        badge: "Who gets the last lamp?",
        caption:
          "One lamp is left. Asha and Ravi both check the stock with a normal SELECT, and both see 1. Both buy. One lamp, two orders.",
        mlCaption:
          "ഒരു lamp ബാക്കി. Asha-യും Ravi-യും സാധാരണ SELECT കൊണ്ട് stock നോക്കി, രണ്ടുപേരും 1 കണ്ടു. രണ്ടുപേരും വാങ്ങി. ഒരു lamp, രണ്ട് orders.",
        durationMs: 11000,
        predict: {
          prompt:
            "Now both read with FOR UPDATE, and Asha is first. What happens to Ravi's SELECT ... FOR UPDATE?",
          options: [
            {
              label: "It returns 1 at once",
              isCorrect: false,
              feedback: "Then nothing would be better than before. Press Next.",
            },
            {
              label: "It waits until Asha is finished",
              isCorrect: true,
              feedback: "The row has one owner at a time.",
            },
          ],
        },
      },
      {
        sceneId: "lock-for-update",
        label: "2 · Take turns",
        badge: "What does FOR UPDATE do?",
        caption:
          "Asha locks the row. Ravi's FOR UPDATE waits. After Asha's COMMIT, he reads the new stock, 0: sold out. Normal reads never waited.",
        mlCaption:
          "Asha row lock ചെയ്തു. Ravi-യുടെ FOR UPDATE കാത്തിരിക്കുന്നു. Asha COMMIT ചെയ്തപ്പോൾ Ravi പുതിയ stock വായിച്ചു, 0: തീർന്നു. സാധാരണ വായന കാത്തിരുന്നതേയില്ല.",
        durationMs: 11000,
      },
      {
        sceneId: "lock-version",
        label: "3 · Version number",
        badge: "Can it work without a lock?",
        caption:
          "Both opened version 1. Asha saves first, and it becomes version 2. Ravi saves with version 1: 0 rows changed. Somebody was faster.",
        mlCaption:
          "രണ്ടുപേരും തുറന്നത് version 1. Asha ആദ്യം save ചെയ്തു, അത് version 2 ആയി. Ravi version 1 വെച്ച് save ചെയ്തു: 0 rows മാറി. മറ്റൊരാൾ മുൻപേ എത്തി.",
        durationMs: 11000,
        predict: {
          prompt:
            "Asha has locked the lamp and now wants the mug. Ravi has locked the mug and now wants the lamp. What happens?",
          options: [
            {
              label: "Both wait, until Postgres ends one of them",
              isCorrect: true,
              feedback: "They wait in a circle, so somebody must give up.",
            },
            {
              label: "The one who came first gets both",
              isCorrect: false,
              feedback: "The mug is already locked by Ravi. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "lock-deadlock",
        label: "4 · Deadlock",
        badge: "What if each waits for the other?",
        caption:
          "Each holds what the other wants. After about one second, Postgres ends one with error 40P01. If all lock by id, no circle can appear.",
        mlCaption:
          "മറ്റേയാൾക്ക് വേണ്ടത് ഓരോരുത്തരുടെയും കയ്യിലാണ്. ഏകദേശം ഒരു സെക്കൻഡ് കഴിഞ്ഞ് Postgres ഒരാളെ error 40P01 കൊണ്ട് നിർത്തും. എല്ലാവരും id ക്രമത്തിൽ lock ചെയ്താൽ ഈ കുരുക്ക് വരില്ല.",
        durationMs: 11000,
        predict: {
          prompt:
            "Worker 1 has locked job 1. Worker 2 also wants a job, and it does not care which one. What is best?",
          options: [
            {
              label: "Wait for job 1",
              isCorrect: false,
              feedback: "Then the workers work one after the other. Press Next.",
            },
            {
              label: "Leave job 1 out and take job 2",
              isCorrect: true,
              feedback: "Any free job will do.",
            },
          ],
        },
      },
      {
        sceneId: "lock-skip-locked",
        label: "5 · Skip and go on",
        badge: "How do many workers share a list?",
        caption:
          "Each worker takes the next free job and skips the locked ones. In our test, 10 workers took 200 jobs, and none was taken twice.",
        mlCaption:
          "ഓരോ worker-ഉം അടുത്ത ഒഴിവുള്ള job എടുക്കും, lock ചെയ്തവ വിടും. ഞങ്ങളുടെ ടെസ്റ്റിൽ 10 workers 200 jobs എടുത്തു, ഒന്നും രണ്ട് തവണ എടുത്തില്ല.",
        durationMs: 11000,
      },
    ],
  },
};
