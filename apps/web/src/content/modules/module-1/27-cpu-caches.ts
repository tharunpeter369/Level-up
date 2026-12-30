import type { StudyCard } from "@skillforge/shared";

export const CPU_CACHES_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "cpu-caches-and-memory-locality-and-why-they-affect-performance",
  title: "CPU caches & memory locality",
  category: "Type: Why the place of data in memory changes the speed",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "latency-numbers-every-programmer-should-know",
      label: "Latency numbers every dev should know",
    },
    {
      moduleNumber: 1,
      slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
      label: "Memory: stack, heap & GC",
    },
    {
      moduleNumber: 1,
      slug: "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
      label: "Concurrency: races, locks & deadlocks",
    },
  ],
  oneLiner:
    "The RAM is slow compared with the CPU. So the CPU keeps copies of nearby data in a very small, very fast memory on its own chip, the cache. Code that walks through its data in order finds almost everything there. Code that jumps around keeps waiting for the RAM.",
  analogy:
    "In the restaurant kitchen, the chef is the CPU core and the counter is the RAM. Walking to the counter takes time. So there is a small tray right in front of the chef. This is the CPU cache.\n\nThings come from the counter only in boxes. The chef asks for one egg, and a box with eight eggs lands on the tray. If he needs the next egg, it is already there.\n\nBut if each egg he needs is in a different box, he walks for every single one. The recipe is the same. Only the place of the eggs is different.",
  whenToUse:
    "When a program calculates with millions of numbers: images, sound, games, statistics, search, or the inside of a database.\n\nNot in normal web work. If your page waits for a query, the cache of the CPU is not your problem. One small query costs as much time as thousands of trips to the RAM.\n\nFirst measure. Change the order of your data only if the time is really lost in a loop over a lot of data.",
  complexityOrCost:
    "The same 16 million numbers, added up in our test: 16 ms row by row, about 84 ms column by column.\n\nThe number of steps is the same. Only the order is different.",
  commonTrap:
    "Thinking that two loops with the same number of steps take the same time.\n\nCounting steps (Big-O) tells you how the work grows. It does not tell you if each step waits 2 nanoseconds or 100.",
  guide: {
    whatIsIt:
      "Every calculation happens in a CPU core. The data lies in the RAM, on other chips a few centimetres away. A trip to the RAM takes about 100 nanoseconds. In that time, the core could do hundreds of small calculations.\n\nSo the CPU has its own small memory, right on the chip: the cache. It holds copies of data that was used a moment ago, and of the data next to it.\n\nThe cache does not think. It only holds copies. And you cannot command it from JavaScript: the chip alone decides what comes in and what goes out.\n\nWhat you can decide is how your data lies in the RAM, and in which order you read it. This is called memory locality: things that are used together should lie together.",
    whyItMatters:
      "Why not make all memory so fast? Because fast memory needs a lot of space on the chip and is expensive. A laptop has 16 GB of RAM, but only a few megabytes of cache.\n\nWhy does it work so well? Because most programs use the same data again soon, or the data right next to it. A loop over an array does both.\n\nWhy should you know it? It explains why an array often beats a linked list, although both take the same number of steps. It explains why some databases store columns together. And it is a favourite question in interviews for senior positions.",
    analogyTable: {
      columns: ["In the kitchen", "In the computer", "What it does"],
      rows: [
        ["Chef", "CPU core", "Calculates"],
        ["Small tray in front of the chef", "CPU cache", "Holds copies of what is needed now"],
        ["Counter", "RAM", "Holds all data of the running programs"],
        ["Box with eight eggs", "Cache line", "The smallest amount that is ever brought"],
        ["The egg is on the tray", "Cache hit", "The core goes on at once"],
        ["The egg is not on the tray", "Cache miss", "The core has to wait"],
        [
          "A helper who sees the pattern and brings the next box early",
          "Prefetcher",
          "Hides the waiting when you read in order",
        ],
      ],
    },
    sections: [
      {
        heading: "Where the caches are",
        body: "There is not one cache, but several, one behind the other. The closer to the core, the smaller and faster. They are called L1, L2 and L3. The L stands for level.\n\nWhen the core needs a value, it looks in L1 first, then in L2, then in L3 if there is one, and only then in the RAM. The first place that has it wins.",
        table: {
          columns: ["Place", "Typical size", "Time for one value", "Who uses it"],
          rows: [
            ["L1", "32 to 192 KB", "About 1 to 2 ns", "One core alone"],
            ["L2", "About 0.5 to 16 MB", "A few ns", "One core, or a group of cores"],
            [
              "L3, not on every chip",
              "Often 8 to 64 MB",
              "About 10 to 40 ns",
              "Many cores together",
            ],
            ["RAM", "8 GB and more", "About 100 ns", "All cores"],
          ],
        },
        points: [
          "Our laptop, an Apple M1, shows the steps well. We jumped around in blocks of different sizes. A jump took 2 ns in 32 KB, 7 ns in 4 MB, and about 100 ns in 256 MB.",
          "Chips differ. On the M1, the four fast cores share one L2 of 12 MB. On many Intel and AMD chips, each core has its own L2, and all share an L3.",
          "This cache has nothing to do with Redis or the browser cache. The idea is the same, a copy in a faster place. But here the hardware does it, without any code from you.",
        ],
      },
      {
        heading: "The cache line: you never get only one number",
        body: "The RAM does not send single bytes. It always sends a whole block, called a cache line. On most chips, a line has 64 bytes. On Apple chips, it has 128.\n\nA normal decimal number needs 8 bytes. So 64 bytes hold 8 numbers. You ask for the first one and wait. The next seven come with it, for free.",
        table: {
          columns: ["Reading 1,000 numbers of 8 bytes, with lines of 64 bytes", "Lines to bring"],
          rows: [
            ["One after another", "About 125"],
            ["Each from a different place, far apart", "About 1,000"],
          ],
        },
        points: [
          "Spatial locality means: use what lies next to it. Then one line serves eight reads.",
          "Temporal locality means: use the same thing again soon. Then it is still in the cache.",
          "The chip also watches your steps. If you read line 1, 2, 3, it brings line 4 before you ask. This helper is called the prefetcher. It can guess a straight walk, but not random jumps.",
        ],
      },
      {
        heading: "Array or linked list, row or column",
        body: "An array of numbers is one long block. A linked list is made of single objects, and each one only knows the address of the next. The next one can be anywhere, and the chip learns its address only when the current one has arrived.\n\nA table of numbers is also one long block: first row 0, then row 1. If you walk along a row, you read neighbours. If you walk down a column, you jump over a whole row with each step.",
        code: {
          language: "js",
          title: "rowcol.mjs: the same sum, two orders",
          code: `const size = 4000;
const table = new Float64Array(size * size).fill(1); // 128 MB, row after row

function byRow() {
  let sum = 0;
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) sum += table[row * size + col];
  return sum;
}

function byColumn() {
  let sum = 0;
  for (let col = 0; col < size; col++)
    for (let row = 0; row < size; row++) sum += table[row * size + col];
  return sum;
}

for (const walk of [byRow, byColumn, byRow, byColumn, byRow, byColumn]) {
  const start = performance.now();
  walk();
  console.log(walk.name, Math.round(performance.now() - start), "ms");
}`,
        },
        table: {
          columns: ["Our test: add up 5 million numbers", "Time"],
          rows: [
            ["Array of numbers", "5 ms"],
            ["Linked list, objects created one after another", "13 ms"],
            ["Linked list, linked in a mixed order", "620 ms"],
          ],
        },
        points: [
          "Look at the second row. A fresh list in Node is not so bad, because objects that are created one after another often lie next to each other. It gets slow when the order in the list and the order in the RAM no longer match.",
          "The sum by columns took about 84 ms, and by rows 16 ms: five times as long for the same numbers. The gap was similar in every run, but it depends on the computer.",
          "In JavaScript, an array of objects holds only addresses. The objects are somewhere else. A typed array such as Float64Array holds the numbers themselves, side by side.",
          "With a few hundred items, you will not notice any of this. Everything fits into the cache.",
        ],
      },
      {
        heading: "False sharing: two chefs, one box",
        body: "Each core has its own tray, but they may work on the same memory. When a core wants to change a value, the chip first takes that line away from all other cores. So nobody works with an old copy.\n\nNow two threads change two different counters, but both counters lie in the same line. They share no data, only the box. Still, the box must travel from one core to the other, again and again. This is called false sharing.",
        code: {
          language: "js",
          title: "tray.mjs: two threads, two counters",
          code: `// false sharing: two workers, two counters
import { Worker, isMainThread, workerData } from "node:worker_threads";

const ROUNDS = 10_000_000;

if (isMainThread) {
  async function test(name, distance) {
    const memory = new SharedArrayBuffer(1024);
    const start = performance.now();
    const workers = [0, distance].map(
      (slot) => new Worker(new URL(import.meta.url), { workerData: { memory, slot } }),
    );
    await Promise.all(workers.map((w) => new Promise((done) => w.on("exit", done))));
    console.log(name, Math.round(performance.now() - start), "ms");
  }
  for (let run = 0; run < 5; run++) {
    await test("next to each other", 1); // 4 bytes apart: the same line
    await test("far apart", 64); // 256 bytes apart: different lines
  }
} else {
  const counters = new Int32Array(workerData.memory);
  for (let i = 0; i < ROUNDS; i++) Atomics.add(counters, workerData.slot, 1);
}`,
        },
        table: {
          columns: ["Our test: two threads, 10 million changes each", "Time"],
          rows: [
            ["Counters next to each other", "About 400 to 550 ms"],
            ["Counters 256 bytes apart", "About 100 to 150 ms"],
          ],
        },
        points: [
          "The cure is distance: leave at least one full line between values that different threads change all the time. Or let each thread count in its own variable and add up once at the end.",
          "The effect does not always show. When we changed the counters with a normal += instead of Atomics.add, both versions took about the same time. This is so fast that we had to do 100 million changes per thread to measure it: about 250 ms.",
          "In JavaScript, this can only happen with a SharedArrayBuffer. Normal objects are never shared between threads. Without worker threads and shared memory, you will not meet it.",
        ],
      },
      {
        heading: "When you should not care",
        body: "Most web code spends its time waiting: for the database, for another service, for the user. The cache of the CPU changes nothing there.\n\nA simple calculation shows it. In our tests, adding up the totals of 100 orders took about 0.1 microseconds. A very small query to a database on the same computer took about 300 microseconds. That is 3,000 times as long.",
        points: [
          "Write clear code first. Arrays and Maps are good choices anyway.",
          "Look closer when a measurement shows a loop over hundreds of thousands of values as the slow part.",
          "Then try the cheap things first: read in order, keep numbers in a typed array, and do not follow a chain of objects.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Did a measurement show that a calculation is the slow part?",
        ifYes: "Look at how much data the loop reads, and in which order.",
        ifNo: "Look at queries and network calls first. The CPU cache is not your problem.",
      },
      {
        question: "Does the loop go through hundreds of thousands of values?",
        ifYes: "The order and the place of the data can matter. Read neighbours one after another.",
        ifNo: "Everything probably fits into the cache. Write it in the clearest way.",
      },
      {
        question: "Do several threads change values in the same shared memory?",
        ifYes:
          "Keep their values at least one cache line apart, or count separately and add up at the end.",
        ifNo: "False sharing cannot happen.",
      },
    ],
    howItWorks: [
      "The core needs a value and looks in L1, then in L2, then in L3.",
      "It is there: a cache hit. The core goes on after a few nanoseconds.",
      "It is not there: a cache miss. The chip brings the whole line from the RAM, 64 or 128 bytes.",
      "An old line has to leave, because the cache is small. Usually it is one that was not used for a while.",
      "If you read in order, the prefetcher brings the next lines early.",
      "If a core changes a value, the copies of that line in the other cores become useless and must be brought again.",
    ],
    wordsToKnow: [
      {
        term: "CPU cache",
        plain: "A small, fast memory on the CPU chip, with copies of data from the RAM.",
      },
      { term: "L1, L2, L3", plain: "The levels of the cache. L1 is the smallest and fastest." },
      {
        term: "Cache line",
        plain:
          "The block that is always brought as a whole: 64 bytes on most chips, 128 on Apple chips.",
      },
      { term: "Cache hit", plain: "The value is already in the cache." },
      {
        term: "Cache miss",
        plain: "The value is not in the cache, so the core waits for a slower memory.",
      },
      {
        term: "Memory locality",
        plain: "Things that are used together lie close together, or are used again soon.",
      },
      {
        term: "Prefetcher",
        plain: "A part of the chip that brings the next line before the code asks for it.",
      },
      {
        term: "Typed array",
        plain:
          "A JavaScript array of plain numbers that lie side by side, for example Float64Array.",
      },
      { term: "Linked list", plain: "A chain of objects, each with the address of the next one." },
      {
        term: "False sharing",
        plain: "Two cores change different values in the same cache line and slow each other down.",
      },
      {
        term: "SharedArrayBuffer",
        plain: "A piece of memory that several JavaScript threads can use together.",
      },
    ],
    realWork: [
      {
        situation: "You edit an image in the browser, and the filter is slow",
        notice: "The loop goes through the columns outside and the rows inside.",
        think:
          "The pixels lie in the memory row by row. Your loop jumps over a whole row each time.",
        act: "Measure the loop with performance.now(). Then exchange the two loops, so that the inner one walks along a row, and measure again.",
      },
      {
        situation: "A report adds up two million orders inside Node, and it takes too long",
        notice: "The CPU is at 100 percent, and no query is running.",
        think: "Each order is an object somewhere in memory, and you need only one number of it.",
        act: "First ask if SUM in the database can do it. If the data must be in Node, copy the totals into a Float64Array. This pays only if you add them up many times, because the copy itself visits every object once. In our test with sorted orders, each sum was then about ten times as fast.",
      },
      {
        situation: "You split a calculation over four worker threads, and it is hardly faster",
        notice: "The threads write their counters side by side into one SharedArrayBuffer.",
        think: "All counters may lie in the same cache line.",
        act: "Test it: move the counters 256 bytes apart. If the time drops, it was false sharing. If not, look for another reason.",
      },
      {
        situation: "Analysts run sums over 200 million rows, and Postgres needs minutes",
        notice: "The query needs only two columns, but the table has forty.",
        think:
          "Postgres stores whole rows together. For two columns, it still has to read everything.",
        act: "Check the plan of the query first. If such reports are common, use a database that stores each column together. For normal orders and users, stay with Postgres.",
      },
      {
        situation: "A game or a simulation in the browser stutters with 50,000 objects",
        notice:
          "The performance tab of the browser shows that most of the time goes into the loop that moves them.",
        think: "Each object is in another place, and the loop jumps between them.",
        act: "Measure first. Then keep x and y in two typed arrays instead of 50,000 objects.",
      },
      {
        situation:
          "In a review, somebody wants to replace all objects by typed arrays, for the cache",
        notice: "The list has 200 items, and the request takes 80 ms, mostly in the database.",
        think: "200 items fit into the cache anyway.",
        act: "Measure how long the loop takes. If it is far below a millisecond, leave the readable code as it is.",
      },
    ],
    realWorldUse:
      "ClickHouse is a database for reports over very many rows. It stores each column in its own place, not row after row. If you ask for the sum of total, it reads only the totals, side by side. Neighbours are useful neighbours, less data has to be read from the SSD, and similar values can be packed better.\n\nPostgres does the opposite and keeps each row together. For a shop, that is right: if you open order 7, you want all of its fields. So the same idea leads to two different designs, because the questions are different.\n\nYou can find it in the browser too. When you read the pixels of a canvas, you get one long typed array, row after row.",
    edgeCases: [
      "Fast with small data, slow with big data: with 10,000 numbers, both loops are equally fast. With 16 million, one needs five times as long. Small data fits into the cache. Fix: test with as much data as you will really have.",
      "Sorted, and slower than before: you sort an array of two million objects. Only the addresses in the array move. The objects stay where they are. Now each step of the loop jumps to another place. Fix: if you need only one number of each, and need it many times, copy those numbers into a typed array.",
      "The first run is slower: the first time, the data is not in the cache yet, and Node has not optimised the code yet. Fix: run each version several times, take turns, and compare the middle values.",
      "You choose a linked list because inserting is cheap. But first you have to find the place, and for this you walk through the list, jump by jump. Fix: use an array until a measurement shows that it is the problem.",
    ],
    seniorEdgeCases: [
      "Same Big-O, different time. Walking through an array and through a linked list are both O(n). In our test, one was about 120 times as slow. Big-O counts steps and says nothing about the price of a step. The difference in the kind of object plays a part here too, not only the cache.",
      "64 is not a law. If you leave 64 bytes between counters, it is enough on most chips, but not on Apple chips with 128. In our test, we used 256 bytes. In C++ or Rust, there are names or helpers for this distance. In JavaScript, you choose the index yourself.",
      "Blocks instead of rows: sometimes you need both directions, for example to turn a table by 90 degrees. Then one of the two sides always jumps. The usual way is to work in small squares, for example 32 x 32, so that both sides of the square fit into the cache.",
      "How to prove it: on Linux, perf stat -e cache-references,cache-misses node app.js counts the misses, if the machine allows it. In many cloud machines and containers, it does not. Without such numbers, say that the cache is probably the reason, and not that it is proven.",
    ],
    codeExample: {
      language: "js",
      title: "columns.mjs: sum over objects, or over one column",
      code: `// The same 2 million order totals, kept in two ways.
const count = 2_000_000;
const orders = Array.from({ length: count }, (_, id) => ({
  id,
  userId: id % 1000,
  total: Math.floor(Math.random() * 1000),
}));

// Sorting moves only the addresses in the array. The objects stay where they are in RAM.
orders.sort((a, b) => a.total - b.total);

// Only the totals, side by side in RAM.
const totals = Float64Array.from(orders, (order) => order.total);

function sumObjects() {
  let sum = 0;
  for (let i = 0; i < count; i++) sum += orders[i].total;
  return sum;
}

function sumColumn() {
  let sum = 0;
  for (let i = 0; i < count; i++) sum += totals[i];
  return sum;
}

for (let run = 0; run < 5; run++) {
  for (const work of [sumObjects, sumColumn]) {
    const start = performance.now();
    work();
    console.log(work.name, (performance.now() - start).toFixed(1), "ms");
  }
}`,
    },
    fadedCode: {
      title: "Walk along the row",
      prompt:
        "The table lies in memory row after row. Which line adds up every number once and reads neighbours, one after another?",
      codeBefore: `const size = 4000;
const table = new Float64Array(size * size).fill(1);

let sum = 0;
for (let a = 0; a < size; a++) {
  for (let b = 0; b < size; b++) {
`,
      codeAfter: `
  }
}
console.log(sum); // 16000000`,
      options: [
        {
          label: "    sum += table[b * size + a];",
          isCorrect: false,
          feedback: "The sum is right, but b changes the row. Each step jumps over 4,000 numbers.",
        },
        {
          label: "    sum += table[a * size + b];",
          isCorrect: true,
          feedback:
            "b changes fastest and moves by one number. Eight or sixteen reads come from one line.",
        },
        {
          label: "    sum += table[a + b];",
          isCorrect: false,
          feedback:
            "This reads neighbours, but only the first 7,999 numbers, again and again. The sum happens to be right here only because every number is 1.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A page is slow. A measurement shows 5 ms of JavaScript and 900 ms of waiting for the database.",
        choices: ["Use typed arrays", "Look at the query", "Leave space between the counters"],
        answer: "Look at the query",
        why: "The time is lost while waiting. The CPU cache cannot change that.",
      },
      {
        scenario:
          "Two loops add up the same big table. One walks along the rows, the other down the columns. Memory holds row after row.",
        choices: [
          "The one along the rows is faster",
          "Both take the same time",
          "The one down the columns is faster",
        ],
        answer: "The one along the rows is faster",
        why: "Neighbours in a row come together in one cache line.",
      },
      {
        scenario:
          "Two threads change different counters in one SharedArrayBuffer, side by side. With one thread, it was faster.",
        choices: ["A deadlock", "Too little RAM", "False sharing"],
        answer: "False sharing",
        why: "Different values, but the same line. It travels between the cores.",
      },
      {
        scenario:
          "You need 8 numbers of 8 bytes each. They lie side by side, at the start of a line of 64 bytes. How many lines are brought?",
        choices: ["Eight", "One", "64"],
        answer: "One",
        why: "8 x 8 = 64 bytes. All of them fit into one line.",
      },
      {
        scenario: "Who decides which data is in the CPU cache?",
        choices: ["Your JavaScript code", "The database", "The chip"],
        answer: "The chip",
        why: "You can only choose how your data lies and in which order you read it.",
      },
      {
        scenario: "A list has 100 items and is drawn once per click. Array or linked list?",
        choices: [
          "An array, because it is clear and fast enough",
          "A linked list, because of the cache",
          "Two worker threads",
        ],
        answer: "An array, because it is clear and fast enough",
        why: "With 100 items, you cannot feel a difference. Take what is easy to read.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What are L1, L2 and L3?",
        "What is a cache line, and why does it matter?",
        "Why is an array often faster than a linked list, although both are O(n)?",
        "Row by row or column by column: what is faster, and why?",
        "What is false sharing? How do you avoid it?",
        "Does a web developer need to think about the CPU cache?",
      ],
      qa: [
        {
          question: "What are the CPU caches, and who controls them?",
          sampleAnswer:
            "They are small and fast memories on the CPU chip, with copies of data from the RAM. L1 is the smallest and fastest, about 1 or 2 nanoseconds. Then come L2 and often L3. The RAM needs about 100.\n\nThe hardware controls them, not my code and not the operating system in normal use. I only influence them through how my data lies in memory and in which order I read it.",
        },
        {
          question: "What is a cache line, and what does locality mean?",
          sampleAnswer:
            "A cache line is the block that is always brought as a whole, 64 bytes on most chips and 128 on Apple chips. If I read one number of 8 bytes, its neighbours come with it.\n\nLocality means that I use this. Spatial locality: I read neighbours. Temporal locality: I use the same data again soon. If I read in order, the prefetcher also brings the next lines early.",
        },
        {
          question: "Why is iterating over an array usually faster than over a linked list?",
          sampleAnswer:
            "The numbers of an array lie side by side. One line brings several of them, and the prefetcher can guess the next one. In a linked list, each object can be anywhere, and the address of the next one is known only after the current one has arrived.\n\nIn my test with 5 million numbers, the array took 5 ms and a mixed list 620. But a fresh list, whose objects still lay in order, took only 13. So it is about the place in memory, not about the name of the structure.",
        },
        {
          question: "What is false sharing, and how do you fix it?",
          sampleAnswer:
            "Two threads change different values, but the values lie in the same cache line. Before a core can write, it needs the line for itself. So the line travels back and forth, and both wait.\n\nI put the values at least one full line apart, or let each thread count in its own variable and add up at the end. In my test in Node with Atomics, the distance made it about four times as fast. Without shared memory, the problem does not exist.",
        },
        {
          question: "When would you optimise for the CPU cache, and when not?",
          sampleAnswer:
            "Only after a measurement that shows a loop over a lot of data as the slow part, for example in image work or statistics. Then I read in order and keep numbers in typed arrays.\n\nIn a normal API, the time goes into queries and network calls. One small query takes as long as thousands of trips to the RAM. There I count the queries and leave the loops readable.",
        },
      ],
    },
    quiz: {
      question:
        "Two loops add up the same 16 million numbers. One takes 16 ms, the other 84 ms. What is the most likely reason?",
      options: [
        {
          label: "The slow one does more additions",
          isCorrect: false,
          feedback: "Both do exactly 16 million additions. Only the order is different.",
        },
        {
          label: "The slow one jumps, so it waits for the RAM more often",
          isCorrect: true,
          feedback: "Right. It uses only one number of each line and then jumps to the next row.",
        },
        {
          label: "The slow one uses more RAM",
          isCorrect: false,
          feedback: "Both read the same block of memory. Neither needs more.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: മെമ്മറിയിൽ ഡാറ്റ ഇരിക്കുന്ന സ്ഥലം വേഗം മാറ്റുന്നത് എന്തുകൊണ്ട്",
        oneLiner:
          "CPU-വുമായി നോക്കുമ്പോൾ RAM പതുക്കെയാണ്. അതുകൊണ്ട് CPU സ്വന്തം chip-ലുള്ള വളരെ ചെറുതും വേഗമുള്ളതുമായ ഒരു മെമ്മറിയിൽ അടുത്തുള്ള ഡാറ്റയുടെ പകർപ്പുകൾ വെക്കും, അതാണ് cache. ഡാറ്റയിലൂടെ ക്രമത്തിൽ പോകുന്ന കോഡിന് മിക്കവാറും എല്ലാം അവിടെ കിട്ടും. അവിടെയും ഇവിടെയും ചാടുന്ന കോഡ് RAM-നായി കാത്തുനിൽക്കും.",
        whatIsIt:
          "എല്ലാ കണക്കുകൂട്ടലും നടക്കുന്നത് ഒരു CPU core-ൽ ആണ്. ഡാറ്റ ഇരിക്കുന്നത് RAM-ൽ, ഏതാനും സെന്റിമീറ്റർ അകലെയുള്ള മറ്റ് chips-ൽ. RAM-ലേക്ക് ഒരു യാത്രയ്ക്ക് ഏകദേശം 100 nanoseconds വേണം. ആ സമയം കൊണ്ട് core-ന് നൂറുകണക്കിന് ചെറിയ കണക്കുകൾ ചെയ്യാമായിരുന്നു.\n\nഅതുകൊണ്ട് CPU-വിന് chip-ൽ തന്നെ സ്വന്തമായി ഒരു ചെറിയ മെമ്മറിയുണ്ട്: cache. അല്പം മുൻപ് ഉപയോഗിച്ച ഡാറ്റയുടെയും അതിന് തൊട്ടടുത്തുള്ള ഡാറ്റയുടെയും പകർപ്പുകൾ അതിലുണ്ടാകും.\n\nCache ചിന്തിക്കില്ല. പകർപ്പുകൾ വെക്കുക മാത്രം. JavaScript-ൽ നിന്ന് അതിനോട് കൽപ്പിക്കാനും കഴിയില്ല: എന്ത് അകത്ത് വരണം, എന്ത് പുറത്ത് പോകണം എന്ന് chip മാത്രമാണ് തീരുമാനിക്കുന്നത്.\n\nഡാറ്റ RAM-ൽ എങ്ങനെ ഇരിക്കണം, ഏത് ക്രമത്തിൽ വായിക്കണം എന്നത് നിങ്ങൾക്ക് തീരുമാനിക്കാം. ഇതിനാണ് memory locality എന്ന് പറയുന്നത്: ഒരുമിച്ച് ഉപയോഗിക്കുന്നവ ഒരുമിച്ച് ഇരിക്കണം.",
        whyItMatters:
          "എല്ലാ മെമ്മറിയും ഇത്ര വേഗത്തിലാക്കിക്കൂടേ? വേഗമുള്ള മെമ്മറിക്ക് chip-ൽ ഒരുപാട് സ്ഥലം വേണം, വിലയും കൂടും. ഒരു laptop-ൽ 16 GB RAM ഉണ്ടാകും, പക്ഷേ cache ഏതാനും megabytes മാത്രം.\n\nഇത് ഇത്ര നന്നായി നടക്കുന്നത് എന്തുകൊണ്ട്? മിക്ക പ്രോഗ്രാമുകളും ഒരേ ഡാറ്റ ഉടനെ വീണ്ടും ഉപയോഗിക്കും, അല്ലെങ്കിൽ തൊട്ടടുത്തുള്ളത് ഉപയോഗിക്കും. ഒരു array-യിലൂടെയുള്ള loop രണ്ടും ചെയ്യും.\n\nനിങ്ങൾ എന്തിന് അറിയണം? പടികളുടെ എണ്ണം ഒന്നായിട്ടും array പലപ്പോഴും linked list-നെ തോൽപ്പിക്കുന്നത് എന്തുകൊണ്ടെന്ന് ഇത് പറയും. ചില databases columns ഒരുമിച്ച് വെക്കുന്നത് എന്തിനെന്നും പറയും. Senior ജോലികളുടെ interview-ൽ ഇഷ്ടപ്പെട്ട ചോദ്യവുമാണ്.",
        analogy:
          "റെസ്റ്റോറന്റിലെ അടുക്കളയിൽ chef ആണ് CPU core, counter ആണ് RAM. Counter-ലേക്ക് നടക്കാൻ സമയം വേണം. അതുകൊണ്ട് chef-ന്റെ തൊട്ടുമുന്നിൽ ഒരു ചെറിയ tray ഉണ്ട്. ഇതാണ് CPU cache.\n\nCounter-ൽ നിന്ന് സാധനങ്ങൾ പെട്ടികളായി മാത്രമേ വരൂ. Chef ഒരു മുട്ട ചോദിച്ചാൽ എട്ട് മുട്ടയുള്ള ഒരു പെട്ടി tray-യിൽ എത്തും. അടുത്ത മുട്ട വേണമെങ്കിൽ അത് അവിടെത്തന്നെയുണ്ട്.\n\nപക്ഷേ വേണ്ട ഓരോ മുട്ടയും വേറെ വേറെ പെട്ടിയിലാണെങ്കിൽ ഓരോന്നിനും നടക്കണം. Recipe ഒന്നുതന്നെ. മുട്ടകൾ ഇരിക്കുന്ന സ്ഥലം മാത്രമാണ് വ്യത്യാസം.",
        analogyTable: {
          columns: ["അടുക്കളയിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["Chef", "CPU core", "കണക്കുകൂട്ടുന്നു"],
            ["Chef-ന്റെ മുന്നിലെ ചെറിയ tray", "CPU cache", "ഇപ്പോൾ വേണ്ടതിന്റെ പകർപ്പുകൾ വെക്കുന്നു"],
            ["Counter", "RAM", "ഓടുന്ന പ്രോഗ്രാമുകളുടെ എല്ലാ ഡാറ്റയും വെക്കുന്നു"],
            ["എട്ട് മുട്ടയുള്ള പെട്ടി", "Cache line", "കൊണ്ടുവരുന്ന ഏറ്റവും ചെറിയ അളവ്"],
            ["മുട്ട tray-യിൽ ഉണ്ട്", "Cache hit", "Core ഉടൻ മുന്നോട്ട് പോകും"],
            ["മുട്ട tray-യിൽ ഇല്ല", "Cache miss", "Core കാത്തിരിക്കണം"],
            [
              "ക്രമം കണ്ട് അടുത്ത പെട്ടി നേരത്തെ കൊണ്ടുവരുന്ന സഹായി",
              "Prefetcher",
              "ക്രമത്തിൽ വായിക്കുമ്പോൾ കാത്തിരിപ്പ് ഇല്ലാതാക്കുന്നു",
            ],
          ],
        },
        sections: [
          {
            heading: "Caches എവിടെയാണ്",
            body: "ഒരു cache അല്ല, പലതുണ്ട്, ഒന്നിന് പിന്നിൽ ഒന്നായി. Core-നോട് അടുക്കുന്തോറും ചെറുതും വേഗമുള്ളതും. ഇവയെ L1, L2, L3 എന്ന് വിളിക്കും. L എന്നാൽ level.\n\nCore-ന് ഒരു value വേണ്ടപ്പോൾ ആദ്യം L1-ൽ നോക്കും, പിന്നെ L2-ൽ, L3 ഉണ്ടെങ്കിൽ അതിൽ, അവസാനം മാത്രം RAM-ൽ. ആദ്യം എവിടെ കിട്ടുന്നുവോ അവിടെ നിർത്തും.",
            table: {
              columns: ["സ്ഥലം", "സാധാരണ വലുപ്പം", "ഒരു value-ന് വേണ്ട സമയം", "ആര് ഉപയോഗിക്കുന്നു"],
              rows: [
                ["L1", "32 മുതൽ 192 KB വരെ", "ഏകദേശം 1 മുതൽ 2 ns വരെ", "ഒരു core മാത്രം"],
                ["L2", "ഏകദേശം 0.5 മുതൽ 16 MB വരെ", "ഏതാനും ns", "ഒരു core, അല്ലെങ്കിൽ ഒരു കൂട്ടം cores"],
                [
                  "L3, എല്ലാ chip-ലും ഇല്ല",
                  "പലപ്പോഴും 8 മുതൽ 64 MB വരെ",
                  "ഏകദേശം 10 മുതൽ 40 ns വരെ",
                  "പല cores ഒരുമിച്ച്",
                ],
                ["RAM", "8 GB-യും അതിലധികവും", "ഏകദേശം 100 ns", "എല്ലാ cores-ഉം"],
              ],
            },
            points: [
              "ഞങ്ങളുടെ laptop, ഒരു Apple M1, ഈ പടികൾ നന്നായി കാണിക്കുന്നു. പല വലുപ്പമുള്ള മെമ്മറി ഭാഗങ്ങളിൽ ഞങ്ങൾ അവിടെയും ഇവിടെയും ചാടി. ഒരു ചാട്ടത്തിന് 32 KB-യിൽ 2 ns, 4 MB-യിൽ 7 ns, 256 MB-യിൽ ഏകദേശം 100 ns.",
              "Chips വ്യത്യസ്തമാണ്. M1-ൽ വേഗമുള്ള നാല് cores 12 MB-യുടെ ഒരു L2 പങ്കിടുന്നു. പല Intel, AMD chips-ലും ഓരോ core-നും സ്വന്തം L2 ഉണ്ട്, എല്ലാവരും ഒരു L3 പങ്കിടും.",
              "ഈ cache-ന് Redis-മായോ browser cache-മായോ ബന്ധമില്ല. ആശയം ഒന്നുതന്നെ, വേഗമുള്ള ഒരിടത്ത് ഒരു പകർപ്പ്. പക്ഷേ ഇവിടെ hardware ആണ് അത് ചെയ്യുന്നത്, നിങ്ങളുടെ ഒരു കോഡും വേണ്ട.",
            ],
          },
          {
            heading: "Cache line: ഒരൊറ്റ നമ്പർ മാത്രമായി ഒരിക്കലും കിട്ടില്ല",
            body: "RAM ഒറ്റ byte ആയി അയക്കില്ല. എപ്പോഴും ഒരു മുഴുവൻ കഷണം അയക്കും, അതാണ് cache line. മിക്ക chips-ലും ഒരു line 64 bytes ആണ്. Apple chips-ൽ 128.\n\nസാധാരണ ഒരു ദശാംശ നമ്പറിന് 8 bytes വേണം. അതായത് 64 bytes-ൽ 8 നമ്പറുകൾ. ആദ്യത്തേത് ചോദിച്ച് നിങ്ങൾ കാത്തിരിക്കുന്നു. അടുത്ത ഏഴെണ്ണം കൂടെ വെറുതെ കിട്ടും.",
            table: {
              columns: [
                "8 bytes വീതമുള്ള 1,000 നമ്പറുകൾ വായിക്കുന്നു, 64 bytes-ന്റെ lines",
                "കൊണ്ടുവരേണ്ട lines",
              ],
              rows: [
                ["ഒന്നിനുപുറകെ ഒന്നായി", "ഏകദേശം 125"],
                ["ഓരോന്നും വേറെ, അകലെയുള്ള സ്ഥലത്തുനിന്ന്", "ഏകദേശം 1,000"],
              ],
            },
            points: [
              "Spatial locality എന്നാൽ: തൊട്ടടുത്തുള്ളത് ഉപയോഗിക്കുക. അപ്പോൾ ഒരു line എട്ട് വായനകൾക്ക് മതി.",
              "Temporal locality എന്നാൽ: അതേ സാധനം ഉടനെ വീണ്ടും ഉപയോഗിക്കുക. അപ്പോൾ അത് ഇപ്പോഴും cache-ൽ ഉണ്ടാകും.",
              "Chip നിങ്ങളുടെ പടികൾ ശ്രദ്ധിക്കുന്നുമുണ്ട്. Line 1, 2, 3 വായിച്ചാൽ ചോദിക്കുന്നതിന് മുൻപേ line 4 കൊണ്ടുവരും. ഈ സഹായിയെ prefetcher എന്ന് വിളിക്കും. നേരെയുള്ള നടത്തം അതിന് ഊഹിക്കാം, തോന്നിയ പോലെയുള്ള ചാട്ടങ്ങൾ പറ്റില്ല.",
            ],
          },
          {
            heading: "Array-യോ linked list-ഓ, row-യോ column-ഓ",
            body: "നമ്പറുകളുടെ array നീണ്ട ഒരൊറ്റ കഷണമാണ്. Linked list ഒറ്റയൊറ്റ objects കൊണ്ടുള്ളതാണ്, ഓരോന്നിനും അടുത്തതിന്റെ address മാത്രമേ അറിയൂ. അടുത്തത് എവിടെയുമാകാം, ഇപ്പോഴത്തേത് എത്തിയാലേ chip-ന് അതിന്റെ address അറിയൂ.\n\nനമ്പറുകളുടെ ഒരു table-ഉം നീണ്ട ഒരൊറ്റ കഷണമാണ്: ആദ്യം row 0, പിന്നെ row 1. Row-യിലൂടെ നടന്നാൽ അയൽക്കാരെ വായിക്കും. Column-ലൂടെ താഴേക്ക് പോയാൽ ഓരോ പടിയിലും ഒരു row മുഴുവൻ ചാടിക്കടക്കും.",
            code: {
              language: "js",
              title: "rowcol.mjs: the same sum, two orders",
              code: `const size = 4000;
const table = new Float64Array(size * size).fill(1); // 128 MB, row after row

function byRow() {
  let sum = 0;
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) sum += table[row * size + col];
  return sum;
}

function byColumn() {
  let sum = 0;
  for (let col = 0; col < size; col++)
    for (let row = 0; row < size; row++) sum += table[row * size + col];
  return sum;
}

for (const walk of [byRow, byColumn, byRow, byColumn, byRow, byColumn]) {
  const start = performance.now();
  walk();
  console.log(walk.name, Math.round(performance.now() - start), "ms");
}`,
            },
            table: {
              columns: ["ഞങ്ങളുടെ ടെസ്റ്റ്: 50 ലക്ഷം നമ്പറുകൾ കൂട്ടുക", "സമയം"],
              rows: [
                ["നമ്പറുകളുടെ array", "5 ms"],
                ["Linked list, objects ഒന്നിനുപുറകെ ഒന്നായി ഉണ്ടാക്കിയത്", "13 ms"],
                ["Linked list, ക്രമം കലർത്തി ബന്ധിപ്പിച്ചത്", "620 ms"],
              ],
            },
            points: [
              "രണ്ടാമത്തെ വരി നോക്കുക. Node-ൽ പുതിയതായി ഉണ്ടാക്കിയ list അത്ര മോശമല്ല, കാരണം ഒന്നിനുപുറകെ ഒന്നായി ഉണ്ടാക്കുന്ന objects പലപ്പോഴും അടുത്തടുത്ത് ഇരിക്കും. List-ലെ ക്രമവും RAM-ലെ ക്രമവും ഒന്നല്ലാതാകുമ്പോഴാണ് പതുക്കെയാകുന്നത്.",
              "Columns ആയി കൂട്ടാൻ ഏകദേശം 84 ms, rows ആയി 16 ms: ഒരേ നമ്പറുകൾക്ക് അഞ്ചിരട്ടി സമയം. ഓരോ തവണ ഓടിച്ചപ്പോഴും വ്യത്യാസം ഏകദേശം ഇങ്ങനെയായിരുന്നു, പക്ഷേ അത് കമ്പ്യൂട്ടറിനെ ആശ്രയിച്ചിരിക്കും.",
              "JavaScript-ൽ objects-ന്റെ array-യിൽ addresses മാത്രമേയുള്ളൂ. Objects മറ്റെവിടെയോ ആണ്. Float64Array പോലുള്ള typed array-യിൽ നമ്പറുകൾ തന്നെ അടുത്തടുത്ത് ഇരിക്കും.",
              "ഏതാനും നൂറ് സാധനങ്ങൾ മാത്രമാണെങ്കിൽ ഇതൊന്നും അറിയുകയേയില്ല. എല്ലാം cache-ൽ കൊള്ളും.",
            ],
          },
          {
            heading: "False sharing: രണ്ട് chefs, ഒരു പെട്ടി",
            body: "ഓരോ core-നും സ്വന്തം tray ഉണ്ട്, പക്ഷേ അവർ ഒരേ മെമ്മറിയിൽ ജോലി ചെയ്തേക്കാം. ഒരു core-ന് ഒരു value മാറ്റണമെങ്കിൽ chip ആദ്യം ആ line മറ്റെല്ലാ cores-ൽ നിന്നും എടുത്തുമാറ്റും. അങ്ങനെ ആരും പഴയ പകർപ്പ് ഉപയോഗിക്കില്ല.\n\nഇപ്പോൾ രണ്ട് threads രണ്ട് വ്യത്യസ്ത counters മാറ്റുന്നു, പക്ഷേ രണ്ടും ഒരേ line-ലാണ്. അവർ ഡാറ്റ പങ്കിടുന്നില്ല, പെട്ടി മാത്രം. എന്നിട്ടും പെട്ടി ഒരു core-ൽ നിന്ന് മറ്റേതിലേക്ക് വീണ്ടും വീണ്ടും പോകണം. ഇതാണ് false sharing.",
            code: {
              language: "js",
              title: "tray.mjs: two threads, two counters",
              code: `// false sharing: two workers, two counters
import { Worker, isMainThread, workerData } from "node:worker_threads";

const ROUNDS = 10_000_000;

if (isMainThread) {
  async function test(name, distance) {
    const memory = new SharedArrayBuffer(1024);
    const start = performance.now();
    const workers = [0, distance].map(
      (slot) => new Worker(new URL(import.meta.url), { workerData: { memory, slot } }),
    );
    await Promise.all(workers.map((w) => new Promise((done) => w.on("exit", done))));
    console.log(name, Math.round(performance.now() - start), "ms");
  }
  for (let run = 0; run < 5; run++) {
    await test("next to each other", 1); // 4 bytes apart: the same line
    await test("far apart", 64); // 256 bytes apart: different lines
  }
} else {
  const counters = new Int32Array(workerData.memory);
  for (let i = 0; i < ROUNDS; i++) Atomics.add(counters, workerData.slot, 1);
}`,
            },
            table: {
              columns: ["ഞങ്ങളുടെ ടെസ്റ്റ്: രണ്ട് threads, ഓരോന്നും 1 കോടി മാറ്റങ്ങൾ", "സമയം"],
              rows: [
                ["Counters അടുത്തടുത്ത്", "ഏകദേശം 400 മുതൽ 550 ms വരെ"],
                ["Counters 256 bytes അകലെ", "ഏകദേശം 100 മുതൽ 150 ms വരെ"],
              ],
            },
            points: [
              "പരിഹാരം അകലമാണ്: വ്യത്യസ്ത threads എപ്പോഴും മാറ്റുന്ന values-നിടയിൽ ഒരു മുഴുവൻ line-ന്റെയെങ്കിലും അകലം വെക്കുക. അല്ലെങ്കിൽ ഓരോ thread-ഉം സ്വന്തം variable-ൽ എണ്ണട്ടെ, അവസാനം ഒരിക്കൽ കൂട്ടുക.",
              "ഈ വ്യത്യാസം എപ്പോഴും കാണില്ല. Atomics.add-ന് പകരം സാധാരണ += കൊണ്ട് counters മാറ്റിയപ്പോൾ രണ്ട് രീതികൾക്കും ഏകദേശം ഒരേ സമയം. ഇത് വളരെ വേഗമായതുകൊണ്ട് അളക്കാൻ ഓരോ thread-ലും 10 കോടി മാറ്റങ്ങൾ വേണ്ടിവന്നു: ഏകദേശം 250 ms.",
              "JavaScript-ൽ SharedArrayBuffer ഉണ്ടെങ്കിൽ മാത്രമേ ഇത് സംഭവിക്കൂ. സാധാരണ objects threads തമ്മിൽ ഒരിക്കലും പങ്കിടില്ല. Worker threads-ഉം shared memory-യും ഇല്ലെങ്കിൽ നിങ്ങൾ ഇത് കാണില്ല.",
            ],
          },
          {
            heading: "എപ്പോൾ ഇതിനെക്കുറിച്ച് ചിന്തിക്കേണ്ട",
            body: "മിക്ക web കോഡും സമയം കളയുന്നത് കാത്തിരിപ്പിലാണ്: database-നായി, മറ്റൊരു service-നായി, user-നായി. CPU cache അവിടെ ഒന്നും മാറ്റില്ല.\n\nലളിതമായ ഒരു കണക്ക് ഇത് കാണിക്കും. ഞങ്ങളുടെ ടെസ്റ്റുകളിൽ 100 orders-ന്റെ total കൂട്ടാൻ ഏകദേശം 0.1 microseconds മതി. അതേ കമ്പ്യൂട്ടറിലെ database-ലേക്ക് വളരെ ചെറിയ ഒരു query-ക്ക് ഏകദേശം 300 microseconds. അതായത് 3,000 മടങ്ങ്.",
            points: [
              "ആദ്യം വ്യക്തമായ കോഡ് എഴുതുക. Arrays-ഉം Maps-ഉം എന്തായാലും നല്ല തിരഞ്ഞെടുപ്പാണ്.",
              "ലക്ഷക്കണക്കിന് values-ലൂടെയുള്ള ഒരു loop ആണ് പതുക്കെയുള്ള ഭാഗമെന്ന് അളവ് കാണിച്ചാൽ മാത്രം സൂക്ഷിച്ച് നോക്കുക.",
              "അപ്പോൾ ആദ്യം എളുപ്പമുള്ളവ ചെയ്തുനോക്കുക: ക്രമത്തിൽ വായിക്കുക, നമ്പറുകൾ typed array-യിൽ വെക്കുക, objects-ന്റെ ചങ്ങലയിലൂടെ പോകാതിരിക്കുക.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഒരു കണക്കുകൂട്ടലാണ് പതുക്കെയുള്ള ഭാഗമെന്ന് അളവ് കാണിച്ചോ?",
            ifYes: "Loop എത്ര ഡാറ്റ വായിക്കുന്നു, ഏത് ക്രമത്തിൽ എന്ന് നോക്കുക.",
            ifNo: "ആദ്യം queries-ഉം network വിളികളും നോക്കുക. CPU cache അല്ല പ്രശ്നം.",
          },
          {
            question: "Loop ലക്ഷക്കണക്കിന് values-ലൂടെ പോകുന്നുണ്ടോ?",
            ifYes: "ഡാറ്റയുടെ ക്രമവും സ്ഥലവും പ്രധാനമാകാം. അയൽക്കാരെ ഒന്നിനുപുറകെ ഒന്നായി വായിക്കുക.",
            ifNo: "എല്ലാം cache-ൽ കൊള്ളാനാണ് സാധ്യത. ഏറ്റവും വ്യക്തമായ രീതിയിൽ എഴുതുക.",
          },
          {
            question: "പല threads ഒരേ shared memory-യിലെ values മാറ്റുന്നുണ്ടോ?",
            ifYes:
              "അവരുടെ values ഒരു cache line എങ്കിലും അകലെ വെക്കുക, അല്ലെങ്കിൽ വേറെ വേറെ എണ്ണി അവസാനം കൂട്ടുക.",
            ifNo: "False sharing സംഭവിക്കില്ല.",
          },
        ],
        howItWorks: [
          "Core-ന് ഒരു value വേണം. L1-ൽ നോക്കും, പിന്നെ L2-ൽ, പിന്നെ L3-ൽ.",
          "അവിടെയുണ്ട്: cache hit. ഏതാനും nanoseconds കഴിഞ്ഞ് core മുന്നോട്ട് പോകും.",
          "അവിടെയില്ല: cache miss. Chip മുഴുവൻ line-ഉം RAM-ൽ നിന്ന് കൊണ്ടുവരും, 64 അല്ലെങ്കിൽ 128 bytes.",
          "Cache ചെറുതായതിനാൽ പഴയ ഒരു line പുറത്ത് പോകണം. സാധാരണ, കുറച്ചുനേരമായി ഉപയോഗിക്കാത്ത ഒന്ന്.",
          "ക്രമത്തിൽ വായിച്ചാൽ prefetcher അടുത്ത lines നേരത്തെ കൊണ്ടുവരും.",
          "ഒരു core ഒരു value മാറ്റിയാൽ മറ്റ് cores-ലുള്ള ആ line-ന്റെ പകർപ്പുകൾ ഉപയോഗശൂന്യമാകും, വീണ്ടും കൊണ്ടുവരണം.",
        ],
        wordsToKnow: [
          {
            term: "CPU cache",
            plain: "RAM-ലെ ഡാറ്റയുടെ പകർപ്പുകളുള്ള, CPU chip-ലെ ചെറുതും വേഗമുള്ളതുമായ മെമ്മറി.",
          },
          { term: "L1, L2, L3", plain: "Cache-ന്റെ തട്ടുകൾ. L1 ഏറ്റവും ചെറുതും വേഗമുള്ളതും." },
          {
            term: "Cache line",
            plain: "എപ്പോഴും മുഴുവനായി കൊണ്ടുവരുന്ന കഷണം: മിക്ക chips-ലും 64 bytes, Apple chips-ൽ 128.",
          },
          { term: "Cache hit", plain: "Value cache-ൽ ഇപ്പോൾ തന്നെയുണ്ട്." },
          {
            term: "Cache miss",
            plain: "Value cache-ൽ ഇല്ല, അതുകൊണ്ട് core പതുക്കെയുള്ള മെമ്മറിക്കായി കാത്തിരിക്കും.",
          },
          {
            term: "Memory locality",
            plain: "ഒരുമിച്ച് ഉപയോഗിക്കുന്നവ അടുത്തടുത്ത് ഇരിക്കുന്നത്, അല്ലെങ്കിൽ ഉടനെ വീണ്ടും ഉപയോഗിക്കുന്നത്.",
          },
          { term: "Prefetcher", plain: "കോഡ് ചോദിക്കുന്നതിന് മുൻപ് അടുത്ത line കൊണ്ടുവരുന്ന chip-ലെ ഭാഗം." },
          {
            term: "Typed array",
            plain: "നമ്പറുകൾ അടുത്തടുത്ത് ഇരിക്കുന്ന JavaScript array, ഉദാഹരണത്തിന് Float64Array.",
          },
          { term: "Linked list", plain: "Objects-ന്റെ ഒരു ചങ്ങല, ഓരോന്നിലും അടുത്തതിന്റെ address." },
          {
            term: "False sharing",
            plain: "രണ്ട് cores ഒരേ cache line-ലെ വ്യത്യസ്ത values മാറ്റി പരസ്പരം പതുക്കെയാക്കുന്നത്.",
          },
          {
            term: "SharedArrayBuffer",
            plain: "പല JavaScript threads-നും ഒരുമിച്ച് ഉപയോഗിക്കാവുന്ന മെമ്മറി ഭാഗം.",
          },
        ],
        whenToUse:
          "ഒരു പ്രോഗ്രാം ലക്ഷക്കണക്കിന് നമ്പറുകൾ കണക്കുകൂട്ടുമ്പോൾ: ചിത്രങ്ങൾ, ശബ്ദം, games, statistics, search, അല്ലെങ്കിൽ database-ന്റെ ഉള്ളിൽ.\n\nസാധാരണ web ജോലിയിൽ വേണ്ട. Page ഒരു query-ക്കായി കാത്തിരിക്കുകയാണെങ്കിൽ CPU cache അല്ല പ്രശ്നം. ഒരു ചെറിയ query-യുടെ സമയം കൊണ്ട് RAM-ലേക്ക് ആയിരക്കണക്കിന് യാത്രകൾ നടത്താം.\n\nആദ്യം അളക്കുക. ഒരുപാട് ഡാറ്റയിലൂടെയുള്ള ഒരു loop-ൽ ശരിക്കും സമയം പോകുന്നുണ്ടെങ്കിൽ മാത്രം ഡാറ്റയുടെ ക്രമം മാറ്റുക.",
        complexityOrCost:
          "ഒരേ 160 ലക്ഷം നമ്പറുകൾ ഞങ്ങളുടെ ടെസ്റ്റിൽ കൂട്ടിയപ്പോൾ: row row ആയി 16 ms, column column ആയി ഏകദേശം 84 ms.\n\nപടികളുടെ എണ്ണം ഒന്നുതന്നെ. ക്രമം മാത്രമാണ് വ്യത്യാസം.",
        commonTrap:
          "ഒരേ എണ്ണം പടികളുള്ള രണ്ട് loops-ന് ഒരേ സമയം മതിയെന്ന് കരുതുന്നത്.\n\nപടികൾ എണ്ണുന്നത് (Big-O) ജോലി എങ്ങനെ വളരുന്നു എന്ന് പറയും. ഓരോ പടിയും 2 nanoseconds ആണോ 100 ആണോ കാത്തിരിക്കുന്നതെന്ന് പറയില്ല.",
        realWork: [
          {
            situation: "നിങ്ങൾ browser-ൽ ഒരു ചിത്രം edit ചെയ്യുന്നു, filter പതുക്കെയാണ്",
            notice: "Loop പുറത്ത് columns-ലൂടെയും ഉള്ളിൽ rows-ലൂടെയും പോകുന്നു.",
            think:
              "Pixels മെമ്മറിയിൽ row row ആയാണ് ഇരിക്കുന്നത്. നിങ്ങളുടെ loop ഓരോ തവണയും ഒരു row മുഴുവൻ ചാടുന്നു.",
            act: "performance.now() കൊണ്ട് loop അളക്കുക. പിന്നെ ഉള്ളിലെ loop ഒരു row-യിലൂടെ നടക്കുന്ന വിധം രണ്ട് loops-ഉം പരസ്പരം മാറ്റുക, വീണ്ടും അളക്കുക.",
          },
          {
            situation: "ഒരു report Node-നുള്ളിൽ 20 ലക്ഷം orders കൂട്ടുന്നു, വളരെ സമയമെടുക്കുന്നു",
            notice: "CPU 100 ശതമാനം, ഒരു query-യും ഓടുന്നില്ല.",
            think: "ഓരോ order-ഉം മെമ്മറിയിൽ എവിടെയോ ഉള്ള ഒരു object ആണ്, നിങ്ങൾക്ക് അതിലെ ഒരു നമ്പർ മതി.",
            act: "ആദ്യം database-ലെ SUM മതിയോ എന്ന് നോക്കുക. ഡാറ്റ Node-ൽ തന്നെ വേണമെങ്കിൽ totals ഒരു Float64Array-ലേക്ക് പകർത്തുക. പല തവണ കൂട്ടാനുണ്ടെങ്കിൽ മാത്രമേ ഇത് ലാഭമാകൂ, കാരണം പകർത്താനും ഓരോ object-ഉം ഒരിക്കൽ വായിക്കണം. Sort ചെയ്ത orders ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റിൽ പിന്നെ ഓരോ കൂട്ടലിനും ഏകദേശം പത്തിരട്ടി വേഗം കിട്ടി.",
          },
          {
            situation: "ഒരു കണക്കുകൂട്ടൽ നാല് worker threads-ന് വീതിച്ചു, എന്നിട്ടും വേഗം കാര്യമായി കൂടിയില്ല",
            notice: "Threads അവരുടെ counters ഒരു SharedArrayBuffer-ൽ അടുത്തടുത്ത് എഴുതുന്നു.",
            think: "എല്ലാ counters-ഉം ഒരേ cache line-ൽ ആകാം.",
            act: "പരീക്ഷിക്കുക: counters 256 bytes അകലെ വെക്കുക. സമയം കുറഞ്ഞാൽ അത് false sharing ആയിരുന്നു. ഇല്ലെങ്കിൽ മറ്റൊരു കാരണം നോക്കുക.",
          },
          {
            situation: "Analysts 20 കോടി rows-ൽ കണക്കുകൾ കൂട്ടുന്നു, Postgres-ന് മിനിറ്റുകൾ വേണം",
            notice: "Query-ക്ക് രണ്ട് columns മതി, പക്ഷേ table-ൽ നാൽപ്പതുണ്ട്.",
            think: "Postgres മുഴുവൻ row ഒരുമിച്ചാണ് വെക്കുന്നത്. രണ്ട് columns-ന് വേണ്ടിയും എല്ലാം വായിക്കണം.",
            act: "ആദ്യം query-യുടെ plan നോക്കുക. ഇത്തരം reports സ്ഥിരമാണെങ്കിൽ ഓരോ column-ഉം ഒരുമിച്ച് വെക്കുന്ന database ഉപയോഗിക്കുക. സാധാരണ orders-നും users-നും Postgres തന്നെ മതി.",
          },
          {
            situation:
              "Browser-ലെ ഒരു game അല്ലെങ്കിൽ simulation 50,000 objects ആകുമ്പോൾ മുറിഞ്ഞുമുറിഞ്ഞ് ഓടുന്നു",
            notice:
              "അവയെ നീക്കുന്ന loop-ലാണ് മിക്ക സമയവും പോകുന്നതെന്ന് browser-ന്റെ performance tab കാണിക്കുന്നു.",
            think: "ഓരോ object-ഉം വേറെ സ്ഥലത്താണ്, loop അവയ്ക്കിടയിൽ ചാടുന്നു.",
            act: "ആദ്യം അളക്കുക. പിന്നെ 50,000 objects-ന് പകരം x-ഉം y-ഉം രണ്ട് typed arrays-ൽ വെക്കുക.",
          },
          {
            situation: "Cache-ന് വേണ്ടി എല്ലാ objects-ഉം typed arrays ആക്കണമെന്ന് review-ൽ ഒരാൾ പറയുന്നു",
            notice: "List-ൽ 200 സാധനങ്ങൾ, request-ന് 80 ms, മിക്കതും database-ൽ.",
            think: "200 എണ്ണം എന്തായാലും cache-ൽ കൊള്ളും.",
            act: "Loop-ന് എത്ര സമയം വേണമെന്ന് അളക്കുക. ഒരു millisecond-നേക്കാൾ വളരെ കുറവാണെങ്കിൽ വായിക്കാൻ എളുപ്പമുള്ള കോഡ് അങ്ങനെതന്നെ വിടുക.",
          },
        ],
        realWorldUse:
          "വളരെയധികം rows-ൽ reports ഉണ്ടാക്കാനുള്ള database ആണ് ClickHouse. അത് row row ആയല്ല, ഓരോ column-ഉം സ്വന്തം സ്ഥലത്താണ് വെക്കുന്നത്. Total-ന്റെ തുക ചോദിച്ചാൽ അടുത്തടുത്ത് ഇരിക്കുന്ന totals മാത്രം വായിക്കും. അയൽക്കാർ ഉപയോഗമുള്ളവരാണ്, SSD-യിൽ നിന്ന് കുറച്ച് ഡാറ്റ വായിച്ചാൽ മതി, ഒരുപോലെയുള്ള values നന്നായി ചുരുക്കാനും കഴിയും.\n\nPostgres നേരെ തിരിച്ചാണ്, ഓരോ row-യും ഒരുമിച്ച് വെക്കും. ഒരു കടയ്ക്ക് അതാണ് ശരി: order 7 തുറന്നാൽ അതിലെ എല്ലാ fields-ഉം വേണം. ചോദ്യങ്ങൾ വ്യത്യസ്തമായതുകൊണ്ട് ഒരേ ആശയം രണ്ട് വ്യത്യസ്ത design-ലേക്ക് എത്തുന്നു.\n\nBrowser-ലും ഇത് കാണാം. ഒരു canvas-ന്റെ pixels വായിച്ചാൽ row row ആയി നീണ്ട ഒരൊറ്റ typed array കിട്ടും.",
        edgeCases: [
          "ചെറിയ ഡാറ്റയിൽ വേഗം, വലുതിൽ പതുക്കെ: 10,000 നമ്പറുകളിൽ രണ്ട് loops-നും ഒരേ വേഗം. 160 ലക്ഷത്തിൽ ഒന്നിന് അഞ്ചിരട്ടി സമയം. ചെറിയ ഡാറ്റ cache-ൽ കൊള്ളും. പരിഹാരം: ശരിക്കും ഉണ്ടാകാൻ പോകുന്നത്ര ഡാറ്റ വെച്ച് ടെസ്റ്റ് ചെയ്യുക.",
          "Sort ചെയ്തു, മുൻപത്തേക്കാൾ പതുക്കെ: നിങ്ങൾ 20 ലക്ഷം objects-ന്റെ array sort ചെയ്യുന്നു. Array-യിലെ addresses മാത്രമേ മാറുന്നുള്ളൂ. Objects ഇരുന്നിടത്ത് തന്നെ. ഇപ്പോൾ loop-ന്റെ ഓരോ പടിയും മറ്റൊരിടത്തേക്ക് ചാടും. പരിഹാരം: ഓരോന്നിലെയും ഒരു നമ്പർ മാത്രം മതി, അത് പല തവണ വേണം എന്നാണെങ്കിൽ ആ നമ്പറുകൾ ഒരു typed array-ലേക്ക് പകർത്തുക.",
          "ആദ്യത്തെ ഓട്ടം പതുക്കെ: ആദ്യ തവണ ഡാറ്റ cache-ൽ ഇല്ല, Node കോഡ് മെച്ചപ്പെടുത്തിയിട്ടുമില്ല. പരിഹാരം: ഓരോ രീതിയും പല തവണ മാറിമാറി ഓടിക്കുക, നടുവിലെ സമയങ്ങൾ താരതമ്യം ചെയ്യുക.",
          "ഇടയിൽ ചേർക്കാൻ എളുപ്പമായതുകൊണ്ട് നിങ്ങൾ linked list തിരഞ്ഞെടുക്കുന്നു. പക്ഷേ ആദ്യം സ്ഥലം കണ്ടെത്തണം, അതിനായി list-ലൂടെ ചാടിച്ചാടി പോകണം. പരിഹാരം: array ആണ് പ്രശ്നമെന്ന് അളവ് കാണിക്കുന്നത് വരെ array ഉപയോഗിക്കുക.",
        ],
        seniorEdgeCases: [
          "ഒരേ Big-O, വ്യത്യസ്ത സമയം. Array-യിലൂടെയും linked list-ലൂടെയും നടക്കുന്നത് രണ്ടും O(n) ആണ്. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒന്ന് ഏകദേശം 120 മടങ്ങ് പതുക്കെയായിരുന്നു. Big-O പടികൾ എണ്ണും, ഒരു പടിയുടെ വില പറയില്ല. ഇവിടെ cache മാത്രമല്ല, object-ന്റെ തരത്തിലുള്ള വ്യത്യാസവും പങ്കുവഹിക്കുന്നുണ്ട്.",
          "64 ഒരു നിയമമല്ല. Counters-നിടയിൽ 64 bytes വിട്ടാൽ മിക്ക chips-ലും മതി, പക്ഷേ 128 ഉള്ള Apple chips-ൽ പോരാ. ഞങ്ങളുടെ ടെസ്റ്റിൽ 256 bytes ആണ് ഉപയോഗിച്ചത്. C++-ലും Rust-ലും ഈ അകലത്തിന് പേരുകളോ സഹായികളോ ഉണ്ട്. JavaScript-ൽ index നിങ്ങൾ തന്നെ തിരഞ്ഞെടുക്കണം.",
          "Rows-ന് പകരം ചതുരങ്ങൾ: ചിലപ്പോൾ രണ്ട് ദിശയും വേണം, ഉദാഹരണത്തിന് ഒരു table 90 ഡിഗ്രി തിരിക്കാൻ. അപ്പോൾ രണ്ടിൽ ഒരു വശം എപ്പോഴും ചാടും. സാധാരണ രീതി ചെറിയ ചതുരങ്ങളായി ചെയ്യുന്നതാണ്, ഉദാഹരണത്തിന് 32 x 32. അപ്പോൾ ചതുരത്തിന്റെ രണ്ട് വശവും cache-ൽ കൊള്ളും.",
          "എങ്ങനെ തെളിയിക്കും: Linux-ൽ perf stat -e cache-references,cache-misses node app.js misses എണ്ണും, machine അനുവദിച്ചാൽ. പല cloud machines-ലും containers-ലും അനുവദിക്കില്ല. അത്തരം നമ്പറുകൾ ഇല്ലെങ്കിൽ cache ആകാം കാരണം എന്ന് പറയുക, തെളിഞ്ഞു എന്ന് പറയരുത്.",
        ],
        fadedCode: {
          title: "Row-യിലൂടെ നടക്കുക",
          prompt:
            "Table മെമ്മറിയിൽ row row ആയി ഇരിക്കുന്നു. ഓരോ നമ്പറും ഒരു തവണ മാത്രം കൂട്ടുകയും അയൽക്കാരെ ഒന്നിനുപുറകെ ഒന്നായി വായിക്കുകയും ചെയ്യുന്ന വരി ഏത്?",
          codeBefore: `const size = 4000;
const table = new Float64Array(size * size).fill(1);

let sum = 0;
for (let a = 0; a < size; a++) {
  for (let b = 0; b < size; b++) {
`,
          codeAfter: `
  }
}
console.log(sum); // 16000000`,
          options: [
            {
              label: "    sum += table[b * size + a];",
              isCorrect: false,
              feedback: "തുക ശരിയാണ്, പക്ഷേ b മാറ്റുന്നത് row ആണ്. ഓരോ പടിയും 4,000 നമ്പറുകൾ ചാടും.",
            },
            {
              label: "    sum += table[a * size + b];",
              isCorrect: true,
              feedback:
                "b ഏറ്റവും വേഗത്തിൽ മാറും, ഒരു നമ്പർ വീതം നീങ്ങും. എട്ടോ പതിനാറോ വായനകൾ ഒരു line-ൽ നിന്ന് കിട്ടും.",
            },
            {
              label: "    sum += table[a + b];",
              isCorrect: false,
              feedback:
                "ഇത് അയൽക്കാരെ വായിക്കും, പക്ഷേ ആദ്യത്തെ 7,999 നമ്പറുകൾ മാത്രം, വീണ്ടും വീണ്ടും. എല്ലാ നമ്പറും 1 ആയതുകൊണ്ട് മാത്രമാണ് ഇവിടെ തുക ശരിയാകുന്നത്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു page പതുക്കെയാണ്. അളന്നപ്പോൾ 5 ms JavaScript, database-നായി 900 ms കാത്തിരിപ്പ്.",
            choices: ["Use typed arrays", "Look at the query", "Leave space between the counters"],
            answer: "Look at the query",
            why: "സമയം പോകുന്നത് കാത്തിരിപ്പിലാണ്. CPU cache-ന് അത് മാറ്റാൻ കഴിയില്ല.",
          },
          {
            scenario:
              "രണ്ട് loops ഒരേ വലിയ table കൂട്ടുന്നു. ഒന്ന് rows-ലൂടെ, മറ്റേത് columns-ലൂടെ താഴേക്ക്. മെമ്മറിയിൽ row row ആയാണ്.",
            choices: [
              "The one along the rows is faster",
              "Both take the same time",
              "The one down the columns is faster",
            ],
            answer: "The one along the rows is faster",
            why: "ഒരു row-യിലെ അയൽക്കാർ ഒരു cache line-ൽ ഒരുമിച്ച് വരും.",
          },
          {
            scenario:
              "രണ്ട് threads ഒരു SharedArrayBuffer-ൽ അടുത്തടുത്തുള്ള വ്യത്യസ്ത counters മാറ്റുന്നു. ഒരു thread ആയിരുന്നപ്പോൾ വേഗമായിരുന്നു.",
            choices: ["A deadlock", "Too little RAM", "False sharing"],
            answer: "False sharing",
            why: "വ്യത്യസ്ത values, പക്ഷേ ഒരേ line. അത് cores-നിടയിൽ അങ്ങോട്ടുമിങ്ങോട്ടും പോകും.",
          },
          {
            scenario:
              "8 bytes വീതമുള്ള 8 നമ്പറുകൾ വേണം. അവ അടുത്തടുത്താണ്, 64 bytes-ന്റെ ഒരു line-ന്റെ തുടക്കം മുതൽ. എത്ര lines കൊണ്ടുവരും?",
            choices: ["Eight", "One", "64"],
            answer: "One",
            why: "8 x 8 = 64 bytes. എല്ലാം ഒരു line-ൽ കൊള്ളും.",
          },
          {
            scenario: "CPU cache-ൽ ഏത് ഡാറ്റ വേണമെന്ന് ആര് തീരുമാനിക്കും?",
            choices: ["Your JavaScript code", "The database", "The chip"],
            answer: "The chip",
            why: "ഡാറ്റ എങ്ങനെ ഇരിക്കണം, ഏത് ക്രമത്തിൽ വായിക്കണം എന്ന് മാത്രമേ നിങ്ങൾക്ക് തിരഞ്ഞെടുക്കാൻ കഴിയൂ.",
          },
          {
            scenario: "ഒരു list-ൽ 100 സാധനങ്ങൾ, ഓരോ click-നും ഒരിക്കൽ വരയ്ക്കും. Array-യോ linked list-ഓ?",
            choices: [
              "An array, because it is clear and fast enough",
              "A linked list, because of the cache",
              "Two worker threads",
            ],
            answer: "An array, because it is clear and fast enough",
            why: "100 എണ്ണത്തിൽ വ്യത്യാസം അറിയില്ല. വായിക്കാൻ എളുപ്പമുള്ളത് എടുക്കുക.",
          },
        ],
        interview: {
          howItIsAsked: [
            "L1, L2, L3 എന്താണ്?",
            "Cache line എന്താണ്, അത് പ്രധാനമാകുന്നത് എന്തുകൊണ്ട്?",
            "രണ്ടും O(n) ആയിട്ടും array പലപ്പോഴും linked list-നേക്കാൾ വേഗമാകുന്നത് എന്തുകൊണ്ട്?",
            "Row row ആയോ column column ആയോ: ഏതിനാണ് വേഗം, എന്തുകൊണ്ട്?",
            "False sharing എന്താണ്? എങ്ങനെ ഒഴിവാക്കും?",
            "ഒരു web developer CPU cache-നെക്കുറിച്ച് ചിന്തിക്കണോ?",
          ],
          qa: [
            {
              question: "CPU caches എന്താണ്, ആരാണ് അവയെ നിയന്ത്രിക്കുന്നത്?",
              sampleAnswer:
                "RAM-ലെ ഡാറ്റയുടെ പകർപ്പുകളുള്ള, CPU chip-ലെ ചെറുതും വേഗമുള്ളതുമായ മെമ്മറികളാണ്. L1 ഏറ്റവും ചെറുതും വേഗമുള്ളതും, ഏകദേശം 1 അല്ലെങ്കിൽ 2 nanoseconds. പിന്നെ L2, പലപ്പോഴും L3. RAM-ന് ഏകദേശം 100 വേണം.\n\nHardware ആണ് നിയന്ത്രിക്കുന്നത്, എന്റെ കോഡല്ല, സാധാരണ operating system-ഉം അല്ല. ഡാറ്റ മെമ്മറിയിൽ എങ്ങനെ ഇരിക്കുന്നു, ഏത് ക്രമത്തിൽ വായിക്കുന്നു എന്നതിലൂടെ മാത്രമേ എനിക്ക് സ്വാധീനിക്കാൻ കഴിയൂ.",
            },
            {
              question: "Cache line എന്താണ്, locality എന്നാൽ എന്ത്?",
              sampleAnswer:
                "എപ്പോഴും മുഴുവനായി കൊണ്ടുവരുന്ന കഷണമാണ് cache line, മിക്ക chips-ലും 64 bytes, Apple chips-ൽ 128. 8 bytes-ന്റെ ഒരു നമ്പർ വായിച്ചാൽ അയൽക്കാരും കൂടെ വരും.\n\nഅത് ഉപയോഗപ്പെടുത്തുന്നതാണ് locality. Spatial locality: അയൽക്കാരെ വായിക്കുന്നു. Temporal locality: അതേ ഡാറ്റ ഉടനെ വീണ്ടും ഉപയോഗിക്കുന്നു. ക്രമത്തിൽ വായിച്ചാൽ prefetcher അടുത്ത lines നേരത്തെ കൊണ്ടുവരികയും ചെയ്യും.",
            },
            {
              question: "Array-യിലൂടെ പോകുന്നത് linked list-നേക്കാൾ സാധാരണ വേഗമാകുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "Array-യിലെ നമ്പറുകൾ അടുത്തടുത്താണ്. ഒരു line പലതും കൊണ്ടുവരും, അടുത്തത് prefetcher-ന് ഊഹിക്കാം. Linked list-ൽ ഓരോ object-ഉം എവിടെയുമാകാം, ഇപ്പോഴത്തേത് എത്തിയ ശേഷമേ അടുത്തതിന്റെ address അറിയൂ.\n\n50 ലക്ഷം നമ്പറുകളുള്ള എന്റെ ടെസ്റ്റിൽ array-ക്ക് 5 ms, ക്രമം കലർന്ന list-ന് 620. പക്ഷേ objects ക്രമത്തിൽ തന്നെ ഇരുന്ന പുതിയ list-ന് 13 മാത്രം. അതായത് structure-ന്റെ പേരല്ല, മെമ്മറിയിലെ സ്ഥലമാണ് കാര്യം.",
            },
            {
              question: "False sharing എന്താണ്, എങ്ങനെ പരിഹരിക്കും?",
              sampleAnswer:
                "രണ്ട് threads വ്യത്യസ്ത values മാറ്റുന്നു, പക്ഷേ അവ ഒരേ cache line-ലാണ്. എഴുതുന്നതിന് മുൻപ് core-ന് ആ line സ്വന്തമായി വേണം. അതുകൊണ്ട് line അങ്ങോട്ടുമിങ്ങോട്ടും പോകും, രണ്ടുപേരും കാത്തിരിക്കും.\n\nValues ഒരു മുഴുവൻ line എങ്കിലും അകലെ വെക്കും, അല്ലെങ്കിൽ ഓരോ thread-ഉം സ്വന്തം variable-ൽ എണ്ണി അവസാനം കൂട്ടും. Node-ൽ Atomics ഉപയോഗിച്ചുള്ള എന്റെ ടെസ്റ്റിൽ അകലം വെച്ചപ്പോൾ ഏകദേശം നാലിരട്ടി വേഗം കിട്ടി. Shared memory ഇല്ലെങ്കിൽ ഈ പ്രശ്നമില്ല.",
            },
            {
              question: "CPU cache-ന് വേണ്ടി എപ്പോൾ കോഡ് മാറ്റും, എപ്പോൾ മാറ്റില്ല?",
              sampleAnswer:
                "ഒരുപാട് ഡാറ്റയിലൂടെയുള്ള loop ആണ് പതുക്കെയുള്ള ഭാഗമെന്ന് അളവ് കാണിച്ചാൽ മാത്രം, ഉദാഹരണത്തിന് ചിത്രങ്ങളിലോ statistics-ലോ. അപ്പോൾ ക്രമത്തിൽ വായിക്കും, നമ്പറുകൾ typed arrays-ൽ വെക്കും.\n\nസാധാരണ API-യിൽ സമയം പോകുന്നത് queries-ലും network വിളികളിലുമാണ്. ഒരു ചെറിയ query-യുടെ സമയം കൊണ്ട് RAM-ലേക്ക് ആയിരക്കണക്കിന് യാത്രകൾ നടത്താം. അവിടെ ഞാൻ queries എണ്ണും, loops വായിക്കാൻ എളുപ്പമുള്ളതായി വിടും.",
            },
          ],
        },
        quiz: {
          question:
            "രണ്ട് loops ഒരേ 160 ലക്ഷം നമ്പറുകൾ കൂട്ടുന്നു. ഒന്നിന് 16 ms, മറ്റേതിന് 84 ms. ഏറ്റവും സാധ്യതയുള്ള കാരണം?",
          options: [
            {
              label: "പതുക്കെയുള്ളത് കൂടുതൽ തവണ കൂട്ടുന്നു",
              isCorrect: false,
              feedback: "രണ്ടും കൃത്യം 160 ലക്ഷം തവണ കൂട്ടുന്നു. ക്രമം മാത്രമാണ് വ്യത്യാസം.",
            },
            {
              label: "പതുക്കെയുള്ളത് ചാടുന്നു, അതുകൊണ്ട് RAM-നായി കൂടുതൽ തവണ കാത്തിരിക്കുന്നു",
              isCorrect: true,
              feedback: "ശരി. ഓരോ line-ൽ നിന്നും ഒരു നമ്പർ മാത്രം ഉപയോഗിച്ച് അത് അടുത്ത row-യിലേക്ക് ചാടും.",
            },
            {
              label: "പതുക്കെയുള്ളത് കൂടുതൽ RAM ഉപയോഗിക്കുന്നു",
              isCorrect: false,
              feedback: "രണ്ടും ഒരേ മെമ്മറി ഭാഗമാണ് വായിക്കുന്നത്. ഒന്നിനും കൂടുതൽ വേണ്ട.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "The small tray in front of the chef",
    goal: "See where the caches are, why data comes in boxes, and why the order of reading can matter more than the number of steps.",
    durationSeconds: 58,
    steps: [
      {
        sceneId: "cache-levels",
        label: "1 · The levels",
        badge: "Where does the core look first?",
        caption:
          "The core looks in L1 first, then in L2 and L3. Only then does it go to the RAM, which takes about 100 ns.",
        mlCaption:
          "Core ആദ്യം L1-ൽ നോക്കും, പിന്നെ L2-ലും L3-ലും. അതിന് ശേഷം മാത്രം RAM-ലേക്ക് പോകും, അതിന് ഏകദേശം 100 ns വേണം.",
        durationMs: 12000,
        predict: {
          prompt: "The core needs one number of 8 bytes from the RAM. How much is brought?",
          options: [
            {
              label: "Only the 8 bytes",
              isCorrect: false,
              feedback: "The RAM never sends so little. Press Next.",
            },
            {
              label: "A whole block with its neighbours",
              isCorrect: true,
              feedback: "On most chips, a block has 64 bytes.",
            },
          ],
        },
      },
      {
        sceneId: "cache-line-tray",
        label: "2 · The box",
        badge: "What comes along with one number?",
        caption:
          "The chef asks for one egg and gets a box of eight. The next seven are already there. This box is a cache line.",
        mlCaption:
          "Chef ഒരു മുട്ട ചോദിക്കുന്നു, എട്ടെണ്ണമുള്ള പെട്ടി കിട്ടുന്നു. അടുത്ത ഏഴെണ്ണം tray-യിൽ തന്നെയുണ്ട്. ഈ പെട്ടിയാണ് cache line.",
        durationMs: 11000,
        predict: {
          prompt:
            "5 million numbers in an array, or in a linked list with a mixed order. Both need 5 million steps. Which is faster?",
          options: [
            {
              label: "Both are the same",
              isCorrect: false,
              feedback: "The steps are equal, but the waiting is not. Press Next.",
            },
            {
              label: "The array",
              isCorrect: true,
              feedback: "Its numbers lie side by side, so they come together.",
            },
          ],
        },
      },
      {
        sceneId: "cache-array-vs-list",
        label: "3 · Array or list",
        badge: "Same steps, same time?",
        caption:
          "The array numbers come together in boxes: 5 ms in our test. The mixed list jumps to a new place each time: 620 ms.",
        mlCaption:
          "Array-യിലെ നമ്പറുകൾ പെട്ടികളായി ഒരുമിച്ച് വരും: ഞങ്ങളുടെ ടെസ്റ്റിൽ 5 ms. ക്രമം കലർന്ന list ഓരോ തവണയും പുതിയ സ്ഥലത്തേക്ക് ചാടും: 620 ms.",
        durationMs: 11000,
      },
      {
        sceneId: "cache-row-vs-column",
        label: "4 · Row or column",
        badge: "Does the direction matter?",
        caption:
          "Memory holds row after row. Along a row, you read neighbours: 16 ms. Down a column, each step jumps over a row: about 84 ms.",
        mlCaption:
          "മെമ്മറിയിൽ row row ആയാണ് ഇരിക്കുന്നത്. Row-യിലൂടെ അയൽക്കാരെ വായിക്കും: 16 ms. Column-ലൂടെ ഓരോ പടിയും ഒരു row മുഴുവൻ ചാടും: ഏകദേശം 84 ms.",
        durationMs: 12000,
        predict: {
          prompt:
            "Two cores change two different counters. Both counters lie in the same cache line. What happens?",
          options: [
            {
              label: "Nothing, the counters are different",
              isCorrect: false,
              feedback: "But the box is the same. Press Next.",
            },
            {
              label: "They slow each other down",
              isCorrect: true,
              feedback: "Only one core at a time can change the line.",
            },
          ],
        },
      },
      {
        sceneId: "cache-false-sharing",
        label: "5 · One box, two chefs",
        badge: "Why do two threads slow each other down?",
        caption:
          "Two cores need the same box, so it travels between them. With space between the counters, each has its own: about four times as fast.",
        mlCaption:
          "രണ്ട് cores-നും ഒരേ പെട്ടി വേണം, അത് അങ്ങോട്ടുമിങ്ങോട്ടും പോകും. Counters-നിടയിൽ അകലം വെച്ചാൽ ഓരോ core-നും സ്വന്തം പെട്ടി: ഏകദേശം നാലിരട്ടി വേഗം.",
        durationMs: 12000,
      },
    ],
  },
};
