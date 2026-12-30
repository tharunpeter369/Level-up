import type { StudyCard } from "@skillforge/shared";

export const SQL_FLUENCY_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
  title: "SQL fluency: joins, CTEs & windows",
  category: "Type: Asking a database for exactly the data you need",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "file-systems-page-cache-system-calls",
      label: "File systems, page cache & syscalls",
    },
  ],
  oneLiner:
    "SQL is the language you use to ask a database such as Postgres for data. You describe the result you want. The database finds the rows, connects them and adds them up, right where the data is. Your app gets a small finished answer and not a million rows.",
  analogy:
    "A small online shop keeps its records in a record room. A table is a cupboard full of paper folders, and one row is one folder. The database is the clerk, the only person who works in there.\n\nYou do not walk in and search. You give the clerk a note: for each customer, the sum of all paid orders, please. The clerk comes back with one sheet of paper. That note is SQL.\n\nNow imagine the other way: all folders are carried to your office, and you add up the numbers yourself. That is what an app does when it loads every row and loops over them in JavaScript.",
  whenToUse:
    "Use SQL for everything that is about finding, connecting, counting and sorting rows. The database is good at it, and less data has to travel.\n\nLeave the rest in your app: formatting a date, building the page, calling another service.\n\nDo not press everything into one giant query. If nobody can read it any more, two clear queries are better.",
  complexityOrCost:
    "Every query costs one trip to the database and back. The number of trips often matters more than the query itself.\n\nIn our test, 101 small queries took about 40 ms, although the database was on the same computer. One query with a join brought the same data in about 2 ms. Over a real network, every trip costs more.",
  commonTrap:
    "Writing a LEFT JOIN and then filtering the right table in WHERE.\n\nUsers without orders should stay in the list. But WHERE o.status = 'paid' throws them out again, because they have no status. Put this condition into ON.",
  guide: {
    whatIsIt:
      "Postgres is a program of its own. It often runs on another computer than your app. Your tables are files on the SSD of that computer, and the parts used most are also in its RAM.\n\nYour Node.js app sends a text over the network, for example: SELECT name FROM users WHERE id = 1. Postgres reads it, finds the rows and sends back the result. Your app never touches the files.\n\nSQL says what you want, not how to get it. There is no loop in it. Postgres decides by itself which way is the fastest.\n\nIn MongoDB, one order is often one document with everything inside. In SQL, each kind of thing has its own table, and the tables are connected by numbers. An order does not contain the name of the customer. It contains user_id, the id of a row in users. So you often need two tables for one answer.",
    whyItMatters:
      "Why not load the rows and use JavaScript? Because of the way they must travel. In our test, we added up one million orders, one sum for each status. Loading all of them into Node.js and using a loop took about 0.5 seconds. Postgres did it in about 0.05 seconds and sent three rows.\n\nWhy learn it well? Wrong SQL often gives no error. It gives a number that looks fine. A report shows too much money, or some customers are missing, and nobody notices for weeks.\n\nThis lesson shows the five tools you need most, and for each one the place where it goes wrong.",
    analogyTable: {
      columns: ["In the record room", "In Postgres", "What it does"],
      rows: [
        ["A cupboard", "Table", "Holds one kind of thing, for example all orders"],
        ["One folder", "Row", "One order, one user"],
        ["A field on the folder", "Column", "One fact, such as the total"],
        ["The clerk", "The database", "The only one who touches the folders"],
        ["Your note to the clerk", "SQL query", "Says what you want to know"],
        ["The sheet you get back", "Result", "Rows again, but only the ones you asked for"],
        ["A field with nothing written in it", "NULL", "We do not know this value"],
      ],
    },
    sections: [
      {
        heading: "Joins: put two tables side by side",
        body: "Our shop has three users: Asha (1), Ravi (2) and Meera (3). Meera has not ordered anything yet. The table below shows all orders. As you see, an order knows only a number, not a name. Number 101 is the oldest order, 104 the newest.\n\nA join puts each order next to the user with the same number. You write the rule after ON: o.user_id = u.id. The letters o and u are short names for the two tables.\n\nJOIN alone keeps only pairs. Meera has no order, so she is not in the result. LEFT JOIN keeps every row of the left table, here users. Where nothing fits, it fills in NULL, the sign for: no value.",
        table: {
          columns: ["orders.id", "user_id", "status", "total"],
          rows: [
            ["101", "1", "paid", "500"],
            ["102", "2", "paid", "1200"],
            ["103", "1", "cancelled", "300"],
            ["104", "1", "paid", "200"],
          ],
        },
        code: {
          language: "sql",
          title: "Every user, with orders if there are any",
          code: `SELECT u.name, o.id, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
ORDER BY u.id, o.id;

-- Asha  | 101  |  500
-- Asha  | 103  |  300
-- Asha  | 104  |  200
-- Ravi  | 102  | 1200
-- Meera | NULL | NULL   (with JOIN, this line is missing)`,
        },
        points: [
          "ON or WHERE: you want all users and the number of their paid orders. With AND o.status = 'paid' inside ON, Meera stays, with 0. With the same condition in WHERE, she disappears, because NULL is not 'paid'.",
          "One row can become many: Asha is in the result three times, because she has three orders. That is correct. But if you now add up something from the users table, you count it three times.",
          "In MongoDB: $lookup works like a LEFT JOIN. It puts all matching orders into an array inside the user. SQL gives you one row for each pair.",
        ],
      },
      {
        heading: "GROUP BY: one line per pile, and WHERE vs HAVING",
        body: "How much has each user paid? The clerk puts the folders into piles, one pile per user, and writes one line for each pile. That is GROUP BY. The single orders are gone after that. Only the lines for the piles are left.\n\nTwo words throw things away, at two different times. WHERE looks at single rows, before the piles are made. HAVING looks at finished piles, for example at their sum.",
        table: {
          columns: ["Step", "What happens", "In our shop", "In MongoDB"],
          rows: [
            [
              "WHERE",
              "Single rows are thrown away",
              "3 of 4 orders are paid",
              "$match before $group",
            ],
            ["GROUP BY", "Piles are made and added up", "Asha 700, Ravi 1200", "$group"],
            [
              "HAVING",
              "Whole piles are thrown away",
              "Only Ravi is over 1000",
              "$match after $group",
            ],
          ],
        },
        code: {
          language: "sql",
          title: "Users who have paid more than 1000",
          code: `SELECT user_id, count(*) AS orders, sum(total) AS spent
FROM orders
WHERE status = 'paid'       -- first: only paid orders
GROUP BY user_id            -- then: one pile per user
HAVING sum(total) > 1000;   -- last: only big piles

-- 2 | 1 | 1200`,
        },
        points: [
          "What may stand in SELECT: only the columns you group by, and calculations such as sum or count. If you also ask for status, Postgres answers with an error. A pile can contain several statuses, so which one should it show?",
          "count(*) counts rows. count(o.id) counts only rows in which o.id has a value. After a LEFT JOIN, Meera has one row with NULL in it: count(*) says 1, count(o.id) says 0.",
          "Use WHERE whenever you can. What is thrown away early does not have to be added up.",
        ],
      },
      {
        heading: "Subqueries and CTEs: one step after the other",
        body: "Sometimes you need an answer before you can ask the real question. Which orders are above the average? First you need the average. You can write a small query in brackets inside the big one. This is a subquery.\n\nWith two or three steps, brackets inside brackets are hard to read. Then you give each step a name with WITH. This is called a CTE (common table expression). You read it from top to bottom, like variables in JavaScript.",
        code: {
          language: "sql",
          title: "A subquery, and then a CTE",
          code: `-- Subquery: the average is 550, so only order 102 is above it.
SELECT id, total FROM orders
WHERE total > (SELECT avg(total) FROM orders);

-- CTE: step 1 has the name paid. Step 2 uses it like a table.
WITH paid AS (
  SELECT user_id, sum(total) AS spent
  FROM orders
  WHERE status = 'paid'
  GROUP BY user_id
)
SELECT u.name, coalesce(p.spent, 0) AS spent
FROM users u
LEFT JOIN paid p ON p.user_id = u.id
ORDER BY spent DESC;

-- Ravi 1200, Asha 700, Meera 0`,
        },
        points: [
          "coalesce(a, b) means: take a, and if it is NULL, take b. Meera gets 0 and not an empty field.",
          "Is there at least one? For this question, use EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id). It can stop at the first order, and no user appears twice. The 1 has no meaning: EXISTS only asks if there is a row.",
          "A CTE is there for people, not for speed. If it is used once, Postgres normally builds it into the main query. In MongoDB, the steps of a pipeline have the same role.",
        ],
      },
      {
        heading: "Window functions: calculate, but keep every row",
        body: "You want to see each order, and next to it the sum of all orders of this user so far. GROUP BY cannot do that, because it throws the single orders away.\n\nA window function leaves all rows where they are and adds a column. For each row, it looks at the related rows around it, as if through a window. You know it by the word OVER.\n\nPARTITION BY user_id means: look only at rows of the same user. ORDER BY inside the brackets says in which order to count. In the table below, running is the sum so far, and n counts from the newest order.",
        table: {
          columns: ["order", "total", "running", "n"],
          rows: [
            ["101 · Asha", "500", "500", "3"],
            ["103 · Asha", "300", "800", "2"],
            ["104 · Asha", "200", "1000", "1"],
            ["102 · Ravi", "1200", "1200", "1"],
          ],
        },
        code: {
          language: "sql",
          title: "A running total, and the newest order of each user",
          code: `WITH numbered AS (
  SELECT id, user_id, total,
    sum(total) OVER (PARTITION BY user_id ORDER BY created_at, id) AS running,
    row_number() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
  FROM orders
)
SELECT id, user_id, total
FROM numbered
WHERE n = 1;   -- the newest order of each user: 104 and 102`,
        },
        points: [
          "Why the CTE? Window functions are calculated after WHERE, so WHERE cannot use them. Give the numbers in one step, and filter in the next.",
          "Equal places: three players have 95, 95 and 90 points. ROW_NUMBER gives 1, 2, 3. RANK gives 1, 1, 3. DENSE_RANK gives 1, 1, 2.",
          "The row before: lag(total) OVER (...) gives you the value of the previous row. So you can compare each order with the one before it.",
          "In MongoDB, the same idea is called $setWindowFields.",
        ],
      },
      {
        heading: "NULL: the answer is unknown",
        body: "NULL is not zero and not an empty text. It means: we do not know. Meera has not given an email address, so her email is NULL.\n\nIs an unknown address different from asha@example.com? Nobody can say. In SQL, <> means: not equal. You may also write !=. But a comparison with NULL is not true and not false. It is unknown. WHERE keeps only rows for which the answer is true, and so the row disappears without any error.",
        table: {
          columns: ["You write", "You expect", "What you get", "Write this"],
          rows: [
            ["email = NULL", "Users without an email", "No row at all", "email IS NULL"],
            [
              "email <> 'asha@example.com'",
              "Ravi and Meera",
              "Only Ravi",
              "email IS DISTINCT FROM 'asha@example.com'",
            ],
            ["count(email)", "3 users", "2", "count(*)"],
            ["sum(total), but there are no rows", "0", "NULL", "coalesce(sum(total), 0)"],
            [
              "id NOT IN (SELECT user_id FROM orders)",
              "Users without orders",
              "No row at all, if one user_id is NULL",
              "NOT EXISTS (...)",
            ],
          ],
        },
        code: {
          language: "sql",
          title: "Users who have never ordered",
          code: `SELECT u.name
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.user_id = u.id
);

-- Meera, also if some orders have no user_id`,
        },
        points: [
          "Why NOT IN breaks: suppose the shop also allows orders without an account, with user_id NULL. For Meera, Postgres asks: is 3 different from 1, from 2 and from unknown? The last answer is unknown, so the whole answer is unknown. This is true for every user, and the list is empty.",
          "MongoDB is different here: { email: { $ne: 'asha@example.com' } } also finds documents without an email. SQL does not.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Do you still need to see the single rows in the result?",
        ifYes: "Use a window function. It adds a column and keeps all rows.",
        ifNo: "Use GROUP BY. You get one line per group.",
      },
      {
        question: "Is your filter about a single row, such as status = 'paid'?",
        ifYes: "WHERE. It works before the groups are made.",
        ifNo: "If it is about a sum or a count of a group, use HAVING.",
      },
      {
        question: "Should rows without a partner stay in the result?",
        ifYes: "LEFT JOIN, and conditions for the right table go into ON.",
        ifNo: "A normal JOIN is enough.",
      },
      {
        question: "Can this column be NULL?",
        ifYes: "Check every comparison, every count and every NOT IN that uses it.",
        ifNo: "Say so in the table with NOT NULL. Then nobody has to think about it again.",
      },
    ],
    howItWorks: [
      "FROM and JOIN: the rows of the tables are put together.",
      "WHERE: single rows that do not fit are thrown away.",
      "GROUP BY: the rest is put into groups, and sums and counts are made.",
      "HAVING: groups that do not fit are thrown away.",
      "Window functions: a rank or a running sum is added to each row.",
      "ORDER BY and LIMIT: the result is sorted and cut. Without ORDER BY, the order is not promised.",
    ],
    wordsToKnow: [
      { term: "Query", plain: "A question to the database, written in SQL." },
      {
        term: "JOIN",
        plain: "Puts rows of two tables side by side. Rows without a partner are left out.",
      },
      {
        term: "LEFT JOIN",
        plain: "Like JOIN, but every row of the left table stays, with NULL where nothing fits.",
      },
      { term: "GROUP BY", plain: "Makes groups of rows and gives one line for each group." },
      { term: "HAVING", plain: "A filter for whole groups, after they have been added up." },
      { term: "Subquery", plain: "A small query in brackets inside a bigger one." },
      { term: "CTE", plain: "A step of a query with its own name, written with WITH." },
      {
        term: "Window function",
        plain: "Calculates over related rows but keeps every row. You know it by OVER.",
      },
      { term: "PARTITION BY", plain: "Says which rows belong together for a window function." },
      { term: "NULL", plain: "No value: we do not know it. It is not 0 and not empty text." },
    ],
    realWork: [
      {
        situation: "A page shows 100 users with their orders, and it is slow",
        notice: "On your computer it is fine. In the real system, it takes a second.",
        think:
          "One query for the list, and then one more inside the loop for each user. This is called N+1.",
        act: "Count the queries of one page view in the log. If the number grows with the list, use one join, or ask once with WHERE user_id = ANY($1) and a list of ids. If it is always two or three queries, leave it.",
      },
      {
        situation: "Someone adds product names to the sales report, and the sales go up",
        notice: "Yesterday 2,200, today 2,700. Nobody has bought anything.",
        think:
          "Order 101 has two products. After the join it is there twice, and its total is added twice.",
        act: "Compare with SELECT sum(total) FROM orders without any join. Then add up each table in its own CTE first, and join the finished sums.",
      },
      {
        situation: "The customer list should show the newest order of each customer",
        notice: "GROUP BY gives you the newest date, but not the id and the total of that order.",
        think: "You need whole rows, one per group. That is a job for a window function.",
        act: "First check how many rows the result should have: one per customer. Then use row_number() and keep n = 1. For a single customer, ORDER BY created_at DESC LIMIT 1 is enough.",
      },
      {
        situation: "A report should show all customers, but the new ones are missing",
        notice: "There are 3 users in the table and only 2 in the report. There is no error.",
        think:
          "A condition on the right table stands in WHERE, and it throws out all rows with NULL.",
        act: "Count the rows before and after each join. Move the condition into ON. If you really want only customers with orders, write JOIN, so that everybody can see it.",
      },
      {
        situation: "You want to write to all users who have never ordered",
        notice: "The query worked for months. Since last week, it finds nobody.",
        think:
          "Orders without an account were added. Now user_id can be NULL, and NOT IN finds nothing.",
        act: "Check with SELECT count(*) FROM orders WHERE user_id IS NULL. Then use NOT EXISTS. For a fixed list such as status NOT IN ('paid', 'cancelled'), NOT IN is fine, as long as status itself is never NULL.",
      },
      {
        situation: "A small server crashes when somebody opens the yearly report",
        notice: "The memory of Node.js goes up and up, and then the process is gone.",
        think: "The code loads every order of the year, only to add them up.",
        act: "Log result.rows.length. If you load thousands of rows to show ten numbers, let the database add them up. If you really need every row, for an export, read them in parts.",
      },
    ],
    realWorldUse:
      "Take the page you are using now. SkillForge shows a list of topics, and for each one your progress. The topics are in one table. Your progress is in another, and a row appears there only after you have started a topic.\n\nWith a normal JOIN, all topics you have not started would be missing. So the query uses topics LEFT JOIN user_topic_progress. The condition with your user id stands in ON, not in WHERE. If the status is NULL, the app shows: not started.\n\nThe progress of each module comes from one GROUP BY query. It counts two columns: count(items.id) is the number of all points, and count(checks.item_id) counts only the points you have ticked, because the others are NULL.\n\nSo one trip to the database replaces one query per topic.",
    edgeCases: [
      "Two orders in the same second: you want the newest order and sort only by created_at. Two orders have the same time, so sometimes you get one and sometimes the other. Fix: add a second column that is never equal, such as id.",
      "The number that is a text: count(*) comes back from the pg library in Node.js as '4', not 4. So '4' + 1 becomes '41'. Postgres can count further than a JavaScript number is exact, so pg is careful. The same happens with sum(total). Fix: write count(*)::int when the number stays small (:: changes the type), or use Number(...).",
      "Half is zero: SELECT 1 / 2 gives 0, because both are whole numbers. A report shows 0 percent. Fix: write 1 / 2.0, or multiply by 100.0 first.",
      "The order that was never promised: without ORDER BY, the rows often come in the order in which you put them in. One day, after an update, they do not. Fix: if the order matters, always write ORDER BY.",
    ],
    seniorEdgeCases: [
      "Running total with equal dates: sum(total) OVER (ORDER BY day) treats rows with the same day as one step, so all of them show the same sum. If you want it to grow row by row, add ROWS UNBOUNDED PRECEDING, or sort by a second, unique column.",
      "NOT IN can also be slow: for NOT EXISTS, Postgres can use a special fast join. For NOT IN with a subquery, it often cannot. With 100,000 users and one million orders, the estimated cost in our test was about 40,000 times higher.",
      "CTEs in old versions: before Postgres 12, each CTE was always calculated completely first, even if you needed one row of it. Now this happens mainly if the CTE is used more than once, changes data, or you write AS MATERIALIZED.",
      "GROUP BY with the primary key: if you group by users.id, you may also select users.name without grouping by it. Postgres knows that one id has only one name. This works only with the primary key.",
    ],
    codeExample: {
      language: "sql",
      title: "Each user, the sum of paid orders, and the newest order",
      code: `WITH paid AS (              -- step 1: one sum per user
  SELECT user_id, sum(total) AS spent
  FROM orders
  WHERE status = 'paid'
  GROUP BY user_id
),
numbered AS (               -- step 2: number the orders, newest first
  SELECT id, user_id,
    row_number() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
  FROM orders
)
SELECT u.name, coalesce(paid.spent, 0) AS spent, numbered.id AS newest_order
FROM users u
LEFT JOIN paid ON paid.user_id = u.id
LEFT JOIN numbered ON numbered.user_id = u.id AND numbered.n = 1
ORDER BY spent DESC;

-- Ravi  | 1200 | 102
-- Asha  |  700 | 104
-- Meera |    0 | NULL`,
    },
    fadedCode: {
      title: "All users, and how many paid orders each one has",
      prompt: "Meera has no orders. She should stay in the list, with 0. Which line is missing?",
      codeBefore: `SELECT u.name, count(o.id) AS paid_orders
FROM users u
`,
      codeAfter: `
GROUP BY u.id
ORDER BY u.id;`,
      options: [
        {
          label: "LEFT JOIN orders o ON o.user_id = u.id WHERE o.status = 'paid'",
          isCorrect: false,
          feedback: "Meera has no order, so her status is NULL. WHERE throws her out again.",
        },
        {
          label: "LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid'",
          isCorrect: true,
          feedback:
            "The condition decides only which orders fit. Every user stays, and count(o.id) gives Meera 0.",
        },
        {
          label: "JOIN orders o ON o.user_id = u.id AND o.status = 'paid'",
          isCorrect: false,
          feedback: "A normal JOIN keeps only pairs. Meera has no partner and is missing.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Show every order, and next to it the sum of all orders of this user so far.",
        choices: ["GROUP BY user_id", "HAVING", "A window function"],
        answer: "A window function",
        why: "GROUP BY would leave one line per user. Here every order must stay visible.",
      },
      {
        scenario: "Show only products that were sold more than 50 times.",
        choices: ["HAVING", "WHERE", "LEFT JOIN"],
        answer: "HAVING",
        why: "The number 50 is about a finished group. WHERE works before the groups exist.",
      },
      {
        scenario: "Find users who never ordered. In some orders, user_id is NULL.",
        choices: ["NOT IN", "NOT EXISTS", "count(*)"],
        answer: "NOT EXISTS",
        why: "One NULL is enough, and NOT IN finds nobody. NOT EXISTS has no problem with it.",
      },
      {
        scenario:
          "After a join with the products of each order, the sum of orders.total is too high.",
        choices: [
          "The database is broken",
          "Some totals are NULL",
          "Orders with several products are counted several times",
        ],
        answer: "Orders with several products are counted several times",
        why: "One order with two products becomes two rows. Add up first, and join after that.",
      },
      {
        scenario: "The list needs all products, also those that nobody has bought.",
        choices: ["LEFT JOIN from products", "JOIN", "A subquery with avg"],
        answer: "LEFT JOIN from products",
        why: "A normal JOIN leaves out products without a partner.",
      },
      {
        scenario: "A query has three levels of brackets, and nobody in the team can read it.",
        choices: ["Load all rows into Node.js", "Use CTEs with good names", "Add more RAM"],
        answer: "Use CTEs with good names",
        why: "WITH gives each step a name, and you can read the query from top to bottom.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between INNER JOIN and LEFT JOIN?",
        "WHERE or HAVING: when do you use which?",
        "How do you find the newest order of each customer?",
        "What is a CTE, and is it faster than a subquery?",
        "What is the difference between RANK, DENSE_RANK and ROW_NUMBER?",
        "Why can NOT IN return nothing?",
      ],
      qa: [
        {
          question: "What is the difference between JOIN and LEFT JOIN? What can go wrong?",
          sampleAnswer:
            "JOIN gives me only pairs. LEFT JOIN keeps every row of the left table and fills in NULL where there is no partner.\n\nTwo things go wrong often. A filter on the right table in WHERE throws the rows with NULL out again, so I put it into ON. And if one row has many partners, it appears many times. If I then add up a column from the one side, the sum is too high. So I add up first and join after that.",
        },
        {
          question: "What is the difference between WHERE and HAVING?",
          sampleAnswer:
            "WHERE filters single rows, before GROUP BY. HAVING filters groups, after the sums and counts have been made. So status = 'paid' belongs into WHERE, and sum(total) > 1000 belongs into HAVING.\n\nIf both are possible, I take WHERE. Then fewer rows must be grouped, and the database can use an index for it.",
        },
        {
          question: "When do you use a CTE and when a subquery?",
          sampleAnswer:
            "For one small value, such as an average, I use a subquery in brackets. When there are several steps, I use CTEs, because each step has a name and I can test it alone.\n\nIt is mostly about reading, not about speed. Since version 12, Postgres builds a CTE that is used once into the main query. With MATERIALIZED, I can ask it to calculate the step separately.",
        },
        {
          question: "How do you get the newest order of each customer?",
          sampleAnswer:
            "With a window function. I number the orders of each customer with row_number, partitioned by user_id and sorted by created_at from new to old. In the next step I keep only number 1. I need a second step because WHERE runs before window functions.\n\nI also sort by id, so that the result is always the same when two orders have the same time. In Postgres, DISTINCT ON is a shorter way.",
        },
        {
          question: "What must you know about NULL?",
          sampleAnswer:
            "NULL means unknown. A comparison with it is not true and not false, so WHERE drops the row. I use IS NULL and IS DISTINCT FROM.\n\ncount of a column skips NULLs, count(*) does not. And NOT IN with a subquery returns nothing if there is one NULL in the list, so I use NOT EXISTS. The best help is NOT NULL on every column that must have a value.",
        },
      ],
    },
    quiz: {
      question:
        "You join users LEFT JOIN orders and group by user. Meera has no orders. What does count(*) show for her?",
      options: [
        {
          label: "0",
          isCorrect: false,
          feedback: "That is what count(o.id) shows, because it skips NULL.",
        },
        {
          label: "1",
          isCorrect: true,
          feedback: "Right. LEFT JOIN keeps one row for her, with NULLs, and count(*) counts rows.",
        },
        {
          label: "She is not in the result",
          isCorrect: false,
          feedback: "That would happen with a normal JOIN. LEFT JOIN keeps her.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: വേണ്ട ഡാറ്റ മാത്രം database-നോട് ചോദിക്കുന്നത്",
        oneLiner:
          "Postgres പോലുള്ള database-നോട് ഡാറ്റ ചോദിക്കാനുള്ള ഭാഷയാണ് SQL. നിങ്ങൾക്ക് എന്ത് ഫലം വേണമെന്ന് മാത്രം പറയുക. Rows കണ്ടെത്തുന്നതും ബന്ധിപ്പിക്കുന്നതും കൂട്ടുന്നതും database ആണ്, അതും ഡാറ്റ ഇരിക്കുന്നിടത്ത് തന്നെ. ആപ്പിന് കിട്ടുന്നത് പത്തുലക്ഷം rows അല്ല, തയ്യാറായ ഒരു ചെറിയ ഉത്തരം.",
        whatIsIt:
          "Postgres സ്വന്തമായി ഓടുന്ന ഒരു പ്രോഗ്രാമാണ്. പലപ്പോഴും നിങ്ങളുടെ ആപ്പ് ഓടുന്ന കമ്പ്യൂട്ടറിലല്ല, വേറൊന്നിലായിരിക്കും. Tables ആ കമ്പ്യൂട്ടറിന്റെ SSD-യിലെ ഫയലുകളാണ്, കൂടുതൽ ഉപയോഗിക്കുന്ന ഭാഗങ്ങൾ RAM-ലും ഉണ്ടാകും.\n\nനിങ്ങളുടെ Node.js ആപ്പ് network വഴി ഒരു text അയക്കും, ഉദാഹരണത്തിന്: SELECT name FROM users WHERE id = 1. Postgres അത് വായിച്ച് rows കണ്ടെത്തി ഫലം തിരിച്ചയക്കും. ആപ്പ് ഒരിക്കലും ആ ഫയലുകൾ തൊടുന്നില്ല.\n\nഎന്ത് വേണമെന്നാണ് SQL പറയുന്നത്, എങ്ങനെ എടുക്കണമെന്നല്ല. അതിൽ loop ഇല്ല. ഏത് വഴിയാണ് ഏറ്റവും വേഗമെന്ന് Postgres സ്വയം തീരുമാനിക്കും.\n\nMongoDB-യിൽ ഒരു order പലപ്പോഴും എല്ലാം ഉള്ളിലുള്ള ഒരു document ആണ്. SQL-ൽ ഓരോ തരം കാര്യത്തിനും സ്വന്തം table ഉണ്ട്, നമ്പറുകൾ വഴിയാണ് tables ബന്ധിപ്പിക്കുന്നത്. Order-ൽ customer-ന്റെ പേരില്ല. ഉള്ളത് user_id ആണ്, അതായത് users-ലെ ഒരു row-യുടെ id. അതുകൊണ്ട് ഒരു ഉത്തരത്തിന് പലപ്പോഴും രണ്ട് tables വേണം.",
        whyItMatters:
          "Rows എല്ലാം എടുത്ത് JavaScript-ൽ ചെയ്താൽ പോരേ? പ്രശ്നം അവ സഞ്ചരിക്കേണ്ട വഴിയാണ്. ഞങ്ങളുടെ ടെസ്റ്റിൽ പത്തുലക്ഷം orders കൂട്ടിനോക്കി, ഓരോ status-നും ഒരു തുക. എല്ലാം Node.js-ലേക്ക് എടുത്ത് loop ഓടിച്ചപ്പോൾ ഏകദേശം 0.5 സെക്കൻഡ്. Postgres അത് ഏകദേശം 0.05 സെക്കൻഡിൽ ചെയ്തു, അയച്ചത് മൂന്ന് rows മാത്രം.\n\nഎന്തിന് നന്നായി പഠിക്കണം? തെറ്റായ SQL പലപ്പോഴും error തരില്ല. ശരിയെന്ന് തോന്നുന്ന ഒരു സംഖ്യ തരും. Report-ൽ കൂടുതൽ പണം കാണിക്കും, അല്ലെങ്കിൽ ചില customers കാണില്ല, ആഴ്ചകളോളം ആരും അറിയില്ല.\n\nഏറ്റവും ആവശ്യമുള്ള അഞ്ച് ഉപകരണങ്ങളാണ് ഈ പാഠത്തിൽ. ഓരോന്നും എവിടെയാണ് തെറ്റുന്നതെന്നും കാണാം.",
        analogy:
          "ഒരു ചെറിയ online shop അതിന്റെ രേഖകൾ ഒരു record room-ൽ സൂക്ഷിക്കുന്നു. കടലാസ് folders നിറഞ്ഞ ഒരു അലമാരയാണ് table, ഒരു folder ആണ് ഒരു row. Database ആണ് അവിടത്തെ ക്ലാർക്ക്. അവിടെ ജോലി ചെയ്യുന്ന ഒരേയൊരാൾ.\n\nനിങ്ങൾ അകത്ത് കയറി തിരയില്ല. ക്ലാർക്കിന് ഒരു കുറിപ്പ് കൊടുക്കും: ഓരോ customer-ഉം പണമടച്ച orders-ന്റെ ആകെ തുക വേണം. ക്ലാർക്ക് ഒരൊറ്റ കടലാസുമായി തിരികെ വരും. ആ കുറിപ്പാണ് SQL.\n\nഇനി മറ്റേ വഴി നോക്കൂ: എല്ലാ folders-ഉം നിങ്ങളുടെ ഓഫീസിലേക്ക് ചുമന്നുകൊണ്ടുവരുന്നു, നിങ്ങൾ ഇരുന്ന് കൂട്ടുന്നു. എല്ലാ rows-ഉം എടുത്ത് JavaScript-ൽ loop ഓടിക്കുന്ന ആപ്പ് ചെയ്യുന്നത് ഇതാണ്.",
        analogyTable: {
          columns: ["Record room-ൽ", "Postgres-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു അലമാര", "Table", "ഒരു തരം കാര്യം സൂക്ഷിക്കും, ഉദാഹരണത്തിന് എല്ലാ orders-ഉം"],
            ["ഒരു folder", "Row", "ഒരു order, ഒരു user"],
            ["Folder-ലെ ഒരു കോളം", "Column", "ഒരു വിവരം, ഉദാഹരണത്തിന് total"],
            ["ക്ലാർക്ക്", "Database", "Folders തൊടുന്ന ഒരേയൊരാൾ"],
            ["ക്ലാർക്കിനുള്ള കുറിപ്പ്", "SQL query", "എന്താണ് അറിയേണ്ടതെന്ന് പറയും"],
            ["തിരികെ കിട്ടുന്ന കടലാസ്", "Result", "ഇതും rows തന്നെ, പക്ഷേ ചോദിച്ചവ മാത്രം"],
            ["ഒന്നും എഴുതാത്ത ഒരു കോളം", "NULL", "ഈ വില നമുക്കറിയില്ല"],
          ],
        },
        sections: [
          {
            heading: "Joins: രണ്ട് tables അടുത്തടുത്ത് വെക്കുക",
            body: "നമ്മുടെ കടയിൽ മൂന്ന് users ഉണ്ട്: Asha (1), Ravi (2), Meera (3). Meera ഇതുവരെ ഒന്നും order ചെയ്തിട്ടില്ല. താഴെയുള്ള പട്ടികയിൽ എല്ലാ orders-ഉം കാണാം. ഒരു order-ന് അറിയാവുന്നത് user-ന്റെ നമ്പർ മാത്രമാണ്, പേരല്ല. ഏറ്റവും പഴയ order 101, ഏറ്റവും പുതിയത് 104.\n\nJoin ഓരോ order-നെയും അതേ നമ്പറുള്ള user-ന്റെ അടുത്ത് വെക്കും. നിയമം ON-ന് ശേഷം എഴുതും: o.user_id = u.id. o, u എന്നിവ രണ്ട് tables-ന്റെയും ചുരുക്കപ്പേരുകളാണ്.\n\nJOIN മാത്രം എഴുതിയാൽ ജോടികൾ മാത്രമേ കിട്ടൂ. Meera-യ്ക്ക് order ഇല്ല, അതുകൊണ്ട് ഫലത്തിൽ അവളില്ല. LEFT JOIN ഇടതുവശത്തെ table-ലെ (ഇവിടെ users) എല്ലാ rows-ഉം നിലനിർത്തും. ചേരുന്നത് ഒന്നുമില്ലെങ്കിൽ NULL ഇടും, അതായത് വിലയില്ല എന്ന അടയാളം.",
            table: {
              columns: ["orders.id", "user_id", "status", "total"],
              rows: [
                ["101", "1", "paid", "500"],
                ["102", "2", "paid", "1200"],
                ["103", "1", "cancelled", "300"],
                ["104", "1", "paid", "200"],
              ],
            },
            code: {
              language: "sql",
              title: "Every user, with orders if there are any",
              code: `SELECT u.name, o.id, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
ORDER BY u.id, o.id;

-- Asha  | 101  |  500
-- Asha  | 103  |  300
-- Asha  | 104  |  200
-- Ravi  | 102  | 1200
-- Meera | NULL | NULL   (with JOIN, this line is missing)`,
            },

            points: [
              "ON അല്ലെങ്കിൽ WHERE: എല്ലാ users-ഉം അവർ പണമടച്ച orders-ന്റെ എണ്ണവും വേണം. AND o.status = 'paid' എന്നത് ON-ൽ ആണെങ്കിൽ Meera 0 എന്ന എണ്ണത്തോടെ ഉണ്ടാകും. അതേ നിബന്ധന WHERE-ൽ ഇട്ടാൽ അവൾ പോകും, കാരണം NULL എന്നത് 'paid' അല്ല.",
              "ഒരു row പലതാകാം: Asha ഫലത്തിൽ മൂന്ന് തവണയുണ്ട്, കാരണം അവൾക്ക് മൂന്ന് orders ഉണ്ട്. അത് ശരിയാണ്. പക്ഷേ ഇപ്പോൾ users table-ലെ എന്തെങ്കിലും കൂട്ടിയാൽ അത് മൂന്ന് തവണ എണ്ണും.",
              "MongoDB-യിൽ: $lookup ഒരു LEFT JOIN പോലെയാണ്. ചേരുന്ന orders എല്ലാം user-നുള്ളിൽ ഒരു array ആയി വെക്കും. SQL ഓരോ ജോടിക്കും ഒരു row തരും.",
            ],
          },
          {
            heading: "GROUP BY: ഓരോ കൂട്ടത്തിനും ഒരു വരി, പിന്നെ WHERE vs HAVING",
            body: "ഓരോ user-ഉം എത്ര പണമടച്ചു? ക്ലാർക്ക് folders കൂട്ടങ്ങളാക്കും, ഓരോ user-നും ഒരു കൂട്ടം. എന്നിട്ട് ഓരോ കൂട്ടത്തിനും ഒരു വരി എഴുതും. അതാണ് GROUP BY. അതുകഴിഞ്ഞാൽ ഒറ്റയൊറ്റ orders ഇല്ല. കൂട്ടങ്ങളുടെ വരികൾ മാത്രം.\n\nരണ്ട് വാക്കുകൾ ചിലത് ഒഴിവാക്കും, രണ്ട് വ്യത്യസ്ത സമയത്ത്. WHERE നോക്കുന്നത് ഒറ്റ rows-നെയാണ്, കൂട്ടങ്ങൾ ഉണ്ടാക്കുന്നതിന് മുൻപ്. HAVING നോക്കുന്നത് പൂർത്തിയായ കൂട്ടങ്ങളെയാണ്, ഉദാഹരണത്തിന് അവയുടെ ആകെ തുക.",
            table: {
              columns: ["ഘട്ടം", "എന്ത് നടക്കുന്നു", "നമ്മുടെ കടയിൽ", "MongoDB-യിൽ"],
              rows: [
                ["WHERE", "ഒറ്റ rows ഒഴിവാക്കും", "4 orders-ൽ 3 എണ്ണം paid", "$group-ന് മുൻപ് $match"],
                ["GROUP BY", "കൂട്ടങ്ങളാക്കി കൂട്ടും", "Asha 700, Ravi 1200", "$group"],
                [
                  "HAVING",
                  "കൂട്ടം മുഴുവനായി ഒഴിവാക്കും",
                  "1000-ൽ കൂടുതൽ Ravi മാത്രം",
                  "$group-ന് ശേഷം $match",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "Users who have paid more than 1000",
              code: `SELECT user_id, count(*) AS orders, sum(total) AS spent
FROM orders
WHERE status = 'paid'       -- first: only paid orders
GROUP BY user_id            -- then: one pile per user
HAVING sum(total) > 1000;   -- last: only big piles

-- 2 | 1 | 1200`,
            },

            points: [
              "SELECT-ൽ എന്തൊക്കെ ആകാം: group ചെയ്യുന്ന columns-ഉം sum, count പോലുള്ള കണക്കുകളും മാത്രം. Status കൂടി ചോദിച്ചാൽ Postgres error തരും. ഒരു കൂട്ടത്തിൽ പല status ഉണ്ടാകാം, അതിൽ ഏത് കാണിക്കും?",
              "count(*) എണ്ണുന്നത് rows ആണ്. count(o.id) എണ്ണുന്നത് o.id-ക്ക് വിലയുള്ള rows മാത്രം. LEFT JOIN കഴിഞ്ഞാൽ Meera-യ്ക്ക് NULL ഉള്ള ഒരു row ഉണ്ട്: count(*) 1 എന്ന് പറയും, count(o.id) 0 എന്നും.",
              "പറ്റുമ്പോഴെല്ലാം WHERE ഉപയോഗിക്കുക. നേരത്തെ ഒഴിവാക്കിയത് പിന്നെ കൂട്ടേണ്ടതില്ല.",
            ],
          },
          {
            heading: "Subqueries, CTEs: ഒന്നിനുശേഷം മറ്റൊന്ന്",
            body: "ചിലപ്പോൾ ശരിക്കുള്ള ചോദ്യത്തിന് മുൻപ് മറ്റൊരു ഉത്തരം വേണം. ശരാശരിയേക്കാൾ വലിയ orders ഏതൊക്കെ? ആദ്യം ശരാശരി അറിയണം. വലിയ query-ക്കുള്ളിൽ brackets-ൽ ഒരു ചെറിയ query എഴുതാം. ഇതാണ് subquery.\n\nരണ്ടോ മൂന്നോ ഘട്ടങ്ങളായാൽ brackets-നുള്ളിൽ brackets വായിക്കാൻ പ്രയാസമാണ്. അപ്പോൾ WITH ഉപയോഗിച്ച് ഓരോ ഘട്ടത്തിനും ഒരു പേരിടും. ഇതിന് CTE (common table expression) എന്ന് പറയും. JavaScript-ലെ variables പോലെ മുകളിൽ നിന്ന് താഴേക്ക് വായിക്കാം.",
            code: {
              language: "sql",
              title: "A subquery, and then a CTE",
              code: `-- Subquery: the average is 550, so only order 102 is above it.
SELECT id, total FROM orders
WHERE total > (SELECT avg(total) FROM orders);

-- CTE: step 1 has the name paid. Step 2 uses it like a table.
WITH paid AS (
  SELECT user_id, sum(total) AS spent
  FROM orders
  WHERE status = 'paid'
  GROUP BY user_id
)
SELECT u.name, coalesce(p.spent, 0) AS spent
FROM users u
LEFT JOIN paid p ON p.user_id = u.id
ORDER BY spent DESC;

-- Ravi 1200, Asha 700, Meera 0`,
            },

            points: [
              "coalesce(a, b) എന്നാൽ: a എടുക്കുക, അത് NULL ആണെങ്കിൽ b എടുക്കുക. അതുകൊണ്ട് Meera-യ്ക്ക് ശൂന്യമായ ഒന്നല്ല, 0 കിട്ടും.",
              "ഒരെണ്ണമെങ്കിലും ഉണ്ടോ? ഈ ചോദ്യത്തിന് EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id) ഉപയോഗിക്കുക. ആദ്യത്തെ order കണ്ടാൽ നിർത്താം, ഒരു user-ഉം രണ്ടുതവണ വരില്ല. ആ 1-ന് അർത്ഥമൊന്നുമില്ല: ഒരു row ഉണ്ടോ എന്ന് മാത്രമാണ് EXISTS ചോദിക്കുന്നത്.",
              "CTE മനുഷ്യർക്ക് വേണ്ടിയാണ്, വേഗത്തിന് വേണ്ടിയല്ല. ഒരു തവണ മാത്രം ഉപയോഗിക്കുന്നുണ്ടെങ്കിൽ Postgres അത് സാധാരണ പ്രധാന query-യിൽ ചേർക്കും. MongoDB-യിൽ pipeline-ലെ ഘട്ടങ്ങൾക്കും ഇതേ റോളാണ്.",
            ],
          },
          {
            heading: "Window functions: കണക്കാക്കാം, പക്ഷേ എല്ലാ rows-ഉം നിലനിൽക്കും",
            body: "ഓരോ order-ഉം കാണണം, അതിനടുത്ത് ഈ user-ന്റെ ഇതുവരെയുള്ള orders-ന്റെ ആകെ തുകയും. GROUP BY-ക്ക് അത് പറ്റില്ല, കാരണം അത് ഒറ്റയൊറ്റ orders കളയും.\n\nWindow function എല്ലാ rows-ഉം അവിടെത്തന്നെ വെച്ച് ഒരു column കൂടി ചേർക്കും. ഓരോ row-നും വേണ്ടി അത് ബന്ധപ്പെട്ട മറ്റ് rows നോക്കും, ഒരു ജനലിലൂടെ നോക്കുന്നത് പോലെ. OVER എന്ന വാക്ക് കണ്ടാൽ അതാണെന്ന് മനസ്സിലാക്കാം.\n\nPARTITION BY user_id എന്നാൽ: അതേ user-ന്റെ rows മാത്രം നോക്കുക. Brackets-നുള്ളിലെ ORDER BY ഏത് ക്രമത്തിൽ എണ്ണണമെന്ന് പറയും. താഴെയുള്ള പട്ടികയിൽ running ഇതുവരെയുള്ള തുകയാണ്, n ഏറ്റവും പുതിയ order-ൽ നിന്ന് എണ്ണുന്നു.",
            table: {
              columns: ["order", "total", "running", "n"],
              rows: [
                ["101 · Asha", "500", "500", "3"],
                ["103 · Asha", "300", "800", "2"],
                ["104 · Asha", "200", "1000", "1"],
                ["102 · Ravi", "1200", "1200", "1"],
              ],
            },
            code: {
              language: "sql",
              title: "A running total, and the newest order of each user",
              code: `WITH numbered AS (
  SELECT id, user_id, total,
    sum(total) OVER (PARTITION BY user_id ORDER BY created_at, id) AS running,
    row_number() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
  FROM orders
)
SELECT id, user_id, total
FROM numbered
WHERE n = 1;   -- the newest order of each user: 104 and 102`,
            },

            points: [
              "എന്തിനാണ് CTE? Window functions കണക്കാക്കുന്നത് WHERE കഴിഞ്ഞാണ്, അതുകൊണ്ട് WHERE-ൽ അവ ഉപയോഗിക്കാൻ പറ്റില്ല. ഒരു ഘട്ടത്തിൽ നമ്പറിടുക, അടുത്തതിൽ filter ചെയ്യുക.",
              "ഒരേ സ്ഥാനം: മൂന്ന് കളിക്കാർക്ക് 95, 95, 90 points. ROW_NUMBER തരുന്നത് 1, 2, 3. RANK തരുന്നത് 1, 1, 3. DENSE_RANK തരുന്നത് 1, 1, 2.",
              "തൊട്ടുമുൻപത്തെ row: lag(total) OVER (...) മുൻപത്തെ row-യുടെ വില തരും. അങ്ങനെ ഓരോ order-നെയും അതിന് മുൻപത്തേതുമായി താരതമ്യം ചെയ്യാം.",
              "MongoDB-യിൽ ഇതേ ആശയത്തിന്റെ പേര് $setWindowFields.",
            ],
          },
          {
            heading: "NULL: ഉത്തരം അറിയില്ല",
            body: "NULL പൂജ്യമല്ല, ശൂന്യമായ text-ഉം അല്ല. അതിന്റെ അർത്ഥം: നമുക്കറിയില്ല. Meera email തന്നിട്ടില്ല, അതുകൊണ്ട് അവളുടെ email NULL ആണ്.\n\nഅറിയാത്ത ഒരു address asha@example.com-ൽ നിന്ന് വ്യത്യസ്തമാണോ? ആർക്കും പറയാൻ പറ്റില്ല. SQL-ൽ <> എന്നാൽ തുല്യമല്ല എന്നാണ്. != എന്നും എഴുതാം. പക്ഷേ NULL-മായുള്ള താരതമ്യം true അല്ല, false-ഉം അല്ല. അത് unknown ആണ്. ഉത്തരം true ആയ rows മാത്രമേ WHERE നിലനിർത്തൂ. അങ്ങനെ ആ row ഒരു error-ഉം ഇല്ലാതെ അപ്രത്യക്ഷമാകും.",
            table: {
              columns: ["നിങ്ങൾ എഴുതുന്നത്", "പ്രതീക്ഷിക്കുന്നത്", "കിട്ടുന്നത്", "ഇങ്ങനെ എഴുതുക"],
              rows: [
                ["email = NULL", "Email ഇല്ലാത്ത users", "ഒരു row-ഉം ഇല്ല", "email IS NULL"],
                [
                  "email <> 'asha@example.com'",
                  "Ravi, Meera",
                  "Ravi മാത്രം",
                  "email IS DISTINCT FROM 'asha@example.com'",
                ],
                ["count(email)", "3 users", "2", "count(*)"],
                ["sum(total), പക്ഷേ rows ഒന്നുമില്ല", "0", "NULL", "coalesce(sum(total), 0)"],
                [
                  "id NOT IN (SELECT user_id FROM orders)",
                  "Orders ഇല്ലാത്ത users",
                  "ഒരു user_id NULL ആണെങ്കിൽ ഒരു row-ഉം ഇല്ല",
                  "NOT EXISTS (...)",
                ],
              ],
            },
            code: {
              language: "sql",
              title: "Users who have never ordered",
              code: `SELECT u.name
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.user_id = u.id
);

-- Meera, also if some orders have no user_id`,
            },

            points: [
              "NOT IN തെറ്റുന്നത് എന്തുകൊണ്ട്: account ഇല്ലാതെയും order ചെയ്യാമെന്ന് കരുതുക, അപ്പോൾ user_id NULL ആണ്. Meera-യ്ക്ക് വേണ്ടി Postgres ചോദിക്കും: 3 എന്നത് 1-ൽ നിന്നും 2-ൽ നിന്നും അറിയാത്ത ഒന്നിൽ നിന്നും വ്യത്യസ്തമാണോ? അവസാനത്തെ ഉത്തരം unknown, അതുകൊണ്ട് മുഴുവൻ ഉത്തരവും unknown. എല്ലാ users-നും ഇതുതന്നെ, list ശൂന്യം.",
              "MongoDB ഇവിടെ വ്യത്യസ്തമാണ്: { email: { $ne: 'asha@example.com' } } email ഇല്ലാത്ത documents-ഉം കണ്ടെത്തും. SQL കണ്ടെത്തില്ല.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഫലത്തിൽ ഒറ്റയൊറ്റ rows ഇനിയും കാണണോ?",
            ifYes: "Window function ഉപയോഗിക്കുക. അത് ഒരു column ചേർക്കും, എല്ലാ rows-ഉം നിലനിർത്തും.",
            ifNo: "GROUP BY ഉപയോഗിക്കുക. ഓരോ കൂട്ടത്തിനും ഒരു വരി കിട്ടും.",
          },
          {
            question: "Filter ഒറ്റ row-യെക്കുറിച്ചാണോ, ഉദാഹരണത്തിന് status = 'paid'?",
            ifYes: "WHERE. കൂട്ടങ്ങൾ ഉണ്ടാക്കുന്നതിന് മുൻപ് അത് പ്രവർത്തിക്കും.",
            ifNo: "ഒരു കൂട്ടത്തിന്റെ തുകയെക്കുറിച്ചോ എണ്ണത്തെക്കുറിച്ചോ ആണെങ്കിൽ HAVING.",
          },
          {
            question: "ജോടിയില്ലാത്ത rows ഫലത്തിൽ വേണോ?",
            ifYes: "LEFT JOIN. വലതുവശത്തെ table-ന്റെ നിബന്ധനകൾ ON-ൽ എഴുതുക.",
            ifNo: "സാധാരണ JOIN മതി.",
          },
          {
            question: "ഈ column NULL ആകുമോ?",
            ifYes: "അത് ഉപയോഗിക്കുന്ന ഓരോ താരതമ്യവും ഓരോ count-ഉം ഓരോ NOT IN-ഉം പരിശോധിക്കുക.",
            ifNo: "Table-ൽ NOT NULL എന്ന് എഴുതുക. പിന്നെ ആരും അതിനെക്കുറിച്ച് ചിന്തിക്കേണ്ട.",
          },
        ],
        howItWorks: [
          "FROM, JOIN: tables-ലെ rows ഒന്നിച്ച് വെക്കുന്നു.",
          "WHERE: ചേരാത്ത ഒറ്റ rows ഒഴിവാക്കുന്നു.",
          "GROUP BY: ബാക്കിയുള്ളവ കൂട്ടങ്ങളാക്കി തുകയും എണ്ണവും കണക്കാക്കുന്നു.",
          "HAVING: ചേരാത്ത കൂട്ടങ്ങൾ ഒഴിവാക്കുന്നു.",
          "Window functions: ഓരോ row-നും ഒരു rank അല്ലെങ്കിൽ ഇതുവരെയുള്ള തുക ചേർക്കുന്നു.",
          "ORDER BY, LIMIT: ഫലം ക്രമത്തിലാക്കി മുറിക്കുന്നു. ORDER BY ഇല്ലെങ്കിൽ ഒരു ക്രമവും ഉറപ്പില്ല.",
        ],
        wordsToKnow: [
          { term: "Query", plain: "Database-നോടുള്ള ഒരു ചോദ്യം, SQL-ൽ എഴുതിയത്." },
          { term: "JOIN", plain: "രണ്ട് tables-ലെ rows അടുത്തടുത്ത് വെക്കും. ജോടിയില്ലാത്തവ ഉണ്ടാകില്ല." },
          {
            term: "LEFT JOIN",
            plain: "JOIN പോലെ, പക്ഷേ ഇടതുവശത്തെ എല്ലാ rows-ഉം ഉണ്ടാകും. ജോടിയില്ലെങ്കിൽ NULL.",
          },
          { term: "GROUP BY", plain: "Rows കൂട്ടങ്ങളാക്കി ഓരോ കൂട്ടത്തിനും ഒരു വരി തരും." },
          { term: "HAVING", plain: "തുക കൂട്ടിക്കഴിഞ്ഞ്, കൂട്ടം മുഴുവനായി filter ചെയ്യുന്നത്." },
          { term: "Subquery", plain: "വലിയ query-ക്കുള്ളിൽ brackets-ലുള്ള ചെറിയ query." },
          { term: "CTE", plain: "WITH ഉപയോഗിച്ച് എഴുതുന്ന, സ്വന്തം പേരുള്ള ഒരു ഘട്ടം." },
          {
            term: "Window function",
            plain: "ബന്ധപ്പെട്ട rows നോക്കി കണക്കാക്കും, പക്ഷേ എല്ലാ rows-ഉം നിലനിർത്തും. അടയാളം OVER.",
          },
          { term: "PARTITION BY", plain: "Window function-ന് ഏതൊക്കെ rows ഒരു കൂട്ടമാണെന്ന് പറയും." },
          { term: "NULL", plain: "വിലയില്ല: നമുക്കറിയില്ല. 0 അല്ല, ശൂന്യമായ text-ഉം അല്ല." },
        ],
        whenToUse:
          "Rows കണ്ടെത്തുക, ബന്ധിപ്പിക്കുക, എണ്ണുക, ക്രമത്തിലാക്കുക, ഇതിനെല്ലാം SQL ഉപയോഗിക്കുക. Database-ന് അതിൽ മിടുക്കുണ്ട്, കുറച്ച് ഡാറ്റയേ സഞ്ചരിക്കൂ.\n\nബാക്കി ആപ്പിൽ ചെയ്യുക: തീയതി ഭംഗിയായി എഴുതുക, page ഉണ്ടാക്കുക, മറ്റൊരു service-നെ വിളിക്കുക.\n\nഎല്ലാം ഒരു ഭീമൻ query-യിൽ തിരുകരുത്. ആർക്കും വായിക്കാൻ പറ്റാതായാൽ വ്യക്തമായ രണ്ട് queries ആണ് നല്ലത്.",
        complexityOrCost:
          "ഓരോ query-യും database വരെ പോയി തിരികെ വരുന്ന ഒരു യാത്രയാണ്. Query-യേക്കാൾ പലപ്പോഴും പ്രധാനം യാത്രകളുടെ എണ്ണമാണ്.\n\nഞങ്ങളുടെ ടെസ്റ്റിൽ 101 ചെറിയ queries-ന് ഏകദേശം 40 ms, അതും database അതേ കമ്പ്യൂട്ടറിൽ തന്നെ ആയിരുന്നിട്ടും. Join ഉള്ള ഒരൊറ്റ query അതേ ഡാറ്റ ഏകദേശം 2 ms-ൽ കൊണ്ടുവന്നു. യഥാർത്ഥ network-ൽ ഓരോ യാത്രയ്ക്കും ചെലവ് കൂടും.",
        commonTrap:
          "LEFT JOIN എഴുതിയിട്ട് വലതുവശത്തെ table WHERE-ൽ filter ചെയ്യുന്നത്.\n\nOrders ഇല്ലാത്ത users-ഉം list-ൽ വേണം. പക്ഷേ WHERE o.status = 'paid' അവരെ വീണ്ടും പുറത്താക്കും, കാരണം അവർക്ക് status ഇല്ല. ഈ നിബന്ധന ON-ൽ എഴുതുക.",
        realWork: [
          {
            situation: "ഒരു page 100 users-നെയും അവരുടെ orders-ഉം കാണിക്കുന്നു, അത് പതുക്കെയാണ്",
            notice: "നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ കുഴപ്പമില്ല. യഥാർത്ഥ system-ൽ ഒരു സെക്കൻഡ് എടുക്കുന്നു.",
            think: "List-ന് ഒരു query, പിന്നെ loop-നുള്ളിൽ ഓരോ user-നും ഒന്നുകൂടി. ഇതിനെ N+1 എന്ന് പറയും.",
            act: "ഒരു page തുറക്കുമ്പോൾ എത്ര queries പോകുന്നുണ്ടെന്ന് log-ൽ എണ്ണുക. List വലുതാകുമ്പോൾ എണ്ണവും കൂടുന്നെങ്കിൽ ഒരു join ഉപയോഗിക്കുക, അല്ലെങ്കിൽ ids-ന്റെ list കൊടുത്ത് WHERE user_id = ANY($1) എന്ന് ഒരു തവണ ചോദിക്കുക. എപ്പോഴും രണ്ടോ മൂന്നോ മാത്രമാണെങ്കിൽ മാറ്റേണ്ട.",
          },
          {
            situation: "Sales report-ൽ ഒരാൾ product-ന്റെ പേര് ചേർത്തു, അതോടെ വിൽപ്പന കൂടി",
            notice: "ഇന്നലെ 2,200, ഇന്ന് 2,700. ആരും ഒന്നും വാങ്ങിയിട്ടില്ല.",
            think: "Order 101-ൽ രണ്ട് products ഉണ്ട്. Join കഴിഞ്ഞാൽ അത് രണ്ടുതവണയുണ്ട്, തുകയും രണ്ടുതവണ കൂട്ടും.",
            act: "Join ഇല്ലാതെ SELECT sum(total) FROM orders എടുത്ത് താരതമ്യം ചെയ്യുക. പിന്നെ ഓരോ table-ഉം ആദ്യം സ്വന്തം CTE-യിൽ കൂട്ടുക, തയ്യാറായ തുകകൾ join ചെയ്യുക.",
          },
          {
            situation: "Customer list-ൽ ഓരോരുത്തരുടെയും ഏറ്റവും പുതിയ order കാണിക്കണം",
            notice: "GROUP BY ഏറ്റവും പുതിയ തീയതി തരും, പക്ഷേ ആ order-ന്റെ id-യും total-ഉം തരില്ല.",
            think: "ഓരോ കൂട്ടത്തിൽ നിന്നും ഒരു മുഴുവൻ row വേണം. അത് window function-ന്റെ ജോലിയാണ്.",
            act: "ഫലത്തിൽ എത്ര rows വേണമെന്ന് ആദ്യം നോക്കുക: ഓരോ customer-നും ഒന്ന്. പിന്നെ row_number() ഉപയോഗിച്ച് n = 1 മാത്രം എടുക്കുക. ഒരൊറ്റ customer ആണെങ്കിൽ ORDER BY created_at DESC LIMIT 1 മതി.",
          },
          {
            situation: "Report-ൽ എല്ലാ customers-ഉം വേണം, പക്ഷേ പുതിയവരെ കാണുന്നില്ല",
            notice: "Table-ൽ 3 users ഉണ്ട്, report-ൽ 2 മാത്രം. Error ഒന്നുമില്ല.",
            think: "വലതുവശത്തെ table-ന്റെ ഒരു നിബന്ധന WHERE-ൽ ഉണ്ട്, NULL ഉള്ള എല്ലാ rows-ഉം അത് പുറത്താക്കുന്നു.",
            act: "ഓരോ join-ന് മുൻപും ശേഷവും rows എണ്ണുക. നിബന്ധന ON-ലേക്ക് മാറ്റുക. Orders ഉള്ള customers മാത്രം മതിയെങ്കിൽ JOIN എന്ന് എഴുതുക, അപ്പോൾ എല്ലാവർക്കും അത് മനസ്സിലാകും.",
          },
          {
            situation: "ഒരിക്കലും order ചെയ്യാത്ത എല്ലാ users-നും എഴുതണം",
            notice: "മാസങ്ങളോളം query ശരിയായിരുന്നു. കഴിഞ്ഞ ആഴ്ച മുതൽ ആരെയും കിട്ടുന്നില്ല.",
            think:
              "Account ഇല്ലാത്ത orders വന്നുതുടങ്ങി. ഇപ്പോൾ user_id NULL ആകാം, അപ്പോൾ NOT IN ഒന്നും കണ്ടെത്തില്ല.",
            act: "SELECT count(*) FROM orders WHERE user_id IS NULL കൊണ്ട് പരിശോധിക്കുക. പിന്നെ NOT EXISTS ഉപയോഗിക്കുക. status NOT IN ('paid', 'cancelled') പോലുള്ള സ്ഥിരം list-ന് NOT IN കുഴപ്പമില്ല, status ഒരിക്കലും NULL ആകില്ലെങ്കിൽ.",
          },
          {
            situation: "ആരെങ്കിലും വാർഷിക report തുറന്നാൽ ചെറിയ server തകരുന്നു",
            notice: "Node.js-ന്റെ മെമ്മറി കൂടിക്കൂടി വരുന്നു, പിന്നെ process ഇല്ല.",
            think: "വർഷത്തിലെ എല്ലാ orders-ഉം കോഡ് എടുക്കുന്നു, അതും വെറുതെ കൂട്ടാൻ വേണ്ടി മാത്രം.",
            act: "result.rows.length log ചെയ്യുക. പത്ത് സംഖ്യ കാണിക്കാൻ ആയിരക്കണക്കിന് rows എടുക്കുന്നെങ്കിൽ കൂട്ടുന്നത് database ചെയ്യട്ടെ. Export പോലെ എല്ലാ rows-ഉം ശരിക്കും വേണമെങ്കിൽ ഭാഗങ്ങളായി വായിക്കുക.",
          },
        ],
        realWorldUse:
          "നിങ്ങൾ ഇപ്പോൾ ഉപയോഗിക്കുന്ന ഈ page തന്നെ എടുക്കാം. SkillForge topics-ന്റെ ഒരു list കാണിക്കുന്നു, ഓരോന്നിനും നിങ്ങളുടെ progress-ഉം. Topics ഒരു table-ൽ. Progress മറ്റൊന്നിൽ, ഒരു topic തുടങ്ങിയാൽ മാത്രമേ അവിടെ ഒരു row ഉണ്ടാകൂ.\n\nസാധാരണ JOIN ആണെങ്കിൽ തുടങ്ങാത്ത topics എല്ലാം കാണാതാകും. അതുകൊണ്ട് query ഉപയോഗിക്കുന്നത് topics LEFT JOIN user_topic_progress. നിങ്ങളുടെ user id-യുടെ നിബന്ധന ON-ൽ ആണ്, WHERE-ൽ അല്ല. Status NULL ആണെങ്കിൽ ആപ്പ് കാണിക്കും: not started.\n\nഓരോ module-ന്റെയും progress വരുന്നത് ഒരു GROUP BY query-ൽ നിന്നാണ്. അത് രണ്ട് columns എണ്ണും: count(items.id) എല്ലാ points-ന്റെയും എണ്ണം, count(checks.item_id) നിങ്ങൾ tick ചെയ്തവ മാത്രം, കാരണം ബാക്കിയുള്ളവ NULL ആണ്.\n\nഅങ്ങനെ ഓരോ topic-നും ഒരു query എന്നതിന് പകരം database-ലേക്ക് ഒരൊറ്റ യാത്ര.",
        edgeCases: [
          "ഒരേ സെക്കൻഡിൽ രണ്ട് orders: ഏറ്റവും പുതിയ order വേണം, created_at വെച്ച് മാത്രം ക്രമത്തിലാക്കി. രണ്ട് orders-ന് ഒരേ സമയം, അപ്പോൾ ചിലപ്പോൾ ഒന്ന്, ചിലപ്പോൾ മറ്റേത്. പരിഹാരം: ഒരിക്കലും ഒരുപോലെയാകാത്ത രണ്ടാമതൊരു column ചേർക്കുക, ഉദാഹരണത്തിന് id.",
          "Text ആയി വരുന്ന സംഖ്യ: Node.js-ലെ pg library count(*) തരുന്നത് 4 ആയല്ല, '4' ആയാണ്. അപ്പോൾ '4' + 1 എന്നത് '41' ആകും. JavaScript number കൃത്യമായിരിക്കുന്നതിനേക്കാൾ വലിയ സംഖ്യ വരെ Postgres-ന് എണ്ണാം, അതുകൊണ്ടാണ് pg ശ്രദ്ധിക്കുന്നത്. sum(total)-നും ഇതുതന്നെ. പരിഹാരം: സംഖ്യ ചെറുതായിരിക്കുമെങ്കിൽ count(*)::int (:: type മാറ്റും), അല്ലെങ്കിൽ Number(...).",
          "പകുതി എന്നാൽ പൂജ്യം: SELECT 1 / 2 തരുന്നത് 0, കാരണം രണ്ടും പൂർണ്ണസംഖ്യകളാണ്. Report-ൽ 0 percent കാണിക്കും. പരിഹാരം: 1 / 2.0 എന്ന് എഴുതുക, അല്ലെങ്കിൽ ആദ്യം 100.0 കൊണ്ട് ഗുണിക്കുക.",
          "ആരും ഉറപ്പുതരാത്ത ക്രമം: ORDER BY ഇല്ലെങ്കിലും rows പലപ്പോഴും നിങ്ങൾ ഇട്ട ക്രമത്തിൽ വരും. ഒരു ദിവസം, ഒരു update കഴിഞ്ഞ്, അങ്ങനെ വരില്ല. പരിഹാരം: ക്രമം പ്രധാനമാണെങ്കിൽ എപ്പോഴും ORDER BY എഴുതുക.",
        ],
        seniorEdgeCases: [
          "ഒരേ തീയതിയുള്ള running total: sum(total) OVER (ORDER BY day) ഒരേ ദിവസമുള്ള rows-നെ ഒരൊറ്റ ഘട്ടമായി കാണും, അവയെല്ലാം ഒരേ തുക കാണിക്കും. ഓരോ row-ലും കൂടിവരണമെങ്കിൽ ROWS UNBOUNDED PRECEDING ചേർക്കുക, അല്ലെങ്കിൽ ഒരിക്കലും ആവർത്തിക്കാത്ത രണ്ടാമതൊരു column കൂടി വെച്ച് ക്രമത്തിലാക്കുക.",
          "NOT IN പതുക്കെയും ആകാം: NOT EXISTS-ന് Postgres-ന് പ്രത്യേകമായ വേഗമുള്ള ഒരു join ഉപയോഗിക്കാം. Subquery ഉള്ള NOT IN-ന് പലപ്പോഴും പറ്റില്ല. 100,000 users-ഉം പത്തുലക്ഷം orders-ഉം ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റിൽ കണക്കാക്കിയ ചെലവ് ഏകദേശം 40,000 മടങ്ങായിരുന്നു.",
          "പഴയ versions-ലെ CTEs: Postgres 12-ന് മുൻപ് ഓരോ CTE-യും ആദ്യം മുഴുവനായി കണക്കാക്കുമായിരുന്നു, അതിൽ ഒരു row മാത്രം മതിയെങ്കിലും. ഇപ്പോൾ ഇത് നടക്കുന്നത് CTE ഒന്നിലധികം തവണ ഉപയോഗിക്കുമ്പോഴോ, അത് ഡാറ്റ മാറ്റുമ്പോഴോ, നിങ്ങൾ AS MATERIALIZED എന്ന് എഴുതുമ്പോഴോ ആണ് പ്രധാനമായും.",
          "Primary key വെച്ചുള്ള GROUP BY: users.id വെച്ച് group ചെയ്താൽ users.name-ഉം എടുക്കാം, അത് group ചെയ്യേണ്ട. ഒരു id-ക്ക് ഒരു പേരേ ഉള്ളൂ എന്ന് Postgres-ന് അറിയാം. ഇത് primary key-ക്ക് മാത്രമേ പറ്റൂ.",
        ],
        fadedCode: {
          title: "എല്ലാ users-ഉം, ഓരോരുത്തരും പണമടച്ച orders-ന്റെ എണ്ണവും",
          prompt: "Meera-യ്ക്ക് orders ഇല്ല. അവൾ 0 എന്ന എണ്ണത്തോടെ list-ൽ വേണം. ഏത് വരിയാണ് ഇല്ലാത്തത്?",
          codeBefore: `SELECT u.name, count(o.id) AS paid_orders
FROM users u
`,
          codeAfter: `
GROUP BY u.id
ORDER BY u.id;`,
          options: [
            {
              label: "LEFT JOIN orders o ON o.user_id = u.id WHERE o.status = 'paid'",
              isCorrect: false,
              feedback: "Meera-യ്ക്ക് order ഇല്ല, അതുകൊണ്ട് status NULL ആണ്. WHERE അവളെ വീണ്ടും പുറത്താക്കും.",
            },
            {
              label: "LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid'",
              isCorrect: true,
              feedback:
                "ഏത് orders ചേരും എന്ന് മാത്രമാണ് നിബന്ധന തീരുമാനിക്കുന്നത്. എല്ലാ users-ഉം ഉണ്ടാകും, count(o.id) Meera-യ്ക്ക് 0 തരും.",
            },
            {
              label: "JOIN orders o ON o.user_id = u.id AND o.status = 'paid'",
              isCorrect: false,
              feedback: "സാധാരണ JOIN ജോടികൾ മാത്രമേ നിലനിർത്തൂ. Meera-യ്ക്ക് ജോടിയില്ല, അവൾ കാണില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഓരോ order-ഉം കാണിക്കണം, അടുത്ത് ഈ user-ന്റെ ഇതുവരെയുള്ള orders-ന്റെ ആകെ തുകയും.",
            choices: ["GROUP BY user_id", "HAVING", "A window function"],
            answer: "A window function",
            why: "GROUP BY ഓരോ user-നും ഒരു വരി മാത്രമേ ബാക്കിവെക്കൂ. ഇവിടെ എല്ലാ orders-ഉം കാണണം.",
          },
          {
            scenario: "50-ൽ കൂടുതൽ തവണ വിറ്റ products മാത്രം കാണിക്കണം.",
            choices: ["HAVING", "WHERE", "LEFT JOIN"],
            answer: "HAVING",
            why: "50 എന്ന സംഖ്യ പൂർത്തിയായ കൂട്ടത്തെക്കുറിച്ചാണ്. കൂട്ടങ്ങൾ ഉണ്ടാകുന്നതിന് മുൻപാണ് WHERE.",
          },
          {
            scenario: "ഒരിക്കലും order ചെയ്യാത്ത users വേണം. ചില orders-ൽ user_id NULL ആണ്.",
            choices: ["NOT IN", "NOT EXISTS", "count(*)"],
            answer: "NOT EXISTS",
            why: "ഒരു NULL മതി, NOT IN ആരെയും കണ്ടെത്തില്ല. NOT EXISTS-ന് ആ പ്രശ്നമില്ല.",
          },
          {
            scenario: "ഓരോ order-ലെയും products-മായി join ചെയ്തപ്പോൾ orders.total-ന്റെ തുക കൂടിപ്പോയി.",
            choices: [
              "The database is broken",
              "Some totals are NULL",
              "Orders with several products are counted several times",
            ],
            answer: "Orders with several products are counted several times",
            why: "രണ്ട് products ഉള്ള ഒരു order രണ്ട് rows ആകും. ആദ്യം കൂട്ടുക, അതിനുശേഷം join ചെയ്യുക.",
          },
          {
            scenario: "List-ൽ എല്ലാ products-ഉം വേണം, ആരും വാങ്ങാത്തവയും.",
            choices: ["LEFT JOIN from products", "JOIN", "A subquery with avg"],
            answer: "LEFT JOIN from products",
            why: "സാധാരണ JOIN ജോടിയില്ലാത്ത products ഒഴിവാക്കും.",
          },
          {
            scenario: "ഒരു query-യിൽ മൂന്ന് തട്ട് brackets, team-ൽ ആർക്കും വായിക്കാൻ പറ്റുന്നില്ല.",
            choices: ["Load all rows into Node.js", "Use CTEs with good names", "Add more RAM"],
            answer: "Use CTEs with good names",
            why: "WITH ഓരോ ഘട്ടത്തിനും പേര് കൊടുക്കും, query മുകളിൽ നിന്ന് താഴേക്ക് വായിക്കാം.",
          },
        ],
        interview: {
          howItIsAsked: [
            "INNER JOIN-ഉം LEFT JOIN-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "WHERE അല്ലെങ്കിൽ HAVING: ഏത് എപ്പോൾ?",
            "ഓരോ customer-ന്റെയും ഏറ്റവും പുതിയ order എങ്ങനെ കണ്ടെത്തും?",
            "CTE എന്താണ്, subquery-യേക്കാൾ വേഗമാണോ?",
            "RANK, DENSE_RANK, ROW_NUMBER തമ്മിലുള്ള വ്യത്യാസം?",
            "NOT IN ഒന്നും തരാതിരിക്കുന്നത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "JOIN-ഉം LEFT JOIN-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്? എന്ത് തെറ്റാം?",
              sampleAnswer:
                "JOIN എനിക്ക് ജോടികൾ മാത്രം തരും. LEFT JOIN ഇടതുവശത്തെ എല്ലാ rows-ഉം നിലനിർത്തും, ജോടിയില്ലാത്തിടത്ത് NULL ഇടും.\n\nരണ്ട് കാര്യം പലപ്പോഴും തെറ്റും. വലതുവശത്തെ table-ന്റെ filter WHERE-ൽ ഇട്ടാൽ NULL ഉള്ള rows വീണ്ടും പുറത്താകും, അതുകൊണ്ട് ഞാൻ അത് ON-ൽ എഴുതും. ഒരു row-ന് പല ജോടികളുണ്ടെങ്കിൽ അത് പല തവണ വരും. അപ്പോൾ ആ വശത്തെ ഒരു column കൂട്ടിയാൽ തുക കൂടിപ്പോകും. അതുകൊണ്ട് ആദ്യം കൂട്ടും, അതിനുശേഷം join.",
            },
            {
              question: "WHERE-ഉം HAVING-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
              sampleAnswer:
                "WHERE ഒറ്റ rows filter ചെയ്യും, GROUP BY-ക്ക് മുൻപ്. HAVING കൂട്ടങ്ങളെ filter ചെയ്യും, തുകയും എണ്ണവും കണക്കാക്കിയ ശേഷം. അതുകൊണ്ട് status = 'paid' WHERE-ൽ, sum(total) > 1000 HAVING-ൽ.\n\nരണ്ടും പറ്റുമെങ്കിൽ ഞാൻ WHERE എടുക്കും. അപ്പോൾ കുറച്ച് rows മാത്രം group ചെയ്താൽ മതി, database-ന് അതിന് index-ഉം ഉപയോഗിക്കാം.",
            },
            {
              question: "എപ്പോഴാണ് CTE, എപ്പോഴാണ് subquery?",
              sampleAnswer:
                "ശരാശരി പോലെ ഒരു ചെറിയ വില മാത്രം മതിയെങ്കിൽ brackets-ൽ ഒരു subquery. പല ഘട്ടങ്ങളുണ്ടെങ്കിൽ CTEs, കാരണം ഓരോ ഘട്ടത്തിനും പേരുണ്ട്, ഒറ്റയ്ക്ക് പരിശോധിക്കാനും പറ്റും.\n\nഇത് മിക്കവാറും വായിക്കാനുള്ള എളുപ്പമാണ്, വേഗമല്ല. Version 12 മുതൽ, ഒരു തവണ മാത്രം ഉപയോഗിക്കുന്ന CTE Postgres പ്രധാന query-യിൽ ചേർക്കും. MATERIALIZED എഴുതിയാൽ ആ ഘട്ടം വേറെ കണക്കാക്കാൻ പറയാം.",
            },
            {
              question: "ഓരോ customer-ന്റെയും ഏറ്റവും പുതിയ order എങ്ങനെ എടുക്കും?",
              sampleAnswer:
                "Window function ഉപയോഗിച്ച്. ഓരോ customer-ന്റെയും orders-ന് row_number കൊണ്ട് നമ്പറിടും, user_id വെച്ച് partition ചെയ്ത്, created_at പുതിയതിൽ നിന്ന് പഴയതിലേക്ക് ക്രമത്തിലാക്കി. അടുത്ത ഘട്ടത്തിൽ നമ്പർ 1 മാത്രം എടുക്കും. രണ്ടാമത്തെ ഘട്ടം വേണ്ടത് WHERE window functions-ന് മുൻപ് ഓടുന്നതുകൊണ്ടാണ്.\n\nId വെച്ചും ക്രമത്തിലാക്കും, രണ്ട് orders-ന് ഒരേ സമയമാണെങ്കിലും ഫലം എപ്പോഴും ഒന്നുതന്നെ ആകാൻ. Postgres-ൽ DISTINCT ON ചെറിയൊരു വഴിയാണ്.",
            },
            {
              question: "NULL-നെക്കുറിച്ച് എന്തൊക്കെ അറിയണം?",
              sampleAnswer:
                "NULL എന്നാൽ അറിയില്ല എന്നാണ്. അതുമായുള്ള താരതമ്യം true അല്ല, false-ഉം അല്ല, അതുകൊണ്ട് WHERE ആ row ഒഴിവാക്കും. ഞാൻ IS NULL, IS DISTINCT FROM എന്നിവ ഉപയോഗിക്കും.\n\nഒരു column-ന്റെ count NULL എണ്ണില്ല, count(*) എണ്ണും. Subquery ഉള്ള NOT IN-ൽ ഒരു NULL ഉണ്ടെങ്കിൽ ഒന്നും കിട്ടില്ല, അതുകൊണ്ട് NOT EXISTS. ഏറ്റവും നല്ല സഹായം: വില നിർബന്ധമായ ഓരോ column-ലും NOT NULL.",
            },
          ],
        },
        quiz: {
          question:
            "users LEFT JOIN orders ചെയ്ത് user വെച്ച് group ചെയ്യുന്നു. Meera-യ്ക്ക് orders ഇല്ല. അവൾക്ക് count(*) എന്ത് കാണിക്കും?",
          options: [
            {
              label: "0",
              isCorrect: false,
              feedback: "അത് count(o.id) കാണിക്കുന്നതാണ്, കാരണം അത് NULL എണ്ണില്ല.",
            },
            {
              label: "1",
              isCorrect: true,
              feedback: "ശരി. LEFT JOIN അവൾക്ക് NULL ഉള്ള ഒരു row നിലനിർത്തും, count(*) rows ആണ് എണ്ണുന്നത്.",
            },
            {
              label: "അവൾ ഫലത്തിൽ ഇല്ല",
              isCorrect: false,
              feedback: "സാധാരണ JOIN ആണെങ്കിൽ അങ്ങനെ. LEFT JOIN അവളെ നിലനിർത്തും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How to ask the clerk for the right answer",
    goal: "Watch two tables become one answer, see why Meera disappears and comes back, and learn when rows stay and when they become one line.",
    durationSeconds: 62,
    steps: [
      {
        sceneId: "sql-join",
        label: "1 · Join",
        badge: "Whose order is this?",
        caption:
          "An order knows only a number: user_id 1. A join finds the user with the same id and puts both side by side.",
        mlCaption:
          "ഒരു order-ന് അറിയാവുന്നത് നമ്പർ മാത്രം: user_id 1. Join അതേ id ഉള്ള user-നെ കണ്ടെത്തി രണ്ടും അടുത്തടുത്ത് വെക്കും.",
        durationMs: 10000,
        predict: {
          prompt: "Meera has no orders. What does a normal JOIN show for her?",
          options: [
            {
              label: "One line with an empty order",
              isCorrect: false,
              feedback: "That needs another kind of join. Press Next to see both.",
            },
            {
              label: "Nothing at all",
              isCorrect: true,
              feedback: "A normal JOIN keeps only pairs.",
            },
          ],
        },
      },
      {
        sceneId: "sql-left-join",
        label: "2 · Left join",
        badge: "Where is Meera?",
        caption:
          "JOIN keeps only pairs, so Meera is missing. LEFT JOIN keeps every user. Where there is no order, it writes NULL.",
        mlCaption:
          "JOIN ജോടികൾ മാത്രം എടുക്കും, അതുകൊണ്ട് Meera ഇല്ല. LEFT JOIN എല്ലാ users-നെയും നിലനിർത്തും. Order ഇല്ലാത്തിടത്ത് NULL എഴുതും.",
        durationMs: 10000,
      },
      {
        sceneId: "sql-group-by",
        label: "3 · Group by",
        badge: "How much did each one pay?",
        caption:
          "WHERE keeps the paid orders. GROUP BY makes one pile per user and adds it up. HAVING keeps only piles over 1000.",
        mlCaption:
          "WHERE പണമടച്ച orders മാത്രം എടുക്കും. GROUP BY ഓരോ user-നും ഒരു കൂട്ടമാക്കി കൂട്ടും. HAVING 1000-ൽ കൂടുതലുള്ള കൂട്ടങ്ങൾ മാത്രം നിലനിർത്തും.",
        durationMs: 11000,
        predict: {
          prompt: "You want to see each order and, next to it, the sum so far. Can GROUP BY do it?",
          options: [
            {
              label: "Yes, with sum(total)",
              isCorrect: false,
              feedback: "The single orders are gone after GROUP BY. Press Next.",
            },
            {
              label: "No, it cannot",
              isCorrect: true,
              feedback:
                "The single orders are gone after GROUP BY. You need a tool that keeps all rows.",
            },
          ],
        },
      },
      {
        sceneId: "sql-window",
        label: "4 · Window",
        badge: "Can I keep every row?",
        caption:
          "A window function throws nothing away. All of Asha's orders stay, and a new column shows the sum so far: 500, 800, 1000.",
        mlCaption:
          "Window function ഒന്നും കളയില്ല. Asha-യുടെ എല്ലാ orders-ഉം ഉണ്ടാകും, പുതിയ column ഇതുവരെയുള്ള തുക കാണിക്കും: 500, 800, 1000.",
        durationMs: 10000,
      },
      {
        sceneId: "sql-cte-steps",
        label: "5 · Steps",
        badge: "What if one step is not enough?",
        caption:
          "With WITH, each step gets a name. Step one adds up the paid orders. Step two takes this result and adds the names.",
        mlCaption:
          "WITH ഉപയോഗിച്ചാൽ ഓരോ ഘട്ടത്തിനും പേരുണ്ട്. ഒന്നാമത്തേത് പണമടച്ച orders കൂട്ടും. രണ്ടാമത്തേത് ആ ഫലമെടുത്ത് പേരുകൾ ചേർക്കും.",
        durationMs: 10000,
        predict: {
          prompt:
            "Who has never ordered? You use NOT IN, but one order has no user_id. What comes back?",
          options: [
            {
              label: "Meera",
              isCorrect: false,
              feedback: "That would be right without the empty user_id. Press Next.",
            },
            {
              label: "Nobody",
              isCorrect: true,
              feedback: "One unknown value makes the whole answer unknown.",
            },
          ],
        },
      },
      {
        sceneId: "sql-null-trap",
        label: "6 · NULL",
        badge: "Why is the list empty?",
        caption:
          "One order has no user_id. Is Meera different from unknown? Nobody knows, so NOT IN returns no one. NOT EXISTS finds her.",
        mlCaption:
          "ഒരു order-ൽ user_id ഇല്ല. Meera അറിയാത്ത ഒന്നിൽ നിന്ന് വ്യത്യസ്തയാണോ? ആർക്കുമറിയില്ല, അതുകൊണ്ട് NOT IN ആരെയും തരില്ല. NOT EXISTS അവളെ കണ്ടെത്തും.",
        durationMs: 11000,
      },
    ],
  },
};
