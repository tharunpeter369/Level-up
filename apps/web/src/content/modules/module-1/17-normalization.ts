import type { StudyCard } from "@skillforge/shared";

export const NORMALIZATION_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "normalization-vs-denormalization",
  title: "Normalization vs denormalization",
  category: "Type: How to divide data into tables",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
      label: "SQL fluency",
    },
  ],
  oneLiner:
    "Normalization means that each fact is written in one place only, so there is only one place to change it. Denormalization means that you keep a second copy on purpose, because reading was too slow. Then you must also keep that copy right.",
  analogy:
    "Think of the record room of a small online shop. Each cupboard holds one kind of folder: customers, products, orders. The clerk fetches the folders and changes them.\n\nAsha's email is written in her customer folder. The order folders only say: customer 1. When she gets a new email, the clerk changes one folder. This is normalization.\n\nNow somebody asks every minute how many lamps were sold. The clerk is tired of opening thousands of orders. So he writes the number on the lamp's folder and changes it at each sale. This is denormalization: quick to read, one more thing to keep right.",
  whenToUse:
    "Start normalized. It is right for almost every new app.\n\nAdd a copy when you have measured a slow read, an index did not help enough, and you know how the copy will stay right.\n\nCopy from the first day when the old value is the truth, such as the price that a customer paid.",
  complexityOrCost:
    "Normalized: a change touches one row, and reading needs joins. With an index, a join for one screen is cheap. Ours took under 1 ms.\n\nDenormalized: reading is faster, but each write has more to do. In our test, a list of best sellers went from 270 ms to under 1 ms. The price is an extra update at every sale.",
  commonTrap:
    "Making copies because joins are said to be slow, without measuring.\n\nThe copies cost you something every day: each place that changes the fact must remember all of them.",
  guide: {
    whatIsIt:
      "A database keeps its tables in files on the SSD. You decide which facts go into which table. This decision is called the schema design.\n\nTake Asha's email. You could write it on each of her orders. Then it is there many times. Or you write it once, in the users table, and each order only holds her number, user_id. The database can always find the email through that number.\n\nThe second way is normalization: one fact, one place. If you later add a copy on purpose to make reading faster, that is denormalization.\n\nBoth ways use the same database and the same SQL. Postgres does not decide this for you, and it does not warn you about copies.",
    whyItMatters:
      "Imagine the email is written on 300 orders. Asha changes it, and the code changes 299 of them. Now the database has two answers to one question, and no error appears. This is called an update anomaly.\n\nWithout any copies, a page may have to add up a million rows again and again for the same number. Then a copy is worth its price.\n\nA schema lives for years, and much code depends on it. So it pays to know both ways before the first table.",
    analogyTable: {
      columns: ["In the record room", "In the database", "What it does"],
      rows: [
        ["A cupboard", "Table", "Holds one kind of thing, such as orders"],
        ["One folder", "Row", "One order, one product or one user"],
        ["The number on the folder", "Primary key", "Names exactly this folder"],
        ["The note: customer 1", "Foreign key", "Points to a folder in another cupboard"],
        ["The clerk", "The database program", "Fetches and changes folders"],
        ["Fetching both folders for one answer", "Join", "Puts facts from two tables together"],
        [
          "The number of sold lamps, written on the lamp's folder",
          "Denormalized column",
          "Quick to read, must be kept right",
        ],
      ],
    },
    sections: [
      {
        heading: "Normalization: one fact in one place",
        body: "Ask of each column: whose fact is this? The email is a fact about the user, so it goes into users. The quantity is a fact about one product in one order, so it goes into order_items.\n\nOther tables do not repeat the fact. They only point to it. A foreign key is such a pointer, and the database checks it: an order for a user who does not exist is refused.\n\nIn MongoDB you know this choice as embedding or referencing. An embedded document sits inside its parent. A reference is only an id.",
        table: {
          columns: ["Question", "MongoDB", "Postgres"],
          rows: [
            [
              "Point to it",
              "Save the userId, and read it with $lookup or a second query",
              "Foreign key and JOIN",
            ],
            [
              "Keep it together",
              "Embed the items in the order document",
              "A table order_items. JSON is possible too",
            ],
            [
              "Who checks that the user exists?",
              "Your code",
              "The database, through the foreign key",
            ],
            [
              "What is usual?",
              "Embed what is read together and stays small",
              "Start normalized, then copy what you have measured",
            ],
          ],
        },
        points: [
          "Embedding is not always a copy. Items inside their order are still written only once. But the user's name inside each order is a copy, in MongoDB too.",
          "Three problems come from copies. Update: you must change many rows. Insert: you cannot save a product before somebody orders it. Delete: with the last order, the product disappears too.",
        ],
      },
      {
        heading: "1NF, 2NF and 3NF: one sheet gets better in three steps",
        body: "The path to a clean schema has names: first, second and third normal form. Each one removes one kind of problem. Read the sample from top to bottom.\n\nA key is what makes a row different from all others. In the second step, the key has two parts: the order and the product.\n\nIn daily work, nobody says: now I do 2NF. You ask whose fact it is, and you usually arrive at 3NF by yourself.",
        code: {
          language: "sql",
          title: "The same order, four times",
          code: `-- The first sheet. One cell holds a whole list.
-- order | customer | email        | items
-- 1     | Asha     | asha@mail.in | 2 x Lamp, 1 x Cup

-- 1NF: one value per cell. So each product gets its own row.
-- order | product | product_name | quantity | user | customer | email
-- 1     | 7       | Lamp         | 2        | 1    | Asha     | asha@mail.in
-- 1     | 8       | Cup          | 1        | 1    | Asha     | asha@mail.in

-- 2NF: the product name belongs to the product, the customer to the order.
-- order_items: order 1, product 7, quantity 2
--              order 1, product 8, quantity 1
-- products:    7 Lamp
--              8 Cup
-- orders:      1, user 1, Asha, asha@mail.in

-- 3NF: name and email belong to the user, not to the order.
-- orders:      1, user 1
-- users:       1, Asha, asha@mail.in`,
        },
        table: {
          columns: ["Name", "The rule in plain words", "What it cures"],
          rows: [
            [
              "1NF",
              "One value in each cell, no lists",
              "You could not search or count the lamps properly",
            ],
            [
              "2NF",
              "Each column needs the whole key, not only a part of it",
              "The name Lamp was repeated in each order",
            ],
            [
              "3NF",
              "Each column depends on the key, not on another ordinary column",
              "The email depended on the user, but was written on the order",
            ],
          ],
        },
      },
      {
        heading: "Denormalization: a copy for a slow read that you have measured",
        body: "The shop wants to show the 20 best sellers on the start page. In the normalized schema, Postgres must read all the sold items and add them up. This cannot be fast, however good the code is.\n\nSo we add a column sold_count to products and an index on it. The answer is then already there. We tested both with 1.5 million sold items.\n\nCompare this with a normal join. For 20 orders with the names of the customers, Postgres looks up 20 users through the index. There is almost nothing to win.",
        table: {
          columns: ["Our test", "Normalized", "With a copy"],
          rows: [
            ["20 best sellers from 1.5 million items", "About 270 ms", "Under 1 ms"],
            ["The 20 newest orders with names", "Under 1 ms", "Under 1 ms"],
            [
              "Asha has 10,000 orders and changes her name",
              "1 row, about 1 ms",
              "10,001 rows, about 60 ms",
            ],
          ],
        },
        points: [
          "Adding up many rows is a good reason for a copy. A join over a few rows with an index is not.",
          "Try the cheaper things first: a missing index, fewer rows, or a cache that forgets its value after a minute.",
        ],
      },
      {
        heading: "How to keep copies right",
        body: "A copy without a rule becomes wrong sooner or later. So decide two things before you add it. Who changes it? And how old may it be?\n\nThe safest way is the same transaction. A transaction is a group of changes that are saved all together or not at all. So the sale and the counter can never disagree.\n\nWhatever you choose, add a check that compares the copy with the real rows. The sample shows one.",
        table: {
          columns: ["Way", "How it works", "How old can the copy be?", "Watch out for"],
          rows: [
            [
              "Same transaction",
              "Your code changes both",
              "Never old",
              "Every place in the code must do it",
            ],
            [
              "Trigger",
              "The database runs a small function at each insert",
              "Never old",
              "It is easy to forget that it exists",
            ],
            [
              "Background job",
              "A program updates the copy later",
              "Seconds or minutes",
              "It can fail or run twice",
            ],
            [
              "Materialized view",
              "Postgres saves the result of a query",
              "As old as the last refresh",
              "You must start the refresh yourself",
            ],
          ],
        },
        code: {
          language: "sql",
          title: "Find counters that are wrong",
          code: `-- Every night: which counters do not agree with the real sales?
SELECT p.id, p.sold_count, COALESCE(SUM(i.quantity), 0) AS real_count
FROM products p
LEFT JOIN order_items i ON i.product_id = p.id
GROUP BY p.id
HAVING p.sold_count <> COALESCE(SUM(i.quantity), 0);`,
        },
        points: [
          "Let the database do the counting: sold_count = sold_count + 1. If your code reads the number, adds one and writes it back, two buyers at the same time can count as one.",
          "In our test, 40 people bought at the same moment, and 30 pieces were there. Exactly 30 orders were saved, the stock was 0, and the counter had grown by 30.",
          "A plain REFRESH MATERIALIZED VIEW stops all readers of the view until it is done. With CONCURRENTLY, they can go on reading. For that, the view needs a unique index.",
        ],
      },
      {
        heading: "A copy that is not a mistake, and JSON columns",
        body: "Asha buys a lamp for 500 rupees. Next month it costs 650. Her old bill must still say 500. So we write the price into order_items when she orders.\n\nThis looks like a copy, but it is a different fact. products.price is the price today. order_items.unit_price is what she paid on that day. The same is true for the delivery address of a finished order.\n\nA JSON column is another way to keep things together. In Postgres the type is jsonb. It is good for small extra facts, and bad for lists that grow.",
        table: {
          columns: ["What you want to save", "JSON column?", "Why"],
          rows: [
            [
              "Colour, size, watt: different for each product",
              "Fine",
              "Few values, read together with the product",
            ],
            [
              "The full answer of a payment service",
              "Fine",
              "You keep it as it came and rarely search in it",
            ],
            [
              "All reviews of a product",
              "No, a table",
              "The list grows, and each new review writes the whole list again",
            ],
            [
              "Product ids inside an order",
              "No, a table",
              "A foreign key cannot look inside JSON, so wrong ids are not noticed",
            ],
            ["Price or status", "No, a column", "You want a fixed type, rules and quick searching"],
          ],
        },
        code: {
          language: "sql",
          title: "Extra facts in a JSON column",
          code: `-- Fine: small extra facts that are different for each kind of product.
ALTER TABLE products ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}';

UPDATE products SET attributes = '{"color": "red", "watt": 40}' WHERE id = 7;

SELECT id, name FROM products WHERE attributes @> '{"color": "red"}';`,
        },
        points: [
          "In our test, a product had 5,000 reviews in one JSON list. Adding one more made Postgres write about 250 KB. As a row in a table of its own, the new review needed only about 200 bytes.",
          "Nobody checks the names inside JSON. After one typing mistake, a product had both color and colour, and there was no error.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Must the old value stay, even if the original changes later?",
        ifYes: "Copy it at that moment. Price paid, tax rate and delivery address belong here.",
        ifNo: "Keep the fact in one place and point to it.",
      },
      {
        question: "Have you measured a read that is too slow, even with the right index?",
        ifYes: "A copy can be right. Choose the smallest one, for example one counter.",
        ifNo: "Stay normalized. Look at the query plan first.",
      },
      {
        question: "May the copy be a few minutes old?",
        ifYes: "A job or a materialized view is enough, and the writes stay quick.",
        ifNo: "Change the copy in the same transaction as the original.",
      },
      {
        question: "Can the list grow without an end?",
        ifYes: "Give it a table of its own, one row for each entry.",
        ifNo: "A small, fixed set of extra facts can live in a JSON column.",
      },
    ],
    howItWorks: [
      "Write down the things in your app: user, product, order. Each one gets a table.",
      "For each fact ask: whose fact is this? Put it there, once.",
      "Connect the tables with foreign keys.",
      "Copy at once only what must keep its old value, such as the price paid.",
      "Measure. If a read is too slow, try an index first, then a copy.",
      "For each copy, write down who updates it, and add a check that finds mistakes.",
    ],
    wordsToKnow: [
      {
        term: "Schema",
        plain: "The plan of your tables: which columns, which types, which links.",
      },
      { term: "Normalization", plain: "Each fact is stored in one place only." },
      {
        term: "Denormalization",
        plain: "A second copy of a fact, on purpose, for faster reading.",
      },
      {
        term: "Update anomaly",
        plain: "One copy was changed, another was forgotten. Now there are two answers.",
      },
      { term: "Primary key", plain: "The column that names exactly one row, often called id." },
      {
        term: "Foreign key",
        plain:
          "A column that points to a row in another table. The database checks that it exists.",
      },
      {
        term: "3NF",
        plain:
          "Third normal form: each column is a fact about the key of its table and nothing else.",
      },
      {
        term: "Trigger",
        plain: "A small function that the database runs by itself, for example at each insert.",
      },
      {
        term: "Materialized view",
        plain: "The saved result of a query. It stays as it is until you refresh it.",
      },
      {
        term: "Snapshot",
        plain:
          "A value that is copied to keep how it was at that moment, such as the price paid. In the lesson about transactions, the same word means the state that a query sees.",
      },
    ],
    realWork: [
      {
        situation: "You design the tables for a new product",
        notice: "Somebody says: put the user name on every order, joins are slow.",
        think: "Is that measured? The name is a fact about the user.",
        act: "Fill the tables with test data, as many rows as you expect in a year. Run the query with EXPLAIN ANALYZE, which shows the real time. If it takes a few milliseconds, do not copy anything.",
      },
      {
        situation: "The dashboard gets slower every month",
        notice: "It counts and adds up all orders each time somebody opens it.",
        think: "The work grows with the number of rows. An index alone does not cure that.",
        act: "Check with EXPLAIN ANALYZE that the adding up takes the time. If numbers from five minutes ago are fine, use a materialized view and refresh it every five minutes with CONCURRENTLY.",
      },
      {
        situation: "A customer calls: my old invoice shows another price",
        notice: "The invoice page takes the price from the products table.",
        think: "The price today and the price paid are two different facts.",
        act: "Compare the invoice with the payment record to confirm it. Add unit_price to order_items and fill it when the order is made. For old orders, take the price from the payments, not from today's list.",
      },
      {
        situation: "The product page says 120 reviews, but the list has 118",
        notice: "The counter is a copy, and it has moved away from the truth.",
        think: "Which place in the code adds or deletes reviews without changing the counter?",
        act: "Run a query that compares the counter with the real rows. Find the place, put both changes into one transaction, then correct the numbers once and keep the check.",
      },
      {
        situation: "A product document with a list of reviews is moved from MongoDB to Postgres",
        notice: "The quickest way seems to be one jsonb column for everything.",
        think: "Does the list grow? Do you search in it? Does it point to users?",
        act: "Count the entries in the longest lists. Give growing lists their own table. The few extra facts about a product may stay in JSON.",
      },
      {
        situation: "A page with 20 rows is slow, and the team wants to copy columns",
        notice: "The log shows 21 queries for one page.",
        think: "The join is not the problem. The code asks once for each row.",
        act: "Count the queries for one request. Write one query with a JOIN. Do not change the schema for this.",
      },
    ],
    realWorldUse:
      "Think of an online shop that you use, such as Amazon. You change your phone number once in your account, and the next order uses it. That is a fact in one place.\n\nNow open an order from last year. It shows the old price and the old address, although both have changed since then. These are copies on purpose.\n\nBelow the product, you see the number of ratings. We do not know how Amazon stores it. In an app of your own, you would not count millions of rows for each visitor. You would keep the number ready.",
    edgeCases: [
      "The forgotten copy: the user name is also saved on each comment. Ravi changes his name, but the old comments keep the old one. Fix: save only user_id and join. If the old name should stay, say so in the code, so that nobody repairs it later.",
      "The bill that changes: an invoice reads the price from products. After a price change, last year's invoice shows a new total. Fix: copy the price into order_items when the order is made.",
      "The endless list: all chat messages of a room are in one JSON column. Each new message writes the whole list again, and two writers can overwrite each other. Fix: one row for each message.",
      "The half-finished change: the order is saved, then the app crashes before the counter is changed. Fix: one transaction around both.",
    ],
    seniorEdgeCases: [
      "One counter, many buyers: each sale of the same lamp must change the same row, so buyers wait for each other. Keep that transaction short and never call another service inside it. If it is still too slow, save each sale as a row and let a job add them up every few seconds.",
      "Triggers and large imports: a row trigger runs once for each row. An import of a million items also runs the function a million times. For such work, switch to a trigger that runs once per statement, or count again at the end.",
      "Refresh and locks: in Postgres 18, a plain refresh takes the strongest lock on the view, so even SELECT waits. CONCURRENTLY lets readers go on, but only one refresh can run at a time, and it needs a unique index over all rows.",
      "A foreign key does not create an index on its own column in Postgres. Without an index on orders.user_id, deleting one user makes the database read all orders to check the link.",
    ],
    codeExample: {
      language: "js",
      title: "buy.mjs: one transaction keeps stock, counter and price right",
      code: `import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

async function buy(userId, productId, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Wrong quantity");
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    // One statement checks the stock, changes both numbers and reads the price.
    const product = await db.query(
      \`UPDATE products
       SET stock = stock - $2, sold_count = sold_count + $2
       WHERE id = $1 AND stock >= $2
       RETURNING price\`,
      [productId, quantity],
    );
    if (product.rowCount === 0) throw new Error("Not enough in stock");
    const price = product.rows[0].price;

    const order = await db.query(
      \`INSERT INTO orders (user_id, status, total)
       VALUES ($1, 'new', $2::numeric * $3::int)
       RETURNING id\`,
      [userId, price, quantity],
    );
    // unit_price is a copy on purpose: what Asha paid on this day.
    await db.query(
      \`INSERT INTO order_items (order_id, product_id, quantity, unit_price)
       VALUES ($1, $2, $3, $4)\`,
      [order.rows[0].id, productId, quantity, price],
    );
    await db.query("COMMIT");
    return order.rows[0].id;
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}`,
    },
    fadedCode: {
      title: "Keep the counter right",
      prompt:
        "Two people buy the same lamp at the same moment. Which line counts both sales? $1 is the quantity, $2 is the product.",
      codeBefore: `UPDATE products
SET `,
      codeAfter: `
WHERE id = $2;`,
      options: [
        {
          label: "sold_count = $1",
          isCorrect: false,
          feedback: "This throws away the old number. After a sale of 2 pieces, the counter is 2.",
        },
        {
          label: "sold_count = sold_count + $1",
          isCorrect: true,
          feedback:
            "The database adds to the number that is really there. The second buyer waits a moment and then adds to the new value.",
        },
        {
          label: "sold_count = (SELECT COUNT(*) FROM orders)",
          isCorrect: false,
          feedback: "This counts all orders of the shop, not the sold pieces of this product.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "A customer changes his email. One page shows the new one, another the old one.",
        choices: ["Update anomaly", "Missing index", "Too many connections"],
        answer: "Update anomaly",
        why: "The email was stored in two places, and only one was changed.",
      },
      {
        scenario: "An invoice from last year must show what was paid then.",
        choices: ["Join to the price of today", "Copy the price into the order", "Use a cache"],
        answer: "Copy the price into the order",
        why: "The price paid is its own fact. It must not change later.",
      },
      {
        scenario: "A page shows 20 orders with user names. It takes 2 ms with an index.",
        choices: ["Copy the names", "Use a materialized view", "Leave it as it is"],
        answer: "Leave it as it is",
        why: "There is nothing to win, and a copy would have to be kept right.",
      },
      {
        scenario: "A report adds up 50 million rows. Numbers from last night are good enough.",
        choices: ["Materialized view", "Trigger on every insert", "One big JSON column"],
        answer: "Materialized view",
        why: "The result is saved once and read many times. It may be a few hours old.",
      },
      {
        scenario: "Each kind of product has other extra facts: watt, size, material.",
        choices: ["One table for each colour", "A small JSON column", "A list in a text column"],
        answer: "A small JSON column",
        why: "The facts are few, different and read together with the product.",
      },
      {
        scenario: "The column items holds the text: 2 x Lamp, 1 x Cup.",
        choices: ["It breaks 3NF only", "It is fine", "It breaks 1NF"],
        answer: "It breaks 1NF",
        why: "One cell holds a list. Each product should have its own row.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is normalization, and why do we do it?",
        "Explain 1NF, 2NF and 3NF with an example.",
        "When would you denormalize?",
        "How do you keep a denormalized counter correct?",
        "Why do you store the price in the order if it is already in the product?",
        "When is a JSON column a good idea?",
      ],
      qa: [
        {
          question: "What is normalization, and what problem does it solve?",
          sampleAnswer:
            "Each fact is stored in one place, and other tables point to it with a foreign key. If a user changes the email, I change one row.\n\nWithout it, the same fact is in many rows. Then one copy gets changed and another is forgotten, and the data contradicts itself. That is an update anomaly.",
        },
        {
          question: "Can you explain 1NF, 2NF and 3NF in your own words?",
          sampleAnswer:
            "1NF: one value per cell, no lists. 2NF: if the key has two parts, such as order and product, each column must need both. The product name needs only the product, so it moves to the products table.\n\n3NF: no column depends on another ordinary column. If the order has user_id and also the email, the email depends on the user. So it moves to users.",
        },
        {
          question: "When would you denormalize?",
          sampleAnswer:
            "When I have measured a slow read that happens often, and an index is not enough. A typical case is adding up many rows for each visitor. I would add one counter or a materialized view, not copy whole tables.\n\nI would not do it to avoid a join over a few rows. In our test, such a join took under one millisecond.",
        },
        {
          question: "How do you keep a counter such as sold_count correct?",
          sampleAnswer:
            "I change it in the same transaction as the sale, with sold_count = sold_count + quantity. Then both are saved or none, and two buyers at once are both counted.\n\nIf the number may be a bit old, a job can add it up later. In both cases I run a regular check that compares the counter with the real rows.",
        },
        {
          question: "Why is the price in order_items? Is that not a copy?",
          sampleAnswer:
            "It is a different fact. The product has the price of today. The order item has the price that was paid. If I joined to the product, old invoices would change with every new price.\n\nIt also fits the normal forms, because the price paid depends on this order and this product together.",
        },
        {
          question: "When do you use a JSON column in Postgres?",
          sampleAnswer:
            "For small extra facts that are different from row to row and are read together with it. For example the watt of a lamp and the size of a shirt.\n\nNot for lists that grow and not for links to other tables. A foreign key cannot check an id inside JSON, and each change writes the whole value again.",
        },
      ],
    },
    quiz: {
      question:
        "The invoice page joins orders with products and shows products.price. The lamp was 500 and now costs 650. What does Asha's old invoice show?",
      options: [
        {
          label: "500, because she paid 500",
          isCorrect: false,
          feedback: "The page does not know what she paid. It reads the price of today.",
        },
        {
          label: "An error, because the price has changed",
          isCorrect: false,
          feedback: "There is no error. That is why this mistake is found so late.",
        },
        {
          label: "650, which is wrong",
          isCorrect: true,
          feedback: "Right. The price paid must be saved in order_items when she orders.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഡാറ്റ tables ആയി എങ്ങനെ വിഭജിക്കാം",
        oneLiner:
          "Normalization എന്നാൽ ഓരോ വിവരവും ഒരിടത്ത് മാത്രം എഴുതുക, അപ്പോൾ മാറ്റേണ്ടതും ഒരിടത്ത് മാത്രം. Denormalization എന്നാൽ വായന പതുക്കെയായതുകൊണ്ട് അറിഞ്ഞുകൊണ്ട് രണ്ടാമതൊരു copy വെക്കുക. അപ്പോൾ ആ copy ശരിയായി നിലനിർത്തേണ്ടതും നിങ്ങളാണ്.",
        whatIsIt:
          "Database അതിന്റെ tables SSD-യിലെ ഫയലുകളിലാണ് സൂക്ഷിക്കുന്നത്. ഏത് വിവരം ഏത് table-ൽ പോകണമെന്ന് തീരുമാനിക്കുന്നത് നിങ്ങളാണ്. ഈ തീരുമാനത്തിന് schema design എന്ന് പറയും.\n\nആശയുടെ email എടുക്കാം. അവളുടെ ഓരോ order-ലും അത് എഴുതാം. അപ്പോൾ അത് പലയിടത്തുണ്ട്. അല്ലെങ്കിൽ users table-ൽ ഒരിക്കൽ മാത്രം എഴുതാം, ഓരോ order-ലും അവളുടെ നമ്പർ (user_id) മാത്രം. ആ നമ്പർ വഴി database-ന് എപ്പോഴും email കണ്ടെത്താം.\n\nരണ്ടാമത്തെ രീതിയാണ് normalization: ഒരു വിവരം, ഒരിടം. പിന്നീട് വായന വേഗത്തിലാക്കാൻ അറിഞ്ഞുകൊണ്ട് ഒരു copy ചേർത്താൽ അത് denormalization.\n\nരണ്ടിലും database ഒന്നുതന്നെ, SQL-ഉം ഒന്നുതന്നെ. Postgres നിങ്ങൾക്കായി ഇത് തീരുമാനിക്കില്ല, copies ഉണ്ടെന്ന് മുന്നറിയിപ്പും തരില്ല.",
        whyItMatters:
          "300 orders-ൽ email എഴുതിയിട്ടുണ്ടെന്ന് കരുതുക. ആശ അത് മാറ്റുന്നു, കോഡ് 299 എണ്ണം മാറ്റുന്നു. ഇപ്പോൾ ഒരേ ചോദ്യത്തിന് database-ൽ രണ്ട് ഉത്തരമുണ്ട്, error ഒന്നും വരില്ല. ഇതിനാണ് update anomaly എന്ന് പറയുന്നത്.\n\nഒരു copy-യും ഇല്ലെങ്കിൽ, ഒരേ സംഖ്യയ്ക്കായി ഒരു page പത്തുലക്ഷം rows വീണ്ടും വീണ്ടും കൂട്ടേണ്ടിവരാം. അപ്പോൾ copy-ക്ക് അതിന്റെ വിലയുണ്ട്.\n\nഒരു schema വർഷങ്ങളോളം നിൽക്കും, ഒരുപാട് കോഡ് അതിനെ ആശ്രയിക്കും. അതുകൊണ്ട് ആദ്യത്തെ table-ന് മുൻപ് രണ്ട് രീതിയും അറിയുന്നത് നല്ലതാണ്.",
        analogy:
          "ഒരു ചെറിയ online shop-ന്റെ record room സങ്കൽപ്പിക്കുക. ഓരോ അലമാരയിലും ഒരു തരം folders: customers, products, orders. ക്ലർക്ക് folders എടുത്തുകൊടുക്കും, അവയിൽ മാറ്റം വരുത്തും.\n\nആശയുടെ email അവളുടെ customer folder-ലാണ് എഴുതിയിരിക്കുന്നത്. Order folders-ൽ ഇത്രയേ ഉള്ളൂ: customer 1. പുതിയ email വന്നാൽ ക്ലർക്ക് ഒരു folder മാത്രം മാറ്റും. ഇതാണ് normalization.\n\nഇനി, എത്ര വിളക്ക് വിറ്റു എന്ന് ഓരോ മിനിറ്റിലും ആരോ ചോദിക്കുന്നു. ആയിരക്കണക്കിന് orders തുറന്ന് ക്ലർക്ക് മടുത്തു. അതുകൊണ്ട് വിളക്കിന്റെ folder-ൽ ആ എണ്ണം എഴുതിവെക്കുന്നു, ഓരോ വിൽപ്പനയിലും മാറ്റുന്നു. ഇതാണ് denormalization: വായിക്കാൻ വേഗം, പക്ഷേ ശരിയാക്കി വെക്കാൻ ഒരു കാര്യം കൂടി.",
        analogyTable: {
          columns: ["Record room-ൽ", "Database-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു അലമാര", "Table", "ഒരു തരം കാര്യം സൂക്ഷിക്കും, ഉദാഹരണത്തിന് orders"],
            ["ഒരു folder", "Row", "ഒരു order, ഒരു product, അല്ലെങ്കിൽ ഒരു user"],
            ["Folder-ലെ നമ്പർ", "Primary key", "കൃത്യമായി ഈ folder ഏതെന്ന് പറയും"],
            ["Customer 1 എന്ന കുറിപ്പ്", "Foreign key", "മറ്റൊരു അലമാരയിലെ folder-ലേക്ക് ചൂണ്ടും"],
            ["ക്ലർക്ക്", "Database പ്രോഗ്രാം", "Folders എടുക്കും, മാറ്റും"],
            ["ഒരു ഉത്തരത്തിന് രണ്ട് folders-ഉം എടുക്കുന്നത്", "Join", "രണ്ട് tables-ലെ വിവരങ്ങൾ ചേർത്തുവെക്കും"],
            [
              "വിളക്കിന്റെ folder-ൽ എഴുതിയ വിറ്റ എണ്ണം",
              "Denormalized column",
              "വായിക്കാൻ വേഗം, ശരിയാക്കി വെക്കണം",
            ],
          ],
        },
        sections: [
          {
            heading: "Normalization: ഒരു വിവരം ഒരിടത്ത്",
            body: "ഓരോ column-നെക്കുറിച്ചും ചോദിക്കുക: ഇത് ആരുടെ വിവരമാണ്? Email user-ന്റെ വിവരമാണ്, അതുകൊണ്ട് users-ൽ. ഒരു order-ലെ ഒരു product-ന്റെ എണ്ണമാണ് quantity, അതുകൊണ്ട് order_items-ൽ.\n\nമറ്റ് tables ആ വിവരം വീണ്ടും എഴുതില്ല. അതിലേക്ക് ചൂണ്ടുക മാത്രം ചെയ്യും. അങ്ങനെയുള്ള ചൂണ്ടലാണ് foreign key. Database അത് പരിശോധിക്കും: ഇല്ലാത്ത user-ന്റെ order സ്വീകരിക്കില്ല.\n\nMongoDB-യിൽ ഈ തിരഞ്ഞെടുപ്പ് embedding, referencing എന്ന പേരിൽ നിങ്ങൾക്കറിയാം. Embedded document അതിന്റെ parent-നുള്ളിൽ ഇരിക്കും. Reference എന്നാൽ ഒരു id മാത്രം.",
            table: {
              columns: ["ചോദ്യം", "MongoDB", "Postgres"],
              rows: [
                [
                  "അതിലേക്ക് ചൂണ്ടാൻ",
                  "userId save ചെയ്യുക, $lookup കൊണ്ടോ രണ്ടാമതൊരു query കൊണ്ടോ വായിക്കുക",
                  "Foreign key, JOIN",
                ],
                [
                  "ഒരുമിച്ച് വെക്കാൻ",
                  "Items order document-നുള്ളിൽ embed ചെയ്യുക",
                  "order_items എന്ന table. JSON-ഉം പറ്റും",
                ],
                ["User ഉണ്ടോ എന്ന് ആര് നോക്കും?", "നിങ്ങളുടെ കോഡ്", "Foreign key വഴി database"],
                [
                  "സാധാരണ രീതി?",
                  "ഒരുമിച്ച് വായിക്കുന്നതും ചെറുതായി നിൽക്കുന്നതും embed ചെയ്യുക",
                  "Normalized ആയി തുടങ്ങുക, പിന്നെ അളന്നുനോക്കിയത് മാത്രം copy ചെയ്യുക",
                ],
              ],
            },
            points: [
              "Embedding എപ്പോഴും copy അല്ല. Order-നുള്ളിലെ items ഒരിക്കൽ മാത്രമേ എഴുതിയിട്ടുള്ളൂ. പക്ഷേ ഓരോ order-ലും user-ന്റെ പേര് വെച്ചാൽ അത് copy ആണ്, MongoDB-യിലും.",
              "Copies മൂന്ന് പ്രശ്നങ്ങൾ ഉണ്ടാക്കും. Update: ഒരുപാട് rows മാറ്റണം. Insert: ആരെങ്കിലും order ചെയ്യുന്നതുവരെ ഒരു product save ചെയ്യാൻ പറ്റില്ല. Delete: അവസാനത്തെ order പോകുമ്പോൾ product-ഉം പോകും.",
            ],
          },
          {
            heading: "1NF, 2NF, 3NF: ഒരു sheet മൂന്ന് ചുവടിൽ നന്നാകുന്നു",
            body: "വൃത്തിയുള്ള schema-യിലേക്കുള്ള വഴിക്ക് പേരുകളുണ്ട്: first, second, third normal form. ഓരോന്നും ഒരു തരം പ്രശ്നം മാറ്റും. താഴെയുള്ള sample മുകളിൽ നിന്ന് താഴേക്ക് വായിക്കുക.\n\nഒരു row-യെ മറ്റെല്ലാ rows-ൽ നിന്നും വേർതിരിക്കുന്നതാണ് key. രണ്ടാമത്തെ ചുവടിൽ key-ക്ക് രണ്ട് ഭാഗമുണ്ട്: order-ഉം product-ഉം.\n\nദിവസേനയുള്ള ജോലിയിൽ ഇപ്പോൾ ഞാൻ 2NF ചെയ്യുന്നു എന്ന് ആരും പറയില്ല. ഇത് ആരുടെ വിവരമാണെന്ന് ചോദിച്ചാൽ മിക്കപ്പോഴും നിങ്ങൾ തനിയെ 3NF-ൽ എത്തും.",
            code: {
              language: "sql",
              title: "The same order, four times",
              code: `-- The first sheet. One cell holds a whole list.
-- order | customer | email        | items
-- 1     | Asha     | asha@mail.in | 2 x Lamp, 1 x Cup

-- 1NF: one value per cell. So each product gets its own row.
-- order | product | product_name | quantity | user | customer | email
-- 1     | 7       | Lamp         | 2        | 1    | Asha     | asha@mail.in
-- 1     | 8       | Cup          | 1        | 1    | Asha     | asha@mail.in

-- 2NF: the product name belongs to the product, the customer to the order.
-- order_items: order 1, product 7, quantity 2
--              order 1, product 8, quantity 1
-- products:    7 Lamp
--              8 Cup
-- orders:      1, user 1, Asha, asha@mail.in

-- 3NF: name and email belong to the user, not to the order.
-- orders:      1, user 1
-- users:       1, Asha, asha@mail.in`,
            },
            table: {
              columns: ["പേര്", "നിയമം, ലളിതമായി", "എന്ത് മാറ്റും"],
              rows: [
                [
                  "1NF",
                  "ഓരോ കള്ളിയിലും ഒരു value, lists ഇല്ല",
                  "വിളക്കുകൾ ശരിയായി തിരയാനോ എണ്ണാനോ പറ്റില്ലായിരുന്നു",
                ],
                [
                  "2NF",
                  "ഓരോ column-നും key മുഴുവനും വേണം, ഒരു ഭാഗം മാത്രം പോരാ",
                  "Lamp എന്ന പേര് ഓരോ order-ലും ആവർത്തിച്ചു",
                ],
                [
                  "3NF",
                  "ഓരോ column-ഉം key-യെ ആശ്രയിക്കണം, മറ്റൊരു സാധാരണ column-നെയല്ല",
                  "Email user-നെ ആശ്രയിക്കുന്നതായിരുന്നു, പക്ഷേ order-ൽ എഴുതി",
                ],
              ],
            },
          },
          {
            heading: "Denormalization: അളന്നുനോക്കിയ slow read-ന് ഒരു copy",
            body: "ഏറ്റവും കൂടുതൽ വിറ്റ 20 products ആദ്യ page-ൽ കാണിക്കണം. Normalized schema-യിൽ Postgres വിറ്റ items മുഴുവൻ വായിച്ച് കൂട്ടണം. കോഡ് എത്ര നല്ലതായാലും ഇത് വേഗമാകില്ല.\n\nഅതുകൊണ്ട് products-ൽ sold_count എന്ന column-ഉം അതിന് ഒരു index-ഉം ചേർക്കുന്നു. അപ്പോൾ ഉത്തരം അവിടെ റെഡിയാണ്. 15 ലക്ഷം വിറ്റ items വെച്ച് ഞങ്ങൾ രണ്ടും ടെസ്റ്റ് ചെയ്തു.\n\nഒരു സാധാരണ join-മായി താരതമ്യം ചെയ്യുക. 20 orders-ഉം customers-ന്റെ പേരും വേണമെങ്കിൽ Postgres index വഴി 20 users-നെ നോക്കും. അവിടെ ലാഭിക്കാൻ ഏതാണ്ട് ഒന്നുമില്ല.",
            table: {
              columns: ["ഞങ്ങളുടെ ടെസ്റ്റ്", "Normalized", "Copy ഉള്ളപ്പോൾ"],
              rows: [
                ["15 ലക്ഷം items-ൽ നിന്ന് കൂടുതൽ വിറ്റ 20", "ഏകദേശം 270 ms", "1 ms-ൽ താഴെ"],
                ["ഏറ്റവും പുതിയ 20 orders, പേരുകൾ സഹിതം", "1 ms-ൽ താഴെ", "1 ms-ൽ താഴെ"],
                [
                  "10,000 orders ഉള്ള ആശ പേര് മാറ്റുന്നു",
                  "1 row, ഏകദേശം 1 ms",
                  "10,001 rows, ഏകദേശം 60 ms",
                ],
              ],
            },
            points: [
              "ഒരുപാട് rows കൂട്ടേണ്ടിവരുന്നത് copy-ക്ക് നല്ല കാരണമാണ്. Index ഉള്ള കുറച്ച് rows-ന്റെ join അല്ല.",
              "ചെലവ് കുറഞ്ഞ കാര്യങ്ങൾ ആദ്യം നോക്കുക: ഇല്ലാത്ത ഒരു index, കുറച്ച് rows, അല്ലെങ്കിൽ ഒരു മിനിറ്റ് കഴിഞ്ഞാൽ മറക്കുന്ന cache.",
            ],
          },
          {
            heading: "Copies എങ്ങനെ ശരിയായി നിലനിർത്തും",
            body: "നിയമമില്ലാത്ത copy എന്നെങ്കിലും തെറ്റും. അതുകൊണ്ട് ചേർക്കുന്നതിന് മുൻപ് രണ്ട് കാര്യം തീരുമാനിക്കുക. ആര് അത് മാറ്റും? അതിന് എത്ര പഴക്കമാകാം?\n\nഏറ്റവും സുരക്ഷിതം ഒരേ transaction ആണ്. ഒന്നുകിൽ എല്ലാം ഒരുമിച്ച് save ആകും, അല്ലെങ്കിൽ ഒന്നും ആകില്ല, അങ്ങനെയുള്ള ഒരു കൂട്ടം മാറ്റങ്ങളാണ് transaction. അതുകൊണ്ട് വിൽപ്പനയും counter-ഉം തമ്മിൽ ഒരിക്കലും വ്യത്യാസം വരില്ല.\n\nഏത് തിരഞ്ഞെടുത്താലും copy-യെ യഥാർത്ഥ rows-മായി താരതമ്യം ചെയ്യുന്ന ഒരു പരിശോധന വെക്കുക. Sample-ൽ ഒരെണ്ണം കാണാം.",
            table: {
              columns: ["രീതി", "എങ്ങനെ", "Copy-ക്ക് എത്ര പഴക്കം വരാം?", "ശ്രദ്ധിക്കേണ്ടത്"],
              rows: [
                [
                  "ഒരേ transaction",
                  "നിങ്ങളുടെ കോഡ് രണ്ടും മാറ്റും",
                  "ഒട്ടും പഴകില്ല",
                  "കോഡിലെ എല്ലാ സ്ഥലത്തും ഇത് ചെയ്യണം",
                ],
                [
                  "Trigger",
                  "ഓരോ insert-ലും database ഒരു ചെറിയ function ഓടിക്കും",
                  "ഒട്ടും പഴകില്ല",
                  "അങ്ങനെയൊന്ന് ഉണ്ടെന്ന് മറന്നുപോകാൻ എളുപ്പമാണ്",
                ],
                [
                  "Background job",
                  "ഒരു പ്രോഗ്രാം പിന്നീട് copy പുതുക്കും",
                  "സെക്കൻഡുകൾ അല്ലെങ്കിൽ മിനിറ്റുകൾ",
                  "പരാജയപ്പെടാം, രണ്ടുതവണ ഓടാം",
                ],
                [
                  "Materialized view",
                  "ഒരു query-യുടെ ഫലം Postgres save ചെയ്യും",
                  "അവസാനത്തെ refresh-ന്റെ അത്ര",
                  "Refresh നിങ്ങൾ തന്നെ തുടങ്ങണം",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "Find counters that are wrong",
              code: `-- Every night: which counters do not agree with the real sales?
SELECT p.id, p.sold_count, COALESCE(SUM(i.quantity), 0) AS real_count
FROM products p
LEFT JOIN order_items i ON i.product_id = p.id
GROUP BY p.id
HAVING p.sold_count <> COALESCE(SUM(i.quantity), 0);`,
            },
            points: [
              "എണ്ണുന്നത് database ചെയ്യട്ടെ: sold_count = sold_count + 1. നിങ്ങളുടെ കോഡ് സംഖ്യ വായിച്ച് ഒന്ന് കൂട്ടി തിരിച്ചെഴുതിയാൽ, ഒരേ സമയം വാങ്ങുന്ന രണ്ടുപേർ ഒരാളായി എണ്ണപ്പെടാം.",
              "ഞങ്ങളുടെ ടെസ്റ്റിൽ 40 പേർ ഒരേ നിമിഷം വാങ്ങി, 30 എണ്ണമേ ഉണ്ടായിരുന്നുള്ളൂ. കൃത്യം 30 orders save ആയി, stock 0 ആയി, counter 30 കൂടി.",
              "സാധാരണ REFRESH MATERIALIZED VIEW തീരുന്നതുവരെ ആ view വായിക്കുന്ന എല്ലാവരെയും നിർത്തും. CONCURRENTLY ചേർത്താൽ അവർക്ക് വായന തുടരാം. അതിന് view-ന് ഒരു unique index വേണം.",
            ],
          },
          {
            heading: "തെറ്റല്ലാത്ത ഒരു copy, പിന്നെ JSON columns",
            body: "ആശ 500 രൂപയ്ക്ക് ഒരു വിളക്ക് വാങ്ങുന്നു. അടുത്ത മാസം വില 650. അവളുടെ പഴയ ബില്ലിൽ അപ്പോഴും 500 തന്നെ വേണം. അതുകൊണ്ട് order ചെയ്യുമ്പോൾ വില order_items-ൽ എഴുതുന്നു.\n\nകണ്ടാൽ copy ആണ്, പക്ഷേ ഇത് വേറൊരു വിവരമാണ്. products.price ഇന്നത്തെ വില. order_items.unit_price അന്ന് അവൾ കൊടുത്ത വില. പൂർത്തിയായ order-ന്റെ delivery address-ഉം ഇതുപോലെ തന്നെ.\n\nകാര്യങ്ങൾ ഒരുമിച്ച് വെക്കാനുള്ള മറ്റൊരു വഴിയാണ് JSON column. Postgres-ൽ ആ type-ന്റെ പേര് jsonb. ചെറിയ അധിക വിവരങ്ങൾക്ക് നല്ലത്, വളരുന്ന lists-ന് ചീത്ത.",
            table: {
              columns: ["എന്ത് save ചെയ്യണം", "JSON column വേണോ?", "എന്തുകൊണ്ട്"],
              rows: [
                [
                  "നിറം, size, watt: ഓരോ product-നും വേറെ",
                  "കുഴപ്പമില്ല",
                  "കുറച്ച് values, product-നൊപ്പം വായിക്കും",
                ],
                [
                  "Payment service തന്ന മറുപടി മുഴുവനും",
                  "കുഴപ്പമില്ല",
                  "വന്നതുപോലെ വെക്കും, അതിൽ അപൂർവ്വമായേ തിരയൂ",
                ],
                [
                  "ഒരു product-ന്റെ എല്ലാ reviews-ഉം",
                  "വേണ്ട, table",
                  "List വളരും, ഓരോ പുതിയ review-ഉം list മുഴുവൻ വീണ്ടും എഴുതിക്കും",
                ],
                [
                  "ഒരു order-നുള്ളിലെ product ids",
                  "വേണ്ട, table",
                  "Foreign key-ക്ക് JSON-നുള്ളിൽ നോക്കാൻ പറ്റില്ല, തെറ്റായ ids ആരും അറിയില്ല",
                ],
                [
                  "വില അല്ലെങ്കിൽ status",
                  "വേണ്ട, column",
                  "ഉറച്ച type, നിയമങ്ങൾ, വേഗമുള്ള തിരച്ചിൽ എന്നിവ വേണം",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "Extra facts in a JSON column",
              code: `-- Fine: small extra facts that are different for each kind of product.
ALTER TABLE products ADD COLUMN attributes jsonb NOT NULL DEFAULT '{}';

UPDATE products SET attributes = '{"color": "red", "watt": 40}' WHERE id = 7;

SELECT id, name FROM products WHERE attributes @> '{"color": "red"}';`,
            },
            points: [
              "ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരു product-ന്റെ 5,000 reviews ഒരൊറ്റ JSON list-ൽ ആയിരുന്നു. ഒന്നുകൂടി ചേർത്തപ്പോൾ Postgres ഏകദേശം 250 KB എഴുതി. സ്വന്തം table-ൽ ഒരു row ആയി ചേർത്തപ്പോൾ പുതിയ review-ന് ഏകദേശം 200 bytes മതിയായി.",
              "JSON-നുള്ളിലെ പേരുകൾ ആരും പരിശോധിക്കില്ല. ഒരു typing തെറ്റ് വന്നപ്പോൾ ഒരു product-ന് color-ഉം colour-ഉം ഉണ്ടായി, error വന്നില്ല.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ആദ്യത്തേത് പിന്നീട് മാറിയാലും പഴയ value അങ്ങനെതന്നെ നിൽക്കണോ?",
            ifYes:
              "ആ നിമിഷം തന്നെ copy ചെയ്യുക. കൊടുത്ത വില, tax rate, delivery address എന്നിവ ഇതിൽ പെടും.",
            ifNo: "വിവരം ഒരിടത്ത് വെച്ച് അതിലേക്ക് ചൂണ്ടുക.",
          },
          {
            question: "ശരിയായ index ഉണ്ടായിട്ടും പതുക്കെയായ ഒരു read അളന്നുനോക്കിയോ?",
            ifYes: "Copy ശരിയായേക്കാം. ഏറ്റവും ചെറുത് തിരഞ്ഞെടുക്കുക, ഉദാഹരണത്തിന് ഒരു counter.",
            ifNo: "Normalized ആയി തുടരുക. ആദ്യം query plan നോക്കുക.",
          },
          {
            question: "Copy-ക്ക് ഏതാനും മിനിറ്റ് പഴക്കമാകാമോ?",
            ifYes: "ഒരു job അല്ലെങ്കിൽ materialized view മതി, writes വേഗത്തിൽ തന്നെ നിൽക്കും.",
            ifNo: "യഥാർത്ഥ വിവരം മാറ്റുന്ന അതേ transaction-ൽ copy-യും മാറ്റുക.",
          },
          {
            question: "List അവസാനമില്ലാതെ വളരുമോ?",
            ifYes: "അതിന് സ്വന്തം table കൊടുക്കുക, ഓരോന്നിനും ഒരു row.",
            ifNo: "ചെറുതും വളരാത്തതുമായ അധിക വിവരങ്ങൾക്ക് JSON column മതി.",
          },
        ],
        howItWorks: [
          "ആപ്പിലെ കാര്യങ്ങൾ എഴുതുക: user, product, order. ഓരോന്നിനും ഒരു table.",
          "ഓരോ വിവരത്തെക്കുറിച്ചും ചോദിക്കുക: ഇത് ആരുടേതാണ്? അവിടെ വെക്കുക, ഒരിക്കൽ മാത്രം.",
          "Foreign keys കൊണ്ട് tables ബന്ധിപ്പിക്കുക.",
          "പഴയ value നിലനിർത്തേണ്ടത് മാത്രം ആദ്യമേ copy ചെയ്യുക, ഉദാഹരണത്തിന് കൊടുത്ത വില.",
          "അളക്കുക. ഒരു read പതുക്കെയാണെങ്കിൽ ആദ്യം index, പിന്നെ copy.",
          "ഓരോ copy-യും ആര് പുതുക്കുമെന്ന് എഴുതിവെക്കുക, തെറ്റുകൾ കണ്ടെത്താൻ ഒരു പരിശോധനയും ചേർക്കുക.",
        ],
        wordsToKnow: [
          { term: "Schema", plain: "Tables-ന്റെ പ്ലാൻ: ഏതൊക്കെ columns, ഏത് types, ഏതൊക്കെ ബന്ധങ്ങൾ." },
          { term: "Normalization", plain: "ഓരോ വിവരവും ഒരിടത്ത് മാത്രം സൂക്ഷിക്കുന്നത്." },
          {
            term: "Denormalization",
            plain: "വേഗത്തിൽ വായിക്കാൻ ഒരു വിവരത്തിന്റെ രണ്ടാമത്തെ copy, അറിഞ്ഞുകൊണ്ട്.",
          },
          {
            term: "Update anomaly",
            plain: "ഒരു copy മാറ്റി, മറ്റൊന്ന് മറന്നു. ഇപ്പോൾ രണ്ട് ഉത്തരങ്ങൾ.",
          },
          { term: "Primary key", plain: "ഒരൊറ്റ row-യെ കൃത്യമായി കാണിക്കുന്ന column, മിക്കപ്പോഴും id." },
          {
            term: "Foreign key",
            plain: "മറ്റൊരു table-ലെ row-ലേക്ക് ചൂണ്ടുന്ന column. അത് ഉണ്ടെന്ന് database ഉറപ്പാക്കും.",
          },
          {
            term: "3NF",
            plain: "Third normal form: ഓരോ column-ഉം ആ table-ന്റെ key-യെക്കുറിച്ചുള്ള വിവരം മാത്രം.",
          },
          {
            term: "Trigger",
            plain: "Database തനിയെ ഓടിക്കുന്ന ചെറിയ function, ഉദാഹരണത്തിന് ഓരോ insert-ലും.",
          },
          {
            term: "Materialized view",
            plain: "ഒരു query-യുടെ save ചെയ്ത ഫലം. Refresh ചെയ്യുന്നതുവരെ അത് മാറില്ല.",
          },
          {
            term: "Snapshot",
            plain:
              "ആ നിമിഷം എങ്ങനെയായിരുന്നു എന്ന് സൂക്ഷിക്കാൻ copy ചെയ്ത value, ഉദാഹരണത്തിന് കൊടുത്ത വില. Transactions-ന്റെ പാഠത്തിൽ ഇതേ വാക്കിന് ഒരു query കാണുന്ന അവസ്ഥ എന്നാണ് അർത്ഥം.",
          },
        ],
        realWork: [
          {
            situation: "പുതിയൊരു product-ന് നിങ്ങൾ tables design ചെയ്യുന്നു",
            notice: "ഒരാൾ പറയുന്നു: user-ന്റെ പേര് ഓരോ order-ലും വെക്കൂ, joins പതുക്കെയാണ്.",
            think: "അത് അളന്നതാണോ? പേര് user-ന്റെ വിവരമാണ്.",
            act: "ഒരു വർഷം കൊണ്ട് വരാവുന്ന അത്ര rows ടെസ്റ്റ് ഡാറ്റയായി നിറയ്ക്കുക. യഥാർത്ഥ സമയം കാണിക്കുന്ന EXPLAIN ANALYZE ചേർത്ത് query ഓടിക്കുക. ഏതാനും മില്ലിസെക്കൻഡ് മാത്രമാണെങ്കിൽ ഒന്നും copy ചെയ്യരുത്.",
          },
          {
            situation: "Dashboard ഓരോ മാസവും കൂടുതൽ പതുക്കെയാകുന്നു",
            notice: "ആരെങ്കിലും തുറക്കുമ്പോഴെല്ലാം അത് എല്ലാ orders-ഉം എണ്ണി കൂട്ടുന്നു.",
            think: "Rows കൂടുന്നതിനൊപ്പം ജോലിയും കൂടും. Index മാത്രം കൊണ്ട് അത് മാറില്ല.",
            act: "സമയം പോകുന്നത് കൂട്ടുന്നതിലാണെന്ന് EXPLAIN ANALYZE കൊണ്ട് ഉറപ്പാക്കുക. അഞ്ച് മിനിറ്റ് മുൻപത്തെ സംഖ്യകൾ മതിയെങ്കിൽ materialized view ഉപയോഗിച്ച് ഓരോ അഞ്ച് മിനിറ്റിലും CONCURRENTLY ചേർത്ത് refresh ചെയ്യുക.",
          },
          {
            situation: "ഒരു customer വിളിക്കുന്നു: എന്റെ പഴയ invoice-ൽ വേറെ വില കാണുന്നു",
            notice: "Invoice page വില എടുക്കുന്നത് products table-ൽ നിന്നാണ്.",
            think: "ഇന്നത്തെ വിലയും കൊടുത്ത വിലയും രണ്ട് വ്യത്യസ്ത വിവരങ്ങളാണ്.",
            act: "ഉറപ്പാക്കാൻ invoice payment record-മായി താരതമ്യം ചെയ്യുക. order_items-ൽ unit_price ചേർത്ത് order ഉണ്ടാക്കുമ്പോൾ നിറയ്ക്കുക. പഴയ orders-ന് വില payments-ൽ നിന്ന് എടുക്കുക, ഇന്നത്തെ list-ൽ നിന്നല്ല.",
          },
          {
            situation: "Product page-ൽ 120 reviews എന്ന്, പക്ഷേ list-ൽ 118 മാത്രം",
            notice: "Counter ഒരു copy ആണ്, അത് സത്യത്തിൽ നിന്ന് മാറിപ്പോയി.",
            think: "Counter മാറ്റാതെ reviews ചേർക്കുകയോ കളയുകയോ ചെയ്യുന്ന സ്ഥലം കോഡിൽ എവിടെയാണ്?",
            act: "Counter-നെ യഥാർത്ഥ rows-മായി താരതമ്യം ചെയ്യുന്ന query ഓടിക്കുക. ആ സ്ഥലം കണ്ടെത്തി രണ്ട് മാറ്റവും ഒരു transaction-ൽ ആക്കുക, പിന്നെ സംഖ്യകൾ ഒരിക്കൽ തിരുത്തുക, പരിശോധന തുടരുക.",
          },
          {
            situation: "Reviews list ഉള്ള ഒരു product document MongoDB-യിൽ നിന്ന് Postgres-ലേക്ക് മാറ്റുന്നു",
            notice: "എല്ലാം കൂടി ഒരു jsonb column-ൽ ഇടുന്നതാണ് എളുപ്പമെന്ന് തോന്നും.",
            think: "List വളരുമോ? അതിൽ തിരയുമോ? അത് users-ലേക്ക് ചൂണ്ടുന്നുണ്ടോ?",
            act: "ഏറ്റവും നീളമുള്ള lists-ൽ എത്ര എണ്ണം ഉണ്ടെന്ന് എണ്ണുക. വളരുന്ന lists-ന് സ്വന്തം table കൊടുക്കുക. Product-ന്റെ കുറച്ച് അധിക വിവരങ്ങൾ JSON-ൽ നിൽക്കട്ടെ.",
          },
          {
            situation: "20 rows ഉള്ള ഒരു page പതുക്കെയാണ്, team columns copy ചെയ്യാൻ ആഗ്രഹിക്കുന്നു",
            notice: "ഒരു page-ന് 21 queries എന്ന് log കാണിക്കുന്നു.",
            think: "പ്രശ്നം join അല്ല. കോഡ് ഓരോ row-നും വേറെ വേറെ ചോദിക്കുന്നു.",
            act: "ഒരു request-ന് എത്ര queries എന്ന് എണ്ണുക. JOIN ഉള്ള ഒരൊറ്റ query എഴുതുക. ഇതിനായി schema മാറ്റരുത്.",
          },
        ],
        realWorldUse:
          "നിങ്ങൾ ഉപയോഗിക്കുന്ന ഒരു online shop ചിന്തിക്കുക, ഉദാഹരണത്തിന് Amazon. Account-ൽ ഫോൺ നമ്പർ ഒരിക്കൽ മാറ്റിയാൽ അടുത്ത order അത് ഉപയോഗിക്കും. അത് ഒരിടത്തുള്ള വിവരമാണ്.\n\nഇനി കഴിഞ്ഞ വർഷത്തെ ഒരു order തുറക്കുക. വിലയും address-ഉം പിന്നീട് മാറിയെങ്കിലും പഴയതാണ് കാണിക്കുന്നത്. ഇവ അറിഞ്ഞുകൊണ്ടുള്ള copies ആണ്.\n\nProduct-ന് താഴെ ratings-ന്റെ എണ്ണം കാണാം. Amazon അത് എങ്ങനെ സൂക്ഷിക്കുന്നു എന്ന് ഞങ്ങൾക്കറിയില്ല. നിങ്ങളുടെ സ്വന്തം ആപ്പിൽ ഓരോ സന്ദർശകനും വേണ്ടി ലക്ഷക്കണക്കിന് rows എണ്ണില്ല. ആ സംഖ്യ റെഡിയാക്കി വെക്കും.",
        whenToUse:
          "Normalized ആയി തുടങ്ങുക. മിക്കവാറും എല്ലാ പുതിയ ആപ്പിനും അത് ശരിയാണ്.\n\nപതുക്കെയായ ഒരു read അളന്നു, index മതിയായില്ല, copy എങ്ങനെ ശരിയായി നിൽക്കുമെന്ന് അറിയാം. അപ്പോൾ മാത്രം copy ചേർക്കുക.\n\nപഴയ value തന്നെയാണ് സത്യമെങ്കിൽ ആദ്യ ദിവസം മുതൽ copy ചെയ്യുക, ഉദാഹരണത്തിന് customer കൊടുത്ത വില.",
        complexityOrCost:
          "Normalized: ഒരു മാറ്റത്തിന് ഒരു row, വായിക്കാൻ joins വേണം. Index ഉണ്ടെങ്കിൽ ഒരു screen-നുള്ള join-ന് ചെലവ് കുറവാണ്. ഞങ്ങളുടേതിന് 1 ms-ൽ താഴെ മതിയായി.\n\nDenormalized: വായന വേഗമാകും, പക്ഷേ ഓരോ write-നും ജോലി കൂടും. ഞങ്ങളുടെ ടെസ്റ്റിൽ കൂടുതൽ വിറ്റവയുടെ list 270 ms-ൽ നിന്ന് 1 ms-ൽ താഴെയായി. അതിന്റെ വില ഓരോ വിൽപ്പനയിലും ഒരു update കൂടി.",
        commonTrap:
          "Joins പതുക്കെയാണെന്ന് കേട്ട് അളക്കാതെ copies ഉണ്ടാക്കുന്നത്.\n\nCopies-ന് എല്ലാ ദിവസവും ചെലവുണ്ട്: ആ വിവരം മാറ്റുന്ന ഓരോ സ്ഥലവും എല്ലാ copies-ഉം ഓർക്കണം.",
        edgeCases: [
          "മറന്നുപോയ copy: ഓരോ comment-ലും user-ന്റെ പേരും save ചെയ്തിട്ടുണ്ട്. രവി പേര് മാറ്റുന്നു, പക്ഷേ പഴയ comments-ൽ പഴയ പേര് തന്നെ. പരിഹാരം: user_id മാത്രം save ചെയ്ത് join ചെയ്യുക. പഴയ പേര് നിൽക്കണമെന്നുണ്ടെങ്കിൽ അത് കോഡിൽ എഴുതുക, പിന്നീട് ആരും തിരുത്താതിരിക്കാൻ.",
          "മാറുന്ന ബില്ല്: invoice വില വായിക്കുന്നത് products-ൽ നിന്നാണ്. വില മാറിയാൽ കഴിഞ്ഞ വർഷത്തെ invoice-ൽ പുതിയ total കാണും. പരിഹാരം: order ഉണ്ടാക്കുമ്പോൾ വില order_items-ൽ copy ചെയ്യുക.",
          "അവസാനമില്ലാത്ത list: ഒരു room-ലെ എല്ലാ chat messages-ഉം ഒരു JSON column-ൽ. ഓരോ പുതിയ message-ഉം list മുഴുവൻ വീണ്ടും എഴുതിക്കും, രണ്ടുപേർ ഒരേ സമയം എഴുതിയാൽ ഒന്ന് മാഞ്ഞുപോകാം. പരിഹാരം: ഓരോ message-നും ഒരു row.",
          "പകുതി നിന്ന മാറ്റം: order save ആയി, counter മാറ്റുന്നതിന് മുൻപ് ആപ്പ് crash ആയി. പരിഹാരം: രണ്ടിനും കൂടി ഒരു transaction.",
        ],
        seniorEdgeCases: [
          "ഒരു counter, ഒരുപാട് buyers: ഒരേ വിളക്കിന്റെ ഓരോ വിൽപ്പനയും ഒരേ row മാറ്റണം, അതുകൊണ്ട് buyers പരസ്പരം കാത്തിരിക്കും. ആ transaction ചെറുതാക്കുക, അതിനുള്ളിൽ മറ്റൊരു service-നെ വിളിക്കരുത്. എന്നിട്ടും പതുക്കെയാണെങ്കിൽ ഓരോ വിൽപ്പനയും ഒരു row ആയി save ചെയ്യുക, ഏതാനും സെക്കൻഡ് കൂടുമ്പോൾ ഒരു job അവ കൂട്ടട്ടെ.",
          "Triggers-ഉം വലിയ imports-ഉം: row trigger ഓരോ row-നും ഒരിക്കൽ ഓടും. പത്തുലക്ഷം items import ചെയ്താൽ function-ഉം പത്തുലക്ഷം തവണ ഓടും. അത്തരം ജോലിക്ക് ഒരു statement-ന് ഒരിക്കൽ ഓടുന്ന trigger ഉപയോഗിക്കുക, അല്ലെങ്കിൽ അവസാനം വീണ്ടും എണ്ണുക.",
          "Refresh-ഉം locks-ഉം: Postgres 18-ൽ സാധാരണ refresh view-ൽ ഏറ്റവും ശക്തമായ lock എടുക്കും, SELECT പോലും കാത്തിരിക്കും. CONCURRENTLY ആണെങ്കിൽ വായന തുടരാം, പക്ഷേ ഒരു സമയം ഒരു refresh മാത്രം, എല്ലാ rows-ഉം ഉൾപ്പെടുന്ന ഒരു unique index-ഉം വേണം.",
          "Postgres-ൽ foreign key സ്വന്തം column-ന് index ഉണ്ടാക്കില്ല. orders.user_id-ന് index ഇല്ലെങ്കിൽ, ഒരു user-നെ delete ചെയ്യുമ്പോൾ ആ ബന്ധം പരിശോധിക്കാൻ database എല്ലാ orders-ഉം വായിക്കും.",
        ],
        interview: {
          howItIsAsked: [
            "Normalization എന്താണ്, എന്തിന് ചെയ്യുന്നു?",
            "1NF, 2NF, 3NF ഒരു ഉദാഹരണത്തോടെ വിശദീകരിക്കാമോ?",
            "എപ്പോഴാണ് denormalize ചെയ്യുക?",
            "Denormalized counter എങ്ങനെ ശരിയായി നിലനിർത്തും?",
            "വില product-ൽ ഉണ്ടല്ലോ, പിന്നെ എന്തിന് order-ലും വെക്കുന്നു?",
            "JSON column എപ്പോഴാണ് നല്ലത്?",
          ],
          qa: [
            {
              question: "Normalization എന്താണ്, ഏത് പ്രശ്നമാണ് അത് പരിഹരിക്കുന്നത്?",
              sampleAnswer:
                "ഓരോ വിവരവും ഒരിടത്ത് സൂക്ഷിക്കും, മറ്റ് tables foreign key കൊണ്ട് അതിലേക്ക് ചൂണ്ടും. User email മാറ്റിയാൽ ഞാൻ ഒരു row മാത്രം മാറ്റും.\n\nഅതില്ലെങ്കിൽ ഒരേ വിവരം പല rows-ൽ ഉണ്ടാകും. ഒരു copy മാറ്റി മറ്റൊന്ന് മറക്കും, ഡാറ്റ പരസ്പരം ചേരാതാകും. അതാണ് update anomaly.",
            },
            {
              question: "1NF, 2NF, 3NF സ്വന്തം വാക്കുകളിൽ പറയാമോ?",
              sampleAnswer:
                "1NF: ഓരോ കള്ളിയിലും ഒരു value, lists ഇല്ല. 2NF: key-ക്ക് order, product എന്നിങ്ങനെ രണ്ട് ഭാഗമുണ്ടെങ്കിൽ ഓരോ column-നും രണ്ടും വേണം. Product-ന്റെ പേരിന് product മാത്രം മതി, അതുകൊണ്ട് അത് products table-ലേക്ക് പോകും.\n\n3NF: ഒരു column-ഉം മറ്റൊരു സാധാരണ column-നെ ആശ്രയിക്കരുത്. Order-ൽ user_id-യും email-ഉം ഉണ്ടെങ്കിൽ email ആശ്രയിക്കുന്നത് user-നെയാണ്. അതുകൊണ്ട് അത് users-ലേക്ക് പോകും.",
            },
            {
              question: "എപ്പോഴാണ് denormalize ചെയ്യുക?",
              sampleAnswer:
                "കൂടെക്കൂടെ വരുന്ന ഒരു read പതുക്കെയാണെന്ന് അളന്നു, index മതിയാകുന്നില്ല, അപ്പോൾ. ഓരോ സന്ദർശകനും വേണ്ടി ഒരുപാട് rows കൂട്ടേണ്ടിവരുന്നത് ഒരു സാധാരണ ഉദാഹരണമാണ്. ഒരു counter അല്ലെങ്കിൽ materialized view ചേർക്കും, tables മുഴുവൻ copy ചെയ്യില്ല.\n\nകുറച്ച് rows-ന്റെ join ഒഴിവാക്കാൻ ഞാൻ അത് ചെയ്യില്ല. ഞങ്ങളുടെ ടെസ്റ്റിൽ അത്തരം join-ന് ഒരു മില്ലിസെക്കൻഡിൽ താഴെ മതിയായി.",
            },
            {
              question: "sold_count പോലൊരു counter എങ്ങനെ ശരിയായി നിലനിർത്തും?",
              sampleAnswer:
                "വിൽപ്പനയുടെ അതേ transaction-ൽ sold_count = sold_count + quantity എന്ന് മാറ്റും. അപ്പോൾ രണ്ടും save ആകും അല്ലെങ്കിൽ ഒന്നും ആകില്ല, ഒരേ സമയം വാങ്ങുന്ന രണ്ടുപേരും എണ്ണപ്പെടും.\n\nസംഖ്യയ്ക്ക് അല്പം പഴക്കമാകാമെങ്കിൽ ഒരു job പിന്നീട് കൂട്ടിയാൽ മതി. രണ്ടായാലും counter-നെ യഥാർത്ഥ rows-മായി താരതമ്യം ചെയ്യുന്ന പരിശോധന പതിവായി ഓടിക്കും.",
            },
            {
              question: "വില എന്തിന് order_items-ൽ? അത് copy അല്ലേ?",
              sampleAnswer:
                "അത് വേറൊരു വിവരമാണ്. Product-ൽ ഇന്നത്തെ വില. Order item-ൽ കൊടുത്ത വില. Product-മായി join ചെയ്താൽ ഓരോ പുതിയ വിലയിലും പഴയ invoices മാറും.\n\nNormal forms-നും അത് ചേരും, കാരണം കൊടുത്ത വില ഈ order-നെയും ഈ product-നെയും ഒരുമിച്ചാണ് ആശ്രയിക്കുന്നത്.",
            },
            {
              question: "Postgres-ൽ JSON column എപ്പോഴാണ് ഉപയോഗിക്കുക?",
              sampleAnswer:
                "ഓരോ row-ലും വ്യത്യസ്തമായ, അതിനൊപ്പം വായിക്കുന്ന ചെറിയ അധിക വിവരങ്ങൾക്ക്. ഉദാഹരണത്തിന് വിളക്കിന്റെ watt, ഷർട്ടിന്റെ size.\n\nവളരുന്ന lists-നും മറ്റ് tables-ലേക്കുള്ള ബന്ധങ്ങൾക്കും വേണ്ട. JSON-നുള്ളിലെ id foreign key-ക്ക് പരിശോധിക്കാൻ പറ്റില്ല, ഓരോ മാറ്റവും value മുഴുവൻ വീണ്ടും എഴുതിക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "Counter ശരിയായി നിലനിർത്തുക",
          prompt:
            "രണ്ടുപേർ ഒരേ നിമിഷം ഒരേ വിളക്ക് വാങ്ങുന്നു. രണ്ട് വിൽപ്പനയും എണ്ണുന്ന വരി ഏതാണ്? $1 എണ്ണം, $2 product.",
          codeBefore: `UPDATE products
SET `,
          codeAfter: `
WHERE id = $2;`,
          options: [
            {
              label: "sold_count = $1",
              isCorrect: false,
              feedback: "ഇത് പഴയ സംഖ്യ കളയും. 2 എണ്ണം വിറ്റാൽ counter 2 ആകും.",
            },
            {
              label: "sold_count = sold_count + $1",
              isCorrect: true,
              feedback:
                "ശരിക്കും അവിടെയുള്ള സംഖ്യയോടാണ് database കൂട്ടുന്നത്. രണ്ടാമത്തെയാൾ ഒരു നിമിഷം കാത്തിരുന്ന് പുതിയ value-യോട് കൂട്ടും.",
            },
            {
              label: "sold_count = (SELECT COUNT(*) FROM orders)",
              isCorrect: false,
              feedback: "ഇത് shop-ലെ എല്ലാ orders-ഉം എണ്ണും, ഈ product വിറ്റ എണ്ണമല്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു customer email മാറ്റുന്നു. ഒരു page-ൽ പുതിയത്, മറ്റൊന്നിൽ പഴയത്.",
            choices: ["Update anomaly", "Missing index", "Too many connections"],
            answer: "Update anomaly",
            why: "Email രണ്ടിടത്ത് ഉണ്ടായിരുന്നു, ഒരിടത്ത് മാത്രം മാറ്റി.",
          },
          {
            scenario: "കഴിഞ്ഞ വർഷത്തെ invoice-ൽ അന്ന് കൊടുത്ത വില തന്നെ കാണണം.",
            choices: ["Join to the price of today", "Copy the price into the order", "Use a cache"],
            answer: "Copy the price into the order",
            why: "കൊടുത്ത വില സ്വന്തമായൊരു വിവരമാണ്. അത് പിന്നീട് മാറരുത്.",
          },
          {
            scenario: "ഒരു page 20 orders-ഉം users-ന്റെ പേരും കാണിക്കുന്നു. Index ഉണ്ട്, 2 ms മതി.",
            choices: ["Copy the names", "Use a materialized view", "Leave it as it is"],
            answer: "Leave it as it is",
            why: "ലാഭിക്കാൻ ഒന്നുമില്ല, copy വെച്ചാൽ അത് ശരിയാക്കി വെക്കേണ്ടിവരും.",
          },
          {
            scenario: "ഒരു report 5 കോടി rows കൂട്ടുന്നു. ഇന്നലെ രാത്രിയിലെ സംഖ്യകൾ മതി.",
            choices: ["Materialized view", "Trigger on every insert", "One big JSON column"],
            answer: "Materialized view",
            why: "ഫലം ഒരിക്കൽ save ചെയ്യും, പല തവണ വായിക്കും. ഏതാനും മണിക്കൂർ പഴക്കം കുഴപ്പമില്ല.",
          },
          {
            scenario: "ഓരോ തരം product-നും വേറെ അധിക വിവരങ്ങൾ: watt, size, material.",
            choices: [
              "One table for each colour",
              "A small JSON column",
              "A list in a text column",
            ],
            answer: "A small JSON column",
            why: "വിവരങ്ങൾ കുറവാണ്, വ്യത്യസ്തമാണ്, product-നൊപ്പമാണ് വായിക്കുന്നത്.",
          },
          {
            scenario: "items എന്ന column-ൽ ഈ text ഉണ്ട്: 2 x Lamp, 1 x Cup.",
            choices: ["It breaks 3NF only", "It is fine", "It breaks 1NF"],
            answer: "It breaks 1NF",
            why: "ഒരു കള്ളിയിൽ ഒരു list. ഓരോ product-നും സ്വന്തം row വേണം.",
          },
        ],
        quiz: {
          question:
            "Invoice page orders-നെ products-മായി join ചെയ്ത് products.price കാണിക്കുന്നു. വിളക്കിന് അന്ന് 500, ഇപ്പോൾ 650. ആശയുടെ പഴയ invoice-ൽ എന്ത് കാണും?",
          options: [
            {
              label: "500, കാരണം അവൾ കൊടുത്തത് 500 ആണ്",
              isCorrect: false,
              feedback: "അവൾ എത്ര കൊടുത്തു എന്ന് page-ന് അറിയില്ല. അത് ഇന്നത്തെ വിലയാണ് വായിക്കുന്നത്.",
            },
            {
              label: "Error, കാരണം വില മാറി",
              isCorrect: false,
              feedback: "Error വരില്ല. അതുകൊണ്ടാണ് ഈ തെറ്റ് വളരെ വൈകി കണ്ടെത്തുന്നത്.",
            },
            {
              label: "650, അത് തെറ്റാണ്",
              isCorrect: true,
              feedback: "ശരി. Order ചെയ്യുമ്പോൾ തന്നെ കൊടുത്ത വില order_items-ൽ save ചെയ്യണം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "One fact, one place, and when a copy is right",
    goal: "See how copies go wrong, how one place cures it, and which two kinds of copies are still worth keeping.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "norm-copies",
        label: "1 · Many copies",
        badge: "What goes wrong with copies?",
        caption:
          "Asha's email is written on each of her orders. She changes it, but one order is forgotten. Now the database has two answers.",
        mlCaption:
          "ആശയുടെ email അവളുടെ ഓരോ order-ലും എഴുതിയിട്ടുണ്ട്. അവൾ അത് മാറ്റുന്നു, ഒരു order മറന്നുപോകുന്നു. ഇപ്പോൾ database-ൽ രണ്ട് ഉത്തരം.",
        durationMs: 11000,
        predict: {
          prompt:
            "Suppose the email is stored only in the users table. How many rows must change for a new email?",
          options: [
            {
              label: "One for each order",
              isCorrect: false,
              feedback: "The orders no longer hold the email. Press Next.",
            },
            {
              label: "One",
              isCorrect: true,
              feedback: "The orders only point to the user.",
            },
          ],
        },
      },
      {
        sceneId: "norm-split",
        label: "2 · One place",
        badge: "How do we cure it?",
        caption:
          "The email is now stored once, in users. Each order only holds the number of the user. One change, and every order is right.",
        mlCaption:
          "ഇപ്പോൾ email users-ൽ ഒരിക്കൽ മാത്രം. ഓരോ order-ലും user-ന്റെ നമ്പർ മാത്രം. ഒരു മാറ്റം മതി, എല്ലാ orders-ഉം ശരിയാകും.",
        durationMs: 11000,
      },
      {
        sceneId: "norm-join-cost",
        label: "3 · The price of joining",
        badge: "Is reading slower now?",
        caption:
          "Finding 20 users for 20 orders takes under 1 ms. But adding up 1.5 million sold items for each visitor took about 270 ms.",
        mlCaption:
          "20 orders-ന്റെ 20 users-നെ കണ്ടെത്താൻ 1 ms-ൽ താഴെ മതി. പക്ഷേ ഓരോ സന്ദർശകനും വേണ്ടി 15 ലക്ഷം items കൂട്ടാൻ ഏകദേശം 270 ms എടുത്തു.",
        durationMs: 11000,
        predict: {
          prompt: "The best-seller list is slow because of the adding up. What helps most?",
          options: [
            {
              label: "Keep the sum ready on each product",
              isCorrect: true,
              feedback: "Then nothing has to be added up while the visitor waits.",
            },
            {
              label: "Copy the user's email onto each order",
              isCorrect: false,
              feedback: "The email has nothing to do with this list. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "norm-denormalize",
        label: "4 · A copy on purpose",
        badge: "When is a copy worth it?",
        caption:
          "Each product now has a sold_count. One transaction saves the sale and changes the count. Reading the list takes under 1 ms.",
        mlCaption:
          "ഇപ്പോൾ ഓരോ product-നും ഒരു sold_count ഉണ്ട്. ഒരൊറ്റ transaction വിൽപ്പന save ചെയ്യും, എണ്ണവും മാറ്റും. List വായിക്കാൻ 1 ms-ൽ താഴെ.",
        durationMs: 11000,
        predict: {
          prompt: "Asha paid 500 for a lamp. Today it costs 650. What must her old order show?",
          options: [
            {
              label: "650, the price in products",
              isCorrect: false,
              feedback: "She did not pay that. Press Next.",
            },
            {
              label: "500, the price she paid",
              isCorrect: true,
              feedback: "So the order needs its own price.",
            },
          ],
        },
      },
      {
        sceneId: "norm-snapshot",
        label: "5 · The price paid",
        badge: "Is every copy a risk?",
        caption:
          "The order saves the price on the day of the sale. The product may cost 650 today, but the old order still says 500.",
        mlCaption:
          "വിറ്റ ദിവസത്തെ വില order save ചെയ്യുന്നു. ഇന്ന് product-ന് 650 ആകാം, പക്ഷേ പഴയ order-ൽ അപ്പോഴും 500 തന്നെ.",
        durationMs: 11000,
      },
    ],
  },
};
