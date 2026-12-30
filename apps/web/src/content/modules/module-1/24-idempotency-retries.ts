import type { StudyCard } from "@skillforge/shared";

export const IDEMPOTENCY_RETRIES_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "idempotency-retries-and-why-exactly-once-delivery-is-hard",
  title: "Idempotency, retries & duplicates",
  category: "Type: How to repeat a request without doing the work twice",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
      label: "TCP vs UDP & the 3-way handshake",
    },
    {
      moduleNumber: 1,
      slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
      label: "Transactions, ACID & isolation",
    },
  ],
  oneLiner:
    "You send a payment, and no answer comes back. Was the card charged or not? You cannot know. So every try carries the same key, and the server does the work only once. And before each new try, you wait a little longer.",
  analogy:
    "Your shop has branches in several cities. You ring the branch in Delhi: take 500 from Asha for order 7. Then the line goes dead. Did the clerk in Delhi take the money before that? You heard nothing, and silence can mean both.\n\nSo every job gets a slip number. You ring again and say: this is still slip 81. The clerk looks into his slip book. If 81 is there and done, he does not take the money again. He reads the old answer to you.\n\nAnd if nobody picks up, you do not ring every second. You wait a little, and the next time a little longer.",
  whenToUse:
    "A key: for every request that moves money, creates something or sends something, and for every message that can arrive twice.\n\nTrying again: when the problem can go away by itself, for example no answer, or a server that is too busy.\n\nNot: when the server clearly said no, such as 400 or 401. The same request will get the same no. And reading data needs no key, because reading twice changes nothing.",
  complexityOrCost:
    "One small table, one INSERT before the work and one UPDATE after it. In our test with a pretend payment company, 50 requests with the same key at the same moment led to one charge.\n\nTrying again has a price too. If three layers of an app each try three times, one click can become 27 calls to the database.",
  commonTrap:
    "Making a new key for each try.\n\nThen every try looks like new work, and the card is charged again. The key belongs to what the user wants, not to a single request or function call. Make it once, before the first try, and keep it until the result is known. If the user presses pay again before that, send the same key.",
  guide: {
    whatIsIt:
      "Your app runs on a phone or in a browser. The server runs somewhere else. Between them is the network, and it can lose a message in both directions: your question on the way there, or the answer on the way back.\n\nIf the answer gets lost, the work is already done. The card is charged, and the row is in the database. But the phone sees the same thing as if nothing had happened: silence.\n\nSo the phone has to ask again, and the server must recognise the second question. For this, the phone sends a key with it: a random text that is the same on every try.\n\nAn operation that you can repeat without changing the result again is called idempotent. The key makes a payment idempotent.",
    whyItMatters:
      "Why not wait longer? Because it does not help. If the answer was lost, it will never come, even after an hour.\n\nWhy not give up? Then Asha sees an error, although she has paid. She presses the button again, and now she pays twice.\n\nWhy not lock the button after the first click? This is good against a double click. But it does nothing against a lost answer, a reloaded page, or a library that tries again by itself. The protection must be on the server, where the money moves.",
    analogyTable: {
      columns: ["In the shop", "In the system", "What it does"],
      rows: [
        ["You, in your branch", "Client: the app or another server", "Asks for the work"],
        ["The clerk in Delhi", "Server", "Does the work"],
        ["The phone line", "Network", "Can break at any moment"],
        ["Slip number 81", "Idempotency-Key", "Says: this is still the same job"],
        [
          "The slip book in Delhi",
          "A table in the server's database",
          "Remembers which jobs are known, and their answers",
        ],
        ["Asha's bank", "Payment company", "Takes the money. It has its own books, not yours"],
        [
          "Ringing again later, each time a bit later",
          "Backoff",
          "Gives the other side time to recover",
        ],
      ],
    },
    sections: [
      {
        heading: "The real problem: an answer that never comes",
        body: "You ask for a payment and set a time limit of 5 seconds. After 5 seconds there is no answer. This is called a timeout. It does not mean no. It means: I do not know.\n\nFour different things can be behind it, and from the outside they all look the same.",
        table: {
          columns: ["What really happened", "What the client sees", "Is the card charged?"],
          rows: [
            ["The request got lost on the way", "Silence", "No"],
            ["The server crashed before the charge", "Silence, or a broken connection", "No"],
            [
              "The card was charged, and then the answer got lost",
              "Silence, or a broken connection",
              "Yes",
            ],
            ["The server is slow and still working", "Silence", "Not yet, but soon"],
          ],
        },
        points: [
          "Some requests can be repeated without any key. GET only reads. PUT means: make it look like this. DELETE means: this should be gone. After the second time, the server is in the same state as after the first. This is how HTTP defines them, and your code must keep that promise.",
          "POST usually means: do something new. Two of them do it twice.",
          "In SQL, SET status = 'paid' can run twice without harm. SET stock = stock - 1 cannot. In MongoDB, it is the same difference between $set and $inc.",
        ],
      },
      {
        heading: "Idempotency: do it once, answer as often as asked",
        body: "The client makes a random key once, when Asha wants to pay for order 7. It sends the key in a header called Idempotency-Key. The server keeps a table with all keys it has seen.\n\nThe client keeps this key until the result is known. If all tries fail and Asha presses pay again, it is still the same wish, so the same key goes out.\n\nThe order of the steps matters. The server first writes the key down as in progress, and this is saved for good (committed) before anything else happens. Then it charges the card. Then it saves the answer next to the key.",
        code: {
          language: "sql",
          title: "The slip book as a table, and its two queries",
          code: `CREATE TABLE payment_keys (
  user_id  int  NOT NULL,
  key      text NOT NULL,
  order_id int  NOT NULL,
  status   text NOT NULL DEFAULT 'in progress',
  result   jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key) -- the same key can be written down only once
);

-- 1. Before the charge. 1 row inserted: the key is new. 0 rows: it is known.
INSERT INTO payment_keys (user_id, key, order_id)
VALUES ($1, $2, $3) ON CONFLICT DO NOTHING;

-- 2. Now charge the card. This happens at the payment company.

-- 3. After the charge: save the answer.
UPDATE payment_keys SET status = 'done', result = $3
WHERE user_id = $1 AND key = $2;`,
        },
        table: {
          columns: ["What the server finds for this key", "What it does", "Answer"],
          rows: [
            [
              "Nothing. The key is new",
              "Writes it down, charges, saves the answer",
              "200 with the receipt",
            ],
            ["The key, and it is done", "No charge", "200 with the saved receipt"],
            ["The key, still in progress", "No charge", "409: please ask again in a moment"],
            [
              "The key, but for a different order",
              "No charge",
              "422 (some APIs use 409): this key belongs to another request",
            ],
          ],
        },
        points: [
          "Why not look with SELECT first, and then insert? Because two requests can arrive at the same moment. Both look, both find nothing, and both charge. In our test, this gave two charges. A primary key is a value that can exist only once in the table. So with INSERT, the database lets only one of them win.",
          "Why save the key before the charge? If the server crashes in the middle, there is a trace: this payment was started, and nobody knows the end.",
          "Why can one transaction not cover everything? The payment company has its own database. ROLLBACK, the command that undoes a transaction, cannot give the money back.",
          "So a crash after the charge leaves a key in progress. Two things repair this. The payment company gets a key too, the same one on every try. And a small job looks regularly for old keys in progress, asks the company again with the same key, and saves the answer. Until then, the app gets 409. It should say: we are checking your payment. It should not make a new key.",
          "A clear answer such as card declined is an answer too. Save it. If Asha then takes another card, that is a new wish and gets a new key.",
        ],
      },
      {
        heading: "Retries: trying again without making it worse",
        body: "Trying again is called a retry. It helps when the problem was short. But when a server is down because it has too much work, every retry is more work.\n\nSo a good retry has three rules: only for errors that can go away, only a few times, and with a longer pause each time.",
        code: {
          language: "js",
          title: "retry.mjs: four tries, longer pauses, one key",
          code: `import { setTimeout as sleep } from "node:timers/promises";

const TRY_AGAIN = new Set([409, 429, 502, 503, 504]); // here, 409 means: still in progress

// key: made once with crypto.randomUUID() when the user wants to pay, and kept until the
// result is known. If the user presses the button again, send the same key again.
export async function postWithRetry(url, body, key, maxAttempts = 4) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000), // never wait forever
      });
      if (!TRY_AGAIN.has(res.status)) return res; // success, or an error that will not go away
    } catch (error) {
      if (attempt === maxAttempts) throw error; // no answer at all
    }
    if (attempt === maxAttempts) return res;

    const limit = Math.min(10_000, 300 * 2 ** (attempt - 1)); // 300, 600, 1200 ms
    // Retry-After in seconds. It can also be a date; this small version ignores that.
    const askedFor = Number(res?.headers.get("Retry-After") ?? 0) * 1000 || 0;
    await sleep(askedFor + Math.random() * limit); // full jitter
  }
}`,
        },
        table: {
          columns: ["What came back", "Try again?", "Why"],
          rows: [
            [
              "No answer, or a broken connection",
              "Yes, with the same key",
              "Nobody knows if the work was done",
            ],
            [
              "429 or 503",
              "Yes, later",
              "The server is too busy. If it sends the header Retry-After, wait at least that long",
            ],
            [
              "502 or 504",
              "Yes, with the same key",
              "A server in between got no good answer. The work may be done",
            ],
            ["409 from our key table", "Yes, after a moment", "The first request is still working"],
            [
              "500",
              "Usually not",
              "Often a bug, and it will still be there in a second. But the work may be done, so never pay again with a new key",
            ],
            ["400, 401, 403, 404, 422", "No", "The same request gets the same no"],
          ],
        },
        points: [
          "The pause doubles each time: up to 300 ms, 600 ms, 1,200 ms. This is called exponential backoff.",
          "The real pause is a random time between zero and that limit. This is called full jitter. Without it, all clients that failed together also come back together.",
          "We simulated 1,000 clients that fail at the same moment and try three more times. With fixed pauses, all 1,000 came back within the same 10 ms, three times. With random pauses, it was at most about 60 in 10 ms.",
          "Retry in one layer only. If the browser, the API and the database code each try three times, one click can become 3 x 3 x 3 = 27 calls.",
        ],
      },
      {
        heading: "Why exactly-once delivery is hard",
        body: "A queue is a waiting list of messages between programs. It gives a message to your code and waits for a confirmation. Now the confirmation gets lost. What should the queue do?\n\nIf it sends the message again, your code may get it twice. If it does not, your code may never have got it. The sender cannot find out which is true, because every further message can get lost as well.\n\nSo you choose: let it arrive at least once, and make the receiver remember what it has already done. The message comes twice, but the effect happens once.",
        code: {
          language: "js",
          title: "handler.mjs: the same message twice, the stock drops once",
          code: `export async function orderPlaced(pool, message) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const first = await db.query(
      "INSERT INTO handled_messages (id) VALUES ($1) ON CONFLICT DO NOTHING",
      [message.id],
    );
    if (first.rowCount === 1) {
      await db.query("UPDATE products SET stock = stock - 1 WHERE id = $1", [message.productId]);
    }
    await db.query("COMMIT"); // the note and the new stock: both or nothing
  } catch (error) {
    await db.query("ROLLBACK");
    throw error; // not confirmed, so the queue sends it again
  } finally {
    db.release();
  }
}`,
        },
        table: {
          columns: ["Promise", "What the sender does", "What can go wrong", "Good for"],
          rows: [
            [
              "At most once",
              "Sends once and forgets",
              "The message can get lost",
              "Live positions, simple counters",
            ],
            [
              "At least once",
              "Repeats until it is confirmed",
              "The message can come twice",
              "Orders, payments, mails",
            ],
            [
              "At least once, and a receiver that remembers",
              "The same",
              "The second copy is skipped",
              "What you want in most apps",
            ],
          ],
        },
        points: [
          "Here, everything happens in your own database. So one transaction is enough: the note that m1 is handled and the new stock are saved together, or not at all. We sent the same message eight times at once. The stock dropped by one.",
          "Messages can also come in the wrong order. A webhook is a call from another service to your server, for example from the payment company. The one that says paid can arrive after the one that says refunded. If you save each one blindly, the order goes back to paid.",
          "The cure is a version number in the message: UPDATE orders SET status = $2, status_version = $3 WHERE id = $1 AND status_version < $3. An old message then changes nothing. No version in the message? Ask the other service for the present state.",
          "A mail cannot be taken back, and it is not part of your transaction. If the server crashes between sending and noting it, you must choose: perhaps twice, or perhaps never. For a receipt, twice is better.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "If this request runs twice, is something wrong afterwards?",
        ifYes: "It needs a key, or a rule in the database that allows it only once.",
        ifNo: "For example reading, or setting a fixed value. Repeat it without a key.",
      },
      {
        question: "Is all the work inside your own database?",
        ifYes: "One transaction is enough: save the key and the change together.",
        ifNo: "Save the key first and commit. Then call the other company, with a key too. Then save the answer. Add a repair job.",
      },
      {
        question: "Can the error go away by itself in a few seconds?",
        ifYes: "Retry a few times, with longer and random pauses.",
        ifNo: "Do not retry. Show the error or fix the request.",
      },
    ],
    howItWorks: [
      "The app makes one random key when the user wants to pay, and keeps it until the result is known.",
      "The server writes the key down as in progress and commits. Only one request can do this for the same key.",
      "The server charges the card, and sends a key to the payment company too.",
      "The server saves the answer next to the key and marks it as done.",
      "If no answer arrives, the app waits a random time and sends the same request with the same key. It does the same if the user presses pay again.",
      "The server finds the key. It sends the saved answer, or 409 if the first request is still working.",
    ],
    wordsToKnow: [
      { term: "Idempotent", plain: "Doing it again does not change the result again." },
      {
        term: "Idempotency-Key",
        plain: "A header with a random text that stays the same on every try of one job.",
      },
      { term: "Client", plain: "The side that asks: a browser, a phone app or another server." },
      {
        term: "Timeout",
        plain: "No answer came within the time limit. It does not say if the work was done.",
      },
      { term: "Retry", plain: "Sending the same request again." },
      { term: "Commit", plain: "The moment when a database saves a change for good." },
      { term: "Primary key", plain: "A value that can exist only once in a table, such as an id." },
      { term: "Exponential backoff", plain: "The pause doubles after each failed try." },
      {
        term: "Jitter",
        plain: "A random part in the pause, so that clients do not all come back together.",
      },
      { term: "Retry storm", plain: "Many clients try again at once and keep a weak server down." },
      { term: "Queue", plain: "A waiting list of messages from one program to another." },
      {
        term: "Webhook",
        plain: "A call from another service to your server when something has happened.",
      },
      {
        term: "At-least-once delivery",
        plain: "A message is repeated until it is confirmed, so it can arrive twice.",
      },
      { term: "Retry-After", plain: "A header in which the server says how long to wait." },
    ],
    realWork: [
      {
        situation: "A customer writes: I was charged twice",
        notice: "Two payments with the same amount, a few seconds apart.",
        think: "The first answer got lost, and the app tried again as if it were a new payment.",
        act: "Find both requests in the log and compare their keys. No key, or two different ones? Make one key when the user wants to pay for this order. Keep it for all tries, also if the user presses pay again, and check it on the server.",
      },
      {
        situation: "The API was down for one minute, but it needs twenty minutes to recover",
        notice: "After every restart, the server is full again within seconds.",
        think: "All clients try again at once, and perhaps several layers do it.",
        act: "Count how many calls one user action makes while the API is failing. Then allow about three retries, in one layer only, with growing random pauses.",
      },
      {
        situation: "The payment company calls your webhook, and Ravi gets two mails",
        notice: "The same event id appears twice in your log.",
        think: "Webhooks are often delivered at least once. Twice is normal.",
        act: "Save the event id with a primary key, in the same transaction as the change. If the id is already there, answer 200 and do nothing.",
      },
      {
        situation: "An order was refunded, but the page shows paid",
        notice: "In the log, the paid message arrived after the refunded one.",
        think: "Messages can overtake each other.",
        act: "Compare the times in the log. Then save a version with the status and accept only newer ones.",
      },
      {
        situation: "Some payments stay in progress for hours",
        notice: "The app gets 409 on every try.",
        think: "The server crashed after it had saved the key, and perhaps after the charge.",
        act: "Count the keys that are in progress and older than five minutes. Add the repair job: ask the payment company again with the same key, and save the answer. If a key is older than the time for which the company keeps its keys, do not send it again. Look the payment up there first.",
      },
      {
        situation:
          "The product list sometimes fails to load, and a colleague wants to add keys to every request",
        notice: "The failing requests are GET requests. They only read.",
        think: "Reading twice changes nothing.",
        act: "Do not build a key table for this. Look at how often it fails, retry once or twice with a short pause, and then find the cause.",
      },
    ],
    realWorldUse:
      "Stripe, a payment company, has exactly this in its API. You send a header called Idempotency-Key with your POST request. Stripe saves the first answer for that key and sends the same answer again if the key comes back. If the other values in the request are different, you get an error.\n\nIts documentation also says that the keys can be deleted after they are at least 24 hours old. So a retry two days later may count as a new payment.\n\nIn the other direction, Stripe calls your webhook. Its documentation warns you that an event can arrive more than once and that the order is not guaranteed. So your side needs the same care.",
    edgeCases: [
      "Two tabs, two keys: Asha opens the payment page twice and pays in both. Each tab has made its own key, so the key does not help. Fix: a rule for the order itself, for example a unique index that allows only one payment per order that is open or paid.",
      "The same key for another order: a bug in the app sends k81 for order 7 and later for order 8. If the server sends the old receipt, nobody sees the bug. Fix: save what the key was used for, compare, and answer 422.",
      "The app was closed in the middle: the phone restarts, and the key is gone. The next try has a new key. Fix: save the key on the phone, together with the open order, until an answer has arrived.",
      "Keys deleted too early: you delete keys after one hour, but a queue tries again after two. The old payment looks new. Fix: keep the keys longer than the longest time in which someone may still try again.",
    ],
    seniorEdgeCases: [
      "A key belongs to one user. In our first version, we gave the client's key to the payment company without changing it. Then Ravi used the same key as Asha, and he got the receipt for her order. Fix: the user id is part of the primary key, and also part of the key that you send on.",
      "The first request is only slow, not dead. The repair job thinks that it has crashed and asks the payment company too. This is safe only because both use the same key there. Without that key, the repair job itself would charge twice.",
      "Kafka, a system for passing messages, offers exactly-once processing. It holds inside Kafka: read a message, write a result to Kafka and note the position, all in one transaction. As soon as your code calls another service or sends a mail, you need idempotent work again.",
      "Even polite retries are extra load. If everything fails, three retries mean four times the calls. Large systems set a retry budget, for example: retries may be at most 10 percent of the normal calls. And a circuit breaker stops calling a broken service for a while and tests it now and then.",
    ],
    codeExample: {
      language: "js",
      title: "pay.mjs: charge once, even if two requests come together",
      code: `// pool: a pg Pool. orderId: a number. provider: a small wrapper around your payment company.
// charge() must return every clear answer, also "card declined". It throws only if the
// result is unknown.
export async function pay(pool, provider, userId, key, orderId) {
  // 1. Write the key down. A single query is committed at once, so it is safe before the charge.
  const mine = await pool.query(
    \`INSERT INTO payment_keys (user_id, key, order_id)
     VALUES ($1, $2, $3) ON CONFLICT DO NOTHING\`,
    [userId, key, orderId],
  );

  if (mine.rowCount === 0) {
    // Somebody was here before us with this key.
    const { rows } = await pool.query(
      \`SELECT order_id, status, result FROM payment_keys
       WHERE user_id = $1 AND key = $2\`,
      [userId, key],
    );
    if (rows[0].order_id !== orderId) return { code: 422 }; // same key, other request
    if (rows[0].status !== "done") return { code: 409 }; // still in progress
    return { code: 200, body: rows[0].result }; // the saved answer
  }

  // 2. Charge. The payment company gets a key too, the same one on every try.
  //    If this throws, our key stays "in progress".
  const result = await provider.charge(orderId, { idempotencyKey: \`\${userId}:\${key}\` });

  // 3. Save the answer for later retries.
  await pool.query(
    \`UPDATE payment_keys SET status = 'done', result = $3
     WHERE user_id = $1 AND key = $2\`,
    [userId, key, result],
  );
  return { code: 200, body: result };
}`,
    },
    fadedCode: {
      title: "One key for all tries",
      prompt:
        "The payment is sent up to four times. Which line makes sure that the card is charged only once?",
      codeBefore: `const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// key: made once when the user wants to pay, and kept until the result is known
async function payOrder(orderId, key) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
`,
      codeAfter: `
      },
      body: JSON.stringify({ orderId }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => null); // no answer
    if (res?.ok) return res.json();
    if (res && ![409, 429, 502, 503, 504].includes(res.status)) {
      throw new Error("Stopped: " + res.status); // asking again would not help
    }
    if (attempt < 4) await sleep(Math.random() * 300 * 2 ** attempt);
  }
  throw new Error("No result yet. Keep the key and check the order.");
}`,
      options: [
        {
          label: '        "Idempotency-Key": crypto.randomUUID(),',
          isCorrect: false,
          feedback:
            "This makes a new key for every try. For the server, each one is a new payment.",
        },
        {
          label: '        "Idempotency-Key": key,',
          isCorrect: true,
          feedback:
            "All four tries carry the same key, so the server can recognise them. If the user presses pay again, the app calls the function with this key once more.",
        },
        {
          label: '        "Idempotency-Key": String(attempt),',
          isCorrect: false,
          feedback:
            "This sends 1, 2, 3, 4: a different key each time. And your next order would send the same numbers again.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "All four tries of a payment got no answer. The app shows a message, and Asha presses pay again.",
        choices: ["Send the same key as before", "Make a new key", "Send no key"],
        answer: "Send the same key as before",
        why: "It is still the same wish, and the card may already be charged. The app keeps the key until the result is known.",
      },
      {
        scenario:
          "A script runs UPDATE products SET price = 250 WHERE id = 1. By mistake, it runs twice.",
        choices: [
          "The price is now 500",
          "The second run gives an error",
          "No harm: the result is the same",
        ],
        answer: "No harm: the result is the same",
        why: "Setting a fixed value is idempotent. Adding to a value is not.",
      },
      {
        scenario:
          "After a short failure, 1,000 phones all try again after exactly one second, and the server falls over again.",
        choices: [
          "A new key for each phone",
          "A random part in the waiting time",
          "A longer time limit",
        ],
        answer: "A random part in the waiting time",
        why: "The random part spreads the calls, so the server gets them little by little.",
      },
      {
        scenario: "Your API call comes back with 400: the field total is missing.",
        choices: [
          "Do not retry. Fix the request",
          "Retry with a longer pause",
          "Retry with the same key",
        ],
        answer: "Do not retry. Fix the request",
        why: "The same request gets the same answer. Waiting does not add the missing field.",
      },
      {
        scenario: "The queue gives you message m1. You find m1 in your table of handled messages.",
        choices: ["Do the work again", "Return an error", "Confirm it and do nothing"],
        answer: "Confirm it and do nothing",
        why: "The work is done. If you return an error, the queue sends it again and again.",
      },
      {
        scenario:
          "A webhook says paid, with version 2. Your order already says refunded, with version 3.",
        choices: [
          "Save it, because it came last",
          "Ignore it, because it is older",
          "Charge the card again",
        ],
        answer: "Ignore it, because it is older",
        why: "The time of arrival says nothing about the order of events. The version does.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What does idempotent mean? Which HTTP methods are idempotent?",
        "Design a payment endpoint that never charges twice.",
        "The client got a timeout. What do you do?",
        "How do you retry without making an outage worse?",
        "Why is exactly-once delivery so hard?",
        "What do you do with webhooks that arrive twice or in the wrong order?",
      ],
      qa: [
        {
          question:
            "A payment request times out. What does the client know, and what should it do?",
          sampleAnswer:
            "It knows nothing. The request may be lost, the server may be slow, or the card is charged and only the answer got lost. A timeout is not a no.\n\nSo the client sends the same request again with the same Idempotency-Key. If all tries fail, it keeps the key for the next time the user presses pay. If the work was done, it gets the saved answer. If not, it is done now. For a GET, no key is needed, because reading again changes nothing.",
        },
        {
          question: "How would you build a payment endpoint that does not charge twice?",
          sampleAnswer:
            "The client makes one key when the user wants to pay and keeps it until the result is known, even if the user presses pay again. My server inserts it into a table as in progress, together with the order, and commits. The primary key lets only one request win. Then I call the payment company, also with a key, and save the answer.\n\nIf the key comes again, I send the saved answer. If it is still in progress, I answer 409. If it is for another order, 422. A repair job takes care of keys that stay in progress after a crash. If all the work were in my own database, one transaction would be enough.",
        },
        {
          question: "How do you retry without causing a retry storm?",
          sampleAnswer:
            "First, I retry only errors that can go away: no answer, 429, 503, and with a key also 502 and 504. Not 400 or 401.\n\nThen I limit it to about three retries. The pause doubles each time, and I take a random time up to that limit, so that clients do not come back together. If the server sends Retry-After, I follow it. And I retry in one layer only, because the numbers multiply.",
        },
        {
          question: "Why is exactly-once delivery hard, and what do you do instead?",
          sampleAnswer:
            "The sender needs a confirmation, and the confirmation can get lost too. Then it must either send again, and the message may come twice, or not send, and it may be lost. It cannot find out which case it is.\n\nSo I take at-least-once delivery and make the handler idempotent. I save the message id in the same transaction as the change. If the id is already there, I skip it. The message can come twice, but the effect happens once.",
        },
        {
          question: "Webhooks arrive twice or in the wrong order. How do you handle them?",
          sampleAnswer:
            "For copies, I save the event id with a primary key, in the same transaction as the change. A known id gets a 200 and nothing else happens.\n\nFor the wrong order, I compare a version or the state that is allowed next. If the message is older than what I have, I ignore it. If it has no version, I use the webhook only as a signal and ask the other service for the present state.",
        },
      ],
    },
    quiz: {
      question:
        "You sent a payment. After 5 seconds, your time limit is over, and there is no answer. What do you know?",
      options: [
        {
          label: "The payment failed",
          isCorrect: false,
          feedback: "Not sure at all. Perhaps the card was charged, and only the answer got lost.",
        },
        {
          label: "The payment worked, only the answer is late",
          isCorrect: false,
          feedback: "Perhaps. But perhaps the request never reached the server.",
        },
        {
          label: "Neither. It may have worked or not",
          isCorrect: true,
          feedback:
            "Right. So you ask again with the same key. The server will do the work once, or send you the saved answer.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ജോലി രണ്ട് തവണ ചെയ്യാതെ request വീണ്ടും അയക്കുന്നത് എങ്ങനെ",
        oneLiner:
          "നിങ്ങൾ ഒരു payment അയച്ചു, മറുപടി വന്നില്ല. Card-ൽ നിന്ന് പണം പോയോ ഇല്ലയോ? അറിയാൻ വഴിയില്ല. അതുകൊണ്ട് ഓരോ ശ്രമത്തിലും ഒരേ key അയക്കും, server ജോലി ഒരിക്കൽ മാത്രം ചെയ്യും. ഓരോ പുതിയ ശ്രമത്തിനും മുൻപ് കുറച്ചുകൂടി കൂടുതൽ കാത്തിരിക്കും.",
        whatIsIt:
          "നിങ്ങളുടെ ആപ്പ് ഫോണിലോ browser-ലോ ആണ് ഓടുന്നത്. Server മറ്റെവിടെയോ ആണ്. ഇടയിൽ network ഉണ്ട്. അതിന് രണ്ട് ദിശയിലും message നഷ്ടപ്പെടുത്താം: അങ്ങോട്ട് പോകുന്ന ചോദ്യം, അല്ലെങ്കിൽ തിരികെ വരുന്ന മറുപടി.\n\nമറുപടിയാണ് നഷ്ടപ്പെട്ടതെങ്കിൽ ജോലി കഴിഞ്ഞിരിക്കുന്നു. Card-ൽ നിന്ന് പണം പോയി, database-ൽ row ഉണ്ട്. പക്ഷേ ഒന്നും നടക്കാത്തത് പോലെ തന്നെയാണ് ഫോൺ കാണുന്നത്: നിശ്ശബ്ദത.\n\nഅതുകൊണ്ട് ഫോൺ വീണ്ടും ചോദിക്കണം, രണ്ടാമത്തെ ചോദ്യം server തിരിച്ചറിയണം. അതിനായി ഫോൺ ഒരു key കൂടെ അയക്കും: എല്ലാ ശ്രമത്തിലും ഒരേപോലെയുള്ള ഒരു random text.\n\nവീണ്ടും ചെയ്താലും ഫലം പിന്നെയും മാറാത്ത പ്രവൃത്തിയെ idempotent എന്ന് വിളിക്കും. Key ഒരു payment-നെ idempotent ആക്കുന്നു.",
        whyItMatters:
          "കൂടുതൽ നേരം കാത്തിരുന്നാൽ പോരേ? പോരാ. മറുപടി നഷ്ടപ്പെട്ടെങ്കിൽ ഒരു മണിക്കൂർ കഴിഞ്ഞാലും അത് വരില്ല.\n\nവേണ്ടെന്ന് വെച്ചാൽ പോരേ? അപ്പോൾ പണം കൊടുത്തിട്ടും ആശ കാണുന്നത് error ആണ്. അവൾ വീണ്ടും button അമർത്തും, രണ്ട് തവണ പണം പോകും.\n\nആദ്യ click കഴിഞ്ഞ് button പൂട്ടിയാൽ പോരേ? Double click തടയാൻ അത് നല്ലതാണ്. പക്ഷേ നഷ്ടപ്പെട്ട മറുപടി, reload ചെയ്ത page, സ്വയം വീണ്ടും ശ്രമിക്കുന്ന library എന്നിവയ്ക്ക് അത് പരിഹാരമല്ല. പണം നീങ്ങുന്ന server-ൽ തന്നെ സംരക്ഷണം വേണം.",
        analogy:
          "നിങ്ങളുടെ കടയ്ക്ക് പല നഗരങ്ങളിൽ branches ഉണ്ട്. നിങ്ങൾ ഡൽഹിയിലെ branch-ലേക്ക് വിളിക്കുന്നു: order 7-ന് ആശയിൽ നിന്ന് 500 എടുക്കൂ. അപ്പോൾ ലൈൻ മുറിഞ്ഞു. അതിന് മുൻപ് ഡൽഹിയിലെ clerk പണം എടുത്തോ? നിങ്ങൾ ഒന്നും കേട്ടില്ല. നിശ്ശബ്ദതയ്ക്ക് രണ്ട് അർത്ഥവും ആകാം.\n\nഅതുകൊണ്ട് ഓരോ ജോലിക്കും ഒരു slip നമ്പർ കൊടുക്കും. വീണ്ടും വിളിച്ച് പറയും: ഇത് അതേ slip 81 തന്നെ. Clerk തന്റെ slip book നോക്കും. 81 അവിടെയുണ്ട്, ജോലി തീർന്നിട്ടുമുണ്ടെങ്കിൽ വീണ്ടും പണം എടുക്കില്ല. പഴയ മറുപടി വായിച്ചുതരും.\n\nആരും ഫോൺ എടുത്തില്ലെങ്കിൽ ഓരോ സെക്കൻഡിലും വിളിക്കരുത്. കുറച്ച് കാത്തിരിക്കുക, അടുത്ത തവണ കുറച്ചുകൂടി കൂടുതൽ.",
        analogyTable: {
          columns: ["കടയിൽ", "System-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["നിങ്ങളുടെ branch-ലുള്ള നിങ്ങൾ", "Client: ആപ്പ് അല്ലെങ്കിൽ മറ്റൊരു server", "ജോലി ആവശ്യപ്പെടുന്നു"],
            ["ഡൽഹിയിലെ clerk", "Server", "ജോലി ചെയ്യുന്നു"],
            ["ഫോൺ ലൈൻ", "Network", "ഏത് നിമിഷവും മുറിയാം"],
            ["Slip നമ്പർ 81", "Idempotency-Key", "പറയുന്നു: ഇത് അതേ ജോലി തന്നെ"],
            [
              "ഡൽഹിയിലെ slip book",
              "Server-ന്റെ database-ലെ ഒരു table",
              "അറിയാവുന്ന ജോലികളും അവയുടെ മറുപടികളും ഓർത്തുവെക്കുന്നു",
            ],
            ["ആശയുടെ bank", "Payment company", "പണം എടുക്കുന്നു. അതിന് സ്വന്തം കണക്കുബുക്കുണ്ട്, നിങ്ങളുടേതല്ല"],
            ["ഓരോ തവണയും കുറച്ചുകൂടി വൈകി വീണ്ടും വിളിക്കുന്നത്", "Backoff", "ശരിയാകാൻ മറുവശത്തിന് സമയം കൊടുക്കുന്നു"],
          ],
        },
        sections: [
          {
            heading: "യഥാർത്ഥ പ്രശ്നം: ഒരിക്കലും വരാത്ത മറുപടി",
            body: "നിങ്ങൾ ഒരു payment ആവശ്യപ്പെടുന്നു, 5 സെക്കൻഡ് സമയപരിധി വെക്കുന്നു. 5 സെക്കൻഡ് കഴിഞ്ഞിട്ടും മറുപടിയില്ല. ഇതാണ് timeout. നടന്നില്ല എന്നല്ല അതിന്റെ അർത്ഥം. എനിക്കറിയില്ല എന്നാണ്.\n\nഇതിന് പിന്നിൽ നാല് വ്യത്യസ്ത കാര്യങ്ങളാകാം, പുറത്തുനിന്ന് നോക്കിയാൽ എല്ലാം ഒരുപോലെ.",
            table: {
              columns: ["ശരിക്കും നടന്നത്", "Client കാണുന്നത്", "Card-ൽ നിന്ന് പണം പോയോ?"],
              rows: [
                ["Request വഴിയിൽ നഷ്ടപ്പെട്ടു", "നിശ്ശബ്ദത", "ഇല്ല"],
                ["പണം എടുക്കുന്നതിന് മുൻപ് server crash ആയി", "നിശ്ശബ്ദത, അല്ലെങ്കിൽ മുറിഞ്ഞ connection", "ഇല്ല"],
                ["പണം എടുത്തു, പിന്നെ മറുപടി നഷ്ടപ്പെട്ടു", "നിശ്ശബ്ദത, അല്ലെങ്കിൽ മുറിഞ്ഞ connection", "പോയി"],
                ["Server പതുക്കെയാണ്, ഇപ്പോഴും ജോലിയിലാണ്", "നിശ്ശബ്ദത", "ഇതുവരെ ഇല്ല, ഉടൻ പോകും"],
              ],
            },
            points: [
              "ചില requests key ഇല്ലാതെ വീണ്ടും അയക്കാം. GET വായിക്കുക മാത്രം. PUT എന്നാൽ: ഇത് ഇങ്ങനെയാക്കുക. DELETE എന്നാൽ: ഇത് ഇല്ലാതാകണം. രണ്ടാം തവണ കഴിഞ്ഞാലും server-ന്റെ അവസ്ഥ ഒന്നാം തവണത്തേത് തന്നെ. HTTP ഇവയെ നിർവചിക്കുന്നത് അങ്ങനെയാണ്, നിങ്ങളുടെ കോഡ് ആ വാക്ക് പാലിക്കണം.",
              "POST എന്നാൽ സാധാരണ: പുതിയതായി എന്തെങ്കിലും ചെയ്യുക. രണ്ടെണ്ണം അയച്ചാൽ രണ്ട് തവണ ചെയ്യും.",
              "SQL-ൽ SET status = 'paid' രണ്ട് തവണ ഓടിയാലും കുഴപ്പമില്ല. SET stock = stock - 1 അങ്ങനെയല്ല. MongoDB-യിൽ $set-ഉം $inc-ഉം തമ്മിലുള്ള അതേ വ്യത്യാസം.",
            ],
          },
          {
            heading: "Idempotency: ഒരിക്കൽ ചെയ്യുക, ചോദിക്കുമ്പോഴെല്ലാം മറുപടി പറയുക",
            body: "ആശയ്ക്ക് order 7-ന് പണം അടയ്ക്കണം എന്നാകുമ്പോൾ client ഒരു random key ഒരിക്കൽ ഉണ്ടാക്കും. അത് Idempotency-Key എന്ന header-ൽ അയക്കും. കണ്ട എല്ലാ keys-ഉം server ഒരു table-ൽ സൂക്ഷിക്കും.\n\nഫലം അറിയുന്നത് വരെ client ഈ key സൂക്ഷിക്കും. എല്ലാ ശ്രമങ്ങളും പരാജയപ്പെട്ട് ആശ വീണ്ടും pay അമർത്തിയാൽ അത് അതേ ആവശ്യം തന്നെയാണ്, അതുകൊണ്ട് അതേ key തന്നെ പോകും.\n\nപടികളുടെ ക്രമം പ്രധാനമാണ്. Server ആദ്യം key in progress എന്ന് എഴുതിവെക്കും. മറ്റെന്തിനും മുൻപ് അത് സ്ഥിരമായി save ആകും (commit). പിന്നെ card-ൽ നിന്ന് പണം എടുക്കും. പിന്നെ മറുപടി key-യുടെ അടുത്ത് save ചെയ്യും.",
            code: {
              language: "sql",
              title: "The slip book as a table, and its two queries",
              code: `CREATE TABLE payment_keys (
  user_id  int  NOT NULL,
  key      text NOT NULL,
  order_id int  NOT NULL,
  status   text NOT NULL DEFAULT 'in progress',
  result   jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key) -- the same key can be written down only once
);

-- 1. Before the charge. 1 row inserted: the key is new. 0 rows: it is known.
INSERT INTO payment_keys (user_id, key, order_id)
VALUES ($1, $2, $3) ON CONFLICT DO NOTHING;

-- 2. Now charge the card. This happens at the payment company.

-- 3. After the charge: save the answer.
UPDATE payment_keys SET status = 'done', result = $3
WHERE user_id = $1 AND key = $2;`,
            },
            table: {
              columns: ["ഈ key-ക്ക് server കാണുന്നത്", "ചെയ്യുന്നത്", "മറുപടി"],
              rows: [
                [
                  "ഒന്നുമില്ല. Key പുതിയതാണ്",
                  "എഴുതിവെക്കും, പണം എടുക്കും, മറുപടി save ചെയ്യും",
                  "200, കൂടെ receipt",
                ],
                ["Key ഉണ്ട്, ജോലി തീർന്നു", "പണം എടുക്കില്ല", "200, കൂടെ save ചെയ്ത receipt"],
                ["Key ഉണ്ട്, ഇപ്പോഴും in progress", "പണം എടുക്കില്ല", "409: അല്പം കഴിഞ്ഞ് വീണ്ടും ചോദിക്കൂ"],
                [
                  "Key ഉണ്ട്, പക്ഷേ വേറെ order-ന്റേത്",
                  "പണം എടുക്കില്ല",
                  "422 (ചില APIs 409 ഉപയോഗിക്കും): ഈ key മറ്റൊരു request-ന്റേതാണ്",
                ],
              ],
            },
            points: [
              "ആദ്യം SELECT കൊണ്ട് നോക്കി പിന്നെ insert ചെയ്താൽ പോരേ? പോരാ, രണ്ട് requests ഒരേ നിമിഷം വരാം. രണ്ടും നോക്കും, രണ്ടും ഒന്നും കാണില്ല, രണ്ടും പണം എടുക്കും. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഇങ്ങനെ രണ്ട് തവണ പണം പോയി. Primary key എന്നാൽ table-ൽ ഒരിക്കൽ മാത്രം വരാവുന്ന value. അതുകൊണ്ട് INSERT ചെയ്യുമ്പോൾ ഒന്നിനെ മാത്രമേ database ജയിക്കാൻ വിടൂ.",
              "പണം എടുക്കുന്നതിന് മുൻപ് key save ചെയ്യുന്നത് എന്തിന്? ഇടയിൽ server crash ആയാൽ ഒരു അടയാളം ബാക്കിയുണ്ടാകും: ഈ payment തുടങ്ങിയിരുന്നു, എങ്ങനെ അവസാനിച്ചെന്ന് ആർക്കുമറിയില്ല.",
              "എല്ലാം ഒരു transaction-ൽ ആക്കിക്കൂടേ? Payment company-ക്ക് സ്വന്തം database ആണ്. Transaction പിൻവലിക്കുന്ന ROLLBACK എന്ന command-ന് പണം തിരികെ കൊടുക്കാൻ കഴിയില്ല.",
              "അതുകൊണ്ട് പണം എടുത്ത ശേഷം crash ആയാൽ key in progress ആയി കിടക്കും. രണ്ട് കാര്യങ്ങൾ ഇത് ശരിയാക്കും. Payment company-ക്കും ഒരു key അയക്കുക, എല്ലാ ശ്രമത്തിലും ഒരേ key. പിന്നെ ഒരു ചെറിയ job ഏതാനും മിനിറ്റ് കൂടുമ്പോൾ in progress ആയ പഴയ keys നോക്കി, അതേ key-യുമായി company-യോട് വീണ്ടും ചോദിച്ച് മറുപടി save ചെയ്യും. അതുവരെ ആപ്പിന് 409 കിട്ടും. നിങ്ങളുടെ payment പരിശോധിക്കുകയാണ് എന്ന് ആപ്പ് കാണിക്കണം, പുതിയ key ഉണ്ടാക്കരുത്.",
              "Card declined പോലുള്ള വ്യക്തമായ മറുപടിയും ഒരു മറുപടിയാണ്. അതും save ചെയ്യുക. ആശ പിന്നെ മറ്റൊരു card എടുത്താൽ അത് പുതിയ ആവശ്യമാണ്, പുതിയ key വേണം.",
            ],
          },
          {
            heading: "Retries: കാര്യം വഷളാക്കാതെ വീണ്ടും ശ്രമിക്കുന്നത്",
            body: "വീണ്ടും ശ്രമിക്കുന്നതിന് retry എന്ന് പറയും. പ്രശ്നം ചെറുതായിരുന്നെങ്കിൽ അത് സഹായിക്കും. പക്ഷേ ജോലി കൂടിയത് കൊണ്ടാണ് server വീണതെങ്കിൽ ഓരോ retry-യും കൂടുതൽ ജോലിയാണ്.\n\nഅതുകൊണ്ട് നല്ല retry-ക്ക് മൂന്ന് നിയമങ്ങൾ: മാറാൻ സാധ്യതയുള്ള errors-ന് മാത്രം, കുറച്ച് തവണ മാത്രം, ഓരോ തവണയും കൂടുതൽ ഇടവേള.",
            code: {
              language: "js",
              title: "retry.mjs: four tries, longer pauses, one key",
              code: `import { setTimeout as sleep } from "node:timers/promises";

const TRY_AGAIN = new Set([409, 429, 502, 503, 504]); // here, 409 means: still in progress

// key: made once with crypto.randomUUID() when the user wants to pay, and kept until the
// result is known. If the user presses the button again, send the same key again.
export async function postWithRetry(url, body, key, maxAttempts = 4) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000), // never wait forever
      });
      if (!TRY_AGAIN.has(res.status)) return res; // success, or an error that will not go away
    } catch (error) {
      if (attempt === maxAttempts) throw error; // no answer at all
    }
    if (attempt === maxAttempts) return res;

    const limit = Math.min(10_000, 300 * 2 ** (attempt - 1)); // 300, 600, 1200 ms
    // Retry-After in seconds. It can also be a date; this small version ignores that.
    const askedFor = Number(res?.headers.get("Retry-After") ?? 0) * 1000 || 0;
    await sleep(askedFor + Math.random() * limit); // full jitter
  }
}`,
            },
            table: {
              columns: ["തിരികെ വന്നത്", "വീണ്ടും ശ്രമിക്കണോ?", "എന്തുകൊണ്ട്"],
              rows: [
                [
                  "മറുപടിയില്ല, അല്ലെങ്കിൽ മുറിഞ്ഞ connection",
                  "വേണം, അതേ key-യുമായി",
                  "ജോലി നടന്നോ എന്ന് ആർക്കുമറിയില്ല",
                ],
                [
                  "429 അല്ലെങ്കിൽ 503",
                  "വേണം, പിന്നീട്",
                  "Server-ന് തിരക്കാണ്. Retry-After എന്ന header ഉണ്ടെങ്കിൽ അത്രയെങ്കിലും കാത്തിരിക്കുക",
                ],
                [
                  "502 അല്ലെങ്കിൽ 504",
                  "വേണം, അതേ key-യുമായി",
                  "ഇടയിലുള്ള ഒരു server-ന് നല്ല മറുപടി കിട്ടിയില്ല. ജോലി നടന്നിട്ടുണ്ടാകാം",
                ],
                [
                  "ഞങ്ങളുടെ key table-ൽ നിന്നുള്ള 409",
                  "വേണം, അല്പം കഴിഞ്ഞ്",
                  "ആദ്യത്തെ request ഇപ്പോഴും ജോലിയിലാണ്",
                ],
                [
                  "500",
                  "സാധാരണ വേണ്ട",
                  "പലപ്പോഴും ഒരു bug ആണ്, ഒരു സെക്കൻഡ് കഴിഞ്ഞാലും അത് അവിടെയുണ്ടാകും. പക്ഷേ ജോലി നടന്നിട്ടുണ്ടാകാം, അതുകൊണ്ട് പുതിയ key-യുമായി വീണ്ടും പണം അടയ്ക്കരുത്",
                ],
                ["400, 401, 403, 404, 422", "വേണ്ട", "അതേ request-ന് അതേ മറുപടി തന്നെ"],
              ],
            },
            points: [
              "ഇടവേള ഓരോ തവണയും ഇരട്ടിയാകും: 300 ms വരെ, 600 ms വരെ, 1,200 ms വരെ. ഇതാണ് exponential backoff.",
              "യഥാർത്ഥ ഇടവേള പൂജ്യത്തിനും ആ പരിധിക്കും ഇടയിലുള്ള ഒരു random സമയമാണ്. ഇതാണ് full jitter. അതില്ലെങ്കിൽ ഒരുമിച്ച് പരാജയപ്പെട്ട clients എല്ലാം ഒരുമിച്ച് തിരികെ വരും.",
              "ഒരേ നിമിഷം പരാജയപ്പെട്ട് മൂന്ന് തവണ കൂടി ശ്രമിക്കുന്ന 1,000 clients-നെ ഞങ്ങൾ simulate ചെയ്തു. ഒരേ ഇടവേളയിൽ 1,000 പേരും ഒരേ 10 ms-നുള്ളിൽ തിരികെ വന്നു, മൂന്ന് തവണയും. Random ഇടവേളയിൽ 10 ms-ൽ പരമാവധി ഏകദേശം 60 മാത്രം.",
              "ഒരു പാളിയിൽ മാത്രം retry ചെയ്യുക. Browser, API, database code എന്നിവ മൂന്ന് തവണ വീതം ശ്രമിച്ചാൽ ഒരു click 3 x 3 x 3 = 27 വിളികളാകാം.",
            ],
          },
          {
            heading: "Exactly-once delivery പ്രയാസമാകുന്നത് എന്തുകൊണ്ട്",
            body: "പ്രോഗ്രാമുകൾക്കിടയിലുള്ള messages-ന്റെ ഒരു കാത്തിരിപ്പ് പട്ടികയാണ് queue. അത് ഒരു message നിങ്ങളുടെ കോഡിന് കൊടുത്ത് കിട്ടി എന്ന ഉറപ്പിനായി കാത്തിരിക്കും. ആ ഉറപ്പ് വഴിയിൽ നഷ്ടപ്പെട്ടു. Queue ഇനി എന്ത് ചെയ്യണം?\n\nവീണ്ടും അയച്ചാൽ നിങ്ങളുടെ കോഡിന് അത് രണ്ട് തവണ കിട്ടിയേക്കാം. അയച്ചില്ലെങ്കിൽ ഒരിക്കലും കിട്ടിയിട്ടുണ്ടാകില്ല. ഏതാണ് ശരിയെന്ന് അയക്കുന്നയാൾക്ക് കണ്ടുപിടിക്കാൻ കഴിയില്ല, കാരണം ഇനി അയക്കുന്ന ഏത് message-ഉം നഷ്ടപ്പെടാം.\n\nഅതുകൊണ്ട് തിരഞ്ഞെടുക്കുന്നത് ഇതാണ്: ഒരിക്കലെങ്കിലും എത്തട്ടെ, ചെയ്തത് എന്തെന്ന് സ്വീകരിക്കുന്നയാൾ ഓർക്കട്ടെ. Message രണ്ട് തവണ വരും, ഫലം ഒരിക്കൽ മാത്രം.",
            code: {
              language: "js",
              title: "handler.mjs: the same message twice, the stock drops once",
              code: `export async function orderPlaced(pool, message) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const first = await db.query(
      "INSERT INTO handled_messages (id) VALUES ($1) ON CONFLICT DO NOTHING",
      [message.id],
    );
    if (first.rowCount === 1) {
      await db.query("UPDATE products SET stock = stock - 1 WHERE id = $1", [message.productId]);
    }
    await db.query("COMMIT"); // the note and the new stock: both or nothing
  } catch (error) {
    await db.query("ROLLBACK");
    throw error; // not confirmed, so the queue sends it again
  } finally {
    db.release();
  }
}`,
            },
            table: {
              columns: ["വാഗ്ദാനം", "അയക്കുന്നയാൾ ചെയ്യുന്നത്", "എന്ത് തെറ്റാം", "എന്തിന് നല്ലത്"],
              rows: [
                [
                  "At most once",
                  "ഒരിക്കൽ അയച്ച് മറക്കും",
                  "Message നഷ്ടപ്പെടാം",
                  "Live സ്ഥാനങ്ങൾ, ലളിതമായ എണ്ണങ്ങൾ",
                ],
                [
                  "At least once",
                  "കിട്ടി എന്ന് പറയുന്നത് വരെ ആവർത്തിക്കും",
                  "Message രണ്ട് തവണ വരാം",
                  "Orders, payments, mails",
                ],
                [
                  "At least once, ഒപ്പം ഓർക്കുന്ന ഒരു സ്വീകർത്താവ്",
                  "അതുതന്നെ",
                  "രണ്ടാമത്തെ പകർപ്പ് ഒഴിവാക്കും",
                  "മിക്ക ആപ്പുകളിലും നിങ്ങൾക്ക് വേണ്ടത്",
                ],
              ],
            },
            points: [
              "ഇവിടെ എല്ലാം നടക്കുന്നത് നിങ്ങളുടെ സ്വന്തം database-ൽ ആണ്. അതുകൊണ്ട് ഒരു transaction മതി: m1 കൈകാര്യം ചെയ്തു എന്ന കുറിപ്പും പുതിയ stock-ഉം ഒരുമിച്ച് save ആകും, അല്ലെങ്കിൽ രണ്ടുമില്ല. ഒരേ message ഞങ്ങൾ എട്ട് തവണ ഒരുമിച്ച് അയച്ചു. Stock ഒന്ന് മാത്രം കുറഞ്ഞു.",
              "Messages തെറ്റായ ക്രമത്തിലും വരാം. മറ്റൊരു service നിങ്ങളുടെ server-നെ വിളിക്കുന്നതാണ് webhook, ഉദാഹരണത്തിന് payment company. Paid എന്ന് പറയുന്നത് refunded എന്ന് പറയുന്നതിന് ശേഷം എത്താം. നോക്കാതെ ഓരോന്നും save ചെയ്താൽ order വീണ്ടും paid ആകും.",
              "പരിഹാരം message-ലെ ഒരു version നമ്പർ ആണ്: UPDATE orders SET status = $2, status_version = $3 WHERE id = $1 AND status_version < $3. അപ്പോൾ പഴയ message ഒന്നും മാറ്റില്ല. Message-ൽ version ഇല്ലേ? ഇപ്പോഴത്തെ അവസ്ഥ മറ്റേ service-നോട് ചോദിക്കുക.",
              "അയച്ച mail തിരികെ എടുക്കാൻ കഴിയില്ല, അത് നിങ്ങളുടെ transaction-ന്റെ ഭാഗവുമല്ല. അയച്ചതിനും കുറിച്ചുവെക്കുന്നതിനും ഇടയിൽ server crash ആയാൽ നിങ്ങൾ തിരഞ്ഞെടുക്കണം: ചിലപ്പോൾ രണ്ട് തവണ, അല്ലെങ്കിൽ ചിലപ്പോൾ ഒരിക്കലുമില്ല. Receipt ആണെങ്കിൽ രണ്ട് തവണയാണ് നല്ലത്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഈ request രണ്ട് തവണ ഓടിയാൽ എന്തെങ്കിലും തെറ്റാകുമോ?",
            ifYes: "ഒരു key വേണം, അല്ലെങ്കിൽ ഒരിക്കൽ മാത്രം അനുവദിക്കുന്ന ഒരു നിയമം database-ൽ വേണം.",
            ifNo: "ഉദാഹരണത്തിന് വായന, അല്ലെങ്കിൽ ഒരു നിശ്ചിത value വെക്കുന്നത്. Key ഇല്ലാതെ വീണ്ടും അയക്കാം.",
          },
          {
            question: "ജോലി മുഴുവനും നിങ്ങളുടെ സ്വന്തം database-നുള്ളിലാണോ?",
            ifYes: "ഒരു transaction മതി: key-യും മാറ്റവും ഒരുമിച്ച് save ചെയ്യുക.",
            ifNo: "ആദ്യം key save ചെയ്ത് commit ചെയ്യുക. പിന്നെ മറ്റേ company-യെ വിളിക്കുക, അവിടെയും ഒരു key. പിന്നെ മറുപടി save ചെയ്യുക. ഒരു repair job കൂടി വെക്കുക.",
          },
          {
            question: "Error കുറച്ച് സെക്കൻഡിൽ തനിയെ മാറുമോ?",
            ifYes: "കുറച്ച് തവണ retry ചെയ്യുക, നീളുന്ന random ഇടവേളകളോടെ.",
            ifNo: "Retry ചെയ്യരുത്. Error കാണിക്കുക, അല്ലെങ്കിൽ request ശരിയാക്കുക.",
          },
        ],
        howItWorks: [
          "User പണം അടയ്ക്കാൻ തുടങ്ങുമ്പോൾ ആപ്പ് ഒരു random key ഉണ്ടാക്കുന്നു, ഫലം അറിയുന്നത് വരെ അത് സൂക്ഷിക്കുന്നു.",
          "Server key in progress എന്ന് എഴുതി commit ചെയ്യുന്നു. ഒരേ key-ക്ക് ഇത് ഒരു request-ന് മാത്രമേ കഴിയൂ.",
          "Server card-ൽ നിന്ന് പണം എടുക്കുന്നു, payment company-ക്കും ഒരു key അയക്കുന്നു.",
          "Server മറുപടി key-യുടെ അടുത്ത് save ചെയ്ത് done എന്ന് അടയാളപ്പെടുത്തുന്നു.",
          "മറുപടി വന്നില്ലെങ്കിൽ ആപ്പ് ഒരു random സമയം കാത്തിരുന്ന് അതേ request അതേ key-യുമായി അയക്കുന്നു. User വീണ്ടും pay അമർത്തിയാലും ഇതുതന്നെ.",
          "Server key കണ്ടെത്തുന്നു. Save ചെയ്ത മറുപടി അയക്കും, ആദ്യത്തെ request തീർന്നിട്ടില്ലെങ്കിൽ 409.",
        ],
        wordsToKnow: [
          { term: "Idempotent", plain: "വീണ്ടും ചെയ്താലും ഫലം പിന്നെയും മാറില്ല." },
          {
            term: "Idempotency-Key",
            plain: "ഒരു ജോലിയുടെ എല്ലാ ശ്രമത്തിലും ഒരേപോലെയുള്ള random text ഉള്ള header.",
          },
          { term: "Client", plain: "ചോദിക്കുന്ന വശം: browser, ഫോൺ ആപ്പ്, അല്ലെങ്കിൽ മറ്റൊരു server." },
          { term: "Timeout", plain: "സമയപരിധിക്കുള്ളിൽ മറുപടി വന്നില്ല. ജോലി നടന്നോ എന്ന് അത് പറയുന്നില്ല." },
          { term: "Retry", plain: "അതേ request വീണ്ടും അയക്കുന്നത്." },
          { term: "Commit", plain: "Database ഒരു മാറ്റം സ്ഥിരമായി save ചെയ്യുന്ന നിമിഷം." },
          { term: "Primary key", plain: "ഒരു table-ൽ ഒരിക്കൽ മാത്രം വരാവുന്ന value, ഉദാഹരണത്തിന് id." },
          { term: "Exponential backoff", plain: "പരാജയപ്പെട്ട ഓരോ ശ്രമത്തിനും ശേഷം ഇടവേള ഇരട്ടിയാകുന്നത്." },
          {
            term: "Jitter",
            plain: "Clients എല്ലാം ഒരുമിച്ച് തിരികെ വരാതിരിക്കാൻ ഇടവേളയിലെ random ഭാഗം.",
          },
          {
            term: "Retry storm",
            plain: "ഒരുപാട് clients ഒരുമിച്ച് വീണ്ടും ശ്രമിച്ച് തളർന്ന server-നെ എഴുന്നേൽക്കാൻ വിടാത്തത്.",
          },
          { term: "Queue", plain: "ഒരു പ്രോഗ്രാമിൽ നിന്ന് മറ്റൊന്നിലേക്കുള്ള messages-ന്റെ കാത്തിരിപ്പ് പട്ടിക." },
          {
            term: "Webhook",
            plain: "എന്തെങ്കിലും സംഭവിക്കുമ്പോൾ മറ്റൊരു service നിങ്ങളുടെ server-നെ വിളിക്കുന്നത്.",
          },
          {
            term: "At-least-once delivery",
            plain: "കിട്ടി എന്ന ഉറപ്പ് വരുന്നത് വരെ message ആവർത്തിക്കും, അതുകൊണ്ട് രണ്ട് തവണ എത്താം.",
          },
          { term: "Retry-After", plain: "എത്ര നേരം കാത്തിരിക്കണമെന്ന് server പറയുന്ന header." },
        ],
        whenToUse:
          "Key വേണ്ടത്: പണം മാറ്റുന്ന, എന്തെങ്കിലും ഉണ്ടാക്കുന്ന, അല്ലെങ്കിൽ അയക്കുന്ന എല്ലാ request-നും, രണ്ട് തവണ എത്താവുന്ന എല്ലാ message-നും.\n\nവീണ്ടും ശ്രമിക്കേണ്ടത്: പ്രശ്നം തനിയെ മാറാൻ സാധ്യതയുള്ളപ്പോൾ. ഉദാഹരണത്തിന് മറുപടി വന്നില്ല, അല്ലെങ്കിൽ server-ന് തിരക്കാണ്.\n\nവേണ്ടാത്തത്: server വ്യക്തമായി പറ്റില്ലെന്ന് പറഞ്ഞപ്പോൾ, 400 അല്ലെങ്കിൽ 401 പോലെ. അതേ request-ന് അതേ മറുപടി തന്നെ കിട്ടും. ഡാറ്റ വായിക്കാൻ key വേണ്ട, രണ്ട് തവണ വായിച്ചാലും ഒന്നും മാറില്ല.",
        complexityOrCost:
          "ഒരു ചെറിയ table, ജോലിക്ക് മുൻപ് ഒരു INSERT, ശേഷം ഒരു UPDATE. ഒരു സാങ്കൽപ്പിക payment company വെച്ചുള്ള ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരേ key ഉള്ള 50 requests ഒരേ നിമിഷം വന്നിട്ടും പണം എടുത്തത് ഒരിക്കൽ മാത്രം.\n\nവീണ്ടും ശ്രമിക്കുന്നതിനും ചെലവുണ്ട്. ആപ്പിന്റെ മൂന്ന് പാളികൾ മൂന്ന് തവണ വീതം ശ്രമിച്ചാൽ ഒരു click database-ലേക്കുള്ള 27 വിളികളാകാം.",
        commonTrap:
          "ഓരോ ശ്രമത്തിനും പുതിയ key ഉണ്ടാക്കുന്നത്.\n\nഅപ്പോൾ ഓരോ ശ്രമവും പുതിയ ജോലിയായി തോന്നും, card-ൽ നിന്ന് വീണ്ടും പണം പോകും. Key user-ന്റെ ആവശ്യത്തിനുള്ളതാണ്, ഓരോ request-നോ function call-നോ ഉള്ളതല്ല. ആദ്യ ശ്രമത്തിന് മുൻപ് ഒരിക്കൽ ഉണ്ടാക്കുക, ഫലം അറിയുന്നത് വരെ സൂക്ഷിക്കുക. അതിന് മുൻപ് user വീണ്ടും pay അമർത്തിയാൽ അതേ key അയക്കുക.",
        realWork: [
          {
            situation: "ഒരു customer എഴുതുന്നു: എന്റെ പണം രണ്ട് തവണ പോയി",
            notice: "ഒരേ തുകയുടെ രണ്ട് payments, ഏതാനും സെക്കൻഡ് വ്യത്യാസത്തിൽ.",
            think: "ആദ്യത്തെ മറുപടി നഷ്ടപ്പെട്ടു, പുതിയ payment പോലെ ആപ്പ് വീണ്ടും ശ്രമിച്ചു.",
            act: "Log-ൽ രണ്ട് requests-ഉം കണ്ടെത്തി keys താരതമ്യം ചെയ്യുക. Key ഇല്ലേ, അതോ രണ്ട് വ്യത്യസ്ത keys ആണോ? User ഈ order-ന് പണം അടയ്ക്കാൻ തുടങ്ങുമ്പോൾ ഒരു key ഉണ്ടാക്കുക. എല്ലാ ശ്രമത്തിനും, user വീണ്ടും pay അമർത്തിയാലും, അത് തന്നെ ഉപയോഗിക്കുക, server-ൽ അത് പരിശോധിക്കുക.",
          },
          {
            situation: "API ഒരു മിനിറ്റ് മാത്രം നിന്നു, പക്ഷേ ശരിയാകാൻ ഇരുപത് മിനിറ്റ് വേണം",
            notice: "ഓരോ restart കഴിഞ്ഞും സെക്കൻഡുകൾക്കുള്ളിൽ server വീണ്ടും നിറയുന്നു.",
            think: "എല്ലാ clients-ഉം ഒരുമിച്ച് വീണ്ടും ശ്രമിക്കുന്നു, ചിലപ്പോൾ പല പാളികളും.",
            act: "API പരാജയപ്പെടുമ്പോൾ user-ന്റെ ഒരു പ്രവൃത്തി എത്ര വിളികളാകുന്നു എന്ന് എണ്ണുക. പിന്നെ ഏകദേശം മൂന്ന് retries മാത്രം, ഒരു പാളിയിൽ മാത്രം, നീളുന്ന random ഇടവേളകളോടെ.",
          },
          {
            situation: "Payment company നിങ്ങളുടെ webhook വിളിക്കുന്നു, രവിക്ക് രണ്ട് mails കിട്ടുന്നു",
            notice: "ഒരേ event id log-ൽ രണ്ട് തവണ കാണുന്നു.",
            think: "Webhooks പലപ്പോഴും at least once ആണ്. രണ്ട് തവണ വരുന്നത് സാധാരണമാണ്.",
            act: "Event id ഒരു primary key ആയി, മാറ്റത്തിന്റെ അതേ transaction-ൽ save ചെയ്യുക. Id അവിടെയുണ്ടെങ്കിൽ 200 മറുപടി കൊടുക്കുക, ഒന്നും ചെയ്യരുത്.",
          },
          {
            situation: "Order-ന്റെ പണം തിരികെ കൊടുത്തു, പക്ഷേ page-ൽ paid എന്ന് കാണിക്കുന്നു",
            notice: "Log-ൽ refunded-ന് ശേഷമാണ് paid message എത്തിയത്.",
            think: "Messages-ന് പരസ്പരം മറികടക്കാൻ കഴിയും.",
            act: "Log-ലെ സമയങ്ങൾ താരതമ്യം ചെയ്യുക. പിന്നെ status-ന്റെ കൂടെ ഒരു version save ചെയ്ത് പുതിയവ മാത്രം സ്വീകരിക്കുക.",
          },
          {
            situation: "ചില payments മണിക്കൂറുകളോളം in progress ആയി കിടക്കുന്നു",
            notice: "ഓരോ ശ്രമത്തിലും ആപ്പിന് 409 കിട്ടുന്നു.",
            think: "Key save ചെയ്ത ശേഷം server crash ആയി, ചിലപ്പോൾ പണം എടുത്തതിനും ശേഷം.",
            act: "In progress ആയ, അഞ്ച് മിനിറ്റിൽ കൂടുതൽ പഴക്കമുള്ള keys എണ്ണുക. Repair job ചേർക്കുക: അതേ key-യുമായി payment company-യോട് വീണ്ടും ചോദിച്ച് മറുപടി save ചെയ്യുക. Company keys സൂക്ഷിക്കുന്ന സമയത്തേക്കാൾ പഴയ key ആണെങ്കിൽ വീണ്ടും അയക്കരുത്. ആ payment നടന്നോ എന്ന് ആദ്യം അവിടെ നോക്കുക.",
          },
          {
            situation:
              "Product list ചിലപ്പോൾ load ആകുന്നില്ല, എല്ലാ request-നും keys വേണമെന്ന് ഒരു സഹപ്രവർത്തകൻ പറയുന്നു",
            notice: "പരാജയപ്പെടുന്നത് GET requests ആണ്. അവ വായിക്കുക മാത്രമാണ്.",
            think: "രണ്ട് തവണ വായിച്ചാലും ഒന്നും മാറില്ല.",
            act: "ഇതിനായി key table ഉണ്ടാക്കരുത്. എത്ര തവണ പരാജയപ്പെടുന്നു എന്ന് നോക്കുക, ചെറിയ ഇടവേളയോടെ ഒന്നോ രണ്ടോ തവണ retry ചെയ്യുക, പിന്നെ കാരണം കണ്ടെത്തുക.",
          },
        ],
        realWorldUse:
          "Stripe എന്ന payment company-യുടെ API-യിൽ ഇത് അതേപടി ഉണ്ട്. POST request-ന്റെ കൂടെ Idempotency-Key എന്ന header അയക്കും. ആ key-ക്കുള്ള ആദ്യ മറുപടി Stripe save ചെയ്യും, അതേ key വീണ്ടും വന്നാൽ അതേ മറുപടി തരും. Request-ലെ മറ്റ് വിവരങ്ങൾ വ്യത്യസ്തമാണെങ്കിൽ error കിട്ടും.\n\n24 മണിക്കൂറെങ്കിലും പഴക്കമായ keys delete ചെയ്തേക്കാമെന്നും അവരുടെ documentation പറയുന്നു. അതുകൊണ്ട് രണ്ട് ദിവസം കഴിഞ്ഞുള്ള retry പുതിയ payment ആയി കണക്കാക്കിയേക്കാം.\n\nതിരിച്ചുള്ള ദിശയിൽ Stripe നിങ്ങളുടെ webhook വിളിക്കും. ഒരു event ഒന്നിലധികം തവണ എത്താമെന്നും ക്രമം ഉറപ്പില്ലെന്നും documentation മുന്നറിയിപ്പ് തരുന്നു. അതുകൊണ്ട് നിങ്ങളുടെ വശത്തും ഇതേ ശ്രദ്ധ വേണം.",
        edgeCases: [
          "രണ്ട് tabs, രണ്ട് keys: ആശ payment page രണ്ട് തവണ തുറന്ന് രണ്ടിലും പണം അടയ്ക്കുന്നു. ഓരോ tab-ഉം സ്വന്തം key ഉണ്ടാക്കി, അതുകൊണ്ട് key സഹായിക്കില്ല. പരിഹാരം: order-ന് തന്നെ ഒരു നിയമം. ഉദാഹരണത്തിന്, ഒരു order-ന് open അല്ലെങ്കിൽ paid ആയ ഒരു payment മാത്രം അനുവദിക്കുന്ന unique index.",
          "ഒരേ key മറ്റൊരു order-ന്: ആപ്പിലെ ഒരു bug k81 order 7-നും പിന്നെ order 8-നും അയക്കുന്നു. Server പഴയ receipt കൊടുത്താൽ bug ആരും കാണില്ല. പരിഹാരം: key എന്തിന് ഉപയോഗിച്ചു എന്നത് save ചെയ്യുക, താരതമ്യം ചെയ്യുക, 422 കൊടുക്കുക.",
          "ഇടയിൽ ആപ്പ് അടഞ്ഞു: ഫോൺ restart ആയി, key പോയി. അടുത്ത ശ്രമത്തിന് പുതിയ key. പരിഹാരം: മറുപടി കിട്ടുന്നത് വരെ, തീരാത്ത order-ന്റെ കൂടെ key ഫോണിൽ save ചെയ്യുക.",
          "Keys നേരത്തെ delete ചെയ്തു: നിങ്ങൾ ഒരു മണിക്കൂർ കഴിഞ്ഞ് keys delete ചെയ്യുന്നു, പക്ഷേ queue രണ്ട് മണിക്കൂർ കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുന്നു. പഴയ payment പുതിയതായി തോന്നും. പരിഹാരം: ആരെങ്കിലും വീണ്ടും ശ്രമിക്കാൻ ഇടയുള്ള ഏറ്റവും നീണ്ട സമയത്തേക്കാൾ കൂടുതൽ keys സൂക്ഷിക്കുക.",
        ],
        seniorEdgeCases: [
          "Key ഒരു user-ന്റേതാണ്. ഞങ്ങളുടെ ആദ്യ പതിപ്പിൽ client-ന്റെ key മാറ്റാതെ payment company-ക്ക് കൊടുത്തു. രവി ആശയുടെ അതേ key ഉപയോഗിച്ചപ്പോൾ അവന് കിട്ടിയത് അവളുടെ order-ന്റെ receipt. പരിഹാരം: user id primary key-യുടെ ഭാഗമാണ്, പുറത്തേക്ക് അയക്കുന്ന key-യുടെയും ഭാഗമാക്കുക.",
          "ആദ്യത്തെ request പതുക്കെയാണ്, നിന്നുപോയിട്ടില്ല. അത് crash ആയെന്ന് repair job കരുതി payment company-യോട് ചോദിക്കുന്നു. രണ്ടും അവിടെ ഒരേ key ഉപയോഗിക്കുന്നത് കൊണ്ട് മാത്രമാണ് ഇത് സുരക്ഷിതം. ആ key ഇല്ലെങ്കിൽ repair job തന്നെ രണ്ടാമത് പണം എടുക്കും.",
          "Messages കൈമാറുന്ന Kafka എന്ന system exactly-once processing തരുന്നുണ്ട്. അത് Kafka-യുടെ ഉള്ളിൽ മാത്രമാണ്: message വായിക്കുക, ഫലം Kafka-യിൽ എഴുതുക, എവിടെ വരെ എത്തിയെന്ന് കുറിക്കുക, എല്ലാം ഒരു transaction-ൽ. നിങ്ങളുടെ കോഡ് മറ്റൊരു service-നെ വിളിക്കുകയോ mail അയക്കുകയോ ചെയ്താൽ വീണ്ടും idempotent ജോലി വേണം.",
          "മര്യാദയുള്ള retries പോലും അധിക ഭാരമാണ്. എല്ലാം പരാജയപ്പെട്ടാൽ മൂന്ന് retries എന്നാൽ നാലിരട്ടി വിളികൾ. വലിയ systems ഒരു retry budget വെക്കും, ഉദാഹരണത്തിന്: retries സാധാരണ വിളികളുടെ 10 ശതമാനം വരെ മാത്രം. Circuit breaker തകരാറിലായ service-നെ കുറച്ചുനേരം വിളിക്കാതിരുന്ന് ഇടയ്ക്കിടെ പരിശോധിക്കും.",
        ],
        fadedCode: {
          title: "എല്ലാ ശ്രമത്തിനും ഒരൊറ്റ key",
          prompt:
            "Payment നാല് തവണ വരെ അയക്കും. Card-ൽ നിന്ന് ഒരിക്കൽ മാത്രം പണം പോകുമെന്ന് ഉറപ്പാക്കുന്ന വരി ഏത്?",
          codeBefore: `const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// key: made once when the user wants to pay, and kept until the result is known
async function payOrder(orderId, key) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
`,
          codeAfter: `
      },
      body: JSON.stringify({ orderId }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => null); // no answer
    if (res?.ok) return res.json();
    if (res && ![409, 429, 502, 503, 504].includes(res.status)) {
      throw new Error("Stopped: " + res.status); // asking again would not help
    }
    if (attempt < 4) await sleep(Math.random() * 300 * 2 ** attempt);
  }
  throw new Error("No result yet. Keep the key and check the order.");
}`,
          options: [
            {
              label: '        "Idempotency-Key": crypto.randomUUID(),',
              isCorrect: false,
              feedback: "ഇത് ഓരോ ശ്രമത്തിനും പുതിയ key ഉണ്ടാക്കും. Server-ന് ഓരോന്നും പുതിയ payment ആണ്.",
            },
            {
              label: '        "Idempotency-Key": key,',
              isCorrect: true,
              feedback:
                "നാല് ശ്രമങ്ങളിലും ഒരേ key, അതുകൊണ്ട് server-ന് തിരിച്ചറിയാം. User വീണ്ടും pay അമർത്തിയാൽ ആപ്പ് ഇതേ key-യുമായി function വീണ്ടും വിളിക്കും.",
            },
            {
              label: '        "Idempotency-Key": String(attempt),',
              isCorrect: false,
              feedback:
                "ഇത് 1, 2, 3, 4 എന്ന് അയക്കും: ഓരോ തവണയും വേറെ key. അടുത്ത order-ഉം ഇതേ നമ്പറുകൾ തന്നെ അയക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "ഒരു payment-ന്റെ നാല് ശ്രമങ്ങൾക്കും മറുപടി കിട്ടിയില്ല. ആപ്പ് ഒരു സന്ദേശം കാണിക്കുന്നു, ആശ വീണ്ടും pay അമർത്തുന്നു.",
            choices: ["Send the same key as before", "Make a new key", "Send no key"],
            answer: "Send the same key as before",
            why: "അത് അതേ ആവശ്യം തന്നെയാണ്, പണം പോയിട്ടുമുണ്ടാകാം. ഫലം അറിയുന്നത് വരെ ആപ്പ് key സൂക്ഷിക്കും.",
          },
          {
            scenario:
              "ഒരു script UPDATE products SET price = 250 WHERE id = 1 ഓടിക്കുന്നു. അബദ്ധത്തിൽ രണ്ട് തവണ ഓടി.",
            choices: [
              "The price is now 500",
              "The second run gives an error",
              "No harm: the result is the same",
            ],
            answer: "No harm: the result is the same",
            why: "നിശ്ചിത value വെക്കുന്നത് idempotent ആണ്. ഉള്ളതിനോട് കൂട്ടുന്നത് അല്ല.",
          },
          {
            scenario:
              "ചെറിയൊരു തകരാറിന് ശേഷം 1,000 ഫോണുകൾ കൃത്യം ഒരു സെക്കൻഡ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുന്നു, server വീണ്ടും വീഴുന്നു.",
            choices: [
              "A new key for each phone",
              "A random part in the waiting time",
              "A longer time limit",
            ],
            answer: "A random part in the waiting time",
            why: "Random ഭാഗം വിളികളെ പരത്തും, server-ന് അവ കുറച്ച് കുറച്ചായി കിട്ടും.",
          },
          {
            scenario: "നിങ്ങളുടെ API call 400 തിരികെ തരുന്നു: total എന്ന field ഇല്ല.",
            choices: [
              "Do not retry. Fix the request",
              "Retry with a longer pause",
              "Retry with the same key",
            ],
            answer: "Do not retry. Fix the request",
            why: "അതേ request-ന് അതേ മറുപടി. കാത്തിരുന്നാൽ ഇല്ലാത്ത field വരില്ല.",
          },
          {
            scenario: "Queue നിങ്ങൾക്ക് message m1 തരുന്നു. കൈകാര്യം ചെയ്ത messages-ന്റെ table-ൽ m1 ഉണ്ട്.",
            choices: ["Do the work again", "Return an error", "Confirm it and do nothing"],
            answer: "Confirm it and do nothing",
            why: "ജോലി കഴിഞ്ഞതാണ്. Error കൊടുത്താൽ queue അത് വീണ്ടും വീണ്ടും അയക്കും.",
          },
          {
            scenario:
              "ഒരു webhook paid എന്ന് പറയുന്നു, version 2. നിങ്ങളുടെ order-ൽ ഇപ്പോൾ തന്നെ refunded, version 3.",
            choices: [
              "Save it, because it came last",
              "Ignore it, because it is older",
              "Charge the card again",
            ],
            answer: "Ignore it, because it is older",
            why: "എത്തിയ സമയം സംഭവങ്ങളുടെ ക്രമം പറയുന്നില്ല. Version പറയും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Idempotent എന്നാൽ എന്ത്? ഏതൊക്കെ HTTP methods idempotent ആണ്?",
            "ഒരിക്കലും രണ്ട് തവണ പണം എടുക്കാത്ത payment endpoint design ചെയ്യാമോ?",
            "Client-ന് timeout കിട്ടി. എന്ത് ചെയ്യും?",
            "തകരാർ വഷളാക്കാതെ എങ്ങനെ retry ചെയ്യും?",
            "Exactly-once delivery ഇത്ര പ്രയാസം എന്തുകൊണ്ട്?",
            "രണ്ട് തവണയോ തെറ്റായ ക്രമത്തിലോ വരുന്ന webhooks-നെ എന്ത് ചെയ്യും?",
          ],
          qa: [
            {
              question: "ഒരു payment request timeout ആയി. Client-ന് എന്തറിയാം, എന്ത് ചെയ്യണം?",
              sampleAnswer:
                "ഒന്നും അറിയില്ല. Request നഷ്ടപ്പെട്ടതാകാം, server പതുക്കെയാകാം, അല്ലെങ്കിൽ പണം പോയി മറുപടി മാത്രം നഷ്ടപ്പെട്ടതാകാം. Timeout എന്നാൽ നടന്നില്ല എന്നല്ല.\n\nഅതുകൊണ്ട് client അതേ request അതേ Idempotency-Key-യുമായി വീണ്ടും അയക്കും. എല്ലാ ശ്രമങ്ങളും പരാജയപ്പെട്ടാൽ, user അടുത്ത തവണ pay അമർത്തുമ്പോൾ ഉപയോഗിക്കാൻ key സൂക്ഷിക്കും. ജോലി കഴിഞ്ഞെങ്കിൽ save ചെയ്ത മറുപടി കിട്ടും. ഇല്ലെങ്കിൽ ഇപ്പോൾ നടക്കും. GET-ന് key വേണ്ട, വീണ്ടും വായിച്ചാൽ ഒന്നും മാറില്ല.",
            },
            {
              question: "രണ്ട് തവണ പണം എടുക്കാത്ത payment endpoint എങ്ങനെ ഉണ്ടാക്കും?",
              sampleAnswer:
                "User പണം അടയ്ക്കാൻ തുടങ്ങുമ്പോൾ client ഒരു key ഉണ്ടാക്കും, ഫലം അറിയുന്നത് വരെ സൂക്ഷിക്കും, user വീണ്ടും pay അമർത്തിയാലും. എന്റെ server അത് order-ന്റെ കൂടെ in progress ആയി ഒരു table-ൽ insert ചെയ്ത് commit ചെയ്യും. Primary key ഒരു request-നെ മാത്രം ജയിക്കാൻ വിടും. പിന്നെ payment company-യെ വിളിക്കും, അവിടെയും ഒരു key, മറുപടി save ചെയ്യും.\n\nKey വീണ്ടും വന്നാൽ save ചെയ്ത മറുപടി കൊടുക്കും. ഇപ്പോഴും in progress ആണെങ്കിൽ 409. മറ്റൊരു order-നാണെങ്കിൽ 422. Crash കഴിഞ്ഞ് in progress ആയി കിടക്കുന്ന keys ഒരു repair job നോക്കും. ജോലി മുഴുവൻ എന്റെ database-ൽ ആയിരുന്നെങ്കിൽ ഒരു transaction മതിയായിരുന്നു.",
            },
            {
              question: "Retry storm ഉണ്ടാക്കാതെ എങ്ങനെ retry ചെയ്യും?",
              sampleAnswer:
                "ആദ്യം, മാറാൻ സാധ്യതയുള്ള errors മാത്രം retry ചെയ്യും: മറുപടിയില്ല, 429, 503, key ഉണ്ടെങ്കിൽ 502-ഉം 504-ഉം. 400, 401 ഇല്ല.\n\nപിന്നെ ഏകദേശം മൂന്ന് retries-ൽ നിർത്തും. ഇടവേള ഓരോ തവണയും ഇരട്ടിയാകും, ആ പരിധി വരെയുള്ള ഒരു random സമയം എടുക്കും, അതുകൊണ്ട് clients ഒരുമിച്ച് വരില്ല. Server Retry-After അയച്ചാൽ അത് അനുസരിക്കും. ഒരു പാളിയിൽ മാത്രം retry ചെയ്യും, കാരണം എണ്ണങ്ങൾ തമ്മിൽ ഗുണിക്കപ്പെടും.",
            },
            {
              question: "Exactly-once delivery പ്രയാസം എന്തുകൊണ്ട്, പകരം എന്ത് ചെയ്യും?",
              sampleAnswer:
                "അയക്കുന്നയാൾക്ക് കിട്ടി എന്ന ഉറപ്പ് വേണം, ആ ഉറപ്പും നഷ്ടപ്പെടാം. അപ്പോൾ വീണ്ടും അയച്ചാൽ message രണ്ട് തവണ വരാം, അയച്ചില്ലെങ്കിൽ നഷ്ടപ്പെട്ടിരിക്കാം. ഏതാണെന്ന് കണ്ടുപിടിക്കാൻ കഴിയില്ല.\n\nഅതുകൊണ്ട് ഞാൻ at-least-once delivery എടുത്ത് handler idempotent ആക്കും. മാറ്റത്തിന്റെ അതേ transaction-ൽ message id save ചെയ്യും. Id അവിടെയുണ്ടെങ്കിൽ ഒഴിവാക്കും. Message രണ്ട് തവണ വരാം, ഫലം ഒരിക്കൽ മാത്രം.",
            },
            {
              question: "Webhooks രണ്ട് തവണയോ തെറ്റായ ക്രമത്തിലോ വരുന്നു. എങ്ങനെ കൈകാര്യം ചെയ്യും?",
              sampleAnswer:
                "പകർപ്പുകൾക്കായി event id ഒരു primary key ആയി, മാറ്റത്തിന്റെ അതേ transaction-ൽ save ചെയ്യും. അറിയാവുന്ന id ആണെങ്കിൽ 200 കൊടുക്കും, മറ്റൊന്നും നടക്കില്ല.\n\nതെറ്റായ ക്രമത്തിന് ഒരു version, അല്ലെങ്കിൽ അടുത്തതായി അനുവദനീയമായ അവസ്ഥ നോക്കും. എന്റെ കൈയിലുള്ളതിനേക്കാൾ പഴയതാണെങ്കിൽ അവഗണിക്കും. Version ഇല്ലെങ്കിൽ webhook ഒരു സൂചന മാത്രമായി എടുത്ത് ഇപ്പോഴത്തെ അവസ്ഥ മറ്റേ service-നോട് ചോദിക്കും.",
            },
          ],
        },
        quiz: {
          question:
            "നിങ്ങൾ ഒരു payment അയച്ചു. 5 സെക്കൻഡ് കഴിഞ്ഞ് സമയപരിധി തീർന്നു, മറുപടിയില്ല. നിങ്ങൾക്ക് എന്തറിയാം?",
          options: [
            {
              label: "Payment നടന്നില്ല",
              isCorrect: false,
              feedback: "അത് ഉറപ്പില്ല. പണം പോയിട്ട് മറുപടി മാത്രം നഷ്ടപ്പെട്ടതാകാം.",
            },
            {
              label: "Payment നടന്നു, മറുപടി വൈകുന്നു എന്ന് മാത്രം",
              isCorrect: false,
              feedback: "ആകാം. പക്ഷേ request server-ൽ എത്തിയിട്ടേ ഉണ്ടാകില്ല എന്നും വരാം.",
            },
            {
              label: "രണ്ടും അറിയില്ല. നടന്നിരിക്കാം, നടന്നില്ലായിരിക്കാം",
              isCorrect: true,
              feedback:
                "ശരി. അതുകൊണ്ട് അതേ key-യുമായി വീണ്ടും ചോദിക്കും. Server ജോലി ഒരിക്കൽ ചെയ്യും, അല്ലെങ്കിൽ save ചെയ്ത മറുപടി തരും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Did it happen or not?",
    goal: "See why silence is the real problem, how one key stops a second charge, and why everybody must not try again at the same moment.",
    durationSeconds: 58,
    steps: [
      {
        sceneId: "retry-lost-reply",
        label: "1 · A lost answer",
        badge: "What does silence mean?",
        caption:
          "The app asks to charge 500 for order 7. The card is charged, but the answer gets lost. The app hears nothing and cannot know.",
        mlCaption:
          "ആപ്പ് order 7-ന് 500 എടുക്കാൻ പറയുന്നു. പണം പോയി, പക്ഷേ മറുപടി വഴിയിൽ നഷ്ടപ്പെട്ടു. ആപ്പ് ഒന്നും കേൾക്കുന്നില്ല, അതുകൊണ്ട് അറിയാൻ വഴിയില്ല.",
        durationMs: 12000,
        predict: {
          prompt: "The app must ask again. How can Asha be charged only once?",
          options: [
            {
              label: "Ask again with the same job number",
              isCorrect: true,
              feedback: "The server can recognise it. Press Next.",
            },
            {
              label: "Wait one hour, then ask",
              isCorrect: false,
              feedback:
                "The lost answer will never come, and the second request would still look new.",
            },
          ],
        },
      },
      {
        sceneId: "retry-key",
        label: "2 · One key",
        badge: "How does the server know?",
        caption:
          "Both tries carry key k81. The server wrote it down before the charge, with the answer after it. The second try gets the saved answer.",
        mlCaption:
          "രണ്ട് ശ്രമത്തിലും key k81 ഉണ്ട്. പണം എടുക്കുന്നതിന് മുൻപ് server അത് എഴുതിവെച്ചു, പിന്നെ മറുപടിയും. രണ്ടാമത്തെ ശ്രമത്തിന് save ചെയ്ത മറുപടി കിട്ടും.",
        durationMs: 12000,
        predict: {
          prompt:
            "Now two requests with a new key, k82, arrive at the same moment. There is no saved answer yet. What happens?",
          options: [
            {
              label: "Both charge the card",
              isCorrect: false,
              feedback: "Only one of them can write k82 down. Press Next.",
            },
            {
              label: "One charges, the other must come back later",
              isCorrect: true,
              feedback: "The database lets only one of them write the key down.",
            },
          ],
        },
      },
      {
        sceneId: "retry-in-progress",
        label: "3 · Two at once",
        badge: "What if the first is still working?",
        caption:
          "Only one request can write k82 down, and it charges. The other sees k82 in progress and gets 409: please ask again in a moment.",
        mlCaption:
          "ഒരു request-ന് മാത്രമേ k82 എഴുതിവെക്കാൻ കഴിയൂ, അത് പണം എടുക്കും. മറ്റേത് k82 in progress എന്ന് കണ്ട് 409 വാങ്ങും: അല്പം കഴിഞ്ഞ് വീണ്ടും ചോദിക്കൂ.",
        durationMs: 12000,
        predict: {
          prompt: "A server fails for a moment. 1,000 phones will try again. When should they?",
          options: [
            {
              label: "All after exactly one second",
              isCorrect: false,
              feedback: "Then all 1,000 come back together. Press Next.",
            },
            {
              label: "Each one after a random time",
              isCorrect: true,
              feedback: "Then the calls come little by little.",
            },
          ],
        },
      },
      {
        sceneId: "retry-storm",
        label: "4 · Not all together",
        badge: "How do you ask again politely?",
        caption:
          "Same pause for all: 1,000 calls hit the server together, and it falls again. Random pauses spread the calls, and the server can recover.",
        mlCaption:
          "എല്ലാവർക്കും ഒരേ ഇടവേള: 1,000 വിളികൾ ഒരുമിച്ച് വന്ന് server വീണ്ടും വീഴുന്നു. Random ഇടവേളകൾ വിളികളെ പരത്തും, server-ന് എഴുന്നേൽക്കാം.",
        durationMs: 11000,
      },
      {
        sceneId: "retry-queue",
        label: "5 · Twice, but one effect",
        badge: "Can a message arrive exactly once?",
        caption:
          "The queue gets no confirmation, so it sends message m1 again. The receiver finds m1 in its list and skips it. The stock drops once.",
        mlCaption:
          "ഉറപ്പ് കിട്ടാത്തത് കൊണ്ട് queue message m1 വീണ്ടും അയക്കുന്നു. സ്വീകരിക്കുന്നയാൾ പട്ടികയിൽ m1 കണ്ട് ഒഴിവാക്കുന്നു. Stock ഒരിക്കൽ മാത്രം കുറയും.",
        durationMs: 11000,
      },
    ],
  },
};
