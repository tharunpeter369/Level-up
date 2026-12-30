import type { StudyCard } from "@skillforge/shared";

export const LATENCY_NUMBERS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "latency-numbers-every-programmer-should-know",
  title: "Latency numbers every dev should know",
  category: "Type: How long things take, from the CPU to another continent",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
      label: "Memory: stack, heap & GC",
    },
    {
      moduleNumber: 1,
      slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
      label: "TCP vs UDP & the 3-way handshake",
    },
  ],
  oneLiner:
    "Reading from the chip's own small memory takes about a billionth of a second. Asking a server on another continent takes about a fifth of a second. If you know these few numbers, you can often see what is slow before you measure: usually it is how many times you go and ask.",
  analogy:
    "Think of the restaurant kitchen. The tray in front of the chef is one second away. The counter is almost two minutes away. The warehouse is a whole day away. And a supplier on another continent needs years.\n\nNo real kitchen is like that. But this is how a computer feels if you stretch the smallest time to one second.\n\nA good chef does not try to cut an onion faster while the truck drives to the supplier 100 times, once for each egg. He sends the truck once, with a full list.",
  whenToUse:
    "Use the numbers when you design something, and when something is slow. Count the trips, multiply by the time of one trip, and you know the size of the problem.\n\nDo not use them as exact values. They only tell you if something takes nanoseconds, milliseconds or seconds. For a decision about your own app, measure your own app.",
  complexityOrCost:
    "Waiting time is about the number of trips one after another x the time for one trip.\n\nIn our test, we made each trip 20 ms longer on purpose, as if the database were far away. A list with 101 queries then took about 2,400 ms. The same list with one query took 23 ms.",
  commonTrap:
    "Making the code faster while the time is lost on the road.\n\nSaving 1 ms of calculation does not help if the request makes 100 trips to the database. First count the trips.",
  guide: {
    whatIsIt:
      "Latency is the time you wait until an answer comes. Every place where data can be has its own latency, because it is built differently and has a different distance to the CPU.\n\nThe CPU has a very small memory on its own chip, the CPU cache. The RAM is a few centimetres away. The SSD is slower, but keeps data without power. And another computer can only be reached over a network.\n\nThe times are small, so we need small units. One second has 1,000 milliseconds (ms). One millisecond has 1,000 microseconds (µs). One microsecond has 1,000 nanoseconds (ns). People begin to feel a delay at about 100 ms.",
    whyItMatters:
      "Why learn numbers by heart? Because the steps between them are so big. A nearby server is not twice as slow as RAM, but about 5,000 times or more. A mistake in counting trips is worse than almost any slow code.\n\nWhy only roughly? Because every computer is different, and new ones are faster. But the order stays the same: chip, RAM, SSD, network, other continent.\n\nIn an interview, this shows that you can estimate. You hear: one page needs 50 queries, one after another, and each takes 1 ms. You answer at once: then the page waits at least 50 ms.",
    analogyTable: {
      columns: ["In the restaurant", "In the computer", "What it does"],
      rows: [
        ["Chef", "CPU core", "Does the work"],
        ["Small tray in front of the chef", "CPU cache", "Holds the few things needed right now"],
        ["Counter", "RAM", "Holds everything that is open"],
        ["Warehouse", "SSD", "Keeps data, even without power"],
        [
          "The truck drives to a supplier and comes back",
          "Round trip",
          "One question to another computer, and its answer",
        ],
        [
          "A supplier on another continent",
          "A server far away",
          "Every trip takes long, even for one egg",
        ],
        ["A full shopping list", "One query for many rows", "Saves the other trips"],
      ],
    },
    sections: [
      {
        heading: "The numbers, and what they feel like",
        body: "Nobody can imagine a nanosecond. So the third column stretches everything: we pretend that one nanosecond is one second.\n\nThese are rounded numbers. Real computers differ, sometimes by a factor of two or three. Learn the steps, not the digits.",
        table: {
          columns: ["Where the data is", "About", "If 1 ns were 1 second", "In the kitchen"],
          rows: [
            ["CPU cache, the fastest part (L1)", "1 ns", "1 second", "The tray"],
            ["RAM", "100 ns", "Almost 2 minutes", "The counter"],
            ["SSD, one small read", "100 µs", "About a day", "The warehouse"],
            [
              "Another server in the same data centre, there and back",
              "0.5 to 1 ms",
              "6 to 12 days",
              "A supplier in town",
            ],
            [
              "An old spinning disk (HDD), one read",
              "10 ms",
              "4 months",
              "A warehouse with one slow lift",
            ],
            [
              "A server on another continent, there and back",
              "100 to 200 ms",
              "3 to 6 years",
              "A supplier across the ocean",
            ],
          ],
        },
        points: [
          "On our laptop, a jump to a random place in the RAM took about 100 ns, and a read from the fastest cache about 2 ns.",
          "A very small Postgres query on the same computer took about 0.3 ms, although no real road is involved. Node, the operating system and Postgres all have work to do for each query.",
          "Size matters too. Latency is the wait until the first byte. A file of 10 MB then needs more time to flow in. For small answers, the wait is almost everything.",
        ],
      },
      {
        heading: "Count the round trips",
        body: "A round trip is one question to another computer and its answer. The time of one trip is hard to change. The number of trips is in your hands.\n\nThe classic mistake is called N+1. You load a list with one query, and then you ask once more for each of its N rows. With 100 orders, that is 101 trips.",
        code: {
          language: "js",
          title: "trips.mjs: 101 trips, or one",
          code: `import { Pool } from "pg";
const pool = new Pool({ max: 10 }); // address and password come from the environment

const latest = "SELECT id, user_id FROM orders ORDER BY id DESC LIMIT 100";

// 101 round trips: one for the list, then one for each order.
async function slow() {
  const { rows: orders } = await pool.query(latest);
  for (const order of orders) {
    const { rows } = await pool.query("SELECT name FROM users WHERE id = $1", [order.user_id]);
    order.name = rows[0].name;
  }
  return orders;
}

// 1 round trip: the database puts both together.
async function fast() {
  const { rows } = await pool.query(
    \`SELECT o.id, o.user_id, u.name
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY o.id DESC LIMIT 100\`,
  );
  return rows;
}`,
        },
        table: {
          columns: [
            "Our test: 100 orders with the user's name",
            "Postgres on the same computer",
            "With 20 ms added to each trip",
          ],
          rows: [
            ["101 queries, one after another", "27 ms", "2,400 ms"],
            ["One for the list, then 100 at once over 10 connections", "7 ms", "280 ms"],
            ["Two queries: the list, then all users with ANY($1)", "1 ms", "50 ms"],
            ["One query with JOIN", "0.5 ms", "23 ms"],
          ],
        },
        points: [
          "On your own computer, 27 ms feels fast. This is why nobody notices N+1 during development. It shows when the database is on another machine. For the last column, we did not use a real network: a small program held each message back. With the normal work, one trip then took about 23 ms.",
          "In MongoDB, it is the same: use $lookup, or one find with { _id: { $in: ids } }, instead of one findOne per item.",
          "Libraries that write the queries for you (ORMs) can hide this. Turn on the query log and count the lines for one page.",
        ],
      },
      {
        heading: "Asking at the same time",
        body: "Sometimes you need three different answers, and none of them depends on the others. Then do not wait for one before you ask for the next. Start all three, and wait for all together.\n\nBut the slowest one decides. If the calls take 40, 60 and 200 ms, you wait 200 ms instead of 300. Making the 40 ms call faster changes nothing.",
        code: {
          language: "js",
          title: "together.mjs: Promise.all waits for the slowest one",
          code: `import { setTimeout as wait } from "node:timers/promises";
const answerAfter = (ms) => wait(ms, \`\${ms} ms\`); // stands for a call to another server

console.time("one after another");
await answerAfter(40);
await answerAfter(60);
await answerAfter(200);
console.timeEnd("one after another"); // about 300 ms

console.time("together");
await Promise.all([answerAfter(40), answerAfter(60), answerAfter(200)]);
console.timeEnd("together"); // about 200 ms: as long as the slowest one`,
        },
        points: [
          "This works only if the calls do not need each other. If you need the user's id for the second call, the second must wait. Then try to do both in one query.",
          "The other side has limits. With 10 connections in the pool, 100 queries go in about ten rounds. That is why the second row in the table above is not as fast as a single trip.",
          "If one call fails, Promise.all gives you the error at once. The other calls still run to the end. If you want every result, good or bad, use Promise.allSettled.",
        ],
      },
      {
        heading: "Distance: nothing is faster than light",
        body: "Long cables are made of glass, called fibre, and the data runs through them as light. In glass, light covers about 200 km in one millisecond. For there and back, that makes 100 km per millisecond.\n\nThis limit is physics. No faster server and no better code can beat it. Real cables also take detours, and machines on the way need time too.",
        table: {
          columns: ["From India to", "Distance, straight", "At least, there and back", "Typical"],
          rows: [
            ["A city 1,000 km away", "1,000 km", "10 ms", "About 20 ms"],
            ["Frankfurt, Germany", "About 6,500 km", "65 ms", "About 130 ms"],
            ["The east coast of the USA", "About 12,500 km", "125 ms", "About 200 ms"],
          ],
        },
        points: [
          "A first visit needs several trips: one for TCP, one for TLS, one for the request itself. With 200 ms each, that is 600 ms before the first byte arrives.",
          "There are only two cures: fewer trips, or a shorter road. Keep connections open. Put files on a CDN, a network of servers in many cities, so that one near the user can answer.",
          "Keep your server close to your database. The user makes one trip to the server, but the server may make ten to the database.",
        ],
      },
      {
        heading: "p50, p95, p99: the slow requests hide",
        body: "Take 1,000 requests and sort them by time, the fastest first. The one in the middle is p50: half are at least as fast. For p95, it is 95 percent. For p99, it is 99 percent. Only the slowest one percent comes after it.\n\nThe average hides the problem. Say 940 requests took 40 ms, 40 took 300 ms and 20 took 2,000 ms. The average is 90 ms, but no single user waited 90 ms.\n\nAnd one in 100 is not rare. If a page makes many calls, each of them can be the slow one, and the page waits for the slowest.",
        code: {
          language: "js",
          title: "chance.mjs: how often does a page meet a slow call?",
          code: `// One call: normally about 10 ms, but one in 100 takes 1,000 ms.
const call = () => (Math.random() < 0.01 ? 1000 : 5 + Math.random() * 10);

function slowPages(callsPerPage, pages = 100_000) {
  let slow = 0;
  for (let i = 0; i < pages; i++) {
    const times = Array.from({ length: callsPerPage }, call);
    if (Math.max(...times) === 1000) slow++; // all at once: the slowest one decides
  }
  return Math.round((slow / pages) * 100) + "% of the pages are slow";
}

for (const n of [1, 10, 50, 100]) console.log(n, "calls:", slowPages(n));
// 1 call: 1%   10 calls: 10%   50 calls: 39 or 40%   100 calls: 63%`,
        },
        table: {
          columns: ["Our example", "Value", "What it says"],
          rows: [
            ["p50", "40 ms", "The normal user is happy"],
            ["p95", "300 ms", "Some have to wait"],
            ["p99", "2,000 ms", "At least one in 100 waits two seconds"],
            ["Average", "90 ms", "Looks fine, but describes nobody"],
          ],
        },
        points: [
          "Asking many services for one page is called fan-out. With 100 calls, 63 percent of the pages met at least one slow call in our simulation.",
          "Typical reasons for slow ones: the garbage collector stops the program for a moment, a query waits for a lock, data is not in the cache yet, the disk is busy with writing, or a retry was needed.",
          "Watch p50 to see the normal case and p99 to see the bad one. You need enough requests: with only 50, p99 is a single request.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Is there an await for a query or a fetch inside a loop?",
        ifYes: "Count: how often does the loop run? Replace it with one query for all rows.",
        ifNo: "Then look at how many different calls the request makes one after another.",
      },
      {
        question: "Do the calls need each other's answers?",
        ifYes: "Then they must wait. Try to join them on the server or in SQL.",
        ifNo: "Start them together. You then wait only for the slowest.",
      },
      {
        question: "Is the user far from your server?",
        ifYes: "Each trip can cost 100 ms or more. Fewer trips, a CDN, or a server near the user.",
        ifNo: "Then the road is probably not the problem. Look at the queries.",
      },
      {
        question: "Is p50 good, but people still complain?",
        ifYes: "Look at p95 and p99, and find out what the slow requests have in common.",
        ifNo: "If p50 is bad too, everybody is slow. Look for the biggest part of the normal request.",
      },
    ],
    howItWorks: [
      "Write down what the request does: every query, every call, every file.",
      "Mark which steps wait for each other and which could run together.",
      "Multiply the steps that wait for each other by the time of one trip.",
      "Compare the result with what you measure. A big difference means that you have missed something.",
      "Remove trips first. Then shorten the road. Make the code faster last.",
      "Measure again, and look at p99 too, not only at the average.",
    ],
    wordsToKnow: [
      { term: "Latency", plain: "The time you wait until an answer comes." },
      { term: "Round trip", plain: "One question to another computer and its answer." },
      { term: "Nanosecond (ns)", plain: "A billionth of a second." },
      { term: "Microsecond (µs)", plain: "A millionth of a second, or 1,000 ns." },
      { term: "Millisecond (ms)", plain: "A thousandth of a second, or 1,000 µs." },
      { term: "CPU cache", plain: "A very small and very fast memory on the CPU chip." },
      {
        term: "HDD",
        plain: "An old kind of disk with turning plates. An arm must move to the data first.",
      },
      { term: "N+1", plain: "One query for a list, and then one more for each of its N rows." },
      { term: "Data centre", plain: "A building full of servers." },
      { term: "Fibre", plain: "A cable of glass in which data travels as light." },
      {
        term: "p50",
        plain: "Half of the requests are at least as fast as this. Also called the median.",
      },
      { term: "p99", plain: "99 of 100 requests are at least as fast as this." },
      { term: "Fan-out", plain: "One request that calls many other services." },
    ],
    realWork: [
      {
        situation: "The order list is fast on your laptop and slow on the real site",
        notice: "27 ms here, more than 2 seconds there.",
        think: "The number of trips is the same, but each trip is longer there.",
        act: "Turn on the query log and count the queries for one page. If the number grows with the length of the list, it is N+1. Use a JOIN, or one query with all ids.",
      },
      {
        situation: "A dashboard loads four boxes, and it takes two seconds",
        notice:
          "In the network tab of the browser, the calls look like stairs: each starts when the last one ends.",
        think: "They do not need each other, but they wait for each other.",
        act: "Start them together with Promise.all. Then measure again and look at the slowest one, because now only that one counts.",
      },
      {
        situation: "Customers in the USA say that the site is slow. Your server is in Mumbai",
        notice: "Your server log says 15 ms. The users wait more than half a second.",
        think: "Each trip takes about 200 ms, and the first visit needs several.",
        act: "Measure from there, not from your desk. Put files on a CDN, keep connections open, and join small requests. A second server only pays off if many customers are there.",
      },
      {
        situation: "The average is good, but support gets complaints",
        notice: "Average 90 ms, but some users write that the page hangs.",
        think: "The average hides the slow ones.",
        act: "Show p50, p95 and p99. Then take ten slow requests from the log and look for what they share: the same query, a big customer, the same minute.",
      },
      {
        situation: "The first request in the morning is slow, all later ones are fast",
        notice: "Two seconds, then 50 ms.",
        think:
          "This is called a cold start: the server had to start, connections are new, and the data is not in RAM yet.",
        act: "Measure the first request separately. If it matters, keep one server running and open the connections at the start. If only one person a day meets it, leave it.",
      },
      {
        situation: "A colleague wants to rewrite a loop, because another way is twice as fast",
        notice: "The loop takes 0.2 ms. The request takes 180 ms.",
        think: "The gain would be 0.1 ms of 180.",
        act: "Measure where the 180 ms go. Leave the loop alone if it is easy to read.",
      },
    ],
    realWorldUse:
      "Netflix sends a lot of data to many countries. It cannot make light faster, so it makes the road shorter. It places its own servers with copies of the films inside or near the networks of internet providers. This programme is called Open Connect. When you press play, the film usually comes from a machine near you and not from another continent.\n\nGoogle engineers described the other half of the problem in a well-known article, The Tail at Scale. Their example is the one from our simulation: if one answer in 100 is slow and a request asks 100 servers, 63 percent of the requests are slow.",
    edgeCases: [
      "Fast today, slow after the update: the new version starts with empty caches, so every question goes to the database at first. Fix: expect it, update the servers one after another, and fill the most important data early.",
      "All at once is too much: Promise.all with 10,000 calls opens far too many at the same time. The other side says no, or your memory gets full. Fix: ask for many things in one call, or send them in groups of about ten.",
      "The cache is far away: you put Redis, a fast store in RAM, in front of the database to save time. But it runs in another part of the world. Now each read from it takes 100 ms. Fix: the cache must be close to the server that uses it.",
      "p99 from 50 requests: you test with 50 requests and report p99. This is only the single slowest one. Fix: take at least 1,000, so that about ten requests are behind the number.",
    ],
    seniorEdgeCases: [
      "Code close to the user, data far away: you move the server code to a city near the user, but the database stays in Mumbai. The code makes ten queries, and each one now crosses the ocean. It gets slower than before. Move the code only if its data moves too, or if it needs just one trip.",
      "A load test that is too polite: the test tool sends the next request only when the last one is answered. If the server hangs for a second, the tool waits too and records one slow request instead of many. Real users would have kept coming. Use a tool that sends at a fixed rate.",
      "Percentiles cannot be averaged. Server A has a p99 of 100 ms, and server B has one of 900 ms. You cannot say that the p99 of both together is 500 ms. Collect the times, or counts per time range, from all servers and calculate it from those.",
      "Asking twice against slow answers: if a read has no answer after the p95 time, send the same read to a second copy of the data and take the first answer. This is called a hedged request. It costs about 5 percent more calls. Use it only for work that can safely run twice, and not when the servers are already full.",
    ],
    codeExample: {
      language: "js",
      title: "measure.mjs: p50, p95 and p99 of your own endpoint",
      code: `// Usage: node measure.mjs http://localhost:3000/orders
const url = process.argv[2];
const times = [];

for (let i = 0; i < 1000; i++) {
  const start = performance.now();
  const res = await fetch(url);
  await res.text(); // wait for the whole answer, not only for its start
  times.push(performance.now() - start);
}

times.sort((a, b) => a - b);
const percentile = (p) => times[Math.ceil((p / 100) * times.length) - 1];
for (const p of [50, 95, 99]) console.log(\`p\${p}: \${percentile(p).toFixed(1)} ms\`);`,
    },
    fadedCode: {
      title: "From 101 trips to two",
      prompt:
        "You have 100 orders and need the names of their users. Which line gets them with a single trip?",
      codeBefore: `const { rows: orders } = await pool.query(
  "SELECT id, user_id FROM orders ORDER BY id DESC LIMIT 100",
);
const ids = orders.map((order) => order.user_id);

`,
      codeAfter: `

const nameOf = new Map(users.map((user) => [user.id, user.name]));`,
      options: [
        {
          label:
            'const users = await Promise.all(ids.map((id) => pool.query("SELECT id, name FROM users WHERE id = $1", [id])));',
          isCorrect: false,
          feedback:
            "The queries run together, but it is still 100 of them, and they share the few connections of the pool. The results also have a different shape.",
        },
        {
          label:
            'const { rows: users } = await pool.query("SELECT id, name FROM users WHERE id = $1", [ids[0]]);',
          isCorrect: false,
          feedback: "One trip, but only one user. The other names are missing.",
        },
        {
          label:
            'const { rows: users } = await pool.query("SELECT id, name FROM users WHERE id = ANY($1)", [ids]);',
          isCorrect: true,
          feedback:
            "One question with the whole list. With the query for the orders, that makes two trips.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "A page runs 80 queries, one after another. Each needs 2 ms.",
        choices: [
          "Ask for everything in one or two queries",
          "Buy a faster CPU",
          "Rewrite the loop",
        ],
        answer: "Ask for everything in one or two queries",
        why: "80 x 2 ms = 160 ms of waiting. The time is in the trips.",
      },
      {
        scenario:
          "Three calls that do not need each other take 50, 80 and 300 ms. They run with Promise.all.",
        choices: ["About 430 ms", "About 50 ms", "About 300 ms"],
        answer: "About 300 ms",
        why: "They run together, so the slowest one decides.",
      },
      {
        scenario: "p50 is 40 ms, p99 is 3 seconds. Users complain.",
        choices: [
          "Everything is fine",
          "Look at what the slow requests share",
          "Look only at the average",
        ],
        answer: "Look at what the slow requests share",
        why: "The normal case is fast. The problem is in the slow one percent.",
      },
      {
        scenario: "Users in New York load pictures from your server in Mumbai.",
        choices: ["Copies in a CDN near them", "A faster SSD", "More RAM"],
        answer: "Copies in a CDN near them",
        why: "The road is the problem. A copy near the users makes it short.",
      },
      {
        scenario:
          "What is slower: one read from RAM or one query to a server in the same data centre?",
        choices: ["RAM", "Both are about the same", "The query, by thousands of times"],
        answer: "The query, by thousands of times",
        why: "RAM needs about 100 ns. The query needs 0.5 ms or more.",
      },
      {
        scenario: "Each page calls 100 services at once. One call in 100 is slow.",
        choices: [
          "1 percent of the pages are slow",
          "More than half of the pages are slow",
          "No page is slow",
        ],
        answer: "More than half of the pages are slow",
        why: "The page waits for the slowest call. The chance that all 100 are fast is only 37 percent.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Which latency numbers do you know? RAM, SSD, network?",
        "A page needs 100 queries. How long does it take?",
        "What is the N+1 problem, and how do you find it?",
        "What does Promise.all improve, and what not?",
        "Why is a site slow for users far away, although the server is fast?",
        "What is p99, and why not use the average?",
      ],
      qa: [
        {
          question: "Which latency numbers should a developer know?",
          sampleAnswer:
            "Roughly: the CPU cache 1 nanosecond, RAM 100 nanoseconds, one read from an SSD 100 microseconds, a server in the same data centre half a millisecond to one millisecond, and another continent 100 to 200 milliseconds.\n\nThe exact values differ. What matters are the steps: a network trip is thousands of times slower than RAM. So I count trips before I think about faster code.",
        },
        {
          question:
            "A list page is fast on your laptop and slow in production. What do you suspect?",
          sampleAnswer:
            "First N+1: one query for the list and one more for each row. On my laptop, one trip takes a fraction of a millisecond, so nobody notices. In production, each trip is longer, and the time multiplies.\n\nI count the queries for one page in the log. If the number grows with the list, I use a JOIN, or a second query with all ids. In my test with 20 ms added to each trip, the JOIN brought 2,400 ms down to 23 ms.",
        },
        {
          question: "When does Promise.all help, and what are its limits?",
          sampleAnswer:
            "It helps when several calls do not need each other. I then wait for the slowest one and not for the sum. 40, 60 and 200 ms take 200 instead of 300.\n\nIt does not help if one call needs the answer of another. It does not reduce the number of calls, so a small connection pool still makes them queue. And I would not start thousands at once. One call for many things is better.",
        },
        {
          question:
            "Your server answers in 15 ms, but users on another continent wait more than 600 ms. Why?",
          sampleAnswer:
            "Because of the distance. Light in glass needs about 1 ms for every 100 km there and back. To a place 12,500 km away, that is at least 125 ms, and really about 200.\n\nA first visit needs a trip for TCP, one for TLS and one for the request. I would use a CDN, keep connections open and make fewer requests. A server near the users helps only if the data is near too.",
        },
        {
          question: "What is p99, and why do you look at it?",
          sampleAnswer:
            "99 percent of the requests are at least as fast as p99. It shows the bad experience, which the average hides.\n\nIt also affects more people than it seems. If a page makes 100 calls at once and one call in 100 is slow, about 63 percent of the pages are slow. So I watch p50 for the normal case and p99 for the slow one, and I look for what the slow requests share.",
        },
      ],
    },
    quiz: {
      question:
        "An endpoint makes 100 queries one after another, 1 ms each, and then calculates for 2 ms. What do you change first?",
      options: [
        {
          label: "The calculation: make it twice as fast",
          isCorrect: false,
          feedback: "This saves 1 ms of about 102.",
        },
        {
          label: "The 100 queries: turn them into one or two",
          isCorrect: true,
          feedback: "Right. About 100 ms are waiting time on the road. That is almost everything.",
        },
        {
          label: "The database: buy a faster SSD",
          isCorrect: false,
          feedback: "The time is in the 100 trips. A faster disk does not make them fewer.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: CPU മുതൽ മറ്റൊരു ഭൂഖണ്ഡം വരെ, ഓരോന്നിനും എത്ര സമയം",
        oneLiner:
          "Chip-ന്റെ സ്വന്തം ചെറിയ മെമ്മറിയിൽ നിന്ന് വായിക്കാൻ ഏകദേശം സെക്കൻഡിന്റെ നൂറുകോടിയിലൊന്ന് മതി. മറ്റൊരു ഭൂഖണ്ഡത്തിലെ server-നോട് ചോദിക്കാൻ ഏകദേശം സെക്കൻഡിന്റെ അഞ്ചിലൊന്ന് വേണം. ഈ കുറച്ച് നമ്പറുകൾ അറിഞ്ഞാൽ അളക്കുന്നതിന് മുൻപേ പലപ്പോഴും എന്താണ് പതുക്കെയെന്ന് കാണാം: മിക്കപ്പോഴും, എത്ര തവണ പോയി ചോദിക്കുന്നു എന്നതാണ് കാര്യം.",
        whatIsIt:
          "മറുപടി വരുന്നത് വരെ കാത്തിരിക്കുന്ന സമയമാണ് latency. ഡാറ്റ ഇരിക്കാവുന്ന ഓരോ സ്ഥലത്തിനും സ്വന്തം latency ഉണ്ട്, കാരണം ഓരോന്നും നിർമ്മിച്ചിരിക്കുന്നത് വേറെ രീതിയിലാണ്, CPU-വിൽ നിന്നുള്ള അകലവും വേറെയാണ്.\n\nCPU-വിന് സ്വന്തം chip-ൽ തന്നെ വളരെ ചെറിയ ഒരു മെമ്മറിയുണ്ട്, CPU cache. RAM ഏതാനും സെന്റിമീറ്റർ അകലെയാണ്. SSD കൂടുതൽ പതുക്കെയാണ്, പക്ഷേ കറന്റ് ഇല്ലാതെയും ഡാറ്റ സൂക്ഷിക്കും. മറ്റൊരു കമ്പ്യൂട്ടറിലേക്ക് network വഴി മാത്രമേ എത്താൻ കഴിയൂ.\n\nസമയങ്ങൾ ചെറുതാണ്, അതുകൊണ്ട് ചെറിയ അളവുകൾ വേണം. ഒരു സെക്കൻഡിൽ 1,000 milliseconds (ms). ഒരു millisecond-ൽ 1,000 microseconds (µs). ഒരു microsecond-ൽ 1,000 nanoseconds (ns). ഏകദേശം 100 ms ആകുമ്പോൾ വൈകൽ മനുഷ്യർക്ക് അനുഭവപ്പെട്ടു തുടങ്ങും.",
        whyItMatters:
          "നമ്പറുകൾ മനഃപാഠമാക്കുന്നത് എന്തിന്? അവ തമ്മിലുള്ള പടികൾ അത്ര വലുതാണ്. അടുത്തുള്ള ഒരു server RAM-നേക്കാൾ ഇരട്ടിയല്ല, ഏകദേശം 5,000 മടങ്ങോ അതിലധികമോ പതുക്കെയാണ്. യാത്രകൾ എണ്ണുന്നതിലെ തെറ്റ് മിക്ക പതുക്കെയുള്ള കോഡിനേക്കാളും മോശമാണ്.\n\nഏകദേശം മാത്രം മതിയോ? മതി, കാരണം ഓരോ കമ്പ്യൂട്ടറും വ്യത്യസ്തമാണ്, പുതിയവയ്ക്ക് വേഗം കൂടും. പക്ഷേ ക്രമം മാറില്ല: chip, RAM, SSD, network, മറ്റൊരു ഭൂഖണ്ഡം.\n\nInterview-ൽ ഇത് നിങ്ങൾക്ക് ഏകദേശം കണക്കാക്കാൻ കഴിയുമെന്ന് കാണിക്കും. ചോദ്യം: ഒരു page-ന് ഒന്നിനുപുറകെ ഒന്നായി 50 queries വേണം, ഓരോന്നിനും 1 ms. ഉടൻ പറയാം: എങ്കിൽ page കുറഞ്ഞത് 50 ms കാത്തിരിക്കും.",
        analogy:
          "റെസ്റ്റോറന്റിലെ അടുക്കള ഓർക്കുക. Chef-ന്റെ മുന്നിലെ ചെറിയ tray ഒരു സെക്കൻഡ് അകലെയാണ്. Counter ഏകദേശം രണ്ട് മിനിറ്റ് അകലെ. ഗോഡൗൺ ഒരു ദിവസം മുഴുവൻ അകലെ. മറ്റൊരു ഭൂഖണ്ഡത്തിലെ supplier-ന് വർഷങ്ങൾ വേണം.\n\nയഥാർത്ഥ അടുക്കള ഇങ്ങനെയല്ല. പക്ഷേ ഏറ്റവും ചെറിയ സമയം ഒരു സെക്കൻഡായി വലിച്ചുനീട്ടിയാൽ കമ്പ്യൂട്ടർ ഇങ്ങനെയാണ്.\n\nഓരോ മുട്ടയ്ക്കും വേണ്ടി ലോറി 100 തവണ supplier-ന്റെ അടുത്ത് പോകുമ്പോൾ നല്ല chef ഉള്ളി വേഗത്തിൽ അരിയാൻ നോക്കില്ല. മുഴുവൻ ലിസ്റ്റുമായി ലോറി ഒരിക്കൽ വിടും.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["Chef", "CPU core", "ജോലി ചെയ്യുന്നു"],
            ["Chef-ന്റെ മുന്നിലെ ചെറിയ tray", "CPU cache", "ഇപ്പോൾ വേണ്ട കുറച്ച് സാധനങ്ങൾ വെക്കുന്നു"],
            ["Counter", "RAM", "തുറന്നിരിക്കുന്നതെല്ലാം വെക്കുന്നു"],
            ["ഗോഡൗൺ", "SSD", "കറന്റ് ഇല്ലാതെയും ഡാറ്റ സൂക്ഷിക്കുന്നു"],
            [
              "ലോറി supplier-ന്റെ അടുത്ത് പോയി തിരികെ വരുന്നത്",
              "Round trip",
              "മറ്റൊരു കമ്പ്യൂട്ടറിനോട് ഒരു ചോദ്യം, അതിന്റെ മറുപടി",
            ],
            ["മറ്റൊരു ഭൂഖണ്ഡത്തിലെ supplier", "ദൂരെയുള്ള ഒരു server", "ഒരു മുട്ടയ്ക്ക് പോലും ഓരോ യാത്രയും നീണ്ടതാണ്"],
            ["മുഴുവൻ സാധനങ്ങളുടെ ലിസ്റ്റ്", "പല rows-ന് ഒരു query", "മറ്റ് യാത്രകൾ ലാഭിക്കുന്നു"],
          ],
        },
        sections: [
          {
            heading: "നമ്പറുകൾ, അവ എങ്ങനെ അനുഭവപ്പെടും",
            body: "ഒരു nanosecond ആർക്കും സങ്കൽപ്പിക്കാൻ കഴിയില്ല. അതുകൊണ്ട് മൂന്നാമത്തെ കോളം എല്ലാം വലിച്ചുനീട്ടുന്നു: ഒരു nanosecond ഒരു സെക്കൻഡ് ആണെന്ന് സങ്കൽപ്പിക്കുന്നു.\n\nഇവ ഏകദേശ നമ്പറുകളാണ്. യഥാർത്ഥ കമ്പ്യൂട്ടറുകളിൽ ചിലപ്പോൾ രണ്ടോ മൂന്നോ മടങ്ങ് വ്യത്യാസം വരാം. അക്കങ്ങളല്ല, പടികൾ പഠിക്കുക.",
            table: {
              columns: ["ഡാറ്റ എവിടെ", "ഏകദേശം", "1 ns = 1 സെക്കൻഡ് ആയിരുന്നെങ്കിൽ", "അടുക്കളയിൽ"],
              rows: [
                ["CPU cache, ഏറ്റവും വേഗമുള്ള ഭാഗം (L1)", "1 ns", "1 സെക്കൻഡ്", "Tray"],
                ["RAM", "100 ns", "ഏകദേശം 2 മിനിറ്റ്", "Counter"],
                ["SSD, ഒരു ചെറിയ വായന", "100 µs", "ഏകദേശം ഒരു ദിവസം", "ഗോഡൗൺ"],
                [
                  "അതേ data centre-ലെ മറ്റൊരു server, പോയി വരാൻ",
                  "0.5 മുതൽ 1 ms വരെ",
                  "6 മുതൽ 12 ദിവസം വരെ",
                  "നഗരത്തിലെ ഒരു supplier",
                ],
                [
                  "കറങ്ങുന്ന പഴയ disk (HDD), ഒരു വായന",
                  "10 ms",
                  "4 മാസം",
                  "പതുക്കെയുള്ള ഒരൊറ്റ ലിഫ്റ്റുള്ള ഗോഡൗൺ",
                ],
                [
                  "മറ്റൊരു ഭൂഖണ്ഡത്തിലെ server, പോയി വരാൻ",
                  "100 മുതൽ 200 ms വരെ",
                  "3 മുതൽ 6 വർഷം വരെ",
                  "കടലിനക്കരെയുള്ള supplier",
                ],
              ],
            },
            points: [
              "ഞങ്ങളുടെ laptop-ൽ RAM-ലെ ഏതെങ്കിലും ഒരു സ്ഥലത്തേക്ക് ചാടാൻ ഏകദേശം 100 ns, ഏറ്റവും വേഗമുള്ള cache-ൽ നിന്ന് വായിക്കാൻ ഏകദേശം 2 ns.",
              "അതേ കമ്പ്യൂട്ടറിലെ Postgres-ൽ വളരെ ചെറിയ ഒരു query-ക്ക് ഏകദേശം 0.3 ms, ശരിക്കുള്ള ഒരു വഴി ഇടയിൽ ഇല്ലാതിരുന്നിട്ടും. ഓരോ query-ക്കും Node, operating system, Postgres എന്നിവയ്ക്കെല്ലാം ജോലിയുണ്ട്.",
              "വലുപ്പവും പ്രധാനമാണ്. ആദ്യ byte വരെയുള്ള കാത്തിരിപ്പാണ് latency. 10 MB ഫയൽ മുഴുവൻ ഒഴുകിയെത്താൻ പിന്നെയും സമയം വേണം. ചെറിയ മറുപടികൾക്ക് കാത്തിരിപ്പ് തന്നെയാണ് മിക്കവാറും എല്ലാം.",
            ],
          },
          {
            heading: "Round trips എണ്ണുക",
            body: "മറ്റൊരു കമ്പ്യൂട്ടറിനോട് ഒരു ചോദ്യവും അതിന്റെ മറുപടിയും ചേർന്നതാണ് ഒരു round trip. ഒരു യാത്രയുടെ സമയം മാറ്റാൻ പ്രയാസമാണ്. യാത്രകളുടെ എണ്ണം നിങ്ങളുടെ കൈയിലാണ്.\n\nഎല്ലാവർക്കും പറ്റുന്ന തെറ്റിന് N+1 എന്ന് പറയും. ഒരു query കൊണ്ട് ഒരു list എടുക്കും, പിന്നെ അതിലെ N rows-ൽ ഓരോന്നിനും വീണ്ടും ചോദിക്കും. 100 orders ആണെങ്കിൽ 101 യാത്രകൾ.",
            code: {
              language: "js",
              title: "trips.mjs: 101 trips, or one",
              code: `import { Pool } from "pg";
const pool = new Pool({ max: 10 }); // address and password come from the environment

const latest = "SELECT id, user_id FROM orders ORDER BY id DESC LIMIT 100";

// 101 round trips: one for the list, then one for each order.
async function slow() {
  const { rows: orders } = await pool.query(latest);
  for (const order of orders) {
    const { rows } = await pool.query("SELECT name FROM users WHERE id = $1", [order.user_id]);
    order.name = rows[0].name;
  }
  return orders;
}

// 1 round trip: the database puts both together.
async function fast() {
  const { rows } = await pool.query(
    \`SELECT o.id, o.user_id, u.name
     FROM orders o JOIN users u ON u.id = o.user_id
     ORDER BY o.id DESC LIMIT 100\`,
  );
  return rows;
}`,
            },
            table: {
              columns: [
                "ഞങ്ങളുടെ ടെസ്റ്റ്: user-ന്റെ പേരോടെ 100 orders",
                "അതേ കമ്പ്യൂട്ടറിലെ Postgres",
                "ഓരോ യാത്രയും 20 ms വൈകിച്ചപ്പോൾ",
              ],
              rows: [
                ["101 queries, ഒന്നിനുപുറകെ ഒന്നായി", "27 ms", "2,400 ms"],
                ["List-ന് ഒന്ന്, പിന്നെ 10 connections വഴി 100 എണ്ണം ഒരുമിച്ച്", "7 ms", "280 ms"],
                ["രണ്ട് queries: list, പിന്നെ ANY($1) കൊണ്ട് എല്ലാ users-ഉം", "1 ms", "50 ms"],
                ["JOIN ഉള്ള ഒരു query", "0.5 ms", "23 ms"],
              ],
            },
            points: [
              "സ്വന്തം കമ്പ്യൂട്ടറിൽ 27 ms വേഗമായി തോന്നും. അതുകൊണ്ടാണ് ഉണ്ടാക്കുമ്പോൾ N+1 ആരും ശ്രദ്ധിക്കാത്തത്. Database മറ്റൊരു machine-ൽ ആകുമ്പോൾ അത് പുറത്തുവരും. അവസാനത്തെ കോളത്തിന് ഞങ്ങൾ യഥാർത്ഥ network ഉപയോഗിച്ചില്ല: ഒരു ചെറിയ പ്രോഗ്രാം ഓരോ message-ഉം വൈകിച്ചു. സാധാരണ ജോലി കൂടി ചേർന്നപ്പോൾ ഒരു യാത്രയ്ക്ക് ഏകദേശം 23 ms ആയി.",
              "MongoDB-യിലും ഇതുതന്നെ: ഓരോന്നിനും findOne വിളിക്കുന്നതിന് പകരം $lookup, അല്ലെങ്കിൽ { _id: { $in: ids } } ഉള്ള ഒരു find ഉപയോഗിക്കുക.",
              "Queries നിങ്ങൾക്കായി എഴുതുന്ന libraries (ORMs) ഇത് മറച്ചുവെച്ചേക്കാം. Query log ഓണാക്കി ഒരു page-ന് എത്ര വരികളെന്ന് എണ്ണുക.",
            ],
          },
          {
            heading: "ഒരേ സമയം ചോദിക്കുന്നത്",
            body: "ചിലപ്പോൾ മൂന്ന് വ്യത്യസ്ത മറുപടികൾ വേണം, ഒന്നും മറ്റൊന്നിനെ ആശ്രയിക്കുന്നില്ല. എങ്കിൽ ഒന്ന് കിട്ടിയിട്ട് അടുത്തത് ചോദിക്കാൻ കാത്തിരിക്കേണ്ട. മൂന്നും തുടങ്ങുക, എല്ലാത്തിനുമായി ഒരുമിച്ച് കാത്തിരിക്കുക.\n\nപക്ഷേ ഏറ്റവും പതുക്കെയുള്ളതാണ് തീരുമാനിക്കുന്നത്. 40, 60, 200 ms വേണ്ട വിളികളാണെങ്കിൽ 300-ന് പകരം 200 ms കാത്തിരിക്കും. 40 ms-ന്റേത് വേഗത്തിലാക്കിയാൽ ഒന്നും മാറില്ല.",
            code: {
              language: "js",
              title: "together.mjs: Promise.all waits for the slowest one",
              code: `import { setTimeout as wait } from "node:timers/promises";
const answerAfter = (ms) => wait(ms, \`\${ms} ms\`); // stands for a call to another server

console.time("one after another");
await answerAfter(40);
await answerAfter(60);
await answerAfter(200);
console.timeEnd("one after another"); // about 300 ms

console.time("together");
await Promise.all([answerAfter(40), answerAfter(60), answerAfter(200)]);
console.timeEnd("together"); // about 200 ms: as long as the slowest one`,
            },
            points: [
              "വിളികൾ പരസ്പരം ആശ്രയിക്കുന്നില്ലെങ്കിൽ മാത്രമേ ഇത് നടക്കൂ. രണ്ടാമത്തെ വിളിക്ക് user-ന്റെ id വേണമെങ്കിൽ അത് കാത്തിരിക്കണം. അപ്പോൾ രണ്ടും ഒരു query-യിൽ ചെയ്യാൻ നോക്കുക.",
              "മറുവശത്തിന് പരിധികളുണ്ട്. Pool-ൽ 10 connections ആണെങ്കിൽ 100 queries ഏകദേശം പത്ത് റൗണ്ടായി പോകും. മുകളിലെ പട്ടികയിലെ രണ്ടാമത്തെ വരി ഒരൊറ്റ യാത്രയുടെ വേഗത്തിൽ എത്താത്തത് അതുകൊണ്ടാണ്.",
              "ഒരു വിളി പരാജയപ്പെട്ടാൽ Promise.all ഉടൻ error തരും. മറ്റ് വിളികൾ അവസാനം വരെ ഓടും. നല്ലതോ ചീത്തയോ ആയ എല്ലാ ഫലങ്ങളും വേണമെങ്കിൽ Promise.allSettled ഉപയോഗിക്കുക.",
            ],
          },
          {
            heading: "ദൂരം: വെളിച്ചത്തേക്കാൾ വേഗം ഒന്നിനുമില്ല",
            body: "നീണ്ട cables ഗ്ലാസ് കൊണ്ടുള്ളതാണ്, fibre എന്ന് പറയും. ഡാറ്റ അതിലൂടെ വെളിച്ചമായി പോകുന്നു. ഗ്ലാസിൽ വെളിച്ചം ഒരു millisecond-ൽ ഏകദേശം 200 km പോകും. പോയി വരാനാണെങ്കിൽ ഒരു millisecond-ൽ 100 km.\n\nഈ പരിധി physics ആണ്. വേഗമുള്ള server-നോ നല്ല കോഡിനോ അത് മറികടക്കാൻ കഴിയില്ല. യഥാർത്ഥ cables വളഞ്ഞ വഴിയിലൂടെയും പോകും, വഴിയിലുള്ള machines-നും സമയം വേണം.",
            table: {
              columns: ["ഇന്ത്യയിൽ നിന്ന്", "നേർവഴി ദൂരം", "പോയി വരാൻ കുറഞ്ഞത്", "സാധാരണ"],
              rows: [
                ["1,000 km അകലെയുള്ള നഗരം", "1,000 km", "10 ms", "ഏകദേശം 20 ms"],
                ["Frankfurt, ജർമ്മനി", "ഏകദേശം 6,500 km", "65 ms", "ഏകദേശം 130 ms"],
                ["അമേരിക്കയുടെ കിഴക്കൻ തീരം", "ഏകദേശം 12,500 km", "125 ms", "ഏകദേശം 200 ms"],
              ],
            },
            points: [
              "ആദ്യ സന്ദർശനത്തിന് പല യാത്രകൾ വേണം: TCP-ക്ക് ഒന്ന്, TLS-ന് ഒന്ന്, request-ന് തന്നെ ഒന്ന്. ഓരോന്നിനും 200 ms ആണെങ്കിൽ ആദ്യ byte എത്താൻ 600 ms.",
              "രണ്ട് പരിഹാരങ്ങളേയുള്ളൂ: കുറച്ച് യാത്രകൾ, അല്ലെങ്കിൽ ചെറിയ വഴി. Connections തുറന്നുവെക്കുക. ഫയലുകൾ CDN-ൽ വെക്കുക. പല നഗരങ്ങളിലുള്ള servers-ന്റെ network ആണത്, user-ന് അടുത്തുള്ള ഒന്നിന് മറുപടി പറയാം.",
              "Server database-ന്റെ അടുത്ത് വെക്കുക. User server-ലേക്ക് ഒരു യാത്ര നടത്തുമ്പോൾ server database-ലേക്ക് പത്തെണ്ണം നടത്തിയേക്കാം.",
            ],
          },
          {
            heading: "p50, p95, p99: പതുക്കെയുള്ള requests ഒളിച്ചിരിക്കും",
            body: "1,000 requests എടുത്ത് സമയം അനുസരിച്ച് അടുക്കുക, ഏറ്റവും വേഗമുള്ളത് ആദ്യം. നടുവിലുള്ളതാണ് p50: പകുതി അത്രയെങ്കിലും വേഗമാണ്. p95-ന് അത് 95 ശതമാനം. p99-ന് 99 ശതമാനം. ഏറ്റവും പതുക്കെയുള്ള ഒരു ശതമാനം മാത്രമാണ് അതിന് ശേഷമുള്ളത്.\n\nശരാശരി പ്രശ്നം മറച്ചുവെക്കും. 940 requests-ന് 40 ms, 40 എണ്ണത്തിന് 300 ms, 20 എണ്ണത്തിന് 2,000 ms എന്ന് കരുതുക. ശരാശരി 90 ms, പക്ഷേ ഒരു user പോലും 90 ms കാത്തിരുന്നിട്ടില്ല.\n\n100-ൽ ഒന്ന് എന്നത് അപൂർവ്വമല്ല. ഒരു page പല വിളികൾ നടത്തിയാൽ അതിൽ ഏതും പതുക്കെയുള്ളതാകാം, page ഏറ്റവും പതുക്കെയുള്ളതിനായി കാത്തിരിക്കും.",
            code: {
              language: "js",
              title: "chance.mjs: how often does a page meet a slow call?",
              code: `// One call: normally about 10 ms, but one in 100 takes 1,000 ms.
const call = () => (Math.random() < 0.01 ? 1000 : 5 + Math.random() * 10);

function slowPages(callsPerPage, pages = 100_000) {
  let slow = 0;
  for (let i = 0; i < pages; i++) {
    const times = Array.from({ length: callsPerPage }, call);
    if (Math.max(...times) === 1000) slow++; // all at once: the slowest one decides
  }
  return Math.round((slow / pages) * 100) + "% of the pages are slow";
}

for (const n of [1, 10, 50, 100]) console.log(n, "calls:", slowPages(n));
// 1 call: 1%   10 calls: 10%   50 calls: 39 or 40%   100 calls: 63%`,
            },
            table: {
              columns: ["ഞങ്ങളുടെ ഉദാഹരണം", "അളവ്", "എന്ത് പറയുന്നു"],
              rows: [
                ["p50", "40 ms", "സാധാരണ user-ന് സന്തോഷം"],
                ["p95", "300 ms", "ചിലർക്ക് കാത്തിരിക്കണം"],
                ["p99", "2,000 ms", "100-ൽ ഒരാളെങ്കിലും രണ്ട് സെക്കൻഡ് കാത്തിരിക്കുന്നു"],
                ["ശരാശരി", "90 ms", "നന്നായി തോന്നും, പക്ഷേ ആരുടെയും അനുഭവമല്ല"],
              ],
            },
            points: [
              "ഒരു page-ന് വേണ്ടി പല services-നോട് ചോദിക്കുന്നതിന് fan-out എന്ന് പറയും. 100 വിളികൾ ആയപ്പോൾ ഞങ്ങളുടെ simulation-ൽ 63 ശതമാനം pages-നും പതുക്കെയുള്ള ഒരു വിളിയെങ്കിലും കിട്ടി.",
              "പതുക്കെയാകാനുള്ള സാധാരണ കാരണങ്ങൾ: garbage collector പ്രോഗ്രാം ഒരു നിമിഷം നിർത്തുന്നു, query ഒരു lock-നായി കാത്തിരിക്കുന്നു, ഡാറ്റ ഇതുവരെ cache-ൽ ഇല്ല, disk എഴുത്തിന്റെ തിരക്കിലാണ്, അല്ലെങ്കിൽ ഒരു retry വേണ്ടിവന്നു.",
              "സാധാരണ അവസ്ഥ കാണാൻ p50 നോക്കുക, മോശം അവസ്ഥ കാണാൻ p99. ആവശ്യത്തിന് requests വേണം: 50 എണ്ണം മാത്രമാണെങ്കിൽ p99 എന്നത് ഒരൊറ്റ request ആണ്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഒരു loop-നുള്ളിൽ query-ക്കോ fetch-നോ വേണ്ടിയുള്ള await ഉണ്ടോ?",
            ifYes: "എണ്ണുക: loop എത്ര തവണ ഓടും? എല്ലാ rows-നും ഒരു query ആക്കുക.",
            ifNo: "എങ്കിൽ request ഒന്നിനുപുറകെ ഒന്നായി എത്ര വ്യത്യസ്ത വിളികൾ നടത്തുന്നു എന്ന് നോക്കുക.",
          },
          {
            question: "ഒരു വിളിക്ക് മറ്റൊന്നിന്റെ മറുപടി വേണോ?",
            ifYes: "എങ്കിൽ കാത്തിരിക്കണം. Server-ലോ SQL-ലോ ഒന്നാക്കാൻ നോക്കുക.",
            ifNo: "ഒരുമിച്ച് തുടങ്ങുക. ഏറ്റവും പതുക്കെയുള്ളതിന് മാത്രം കാത്തിരുന്നാൽ മതി.",
          },
          {
            question: "User server-ൽ നിന്ന് ദൂരെയാണോ?",
            ifYes:
              "ഓരോ യാത്രയ്ക്കും 100 ms-ഓ അതിലധികമോ വരാം. യാത്രകൾ കുറയ്ക്കുക, CDN, അല്ലെങ്കിൽ user-ന് അടുത്ത് ഒരു server.",
            ifNo: "എങ്കിൽ പ്രശ്നം വഴിയാകാൻ സാധ്യത കുറവാണ്. Queries നോക്കുക.",
          },
          {
            question: "p50 നല്ലതാണ്, എന്നിട്ടും ആളുകൾ പരാതി പറയുന്നുണ്ടോ?",
            ifYes: "p95, p99 നോക്കുക, പതുക്കെയുള്ള requests-ന് പൊതുവായി എന്തുണ്ടെന്ന് കണ്ടെത്തുക.",
            ifNo: "p50-ഉം മോശമാണെങ്കിൽ എല്ലാവർക്കും പതുക്കെയാണ്. സാധാരണ request-ലെ ഏറ്റവും വലിയ ഭാഗം കണ്ടെത്തുക.",
          },
        ],
        howItWorks: [
          "Request ചെയ്യുന്നതെല്ലാം എഴുതുക: ഓരോ query, ഓരോ വിളി, ഓരോ ഫയൽ.",
          "ഏതൊക്കെ പരസ്പരം കാത്തിരിക്കുന്നു, ഏതൊക്കെ ഒരുമിച്ച് ഓടാം എന്ന് അടയാളപ്പെടുത്തുക.",
          "പരസ്പരം കാത്തിരിക്കുന്നവയുടെ എണ്ണം ഒരു യാത്രയുടെ സമയം കൊണ്ട് ഗുണിക്കുക.",
          "കിട്ടിയത് അളന്നതുമായി താരതമ്യം ചെയ്യുക. വലിയ വ്യത്യാസമുണ്ടെങ്കിൽ നിങ്ങൾ എന്തോ വിട്ടുപോയിട്ടുണ്ട്.",
          "ആദ്യം യാത്രകൾ കുറയ്ക്കുക. പിന്നെ വഴി ചെറുതാക്കുക. കോഡിന്റെ വേഗം അവസാനം.",
          "വീണ്ടും അളക്കുക. ശരാശരി മാത്രമല്ല, p99-ഉം നോക്കുക.",
        ],
        wordsToKnow: [
          { term: "Latency", plain: "മറുപടി വരുന്നത് വരെ കാത്തിരിക്കുന്ന സമയം." },
          { term: "Round trip", plain: "മറ്റൊരു കമ്പ്യൂട്ടറിനോട് ഒരു ചോദ്യവും അതിന്റെ മറുപടിയും." },
          { term: "Nanosecond (ns)", plain: "സെക്കൻഡിന്റെ നൂറുകോടിയിലൊന്ന്." },
          { term: "Microsecond (µs)", plain: "സെക്കൻഡിന്റെ പത്തുലക്ഷത്തിലൊന്ന്, അതായത് 1,000 ns." },
          { term: "Millisecond (ms)", plain: "സെക്കൻഡിന്റെ ആയിരത്തിലൊന്ന്, അതായത് 1,000 µs." },
          { term: "CPU cache", plain: "CPU chip-ലുള്ള വളരെ ചെറുതും വേഗമുള്ളതുമായ മെമ്മറി." },
          { term: "HDD", plain: "കറങ്ങുന്ന തട്ടുകളുള്ള പഴയതരം disk. ഒരു കൈ ആദ്യം ഡാറ്റയുടെ അടുത്തേക്ക് നീങ്ങണം." },
          { term: "N+1", plain: "List-ന് ഒരു query, പിന്നെ അതിലെ N rows-ൽ ഓരോന്നിനും ഒന്ന് കൂടി." },
          { term: "Data centre", plain: "നിറയെ servers ഉള്ള കെട്ടിടം." },
          { term: "Fibre", plain: "ഡാറ്റ വെളിച്ചമായി പോകുന്ന ഗ്ലാസ് cable." },
          { term: "p50", plain: "പകുതി requests-ഉം അത്രയെങ്കിലും വേഗമാണ്. Median എന്നും പറയും." },
          { term: "p99", plain: "100-ൽ 99 requests-ഉം അത്രയെങ്കിലും വേഗമാണ്." },
          { term: "Fan-out", plain: "മറ്റ് പല services-നെയും വിളിക്കുന്ന ഒരു request." },
        ],
        whenToUse:
          "എന്തെങ്കിലും design ചെയ്യുമ്പോഴും എന്തെങ്കിലും പതുക്കെയാകുമ്പോഴും ഈ നമ്പറുകൾ ഉപയോഗിക്കുക. യാത്രകൾ എണ്ണുക, ഒരു യാത്രയുടെ സമയം കൊണ്ട് ഗുണിക്കുക, പ്രശ്നം എത്ര വലുതാണെന്ന് മനസ്സിലാകും.\n\nകൃത്യമായ അളവുകളായി എടുക്കരുത്. ഒരു കാര്യത്തിന് nanoseconds ആണോ milliseconds ആണോ seconds ആണോ വേണ്ടതെന്ന് മാത്രമേ അവ പറയൂ. സ്വന്തം ആപ്പിന്റെ കാര്യം തീരുമാനിക്കാൻ സ്വന്തം ആപ്പ് അളക്കുക.",
        complexityOrCost:
          "കാത്തിരിപ്പ് സമയം ഏകദേശം = ഒന്നിനുപുറകെ ഒന്നായുള്ള യാത്രകളുടെ എണ്ണം x ഒരു യാത്രയുടെ സമയം.\n\nDatabase ദൂരെയാണെന്ന പോലെ ഞങ്ങളുടെ ടെസ്റ്റിൽ ഓരോ യാത്രയും മനഃപൂർവ്വം 20 ms വൈകിച്ചു. അപ്പോൾ 101 queries ഉള്ള ഒരു list-ന് ഏകദേശം 2,400 ms. അതേ list ഒരൊറ്റ query-യിൽ 23 ms.",
        commonTrap:
          "സമയം പോകുന്നത് വഴിയിലായിരിക്കെ കോഡിന്റെ വേഗം കൂട്ടുന്നത്.\n\nRequest database-ലേക്ക് 100 യാത്രകൾ നടത്തുന്നുണ്ടെങ്കിൽ കണക്കുകൂട്ടലിൽ 1 ms ലാഭിച്ചിട്ട് കാര്യമില്ല. ആദ്യം യാത്രകൾ എണ്ണുക.",
        realWork: [
          {
            situation: "Order list നിങ്ങളുടെ laptop-ൽ വേഗം, യഥാർത്ഥ site-ൽ പതുക്കെ",
            notice: "ഇവിടെ 27 ms, അവിടെ 2 സെക്കൻഡിൽ കൂടുതൽ.",
            think: "യാത്രകളുടെ എണ്ണം ഒന്നുതന്നെ, പക്ഷേ അവിടെ ഓരോ യാത്രയും നീണ്ടതാണ്.",
            act: "Query log ഓണാക്കി ഒരു page-ന്റെ queries എണ്ണുക. List നീളുമ്പോൾ എണ്ണം കൂടുന്നുണ്ടെങ്കിൽ അത് N+1 ആണ്. JOIN, അല്ലെങ്കിൽ എല്ലാ ids-ഉം ഉള്ള ഒരു query ഉപയോഗിക്കുക.",
          },
          {
            situation: "ഒരു dashboard നാല് പെട്ടികൾ load ചെയ്യുന്നു, രണ്ട് സെക്കൻഡ് എടുക്കുന്നു",
            notice: "Browser-ന്റെ network tab-ൽ വിളികൾ കോണിപ്പടി പോലെ: ഒന്ന് തീരുമ്പോൾ അടുത്തത് തുടങ്ങുന്നു.",
            think: "അവയ്ക്ക് പരസ്പരം ആവശ്യമില്ല, എന്നിട്ടും കാത്തിരിക്കുന്നു.",
            act: "Promise.all കൊണ്ട് ഒരുമിച്ച് തുടങ്ങുക. പിന്നെ വീണ്ടും അളന്ന് ഏറ്റവും പതുക്കെയുള്ളത് നോക്കുക, ഇനി അത് മാത്രമാണ് പ്രധാനം.",
          },
          {
            situation: "Site പതുക്കെയാണെന്ന് അമേരിക്കയിലെ customers പറയുന്നു. നിങ്ങളുടെ server മുംബൈയിലാണ്",
            notice: "Server log-ൽ 15 ms. Users അര സെക്കൻഡിൽ കൂടുതൽ കാത്തിരിക്കുന്നു.",
            think: "ഓരോ യാത്രയ്ക്കും ഏകദേശം 200 ms, ആദ്യ സന്ദർശനത്തിന് പല യാത്രകൾ വേണം.",
            act: "നിങ്ങളുടെ മേശയിൽ നിന്നല്ല, അവിടെനിന്ന് അളക്കുക. ഫയലുകൾ CDN-ൽ വെക്കുക, connections തുറന്നുവെക്കുക, ചെറിയ requests ഒന്നാക്കുക. അവിടെ ഒരുപാട് customers ഉണ്ടെങ്കിൽ മാത്രമേ രണ്ടാമത്തെ server ലാഭമാകൂ.",
          },
          {
            situation: "ശരാശരി നല്ലതാണ്, പക്ഷേ പരാതികൾ വരുന്നു",
            notice: "ശരാശരി 90 ms, പക്ഷേ page നിന്നുപോകുന്നു എന്ന് ചില users എഴുതുന്നു.",
            think: "ശരാശരി പതുക്കെയുള്ളവയെ മറയ്ക്കുന്നു.",
            act: "p50, p95, p99 കാണിക്കുക. പിന്നെ log-ൽ നിന്ന് പതുക്കെയുള്ള പത്ത് requests എടുത്ത് പൊതുവായി എന്തുണ്ടെന്ന് നോക്കുക: ഒരേ query, ഒരു വലിയ customer, ഒരേ മിനിറ്റ്.",
          },
          {
            situation: "രാവിലത്തെ ആദ്യ request പതുക്കെ, പിന്നീടുള്ളതെല്ലാം വേഗം",
            notice: "രണ്ട് സെക്കൻഡ്, പിന്നെ 50 ms.",
            think:
              "ഇതിന് cold start എന്ന് പറയും: server തുടങ്ങണമായിരുന്നു, connections പുതിയതാണ്, ഡാറ്റ ഇതുവരെ RAM-ൽ ഇല്ല.",
            act: "ആദ്യത്തെ request വേറെയായി അളക്കുക. പ്രധാനമാണെങ്കിൽ ഒരു server എപ്പോഴും ഓടിക്കുക, തുടക്കത്തിൽ തന്നെ connections തുറക്കുക. ദിവസം ഒരാൾക്ക് മാത്രമാണെങ്കിൽ വിട്ടേക്കുക.",
          },
          {
            situation: "ഒരു loop മാറ്റിയെഴുതണമെന്ന് സഹപ്രവർത്തകൻ പറയുന്നു, മറ്റൊരു രീതിക്ക് ഇരട്ടി വേഗമുണ്ട്",
            notice: "Loop-ന് 0.2 ms. Request-ന് 180 ms.",
            think: "ലാഭം 180-ൽ 0.1 ms മാത്രം.",
            act: "180 ms എവിടെ പോകുന്നു എന്ന് അളക്കുക. Loop വായിക്കാൻ എളുപ്പമാണെങ്കിൽ അതിനെ വെറുതെ വിടുക.",
          },
        ],
        realWorldUse:
          "Netflix പല രാജ്യങ്ങളിലേക്ക് ഒരുപാട് ഡാറ്റ അയക്കുന്നു. വെളിച്ചത്തിന്റെ വേഗം കൂട്ടാൻ കഴിയില്ല, അതുകൊണ്ട് അവർ വഴി ചെറുതാക്കുന്നു. സിനിമകളുടെ പകർപ്പുള്ള സ്വന്തം servers internet providers-ന്റെ networks-നുള്ളിലോ അടുത്തോ വെക്കുന്നു. ഈ പദ്ധതിയുടെ പേര് Open Connect. നിങ്ങൾ play അമർത്തുമ്പോൾ സിനിമ സാധാരണ വരുന്നത് അടുത്തുള്ള ഒരു machine-ൽ നിന്നാണ്, മറ്റൊരു ഭൂഖണ്ഡത്തിൽ നിന്നല്ല.\n\nപ്രശ്നത്തിന്റെ മറ്റേ പകുതി Google എഞ്ചിനീയർമാർ The Tail at Scale എന്ന പ്രശസ്തമായ ലേഖനത്തിൽ വിവരിച്ചു. അവരുടെ ഉദാഹരണം ഞങ്ങളുടെ simulation-ലേത് തന്നെ: 100-ൽ ഒരു മറുപടി പതുക്കെയാണ്, ഒരു request 100 servers-നോട് ചോദിക്കുന്നു, എങ്കിൽ 63 ശതമാനം requests പതുക്കെയാകും.",
        edgeCases: [
          "ഇന്ന് വേഗം, update കഴിഞ്ഞാൽ പതുക്കെ: പുതിയ പതിപ്പ് തുടങ്ങുന്നത് ഒഴിഞ്ഞ caches-ഉമായാണ്, അതുകൊണ്ട് ആദ്യം എല്ലാ ചോദ്യവും database-ലേക്ക് പോകും. പരിഹാരം: ഇത് പ്രതീക്ഷിക്കുക, servers ഓരോന്നായി update ചെയ്യുക, പ്രധാന ഡാറ്റ നേരത്തെ നിറയ്ക്കുക.",
          "എല്ലാം ഒരുമിച്ചായാൽ വളരെ കൂടുതലാണ്: 10,000 വിളികളുള്ള Promise.all ഒരേസമയം വളരെയധികം തുറക്കും. മറുവശം പറ്റില്ലെന്ന് പറയും, അല്ലെങ്കിൽ നിങ്ങളുടെ മെമ്മറി നിറയും. പരിഹാരം: ഒരു വിളിയിൽ പലതും ചോദിക്കുക, അല്ലെങ്കിൽ ഏകദേശം പത്തെണ്ണം വീതമുള്ള കൂട്ടങ്ങളായി അയക്കുക.",
          "Cache ദൂരെയാണ്: സമയം ലാഭിക്കാൻ database-ന് മുന്നിൽ Redis വെച്ചു, RAM-ൽ ഡാറ്റ വെക്കുന്ന വേഗമുള്ള ഒരു store. പക്ഷേ അത് ലോകത്തിന്റെ മറ്റൊരു ഭാഗത്താണ്. ഇപ്പോൾ അതിൽ നിന്നുള്ള ഓരോ വായനയ്ക്കും 100 ms. പരിഹാരം: cache അത് ഉപയോഗിക്കുന്ന server-ന്റെ അടുത്ത് വേണം.",
          "50 requests-ൽ നിന്നുള്ള p99: നിങ്ങൾ 50 requests കൊണ്ട് ടെസ്റ്റ് ചെയ്ത് p99 പറയുന്നു. അത് ഏറ്റവും പതുക്കെയുള്ള ഒരൊറ്റ request മാത്രമാണ്. പരിഹാരം: 1,000 എണ്ണമെങ്കിലും എടുക്കുക, അപ്പോൾ ആ നമ്പറിന് പിന്നിൽ ഏകദേശം പത്ത് requests ഉണ്ടാകും.",
        ],
        seniorEdgeCases: [
          "കോഡ് user-ന് അടുത്ത്, ഡാറ്റ ദൂരെ: server കോഡ് user-ന് അടുത്തുള്ള നഗരത്തിലേക്ക് മാറ്റി, പക്ഷേ database മുംബൈയിൽ തന്നെ. കോഡ് പത്ത് queries നടത്തുന്നു, ഇപ്പോൾ ഓരോന്നും കടൽ കടക്കണം. മുൻപത്തേക്കാൾ പതുക്കെയാകും. ഡാറ്റയും കൂടെ മാറുന്നുണ്ടെങ്കിൽ, അല്ലെങ്കിൽ ഒരു യാത്ര മാത്രം മതിയെങ്കിൽ മാത്രം കോഡ് മാറ്റുക.",
          "അമിത മര്യാദയുള്ള load test: മുൻപത്തേതിന് മറുപടി കിട്ടിയാലേ ടെസ്റ്റ് tool അടുത്ത request അയക്കൂ. Server ഒരു സെക്കൻഡ് നിന്നാൽ tool-ഉം കാത്തിരിക്കും, പതുക്കെയുള്ള പലതിന് പകരം ഒന്ന് മാത്രം രേഖപ്പെടുത്തും. യഥാർത്ഥ users വന്നുകൊണ്ടേയിരിക്കുമായിരുന്നു. നിശ്ചിത വേഗത്തിൽ അയക്കുന്ന tool ഉപയോഗിക്കുക.",
          "Percentiles-ന്റെ ശരാശരി എടുക്കാൻ കഴിയില്ല. Server A-യുടെ p99 100 ms, server B-യുടേത് 900 ms. രണ്ടും ചേർന്നുള്ള p99 500 ms ആണെന്ന് പറയാൻ കഴിയില്ല. എല്ലാ servers-ൽ നിന്നും സമയങ്ങൾ, അല്ലെങ്കിൽ ഓരോ സമയപരിധിയിലെയും എണ്ണം, ശേഖരിച്ച് അതിൽ നിന്ന് കണക്കാക്കുക.",
          "പതുക്കെയുള്ള മറുപടിക്കെതിരെ രണ്ട് തവണ ചോദിക്കുന്നത്: p95 സമയം കഴിഞ്ഞിട്ടും വായനയ്ക്ക് മറുപടിയില്ലെങ്കിൽ അതേ വായന ഡാറ്റയുടെ രണ്ടാമത്തെ പകർപ്പിലേക്ക് അയച്ച് ആദ്യം വരുന്ന മറുപടി എടുക്കുക. ഇതിന് hedged request എന്ന് പറയും. ഏകദേശം 5 ശതമാനം വിളികൾ കൂടും. രണ്ട് തവണ ഓടിയാലും കുഴപ്പമില്ലാത്ത ജോലിക്ക് മാത്രം, servers നിറഞ്ഞിരിക്കുമ്പോൾ വേണ്ട.",
        ],
        fadedCode: {
          title: "101 യാത്രകളിൽ നിന്ന് രണ്ടിലേക്ക്",
          prompt:
            "നിങ്ങളുടെ കൈയിൽ 100 orders ഉണ്ട്, അവയുടെ users-ന്റെ പേരുകൾ വേണം. ഒരൊറ്റ യാത്രയിൽ അവ കിട്ടുന്ന വരി ഏത്?",
          codeBefore: `const { rows: orders } = await pool.query(
  "SELECT id, user_id FROM orders ORDER BY id DESC LIMIT 100",
);
const ids = orders.map((order) => order.user_id);

`,
          codeAfter: `

const nameOf = new Map(users.map((user) => [user.id, user.name]));`,
          options: [
            {
              label:
                'const users = await Promise.all(ids.map((id) => pool.query("SELECT id, name FROM users WHERE id = $1", [id])));',
              isCorrect: false,
              feedback:
                "Queries ഒരുമിച്ചാണ് ഓടുന്നത്, പക്ഷേ ഇപ്പോഴും 100 എണ്ണമുണ്ട്, pool-ലെ കുറച്ച് connections അവ പങ്കിടണം. ഫലങ്ങളുടെ രൂപവും വേറെയാണ്.",
            },
            {
              label:
                'const { rows: users } = await pool.query("SELECT id, name FROM users WHERE id = $1", [ids[0]]);',
              isCorrect: false,
              feedback: "ഒരു യാത്ര, പക്ഷേ ഒരു user മാത്രം. മറ്റ് പേരുകൾ ഇല്ല.",
            },
            {
              label:
                'const { rows: users } = await pool.query("SELECT id, name FROM users WHERE id = ANY($1)", [ids]);',
              isCorrect: true,
              feedback: "മുഴുവൻ ലിസ്റ്റുമായി ഒരു ചോദ്യം. Orders-ന്റെ query കൂടി ചേർത്താൽ രണ്ട് യാത്രകൾ.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു page ഒന്നിനുപുറകെ ഒന്നായി 80 queries ഓടിക്കുന്നു. ഓരോന്നിനും 2 ms.",
            choices: [
              "Ask for everything in one or two queries",
              "Buy a faster CPU",
              "Rewrite the loop",
            ],
            answer: "Ask for everything in one or two queries",
            why: "80 x 2 ms = 160 ms കാത്തിരിപ്പ്. സമയം യാത്രകളിലാണ്.",
          },
          {
            scenario: "പരസ്പരം ആശ്രയിക്കാത്ത മൂന്ന് വിളികൾക്ക് 50, 80, 300 ms വേണം. അവ Promise.all-ൽ ഓടുന്നു.",
            choices: ["About 430 ms", "About 50 ms", "About 300 ms"],
            answer: "About 300 ms",
            why: "അവ ഒരുമിച്ചാണ് ഓടുന്നത്, ഏറ്റവും പതുക്കെയുള്ളത് തീരുമാനിക്കും.",
          },
          {
            scenario: "p50 40 ms, p99 3 സെക്കൻഡ്. Users പരാതി പറയുന്നു.",
            choices: [
              "Everything is fine",
              "Look at what the slow requests share",
              "Look only at the average",
            ],
            answer: "Look at what the slow requests share",
            why: "സാധാരണ അവസ്ഥ വേഗമാണ്. പ്രശ്നം പതുക്കെയുള്ള ഒരു ശതമാനത്തിലാണ്.",
          },
          {
            scenario: "New York-ലെ users മുംബൈയിലുള്ള നിങ്ങളുടെ server-ൽ നിന്ന് ചിത്രങ്ങൾ load ചെയ്യുന്നു.",
            choices: ["Copies in a CDN near them", "A faster SSD", "More RAM"],
            answer: "Copies in a CDN near them",
            why: "വഴിയാണ് പ്രശ്നം. Users-ന് അടുത്തുള്ള പകർപ്പ് അത് ചെറുതാക്കും.",
          },
          {
            scenario:
              "ഏതാണ് കൂടുതൽ പതുക്കെ: RAM-ൽ നിന്ന് ഒരു വായന, അതോ അതേ data centre-ലെ server-ലേക്ക് ഒരു query?",
            choices: ["RAM", "Both are about the same", "The query, by thousands of times"],
            answer: "The query, by thousands of times",
            why: "RAM-ന് ഏകദേശം 100 ns മതി. Query-ക്ക് കുറഞ്ഞത് 0.5 ms വേണം.",
          },
          {
            scenario: "ഓരോ page-ഉം 100 services-നെ ഒരുമിച്ച് വിളിക്കുന്നു. 100-ൽ ഒരു വിളി പതുക്കെയാണ്.",
            choices: [
              "1 percent of the pages are slow",
              "More than half of the pages are slow",
              "No page is slow",
            ],
            answer: "More than half of the pages are slow",
            why: "Page ഏറ്റവും പതുക്കെയുള്ള വിളിക്കായി കാത്തിരിക്കും. 100 എണ്ണവും വേഗമാകാനുള്ള സാധ്യത 37 ശതമാനം മാത്രം.",
          },
        ],
        interview: {
          howItIsAsked: [
            "നിങ്ങൾക്ക് അറിയാവുന്ന latency numbers ഏതൊക്കെ? RAM, SSD, network?",
            "ഒരു page-ന് 100 queries വേണം. എത്ര സമയമെടുക്കും?",
            "N+1 problem എന്താണ്, എങ്ങനെ കണ്ടെത്തും?",
            "Promise.all എന്ത് മെച്ചപ്പെടുത്തും, എന്ത് മെച്ചപ്പെടുത്തില്ല?",
            "Server വേഗമായിട്ടും ദൂരെയുള്ള users-ന് site പതുക്കെയാകുന്നത് എന്തുകൊണ്ട്?",
            "p99 എന്താണ്, ശരാശരി പോരാത്തത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "ഒരു developer അറിഞ്ഞിരിക്കേണ്ട latency numbers ഏതൊക്കെ?",
              sampleAnswer:
                "ഏകദേശം: CPU cache 1 nanosecond, RAM 100 nanoseconds, SSD-യിൽ നിന്ന് ഒരു വായന 100 microseconds, അതേ data centre-ലെ server അര millisecond മുതൽ ഒരു millisecond വരെ, മറ്റൊരു ഭൂഖണ്ഡം 100 മുതൽ 200 milliseconds വരെ.\n\nകൃത്യമായ അളവുകൾ മാറും. പടികളാണ് പ്രധാനം: ഒരു network യാത്ര RAM-നേക്കാൾ ആയിരക്കണക്കിന് മടങ്ങ് പതുക്കെയാണ്. അതുകൊണ്ട് വേഗമുള്ള കോഡിനെക്കുറിച്ച് ചിന്തിക്കുന്നതിന് മുൻപ് ഞാൻ യാത്രകൾ എണ്ണും.",
            },
            {
              question: "ഒരു list page നിങ്ങളുടെ laptop-ൽ വേഗം, production-ൽ പതുക്കെ. എന്താണ് സംശയം?",
              sampleAnswer:
                "ആദ്യം N+1: list-ന് ഒരു query, ഓരോ row-നും ഒന്ന് കൂടി. എന്റെ laptop-ൽ ഒരു യാത്രയ്ക്ക് millisecond-ന്റെ ഒരു ഭാഗം മതി, ആരും ശ്രദ്ധിക്കില്ല. Production-ൽ ഓരോ യാത്രയും നീണ്ടതാണ്, സമയം ഗുണിക്കപ്പെടും.\n\nLog-ൽ ഒരു page-ന്റെ queries എണ്ണും. List നീളുമ്പോൾ എണ്ണം കൂടുന്നെങ്കിൽ JOIN, അല്ലെങ്കിൽ എല്ലാ ids-ഉം ഉള്ള രണ്ടാമതൊരു query. ഓരോ യാത്രയും 20 ms വൈകിച്ച എന്റെ ടെസ്റ്റിൽ JOIN 2,400 ms-നെ 23 ms ആക്കി.",
            },
            {
              question: "Promise.all എപ്പോൾ സഹായിക്കും, പരിധികൾ എന്ത്?",
              sampleAnswer:
                "വിളികൾക്ക് പരസ്പരം ആവശ്യമില്ലാത്തപ്പോൾ സഹായിക്കും. അപ്പോൾ ആകെത്തുകയ്ക്കല്ല, ഏറ്റവും പതുക്കെയുള്ളതിന് മാത്രം കാത്തിരിക്കും. 40, 60, 200 ms-ന് 300-ന് പകരം 200.\n\nഒരു വിളിക്ക് മറ്റൊന്നിന്റെ മറുപടി വേണമെങ്കിൽ സഹായിക്കില്ല. വിളികളുടെ എണ്ണം കുറയ്ക്കില്ല, അതുകൊണ്ട് ചെറിയ connection pool-ൽ അവ വരി നിൽക്കും. ആയിരക്കണക്കിന് ഒരുമിച്ച് തുടങ്ങുകയുമില്ല. പലതിന് ഒരൊറ്റ വിളിയാണ് നല്ലത്.",
            },
            {
              question:
                "Server 15 ms-ൽ മറുപടി തരുന്നു, പക്ഷേ മറ്റൊരു ഭൂഖണ്ഡത്തിലെ users 600 ms-ൽ കൂടുതൽ കാത്തിരിക്കുന്നു. എന്തുകൊണ്ട്?",
              sampleAnswer:
                "ദൂരം കാരണം. ഗ്ലാസിലെ വെളിച്ചത്തിന് ഓരോ 100 km-നും പോയി വരാൻ ഏകദേശം 1 ms വേണം. 12,500 km അകലെയാണെങ്കിൽ കുറഞ്ഞത് 125 ms, ശരിക്കും ഏകദേശം 200.\n\nആദ്യ സന്ദർശനത്തിന് TCP-ക്ക് ഒരു യാത്ര, TLS-ന് ഒന്ന്, request-ന് ഒന്ന്. ഞാൻ CDN ഉപയോഗിക്കും, connections തുറന്നുവെക്കും, requests കുറയ്ക്കും. Users-ന് അടുത്തുള്ള server സഹായിക്കണമെങ്കിൽ ഡാറ്റയും അടുത്ത് വേണം.",
            },
            {
              question: "p99 എന്താണ്, എന്തിനാണ് അത് നോക്കുന്നത്?",
              sampleAnswer:
                "99 ശതമാനം requests-ഉം p99-ന്റെ അത്രയെങ്കിലും വേഗമാണ്. ശരാശരി മറയ്ക്കുന്ന മോശം അനുഭവം അത് കാണിക്കും.\n\nതോന്നുന്നതിനേക്കാൾ കൂടുതൽ ആളുകളെ അത് ബാധിക്കും. ഒരു page 100 വിളികൾ ഒരുമിച്ച് നടത്തുകയും 100-ൽ ഒന്ന് പതുക്കെയാകുകയും ചെയ്താൽ ഏകദേശം 63 ശതമാനം pages പതുക്കെയാകും. അതുകൊണ്ട് സാധാരണ അവസ്ഥയ്ക്ക് p50-യും പതുക്കെയുള്ളതിന് p99-ഉം നോക്കും, പതുക്കെയുള്ളവയ്ക്ക് പൊതുവായി എന്തുണ്ടെന്ന് കണ്ടെത്തും.",
            },
          ],
        },
        quiz: {
          question:
            "ഒരു endpoint ഒന്നിനുപുറകെ ഒന്നായി 100 queries നടത്തുന്നു, ഓരോന്നിനും 1 ms, പിന്നെ 2 ms കണക്കുകൂട്ടുന്നു. ആദ്യം എന്ത് മാറ്റും?",
          options: [
            {
              label: "കണക്കുകൂട്ടൽ: ഇരട്ടി വേഗത്തിലാക്കുക",
              isCorrect: false,
              feedback: "ഇത് ഏകദേശം 102-ൽ 1 ms മാത്രം ലാഭിക്കും.",
            },
            {
              label: "100 queries: ഒന്നോ രണ്ടോ ആക്കുക",
              isCorrect: true,
              feedback: "ശരി. ഏകദേശം 100 ms വഴിയിലെ കാത്തിരിപ്പാണ്. മിക്കവാറും മുഴുവനും അതാണ്.",
            },
            {
              label: "Database: വേഗമുള്ള SSD വാങ്ങുക",
              isCorrect: false,
              feedback: "സമയം 100 യാത്രകളിലാണ്. വേഗമുള്ള disk അവയുടെ എണ്ണം കുറയ്ക്കില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Where does the time go?",
    goal: "Get a feeling for the numbers, count trips instead of polishing code, and see why one slow answer in 100 matters.",
    durationSeconds: 58,
    steps: [
      {
        sceneId: "latency-ladder",
        label: "1 · The numbers",
        badge: "How far away is the data?",
        caption:
          "Pretend that 1 nanosecond is 1 second. Then the CPU cache takes a second, RAM almost two minutes, the SSD a day, another continent years.",
        mlCaption:
          "1 nanosecond ഒരു സെക്കൻഡ് ആണെന്ന് കരുതുക. എങ്കിൽ CPU cache-ന് ഒരു സെക്കൻഡ്, RAM-ന് ഏകദേശം രണ്ട് മിനിറ്റ്, SSD-ക്ക് ഒരു ദിവസം, മറ്റൊരു ഭൂഖണ്ഡത്തിന് വർഷങ്ങൾ.",
        durationMs: 12000,
        predict: {
          prompt:
            "You need 100 orders with the user's name. One trip to the database takes 20 ms. How long do 101 queries take, one after another?",
          options: [
            {
              label: "About 20 ms",
              isCorrect: false,
              feedback: "That would be a single trip. Press Next.",
            },
            {
              label: "More than 2 seconds",
              isCorrect: true,
              feedback: "101 x 20 ms is already 2,020 ms.",
            },
          ],
        },
      },
      {
        sceneId: "latency-round-trips",
        label: "2 · Count the trips",
        badge: "101 trips or one?",
        caption:
          "One list query, then one per order: 101 trips. With 20 ms added to each trip: 2,400 ms. One JOIN, one trip: 23 ms.",
        mlCaption:
          "List-ന് ഒരു query, ഓരോ order-നും ഒന്ന് വീതം: 101 യാത്രകൾ. ഓരോ യാത്രയും 20 ms വൈകിച്ചപ്പോൾ 2,400 ms. JOIN ഉള്ള ഒരു query: ഒരു യാത്ര, 23 ms.",
        durationMs: 12000,
        predict: {
          prompt:
            "Three calls take 40, 60 and 200 ms. They do not need each other, so you start them together. How long do you wait?",
          options: [
            {
              label: "300 ms",
              isCorrect: false,
              feedback:
                "That is the sum. You would wait so long only if they ran one after another.",
            },
            { label: "200 ms", isCorrect: true, feedback: "The slowest one decides. Press Next." },
            { label: "40 ms", isCorrect: false, feedback: "The other two are not ready yet." },
          ],
        },
      },
      {
        sceneId: "latency-parallel",
        label: "3 · Together",
        badge: "What if you ask all at once?",
        caption:
          "One after another, the three calls take 300 ms. Together, they take 200 ms. You always wait for the slowest one.",
        mlCaption:
          "ഒന്നിനുപുറകെ ഒന്നായാൽ മൂന്ന് വിളികൾക്ക് 300 ms. ഒരുമിച്ചായാൽ 200 ms. എപ്പോഴും ഏറ്റവും പതുക്കെയുള്ളതിനായി കാത്തിരിക്കും.",
        durationMs: 10000,
      },
      {
        sceneId: "latency-distance",
        label: "4 · Distance",
        badge: "Can a faster server help?",
        caption:
          "India to New York and back is 25,000 km. Light in glass needs at least 125 ms. A copy near the user helps.",
        mlCaption:
          "ഇന്ത്യയിൽ നിന്ന് New York വരെ പോയി വരാൻ 25,000 km. ഗ്ലാസിലെ വെളിച്ചത്തിന് കുറഞ്ഞത് 125 ms വേണം. User-ന് അടുത്തുള്ള ഒരു പകർപ്പ് സഹായിക്കും.",
        durationMs: 12000,
        predict: {
          prompt:
            "One call in 100 is slow. A page makes 100 calls at once. How many pages are slow?",
          options: [
            {
              label: "About 1 in 100",
              isCorrect: false,
              feedback: "The page waits for the slowest of its 100 calls. Press Next.",
            },
            {
              label: "More than half",
              isCorrect: true,
              feedback: "With so many calls, often at least one of them is slow.",
            },
          ],
        },
      },
      {
        sceneId: "latency-p99",
        label: "5 · The slow ones",
        badge: "Is one in 100 rare?",
        caption:
          "One call in 100 takes a second. With one call, a page is rarely slow. With 100 calls, 63 of 100 pages are slow.",
        mlCaption:
          "100-ൽ ഒരു വിളിക്ക് ഒരു സെക്കൻഡ് വേണം. ഒരു വിളിയുള്ള page അപൂർവ്വമായേ പതുക്കെയാകൂ. 100 വിളികളുള്ള page 100-ൽ 63 തവണയും പതുക്കെയാകും.",
        durationMs: 12000,
      },
    ],
  },
};
