import type { StudyCard } from "@skillforge/shared";

export const NON_BLOCKING_IO_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "blocking-vs-non-blocking-i-o-async-i-o-and-how-epoll-kqueue-enable-node-s-model",
  title: "Non-blocking I/O, epoll & Node",
  category: "Type: How one thread serves thousands of users",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "processes-vs-threads-context-switching-cpu-scheduling-basics",
      label: "Processes vs threads",
    },
  ],
  oneLiner:
    "Most of the time, a server only waits: for the database, for files, for other servers. With blocking I/O, a thread stands still during that wait. With non-blocking I/O, it does other work, and the operating system (OS) tells it when the reply is there. That is how one Node.js thread can serve thousands of users.",
  analogy:
    "A chef puts a dish in the oven for 20 minutes.\n\nBlocking: the chef stands in front of the oven and stares at it. Nobody else gets food. To serve more people, you must hire more chefs, who also stare at ovens.\n\nNon-blocking: the chef starts the oven and takes the next recipe card. When the oven bell rings, the chef comes back to that dish. One chef can look after many ovens.\n\nBut the bell cannot help if the chef must chop 50 kg of onions. That is real work, and it needs hands.",
  whenToUse:
    "Non-blocking I/O: when the app mostly waits. Examples: APIs, chat, live updates, anything that talks to a database.\n\nWorker threads or a job queue: when the app must calculate a lot. Examples: images, video, PDFs, big reports.\n\nBlocking calls are fine in a small script that serves nobody else, or while the app is starting.",
  complexityOrCost:
    "One waiting connection costs a little memory and no CPU core.\n\nOne waiting thread needs its own stack, and the OS must manage it. With 10,000 of them, that adds up.",
  commonTrap:
    "Thinking that the word async makes heavy work light.\n\nasync helps only with waiting. A long calculation inside an async function still stops everybody.",
  guide: {
    whatIsIt:
      "I/O means input and output: your program talks to something outside itself. Reading a file, asking the database, calling another server and receiving a request are all I/O.\n\nI/O is slow for the CPU. A database reply may take 20 ms. In that time, a core could do millions of small steps. So the big question is: what does your thread do while it waits?\n\nBlocking means that it stops at that line until the answer is there. Non-blocking means that it starts the request, continues with other work, and handles the answer later.\n\nWho watches for the answer? The OS. All network data passes through it, so it knows first. On Linux, the tool for this is called epoll. On a Mac, it is called kqueue.",
    whyItMatters:
      "Think of 10,000 people with your chat app open. Almost all of them are doing nothing at this moment.\n\nWith one blocking thread for each person, you need 10,000 threads that only wait. Each needs its own stack, and the OS must manage them all.\n\nWith non-blocking I/O, one thread is enough for the waiting. The OS watches the 10,000 connections and reports only those where something happened.\n\nThis is why Node.js and Nginx can handle so many connections with little memory. It also explains the biggest danger in Node.js: if that one thread is busy, everybody waits.",
    analogyTable: {
      columns: ["In the restaurant", "In the computer", "What it does"],
      rows: [
        ["Chef", "CPU core", "Does the actual work"],
        [
          "The one main recipe card",
          "Node's main thread",
          "Runs your JavaScript, one step at a time",
        ],
        [
          "Dish in the oven",
          "A request to the database or network",
          "Takes time, but needs no chef",
        ],
        ["Staring at the oven", "Blocking I/O", "The thread waits and does nothing else"],
        ["Oven bell with a number", "epoll / kqueue", "The OS says which reply has arrived"],
        [
          '"Any bell? Handle it. Look again."',
          "Event loop",
          "The routine that the main thread repeats",
        ],
        ["4 kitchen helpers", "libuv's thread pool", "Do file and password work in the background"],
        ["Chopping 50 kg of onions", "A long calculation", "Keeps the chef busy. No bell can help"],
      ],
    },
    sections: [
      {
        heading: "Blocking vs non-blocking: the same job in two ways",
        body: "Both versions read a file. The difference is what happens to everyone else during the read.\n\nThe names in Node.js help you. A function that ends in Sync blocks. A function that returns a promise does not.",
        code: {
          language: "js",
          title: "two-ways.mjs",
          code: `import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

// Blocking: the main thread stops here. No other user is served meanwhile.
const a = readFileSync("report.csv");

// Non-blocking: only THIS function pauses. The main thread serves others.
const b = await readFile("report.csv");`,
        },
        table: {
          columns: ["Word", "What it means", "Example"],
          rows: [
            ["Blocking", "The thread stops until the result is there", "readFileSync"],
            [
              "Non-blocking",
              "The call returns at once, even if there is no result yet",
              "Asking a network connection for data",
            ],
            [
              "Asynchronous (async)",
              "You start it now, and you are told later when it is done",
              "await fetch(...)",
            ],
          ],
        },
        points: [
          "What await really does: it pauses your function, not the thread. The thread is free until the result arrives.",
          "In daily talk, people use non-blocking and async for the same thing. That is fine. In an interview, you can mention the small difference from the table.",
        ],
      },
      {
        heading: "Waits can overlap: the easiest way to make a page faster",
        body: "Your page needs three things, and each takes 1 second. If you wait for them one after another, the user waits 3 seconds. If you start all three at once, the user waits about 1 second.\n\nYou need no extra thread for this. Waiting takes no work, so many waits can happen at the same time.",
        code: {
          language: "js",
          title: "together.mjs",
          code: `import { setTimeout as sleep } from "node:timers/promises";
const load = (what) => sleep(1000, what); // like a slow API call

console.time("one by one");
await load("user");
await load("orders");
await load("messages");
console.timeEnd("one by one"); // about 3 seconds

console.time("together");
await Promise.all([load("user"), load("orders"), load("messages")]);
console.timeEnd("together"); // about 1 second`,
        },
        points: [
          "Use this only when the calls do not need each other. If orders needs the user's id first, you must wait for the user.",
          "For a long list, set a limit. Do not start 5,000 calls at once. The Concurrency lesson shows how.",
        ],
      },
      {
        heading: "epoll and kqueue: the OS rings the bell",
        body: "Your server has 10,000 open connections. How does it find the 3 that have new data?\n\nThe old way was to give the OS the whole list each time: please check all 10,000. That is a lot of checking for 3 results. These old calls are named select and poll.\n\nWith epoll (Linux) and kqueue (Mac), you give the list only once. The OS remembers it. When data arrives, it puts that connection on a ready list. Your app asks: who is ready? It gets just those 3.",
        table: {
          columns: ["Question", "select / poll (old)", "epoll / kqueue"],
          rows: [
            ["Who remembers the list?", "Your app sends it again every time", "The OS keeps it"],
            [
              "Work for each question",
              "Grows with all connections: 10,000",
              "Grows with the ready ones: 3",
            ],
            ["While nobody is ready", "The thread sleeps", "The thread sleeps and uses no core"],
            ["Who uses it?", "Older or very small programs", "Node.js, Nginx, Redis"],
          ],
        },
        points: [
          "You never call epoll yourself in Node.js. A library called libuv does it for you, and it chooses the right tool for each OS.",
          "Every open connection has a small number, called a file descriptor. That number is how your app and the OS talk about a connection.",
        ],
      },
      {
        heading: "The event loop: what Node does all day",
        body: "Node's main thread repeats one simple routine. This routine is the event loop.\n\nThe most important rule: a function that has started runs until it ends or reaches an await. Nobody can interrupt it before that.\n\nAt every await it pauses, even if the value is already there. But then it continues before any new request gets a turn. Only an await that really waits, for example for the database, lets other users in. That makes your code easier to understand, but it also means that one slow function holds up everyone.",
        numbered: true,
        points: [
          "Is something ready? A reply, a timer that is due, or a new request.",
          "Run the function that belongs to it, all the way.",
          "Run the promise callbacks that are now ready.",
          "Nothing left to do? Sleep until the OS reports something. Then start again.",
        ],
        code: {
          language: "js",
          title: "order.mjs: guess the order before you run it",
          code: `console.log("1 start");
setTimeout(() => console.log("4 timer"), 0);
Promise.resolve().then(() => console.log("3 promise"));
console.log("2 end");

// Prints: 1 start, 2 end, 3 promise, 4 timer
// First the running code ends. Then promises. Then the next timer.`,
        },
      },
      {
        heading: "Which work goes where?",
        body: "Node has one main thread for your JavaScript, but the process has more threads. Some jobs have no good way to say call me when it is ready. For those, libuv keeps a pool of 4 helper threads.\n\nWe tested it with 8 heavy password hashes at the same moment. The first 4 were done after 250 ms and the other 4 after 500 ms. They had to wait for a free helper.",
        table: {
          columns: ["Job", "Who does the waiting or the work", "Does it block other users?"],
          rows: [
            ["Database queries, HTTP calls, WebSockets", "The OS, with epoll or kqueue", "No"],
            [
              "Reading and writing files (async)",
              "libuv's 4 helper threads",
              "No, but more than 4 at once must queue",
            ],
            [
              "Password hashing, zip (async)",
              "libuv's 4 helper threads",
              "No, but more than 4 at once must queue",
            ],
            ["Your loops, JSON.parse, sorting", "The main thread", "Yes, for as long as it takes"],
            ["Any function that ends in Sync", "The main thread", "Yes"],
          ],
        },
        points: [
          "You can change the size of the pool with UV_THREADPOOL_SIZE. More threads than cores do not make password hashing faster.",
          "A hidden user of the pool: looking up the address of a domain name (dns.lookup). fetch does this too. So slow file work can even delay network calls.",
        ],
      },
      {
        heading: "What blocks the event loop, and what to do about it",
        body: "In this test, a timer should run after 10 ms. But a loop keeps the main thread busy for a whole second, so the timer runs after 1,000 ms. In a real server, that timer is another user's request.",
        code: {
          language: "js",
          title: "blocked.mjs",
          code: `const start = Date.now();
setTimeout(() => console.log("timer ran after", Date.now() - start, "ms"), 10);

while (Date.now() - start < 1000) {
  // heavy work, for example resizing a big photo
}
// timer ran after 1000 ms, not 10`,
        },
        table: {
          columns: ["What blocks", "Why", "Better"],
          rows: [
            [
              "readFileSync in a request",
              "The thread waits for the file",
              "await readFile, or a stream for a big file",
            ],
            [
              "JSON.parse on a huge text",
              "32 MB took about 170 ms in our test",
              "Send smaller pages of data",
            ],
            [
              "Resizing images, making PDFs",
              "Seconds of pure calculation",
              "A worker thread, or a job queue",
            ],
            [
              "A loop over a million rows",
              "Too many steps in one go",
              "Let the database filter and count",
            ],
          ],
        },
      },
    ],
    thinkFirst: [
      {
        question:
          "Is the slow part mostly waiting for something outside, such as a database or an API?",
        ifYes: "Use async calls. One thread is enough for a lot of waiting.",
        ifNo: "It is calculation. Move it to a worker thread or a job queue.",
      },
      {
        question: "Do you need several results that do not depend on each other?",
        ifYes: "Start them together with Promise.all.",
        ifNo: "Wait for them one after another. That is correct here.",
      },
      {
        question: "Could one request keep the main thread busy for more than about 50 ms?",
        ifYes:
          "Everybody will feel it. Make the work smaller, or move it away from the main thread.",
        ifNo: "Keep it simple and leave it on the main thread.",
      },
    ],
    howItWorks: [
      "A user opens your page. The OS receives the request and puts the connection on the ready list.",
      "The event loop sees it and runs your function.",
      "Your function asks the database and reaches await. It pauses there.",
      "The main thread is free. It serves other users. The OS watches for the reply.",
      "The reply arrives. The OS reports that this connection is ready.",
      "The event loop continues your function after the await, and you send the answer.",
    ],
    wordsToKnow: [
      { term: "I/O", plain: "Input and output: talking to files, the network or other devices." },
      { term: "Blocking", plain: "The thread stops and waits for the result." },
      { term: "Non-blocking", plain: "The call returns at once, so the thread can do other work." },
      {
        term: "Event loop",
        plain: "The routine of Node's main thread: take what is ready, run it, look again.",
      },
      {
        term: "epoll",
        plain: "The Linux tool that tells an app which connections have something new.",
      },
      { term: "kqueue", plain: "The same kind of tool on a Mac." },
      {
        term: "libuv",
        plain: "The library inside Node.js that runs the event loop and the 4 helper threads.",
      },
      { term: "Callback", plain: "A function you hand over, to be called later." },
      {
        term: "File descriptor",
        plain: "A small number that stands for an open file or connection.",
      },
    ],
    realWork: [
      {
        situation: "Your dashboard takes 2 seconds to open",
        notice:
          "In the Network tab you see calls that start only after the one before has ended, like stairs.",
        think: "Do these calls need each other? If not, why do they wait in line?",
        act: "Start them together with Promise.all. The page then takes as long as the slowest call, not the sum of all.",
      },
      {
        situation: "One customer makes a big report, and the app hangs for everyone",
        notice:
          "Every few hours, all requests become slow at once. Even the small health check takes 4 seconds.",
        think: "Something keeps the main thread busy. More database power will not help.",
        act: "Put the report in a job queue and let a separate worker process build it. Show the user: we are preparing your report.",
      },
      {
        situation: "Login is slow every morning at 9",
        notice: "Everybody logs in at the same time. Files also open slowly in those minutes.",
        think:
          "Password hashing is heavy on purpose, and all hashes share 4 helper threads with the file work.",
        act: "Never use the Sync version. Run one Node process per core. If you have free cores, try a slightly larger UV_THREADPOOL_SIZE and measure.",
      },
      {
        situation: "You build a chat or live notifications",
        notice: "20,000 people have the app open, but only a few send something each second.",
        think:
          "This is almost pure waiting, so it is a perfect fit for an event loop. One thread per user would be a waste.",
        act: "Use WebSockets or server-sent events in Node.js. Check the limit for open files, because every connection counts as one.",
      },
      {
        situation: "Your AI feature needs 20 seconds to answer",
        notice: "Users see an empty box and leave.",
        think:
          "My server is only passing data along, so it can keep many of these open. And the first words are ready early.",
        act: "Stream the answer: send each piece to the browser as soon as it arrives. Do not wait for the whole text.",
      },
      {
        situation: "Typing in a filter box feels stuck",
        notice:
          "The browser freezes for a moment after each letter, because 50,000 rows are filtered.",
        think:
          "A browser tab has a main thread too. While it filters, it cannot show the next letter.",
        act: "Wait until the user stops typing for 200 ms, show only the visible rows, or move the filter to a Web Worker or the server.",
      },
    ],
    realWorldUse:
      "Nginx: a few worker processes, about one per core, each with its own event loop. Together they can hold tens of thousands of connections.\n\nRedis: it runs commands on one main thread and uses epoll to listen to all clients. It is fast because every command is short. One slow command makes all clients wait, just as in Node.js.\n\nBrowsers: each tab has an event loop. That is why a long JavaScript function freezes the buttons, and sometimes the scrolling too.\n\nPostgres works in another way: each connection gets its own process, and that process may block. This is why Node.js apps use a small connection pool instead of one connection per user.",
    edgeCases: [
      "async in front of a heavy function: async function resize() { ...a long loop... } still blocks. The word async does not move work to another thread. Fix: use a worker thread.",
      "await inside forEach: forEach does not wait for your async function. The code after it runs too early. Fix: use for...of to go one by one, or Promise.all with map to run them together.",
      "No time limit: another company's API hangs, and your requests wait and pile up. Fix: always set a limit, for example fetch(url, { signal: AbortSignal.timeout(3000) }).",
      "One failure in Promise.all: if one call fails, you get the error at once and lose the other results, although those calls keep running. Fix: use Promise.allSettled when part of the result is still useful.",
      "Reading faster than sending: you read a big file quickly, but the user's phone is slow. The data piles up in RAM. Fix: use pipeline() from node:stream/promises. It pauses the reading until the phone has caught up.",
    ],
    seniorEdgeCases: [
      "Too many open files (EMFILE): each connection and each file needs a file descriptor, and the OS sets a maximum. Node.js raises its own limit as far as the system allows, but the system's maximum may still be too low for a busy server. Check it before launch, and make sure you close what you open.",
      "Promises can starve timers: after each function, Node runs all waiting promise callbacks before it goes on. If those keep creating new ones without end, timers and requests never get a turn. process.nextTick callbacks run even before promises.",
      "Level-triggered and edge-triggered: these are two ways epoll can ring. Level-triggered reminds you as long as unread data is there. Edge-triggered tells you once, when new data arrives. With the second one, you must read everything, or the rest can stay unnoticed.",
      "Measure the loop: monitorEventLoopDelay from node:perf_hooks shows how late the event loop is. Watch the slowest 1%. If it rises while the database is fast, something is blocking the main thread.",
      "Thundering herd: many processes wait for the same event. One connection comes in, all wake up, and only one gets it. The others woke up for nothing. Modern systems can wake only one, or give each process its own queue.",
      "Files are different: epoll does not help with normal files on the SSD, because the OS always calls them ready. That is why Node uses helper threads for file work.",
    ],
    codeExample: {
      language: "js",
      title: "Load a dashboard: together, with a time limit, and without breaking",
      code: `const API = "https://api.example.com";

async function get(path) {
  // Give up after 3 seconds instead of waiting forever
  const res = await fetch(API + path, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(path + " answered " + res.status);
  return res.json();
}

export async function loadDashboard(userId) {
  // Both start now, so the total time is the slower one, not the sum
  const [user, news] = await Promise.allSettled([
    get("/users/" + userId),
    get("/news"),
  ]);

  // Without the user there is no page
  if (user.status === "rejected") throw user.reason;

  // The news is only an extra: show the page without it if it failed
  return {
    user: user.value,
    news: news.status === "fulfilled" ? news.value : [],
  };
}`,
    },
    fadedCode: {
      title: "Make two calls overlap",
      prompt:
        "getUser and getOrders each take 1 second and do not need each other. Which line needs only about 1 second?",
      codeBefore: `// Goal: about 1 second in total, not 2
`,
      codeAfter: `
showPage(user, orders);`,
      options: [
        {
          label: "const [user, orders] = await Promise.all([getUser(), getOrders()]);",
          isCorrect: true,
          feedback: "Both calls start at once, and you wait until both are done.",
        },
        {
          label: "const [user, orders] = [await getUser(), await getOrders()];",
          isCorrect: false,
          feedback:
            "It looks parallel, but the second call starts only after the first has ended. That takes 2 seconds.",
        },
        {
          label: "const [user, orders] = Promise.all([getUser(), getOrders()]);",
          isCorrect: false,
          feedback: "Without await you get a promise, not the results. The line fails.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "A server holds 10,000 open chat connections. Most of them are quiet.",
        choices: [
          "One thread per connection",
          "An event loop with epoll",
          "One process per connection",
        ],
        answer: "An event loop with epoll",
        why: "The OS watches the quiet connections. One thread handles only those with something new.",
      },
      {
        scenario: "Every upload is resized on the server. During a resize, all other users wait.",
        choices: [
          "Add async to the function",
          "Buy a faster database",
          "Move it to a worker or a queue",
        ],
        answer: "Move it to a worker or a queue",
        why: "Resizing is calculation. The main thread must stay free for the others.",
      },
      {
        scenario: "A page makes 4 independent API calls of 300 ms, one after another.",
        choices: ["Promise.all", "Worker threads", "A larger thread pool"],
        answer: "Promise.all",
        why: "This is only waiting. If the waits overlap, 1,200 ms become about 300 ms.",
      },
      {
        scenario:
          "20 users log in at the same moment. Reading files becomes slow in those seconds.",
        choices: ["The network is full", "libuv's 4 threads are busy", "epoll is too slow"],
        answer: "libuv's 4 threads are busy",
        why: "Password hashing and file work share the same 4 helpers, so they queue.",
      },
      {
        scenario: "A script runs once at night, alone. It uses readFileSync.",
        choices: ["This is fine", "It must be rewritten at once", "It needs a thread pool"],
        answer: "This is fine",
        why: "Blocking hurts only when someone else is waiting for the same thread. Here nobody is.",
      },
      {
        scenario: "The API is slow. The CPU is almost idle, and the event loop is not late.",
        choices: ["Add more cores", "Look at what it waits for", "Move the work to workers"],
        answer: "Look at what it waits for",
        why: "The app is waiting, not calculating. Check the slow query or the slow API.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How can Node.js handle thousands of connections with one thread?",
        "What is the difference between blocking and non-blocking I/O?",
        "What do epoll and kqueue do? Why are they better than select?",
        "Is Node.js really single-threaded?",
        "What blocks the event loop, and how do you find it?",
        "What is the output order of this code with setTimeout and a promise?",
      ],
      qa: [
        {
          question: "How can Node.js handle 10,000 connections with one thread?",
          sampleAnswer:
            "Because most connections are only waiting, and waiting needs no thread. Node gives the connections to the OS, through epoll on Linux or kqueue on a Mac. When data arrives, the OS says which connection is ready, and the event loop runs the callback for it.\n\nThis works well as long as each callback is short. If one of them calculates for a second, all 10,000 users wait. So heavy work belongs in worker threads or a queue.",
        },
        {
          question: "Is Node.js single-threaded?",
          sampleAnswer:
            "My JavaScript runs on one main thread, but the process has more threads. libuv has a pool of 4 for file work, password hashing, compression and DNS lookup. V8 also uses threads for garbage collection.\n\nNetwork calls do not use the pool. They are handled by the OS through epoll or kqueue. If I need more CPU for JavaScript, I start worker threads or several Node processes.",
        },
        {
          question: "Why is epoll better than select or poll?",
          sampleAnswer:
            "With select and poll, the app gives the OS the full list of connections each time, and the OS checks all of them. With 10,000 connections and 3 ready ones, almost all of that work is wasted.\n\nWith epoll, I register each connection once. The OS keeps a ready list and returns only the ready ones. So the cost depends on how much is happening, not on how many are connected. select also has a fixed limit, often 1,024.",
        },
        {
          question:
            "All requests of your Node.js app become slow at the same time. What do you check?",
          sampleAnswer:
            "First I look at the event loop delay and the CPU. If the delay is high and one core is full, something blocks the main thread. I take a CPU profile and look for Sync calls, huge JSON or heavy loops. Then I move that work to a worker or make it smaller.\n\nIf the loop is fine and the CPU is quiet, the app is waiting. Then I check slow queries, a connection pool that is used up, or an outside API without a time limit.",
        },
      ],
    },
    quiz: {
      question:
        "An async function contains a loop that calculates for 2 seconds, with no await inside. What happens to other users?",
      options: [
        {
          label: "Nothing. async moves the loop to another thread",
          isCorrect: false,
          feedback: "async does not create a thread. The loop runs on the main thread.",
        },
        {
          label: "Only the users who read files must wait",
          isCorrect: false,
          feedback: "Everyone must wait, because the main thread runs all the JavaScript.",
        },
        {
          label: "They all wait for 2 seconds",
          isCorrect: true,
          feedback:
            "Right. Only an await that really waits gives the thread back. Move the loop to a worker.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഒരു thread ആയിരക്കണക്കിന് users-നെ സഹായിക്കുന്നത് എങ്ങനെ",
        oneLiner:
          "Server മിക്ക സമയവും കാത്തിരിക്കുകയാണ്: database-നെ, ഫയലുകളെ, മറ്റ് servers-നെ. Blocking I/O-യിൽ thread ആ സമയം വെറുതെ നിൽക്കും. Non-blocking I/O-യിൽ അത് വേറെ ജോലി ചെയ്യും, മറുപടി വരുമ്പോൾ OS അറിയിക്കും. അങ്ങനെയാണ് Node.js-ന്റെ ഒരു thread ആയിരക്കണക്കിന് users-നെ സഹായിക്കുന്നത്.",
        whatIsIt:
          "I/O എന്നാൽ input-ഉം output-ഉം: പ്രോഗ്രാം പുറത്തുള്ള ഒന്നുമായി സംസാരിക്കുന്നത്. ഫയൽ വായിക്കുക, database-നോട് ചോദിക്കുക, മറ്റൊരു server-നെ വിളിക്കുക, request സ്വീകരിക്കുക, ഇതെല്ലാം I/O ആണ്.\n\nCPU-വിന് I/O വളരെ പതുക്കെയാണ്. Database മറുപടിക്ക് 20 ms വേണ്ടിവരാം. ആ സമയം കൊണ്ട് ഒരു core-ന് ലക്ഷക്കണക്കിന് ചെറിയ പടികൾ ചെയ്യാം. അതുകൊണ്ട് വലിയ ചോദ്യം ഇതാണ്: കാത്തിരിക്കുമ്പോൾ നിങ്ങളുടെ thread എന്ത് ചെയ്യുന്നു?\n\nBlocking എന്നാൽ മറുപടി വരുന്നത് വരെ ആ വരിയിൽ നിൽക്കും. Non-blocking എന്നാൽ ചോദ്യം അയച്ച് മറ്റ് ജോലികൾ തുടരും, മറുപടി പിന്നീട് നോക്കും.\n\nമറുപടി വരുന്നത് ആര് ശ്രദ്ധിക്കും? OS. Network ഡാറ്റയെല്ലാം അതിലൂടെയാണ് വരുന്നത്, അതുകൊണ്ട് ആദ്യം അറിയുന്നത് OS ആണ്. Linux-ൽ ഇതിനുള്ള ഉപകരണം epoll, Mac-ൽ kqueue.",
        whyItMatters:
          "10,000 പേർ നിങ്ങളുടെ chat ആപ്പ് തുറന്നുവെച്ചിരിക്കുന്നു എന്ന് കരുതുക. ഈ നിമിഷം മിക്കവരും ഒന്നും ചെയ്യുന്നില്ല.\n\nഓരോരുത്തർക്കും ഒരു blocking thread വെച്ചാൽ, കാത്തിരിക്കാൻ മാത്രം 10,000 threads വേണം. ഓരോന്നിനും സ്വന്തം stack വേണം, OS എല്ലാറ്റിനെയും നോക്കണം.\n\nNon-blocking I/O-യിൽ കാത്തിരിക്കാൻ ഒരു thread മതി. OS 10,000 connections-ഉം നോക്കി, എന്തെങ്കിലും സംഭവിച്ചവ മാത്രം അറിയിക്കും.\n\nഅതുകൊണ്ടാണ് Node.js-നും Nginx-നും കുറഞ്ഞ മെമ്മറിയിൽ ഇത്രയധികം connections കൈകാര്യം ചെയ്യാൻ കഴിയുന്നത്. Node.js-ലെ ഏറ്റവും വലിയ അപകടവും ഇതുതന്നെ: ആ ഒരു thread തിരക്കിലായാൽ എല്ലാവരും കാത്തിരിക്കും.",
        analogy:
          "ഒരു ഷെഫ് ഒരു വിഭവം 20 മിനിറ്റ് oven-ൽ വെക്കുന്നു.\n\nBlocking: ഷെഫ് oven-ന്റെ മുന്നിൽ അത് നോക്കിനിൽക്കും. മറ്റാർക്കും ഭക്ഷണം കിട്ടില്ല. കൂടുതൽ പേർക്ക് കൊടുക്കാൻ കൂടുതൽ ഷെഫുമാരെ വേണം, അവരും oven നോക്കിനിൽക്കും.\n\nNon-blocking: ഷെഫ് oven ഓണാക്കി അടുത്ത recipe card എടുക്കും. Oven-ന്റെ മണി അടിക്കുമ്പോൾ ആ വിഭവത്തിലേക്ക് തിരിച്ചുവരും. ഒരു ഷെഫിന് പല ovens നോക്കാം.\n\nപക്ഷേ 50 കിലോ ഉള്ളി അരിയണമെങ്കിൽ മണി സഹായിക്കില്ല. അത് കൈകൊണ്ട് ചെയ്യേണ്ട യഥാർത്ഥ ജോലിയാണ്.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഷെഫ്", "CPU core", "യഥാർത്ഥ ജോലി ചെയ്യുന്നു"],
            [
              "ഒരേയൊരു പ്രധാന recipe card",
              "Node-ന്റെ main thread",
              "നിങ്ങളുടെ JavaScript ഓരോ പടിയായി ഓടിക്കുന്നു",
            ],
            [
              "Oven-ലെ വിഭവം",
              "Database-ലേക്കോ network-ലേക്കോ ഉള്ള request",
              "സമയം വേണം, പക്ഷേ ഷെഫ് വേണ്ട",
            ],
            ["Oven നോക്കിനിൽക്കുന്നത്", "Blocking I/O", "Thread കാത്തിരിക്കുന്നു, വേറൊന്നും ചെയ്യുന്നില്ല"],
            ["നമ്പറുള്ള oven മണി", "epoll / kqueue", "ഏത് മറുപടിയാണ് വന്നതെന്ന് OS പറയുന്നു"],
            ['"മണി അടിച്ചോ? അത് ചെയ്യുക. വീണ്ടും നോക്കുക."', "Event loop", "Main thread ആവർത്തിക്കുന്ന പതിവ്"],
            [
              "അടുക്കളയിലെ 4 സഹായികൾ",
              "libuv-ന്റെ thread pool",
              "ഫയൽ, password ജോലികൾ പിന്നണിയിൽ ചെയ്യുന്നു",
            ],
            ["50 കിലോ ഉള്ളി അരിയൽ", "നീണ്ട കണക്കുകൂട്ടൽ", "ഷെഫിനെ തിരക്കിലാക്കുന്നു. മണി സഹായിക്കില്ല"],
          ],
        },
        sections: [
          {
            heading: "Blocking vs non-blocking: ഒരേ ജോലി, രണ്ട് രീതി",
            body: "രണ്ടും ഒരു ഫയൽ വായിക്കുന്നു. ആ സമയത്ത് മറ്റുള്ളവർക്ക് എന്ത് സംഭവിക്കുന്നു എന്നതാണ് വ്യത്യാസം.\n\nNode.js-ലെ പേരുകൾ സഹായിക്കും. Sync എന്ന് അവസാനിക്കുന്ന function block ചെയ്യും. Promise തരുന്ന function ചെയ്യില്ല.",
            code: {
              language: "js",
              title: "two-ways.mjs",
              code: `import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

// Blocking: the main thread stops here. No other user is served meanwhile.
const a = readFileSync("report.csv");

// Non-blocking: only THIS function pauses. The main thread serves others.
const b = await readFile("report.csv");`,
            },
            table: {
              columns: ["വാക്ക്", "അർത്ഥം", "ഉദാഹരണം"],
              rows: [
                ["Blocking", "ഫലം വരുന്നത് വരെ thread നിൽക്കും", "readFileSync"],
                [
                  "Non-blocking",
                  "ഫലം വന്നിട്ടില്ലെങ്കിലും call ഉടനെ തിരികെ വരും",
                  "Network connection-നോട് ഡാറ്റ ചോദിക്കുന്നത്",
                ],
                [
                  "Asynchronous (async)",
                  "ഇപ്പോൾ തുടങ്ങും, തീരുമ്പോൾ നിങ്ങളെ അറിയിക്കും",
                  "await fetch(...)",
                ],
              ],
            },
            points: [
              "await ശരിക്കും ചെയ്യുന്നത്: നിർത്തുന്നത് നിങ്ങളുടെ function-നെയാണ്, thread-നെയല്ല. ഫലം വരുന്നത് വരെ thread ഒഴിവാണ്.",
              "സാധാരണ സംസാരത്തിൽ non-blocking, async എന്നിവ ഒരേ അർത്ഥത്തിൽ പറയും. അതിൽ തെറ്റില്ല. ഇന്റർവ്യൂവിൽ പട്ടികയിലെ ചെറിയ വ്യത്യാസം പറയാം.",
            ],
          },
          {
            heading: "കാത്തിരിപ്പുകൾ ഒരുമിച്ചാകാം: പേജ് വേഗത്തിലാക്കാൻ എളുപ്പവഴി",
            body: "നിങ്ങളുടെ പേജിന് മൂന്ന് കാര്യങ്ങൾ വേണം, ഓരോന്നിനും 1 സെക്കൻഡ്. ഒന്നിന് ശേഷം ഒന്നായി കാത്തിരുന്നാൽ user 3 സെക്കൻഡ് കാത്തിരിക്കണം. മൂന്നും ഒരുമിച്ച് തുടങ്ങിയാൽ ഏകദേശം 1 സെക്കൻഡ്.\n\nഇതിന് അധിക thread വേണ്ട. കാത്തിരിപ്പിന് ജോലിയില്ല, അതുകൊണ്ട് പല കാത്തിരിപ്പുകൾ ഒരേസമയം നടക്കും.",
            code: {
              language: "js",
              title: "together.mjs",
              code: `import { setTimeout as sleep } from "node:timers/promises";
const load = (what) => sleep(1000, what); // like a slow API call

console.time("one by one");
await load("user");
await load("orders");
await load("messages");
console.timeEnd("one by one"); // about 3 seconds

console.time("together");
await Promise.all([load("user"), load("orders"), load("messages")]);
console.timeEnd("together"); // about 1 second`,
            },
            points: [
              "Calls-ന് പരസ്പരം ആവശ്യമില്ലെങ്കിൽ മാത്രം ഇത് ഉപയോഗിക്കുക. Orders-ന് ആദ്യം user-ന്റെ id വേണമെങ്കിൽ user-നെ കാത്തിരിക്കണം.",
              "നീളമുള്ള list ആണെങ്കിൽ പരിധി വെക്കുക. 5,000 calls ഒരുമിച്ച് തുടങ്ങരുത്. എങ്ങനെയെന്ന് Concurrency പാഠത്തിലുണ്ട്.",
            ],
          },
          {
            heading: "epoll, kqueue: OS മണി അടിക്കുന്നു",
            body: "നിങ്ങളുടെ server-ൽ 10,000 connections തുറന്നിരിക്കുന്നു. പുതിയ ഡാറ്റയുള്ള 3 എണ്ണം എങ്ങനെ കണ്ടെത്തും?\n\nപഴയ രീതിയിൽ ഓരോ തവണയും മുഴുവൻ പട്ടികയും OS-ന് കൊടുക്കും: ദയവായി 10,000 എണ്ണവും നോക്കൂ. 3 ഫലത്തിനായി ഒരുപാട് പരിശോധന. ഈ പഴയ calls-ന്റെ പേര് select, poll.\n\nepoll-ലും (Linux) kqueue-ലും (Mac) പട്ടിക ഒരിക്കൽ കൊടുത്താൽ മതി. OS അത് ഓർത്തുവെക്കും. ഡാറ്റ വരുമ്പോൾ ആ connection ഒരു ready list-ൽ വെക്കും. ആപ്പ് ചോദിക്കും: ആരാണ് തയ്യാർ? ആ 3 എണ്ണം മാത്രം കിട്ടും.",
            table: {
              columns: ["ചോദ്യം", "select / poll (പഴയത്)", "epoll / kqueue"],
              rows: [
                ["പട്ടിക ആര് ഓർക്കും?", "ആപ്പ് ഓരോ തവണയും വീണ്ടും അയക്കും", "OS സൂക്ഷിക്കും"],
                [
                  "ഓരോ ചോദ്യത്തിനും ഉള്ള ജോലി",
                  "എല്ലാ connections-ഉം അനുസരിച്ച് കൂടും: 10,000",
                  "തയ്യാറായവ അനുസരിച്ച് മാത്രം: 3",
                ],
                ["ആരും തയ്യാറല്ലെങ്കിൽ", "Thread ഉറങ്ങും", "Thread ഉറങ്ങും, core ഉപയോഗിക്കില്ല"],
                ["ആര് ഉപയോഗിക്കുന്നു?", "പഴയതോ വളരെ ചെറുതോ ആയ പ്രോഗ്രാമുകൾ", "Node.js, Nginx, Redis"],
              ],
            },
            points: [
              "Node.js-ൽ നിങ്ങൾ നേരിട്ട് epoll വിളിക്കില്ല. libuv എന്ന library അത് ചെയ്യും, ഓരോ OS-നും ശരിയായത് തിരഞ്ഞെടുക്കും.",
              "തുറന്ന ഓരോ connection-നും file descriptor എന്ന ചെറിയ നമ്പർ ഉണ്ട്. ആപ്പും OS-ഉം ആ നമ്പർ ഉപയോഗിച്ചാണ് connection-നെ കുറിച്ച് സംസാരിക്കുന്നത്.",
            ],
          },
          {
            heading: "Event loop: Node ദിവസം മുഴുവൻ ചെയ്യുന്നത്",
            body: "Node-ന്റെ main thread ലളിതമായ ഒരു പതിവ് ആവർത്തിക്കുന്നു. ആ പതിവാണ് event loop.\n\nഏറ്റവും പ്രധാന നിയമം: തുടങ്ങിയ ഒരു function തീരുന്നത് വരെ, അല്ലെങ്കിൽ ഒരു await എത്തുന്നത് വരെ ഓടും. അതിനു മുൻപ് ആർക്കും തടയാൻ കഴിയില്ല.\n\nഓരോ await-ലും അത് നിൽക്കും, value ഇതിനകം തയ്യാറാണെങ്കിലും. പക്ഷേ അപ്പോൾ, പുതിയ request-ന് അവസരം കിട്ടുന്നതിന് മുൻപ് അത് തുടരും. Database പോലെ ശരിക്കും കാത്തിരിക്കേണ്ട await മാത്രമേ മറ്റ് users-ന് അവസരം കൊടുക്കൂ. അതുകൊണ്ട് കോഡ് മനസ്സിലാക്കാൻ എളുപ്പമാണ്, പക്ഷേ പതുക്കെയുള്ള ഒരു function എല്ലാവരെയും വൈകിക്കും.",
            numbered: true,
            points: [
              "എന്തെങ്കിലും തയ്യാറാണോ? മറുപടി, സമയമായ timer, അല്ലെങ്കിൽ പുതിയ request.",
              "അതിന്റെ function അവസാനം വരെ ഓടിക്കുക.",
              "ഇപ്പോൾ തയ്യാറായ promise callbacks ഓടിക്കുക.",
              "ഇനി ഒന്നുമില്ലേ? OS എന്തെങ്കിലും അറിയിക്കുന്നത് വരെ ഉറങ്ങുക. പിന്നെ വീണ്ടും തുടങ്ങുക.",
            ],
            code: {
              language: "js",
              title: "order.mjs: guess the order before you run it",
              code: `console.log("1 start");
setTimeout(() => console.log("4 timer"), 0);
Promise.resolve().then(() => console.log("3 promise"));
console.log("2 end");

// Prints: 1 start, 2 end, 3 promise, 4 timer
// First the running code ends. Then promises. Then the next timer.`,
            },
          },
          {
            heading: "ഏത് ജോലി എവിടെ നടക്കും?",
            body: "നിങ്ങളുടെ JavaScript-ന് Node-ൽ ഒരു main thread ആണ്, പക്ഷേ process-ൽ കൂടുതൽ threads ഉണ്ട്. ചില ജോലികൾക്ക് തയ്യാറാകുമ്പോൾ അറിയിക്കാൻ നല്ല വഴിയില്ല. അവയ്ക്കായി libuv 4 സഹായി threads-ന്റെ ഒരു pool വെക്കുന്നു.\n\n8 വലിയ password hashes ഒരേ നിമിഷം കൊടുത്ത് ഞങ്ങൾ പരീക്ഷിച്ചു. ആദ്യത്തെ 4 എണ്ണം 250 ms-ൽ തീർന്നു, ബാക്കി 4 എണ്ണം 500 ms-ൽ. ഒഴിവുള്ള സഹായിക്കായി അവ കാത്തിരിക്കേണ്ടിവന്നു.",
            table: {
              columns: ["ജോലി", "ആരാണ് കാത്തിരിക്കുന്നത് അല്ലെങ്കിൽ ചെയ്യുന്നത്", "മറ്റ് users-നെ തടയുമോ?"],
              rows: [
                [
                  "Database queries, HTTP calls, WebSockets",
                  "OS, epoll അല്ലെങ്കിൽ kqueue വഴി",
                  "ഇല്ല",
                ],
                [
                  "ഫയൽ വായനയും എഴുത്തും (async)",
                  "libuv-ന്റെ 4 സഹായി threads",
                  "ഇല്ല, പക്ഷേ ഒരേസമയം 4-ൽ കൂടുതലായാൽ വരി നിൽക്കണം",
                ],
                [
                  "Password hashing, zip (async)",
                  "libuv-ന്റെ 4 സഹായി threads",
                  "ഇല്ല, പക്ഷേ ഒരേസമയം 4-ൽ കൂടുതലായാൽ വരി നിൽക്കണം",
                ],
                ["നിങ്ങളുടെ loops, JSON.parse, sorting", "Main thread", "അതെ, തീരുന്നത് വരെ"],
                ["Sync എന്ന് അവസാനിക്കുന്ന ഏത് function-ഉം", "Main thread", "അതെ"],
              ],
            },
            points: [
              "UV_THREADPOOL_SIZE കൊണ്ട് pool-ന്റെ വലുപ്പം മാറ്റാം. Cores-നേക്കാൾ കൂടുതൽ threads വെച്ചാൽ password hashing വേഗത്തിലാകില്ല.",
              "Pool ഉപയോഗിക്കുന്ന മറഞ്ഞിരിക്കുന്ന ഒരാൾ: domain name-ന്റെ address കണ്ടുപിടിക്കുന്നത് (dns.lookup). fetch-ഉം ഇത് ചെയ്യും. അതുകൊണ്ട് പതുക്കെയുള്ള ഫയൽ ജോലി network calls-നെ പോലും വൈകിപ്പിക്കാം.",
            ],
          },
          {
            heading: "Event loop-നെ തടയുന്നത് എന്ത്, എന്ത് ചെയ്യണം",
            body: "ഈ ടെസ്റ്റിൽ ഒരു timer 10 ms കഴിഞ്ഞ് ഓടണം. പക്ഷേ ഒരു loop main thread-നെ ഒരു സെക്കൻഡ് മുഴുവൻ തിരക്കിലാക്കുന്നു, അതുകൊണ്ട് timer 1,000 ms കഴിഞ്ഞേ ഓടൂ. യഥാർത്ഥ server-ൽ ആ timer മറ്റൊരു user-ന്റെ request ആണ്.",
            code: {
              language: "js",
              title: "blocked.mjs",
              code: `const start = Date.now();
setTimeout(() => console.log("timer ran after", Date.now() - start, "ms"), 10);

while (Date.now() - start < 1000) {
  // heavy work, for example resizing a big photo
}
// timer ran after 1000 ms, not 10`,
            },
            table: {
              columns: ["തടയുന്നത്", "എന്തുകൊണ്ട്", "നല്ല രീതി"],
              rows: [
                [
                  "Request-നുള്ളിൽ readFileSync",
                  "Thread ഫയലിനായി കാത്തിരിക്കുന്നു",
                  "await readFile, വലിയ ഫയലിന് stream",
                ],
                [
                  "വളരെ വലിയ text-ൽ JSON.parse",
                  "ഞങ്ങളുടെ ടെസ്റ്റിൽ 32 MB-ക്ക് ഏകദേശം 170 ms",
                  "ഡാറ്റ ചെറിയ പേജുകളായി അയക്കുക",
                ],
                [
                  "ചിത്രങ്ങളുടെ വലുപ്പം മാറ്റൽ, PDF ഉണ്ടാക്കൽ",
                  "സെക്കൻഡുകൾ നീളുന്ന കണക്കുകൂട്ടൽ",
                  "Worker thread അല്ലെങ്കിൽ job queue",
                ],
                [
                  "പത്തുലക്ഷം rows-ലൂടെയുള്ള loop",
                  "ഒറ്റയടിക്ക് ഒരുപാട് പടികൾ",
                  "തിരയലും എണ്ണലും database ചെയ്യട്ടെ",
                ],
              ],
            },
          },
        ],
        realWork: [
          {
            situation: "നിങ്ങളുടെ dashboard തുറക്കാൻ 2 സെക്കൻഡ് എടുക്കുന്നു",
            notice: "Network ടാബിൽ calls പടിക്കെട്ട് പോലെ കാണാം: ഒന്ന് തീർന്നശേഷമേ അടുത്തത് തുടങ്ങുന്നുള്ളൂ.",
            think: "ഈ calls-ന് പരസ്പരം ആവശ്യമുണ്ടോ? ഇല്ലെങ്കിൽ എന്തിന് വരി നിൽക്കുന്നു?",
            act: "Promise.all കൊണ്ട് ഒരുമിച്ച് തുടങ്ങുക. അപ്പോൾ ഏറ്റവും പതുക്കെയുള്ള call-ന്റെ സമയം മതി, എല്ലാറ്റിന്റെയും തുക വേണ്ട.",
          },
          {
            situation: "ഒരു customer വലിയ report ഉണ്ടാക്കുമ്പോൾ ആപ്പ് എല്ലാവർക്കും നിൽക്കുന്നു",
            notice:
              "കുറച്ച് മണിക്കൂർ കൂടുമ്പോൾ എല്ലാ requests-ഉം ഒരുമിച്ച് പതുക്കെയാകുന്നു. ചെറിയ health check-ന് പോലും 4 സെക്കൻഡ്.",
            think: "എന്തോ main thread-നെ തിരക്കിലാക്കുന്നു. Database വലുതാക്കിയിട്ട് കാര്യമില്ല.",
            act: "Report ഒരു job queue-വിൽ ഇടുക, വേറെ ഒരു worker process അത് ഉണ്ടാക്കട്ടെ. User-നോട് പറയുക: നിങ്ങളുടെ report തയ്യാറാക്കുന്നു.",
          },
          {
            situation: "എല്ലാ ദിവസവും രാവിലെ 9-ന് login പതുക്കെയാണ്",
            notice: "എല്ലാവരും ഒരേസമയം login ചെയ്യുന്നു. ആ മിനിറ്റുകളിൽ ഫയലുകളും പതുക്കെ തുറക്കുന്നു.",
            think:
              "Password hashing മനഃപൂർവ്വം ഭാരമുള്ളതാണ്. എല്ലാ hashes-ഉം ഫയൽ ജോലിയും ഒരേ 4 സഹായി threads പങ്കിടുന്നു.",
            act: "Sync പതിപ്പ് ഒരിക്കലും ഉപയോഗിക്കരുത്. ഓരോ core-നും ഓരോ Node process ഓടിക്കുക. ഒഴിവുള്ള cores ഉണ്ടെങ്കിൽ UV_THREADPOOL_SIZE അല്പം കൂട്ടി അളന്നുനോക്കുക.",
          },
          {
            situation: "നിങ്ങൾ chat അല്ലെങ്കിൽ live notifications ഉണ്ടാക്കുന്നു",
            notice:
              "20,000 പേർ ആപ്പ് തുറന്നുവെച്ചിട്ടുണ്ട്, പക്ഷേ ഓരോ സെക്കൻഡിലും കുറച്ചുപേർ മാത്രമേ എന്തെങ്കിലും അയക്കുന്നുള്ളൂ.",
            think:
              "ഇത് ഏതാണ്ട് മുഴുവൻ കാത്തിരിപ്പാണ്, അതുകൊണ്ട് event loop-ന് ഏറ്റവും യോജിച്ചത്. ഓരോ user-നും ഓരോ thread നഷ്ടമാണ്.",
            act: "Node.js-ൽ WebSockets അല്ലെങ്കിൽ server-sent events ഉപയോഗിക്കുക. തുറന്ന ഫയലുകളുടെ പരിധി നോക്കുക, കാരണം ഓരോ connection-ഉം അതിൽ ഒന്നായി എണ്ണും.",
          },
          {
            situation: "നിങ്ങളുടെ AI feature-ന് ഉത്തരം തരാൻ 20 സെക്കൻഡ് വേണം",
            notice: "Users ഒഴിഞ്ഞ ഒരു പെട്ടി കണ്ട് മടങ്ങിപ്പോകുന്നു.",
            think:
              "എന്റെ server ഡാറ്റ കൈമാറുക മാത്രമാണ്, അതുകൊണ്ട് ഇത്തരം ഒരുപാട് connections തുറന്നുവെക്കാം. ആദ്യ വാക്കുകൾ നേരത്തെ തയ്യാറാകും.",
            act: "ഉത്തരം stream ചെയ്യുക: ഓരോ കഷണവും വരുമ്പോൾ തന്നെ browser-ലേക്ക് അയക്കുക. മുഴുവനും വരാൻ കാത്തിരിക്കരുത്.",
          },
          {
            situation: "Filter box-ൽ ടൈപ്പ് ചെയ്യുമ്പോൾ തടസ്സം തോന്നുന്നു",
            notice: "50,000 rows തിരയുന്നതുകൊണ്ട് ഓരോ അക്ഷരം കഴിയുമ്പോഴും browser അല്പനേരം നിശ്ചലമാകുന്നു.",
            think: "Browser ടാബിനും ഒരു main thread ആണ്. തിരയുമ്പോൾ അടുത്ത അക്ഷരം കാണിക്കാൻ അതിന് കഴിയില്ല.",
            act: "User ടൈപ്പിംഗ് നിർത്തി 200 ms കഴിഞ്ഞ് തിരയുക, കാണുന്ന rows മാത്രം കാണിക്കുക, അല്ലെങ്കിൽ തിരയൽ Web Worker-ലേക്കോ server-ലേക്കോ മാറ്റുക.",
          },
        ],
        realWorldUse:
          "Nginx: ഏകദേശം ഓരോ core-നും ഒന്ന് എന്ന കണക്കിൽ കുറച്ച് worker processes, ഓരോന്നിനും സ്വന്തം event loop. എല്ലാം ചേർന്ന് പതിനായിരക്കണക്കിന് connections പിടിക്കും.\n\nRedis: commands ഒരു main thread-ൽ ഓടിക്കുന്നു, എല്ലാ clients-നെയും epoll വഴി ശ്രദ്ധിക്കുന്നു. ഓരോ command-ഉം ചെറുതായതുകൊണ്ടാണ് ഇത്ര വേഗം. പതുക്കെയുള്ള ഒരു command വന്നാൽ Node.js-ലെ പോലെ എല്ലാ clients-ഉം കാത്തിരിക്കും.\n\nBrowsers: ഓരോ ടാബിനും ഒരു event loop ഉണ്ട്. അതുകൊണ്ടാണ് നീണ്ട JavaScript function ബട്ടണുകളെയും ചിലപ്പോൾ സ്ക്രോളിംഗിനെയും നിശ്ചലമാക്കുന്നത്.\n\nPostgres വേറെ രീതിയാണ്: ഓരോ connection-നും സ്വന്തം process കിട്ടും, അതിന് block ചെയ്യാം. അതുകൊണ്ടാണ് Node.js ആപ്പുകൾ ഓരോ user-നും ഓരോ connection എന്നതിന് പകരം ചെറിയ connection pool ഉപയോഗിക്കുന്നത്.",
        thinkFirst: [
          {
            question: "പതുക്കെയുള്ള ഭാഗം കൂടുതലും database, API പോലുള്ള പുറത്തുള്ള ഒന്നിനെ കാത്തിരിക്കുന്നതാണോ?",
            ifYes: "Async calls ഉപയോഗിക്കുക. ഒരുപാട് കാത്തിരിപ്പിന് ഒരു thread മതി.",
            ifNo: "അത് കണക്കുകൂട്ടലാണ്. Worker thread-ലേക്കോ job queue-വിലേക്കോ മാറ്റുക.",
          },
          {
            question: "പരസ്പരം ആശ്രയിക്കാത്ത പല ഫലങ്ങൾ വേണോ?",
            ifYes: "Promise.all കൊണ്ട് ഒരുമിച്ച് തുടങ്ങുക.",
            ifNo: "ഒന്നിന് ശേഷം ഒന്നായി കാത്തിരിക്കുക. ഇവിടെ അതാണ് ശരി.",
          },
          {
            question: "ഒരു request-ന് main thread-നെ ഏകദേശം 50 ms-ൽ കൂടുതൽ തിരക്കിലാക്കാൻ കഴിയുമോ?",
            ifYes: "എല്ലാവർക്കും അത് അനുഭവപ്പെടും. ജോലി ചെറുതാക്കുക, അല്ലെങ്കിൽ main thread-ൽ നിന്ന് മാറ്റുക.",
            ifNo: "ലളിതമായി വെക്കുക, main thread-ൽ തന്നെ മതി.",
          },
        ],
        howItWorks: [
          "ഒരു user നിങ്ങളുടെ പേജ് തുറക്കുന്നു. OS request സ്വീകരിച്ച് ആ connection ready list-ൽ വെക്കുന്നു.",
          "Event loop അത് കണ്ട് നിങ്ങളുടെ function ഓടിക്കുന്നു.",
          "Function database-നോട് ചോദിച്ച് await-ൽ എത്തുന്നു. അവിടെ നിൽക്കുന്നു.",
          "Main thread ഒഴിവാണ്. അത് മറ്റ് users-നെ സഹായിക്കുന്നു. മറുപടി വരുന്നത് OS നോക്കുന്നു.",
          "മറുപടി വരുന്നു. ഈ connection തയ്യാറാണെന്ന് OS അറിയിക്കുന്നു.",
          "Event loop await-ന് ശേഷമുള്ള ഭാഗം തുടരുന്നു, നിങ്ങൾ ഉത്തരം അയക്കുന്നു.",
        ],
        wordsToKnow: [
          {
            term: "I/O",
            plain: "Input-ഉം output-ഉം: ഫയലുകൾ, network, മറ്റ് ഉപകരണങ്ങൾ എന്നിവയുമായി സംസാരിക്കുന്നത്.",
          },
          { term: "Blocking", plain: "Thread നിന്ന് ഫലത്തിനായി കാത്തിരിക്കുന്നത്." },
          { term: "Non-blocking", plain: "Call ഉടനെ തിരികെ വരും, അതുകൊണ്ട് thread-ന് മറ്റ് ജോലി ചെയ്യാം." },
          {
            term: "Event loop",
            plain: "Node-ന്റെ main thread-ന്റെ പതിവ്: തയ്യാറായത് എടുക്കുക, ഓടിക്കുക, വീണ്ടും നോക്കുക.",
          },
          { term: "epoll", plain: "ഏത് connections-ൽ പുതിയതുണ്ടെന്ന് ആപ്പിനോട് പറയുന്ന Linux ഉപകരണം." },
          { term: "kqueue", plain: "Mac-ലെ അതേ തരം ഉപകരണം." },
          {
            term: "libuv",
            plain: "Event loop-ഉം 4 സഹായി threads-ഉം നടത്തുന്ന, Node.js-നുള്ളിലെ library.",
          },
          { term: "Callback", plain: "പിന്നീട് വിളിക്കാൻ നിങ്ങൾ കൊടുക്കുന്ന ഒരു function." },
          {
            term: "File descriptor",
            plain: "തുറന്ന ഫയലിനെയോ connection-നെയോ സൂചിപ്പിക്കുന്ന ചെറിയ നമ്പർ.",
          },
        ],
        whenToUse:
          "Non-blocking I/O: ആപ്പ് കൂടുതലും കാത്തിരിക്കുമ്പോൾ. ഉദാഹരണം: APIs, chat, live updates, database-മായി സംസാരിക്കുന്ന എന്തും.\n\nWorker threads അല്ലെങ്കിൽ job queue: ഒരുപാട് കണക്കുകൂട്ടേണ്ടപ്പോൾ. ഉദാഹരണം: ചിത്രങ്ങൾ, video, PDF, വലിയ reports.\n\nമറ്റാരെയും സഹായിക്കാനില്ലാത്ത ചെറിയ script-ലും ആപ്പ് തുടങ്ങുന്ന സമയത്തും blocking calls കുഴപ്പമില്ല.",
        complexityOrCost:
          "കാത്തിരിക്കുന്ന ഒരു connection-ന് അല്പം മെമ്മറി മതി, CPU core വേണ്ട.\n\nകാത്തിരിക്കുന്ന ഒരു thread-ന് സ്വന്തം stack വേണം, OS അതിനെ നോക്കണം. 10,000 എണ്ണമായാൽ അത് വലുതാകും.",
        commonTrap:
          "async എന്ന വാക്ക് ഭാരമുള്ള ജോലിയെ ലഘുവാക്കുമെന്ന് കരുതുന്നത്.\n\nasync കാത്തിരിപ്പിന് മാത്രമേ സഹായിക്കൂ. Async function-നുള്ളിലെ നീണ്ട കണക്കുകൂട്ടൽ ഇപ്പോഴും എല്ലാവരെയും നിർത്തും.",
        edgeCases: [
          "ഭാരമുള്ള function-ന് മുന്നിൽ async: async function resize() { ...നീണ്ട loop... } ഇപ്പോഴും block ചെയ്യും. async എന്ന വാക്ക് ജോലിയെ മറ്റൊരു thread-ലേക്ക് മാറ്റില്ല. പരിഹാരം: worker thread ഉപയോഗിക്കുക.",
          "forEach-നുള്ളിൽ await: forEach നിങ്ങളുടെ async function-നെ കാത്തിരിക്കില്ല. അതിനുശേഷമുള്ള കോഡ് നേരത്തെ ഓടും. പരിഹാരം: ഓരോന്നായി ചെയ്യാൻ for...of, ഒരുമിച്ച് ചെയ്യാൻ map-നൊപ്പം Promise.all.",
          "സമയ പരിധിയില്ല: മറ്റൊരു കമ്പനിയുടെ API നിന്നുപോകുന്നു, നിങ്ങളുടെ requests കാത്തിരുന്ന് കുമിഞ്ഞുകൂടുന്നു. പരിഹാരം: എപ്പോഴും പരിധി വെക്കുക, ഉദാഹരണത്തിന് fetch(url, { signal: AbortSignal.timeout(3000) }).",
          "Promise.all-ൽ ഒന്ന് പരാജയപ്പെട്ടാൽ: ഉടനെ error കിട്ടും, മറ്റ് ഫലങ്ങൾ നഷ്ടമാകും, ആ calls ഓടിക്കൊണ്ടിരിക്കുകയും ചെയ്യും. പരിഹാരം: ഫലത്തിന്റെ ഒരു ഭാഗം മതിയെങ്കിൽ Promise.allSettled ഉപയോഗിക്കുക.",
          "അയക്കുന്നതിനേക്കാൾ വേഗം വായിക്കുന്നത്: വലിയ ഫയൽ വേഗം വായിക്കുന്നു, പക്ഷേ user-ന്റെ ഫോൺ പതുക്കെയാണ്. ഡാറ്റ RAM-ൽ കുമിഞ്ഞുകൂടും. പരിഹാരം: node:stream/promises-ലെ pipeline() ഉപയോഗിക്കുക. ഫോൺ ഒപ്പമെത്തുന്നത് വരെ അത് വായന നിർത്തിവെക്കും.",
        ],
        seniorEdgeCases: [
          "Too many open files (EMFILE): ഓരോ connection-നും ഫയലിനും ഒരു file descriptor വേണം, OS അതിന് പരമാവധി എണ്ണം വെച്ചിട്ടുണ്ട്. System അനുവദിക്കുന്നിടത്തോളം Node.js സ്വന്തം പരിധി കൂട്ടും. എന്നാലും തിരക്കുള്ള server-ന് system-ന്റെ പരമാവധി പോരാതെ വരാം. തുടങ്ങും മുൻപ് അത് നോക്കുക, തുറന്നത് അടയ്ക്കുന്നുണ്ടെന്ന് ഉറപ്പാക്കുക.",
          "Promises-ന് timers-നെ കാത്തിരിപ്പിക്കാൻ കഴിയും: ഓരോ function കഴിയുമ്പോഴും Node കാത്തിരിക്കുന്ന എല്ലാ promise callbacks-ഉം ഓടിച്ചശേഷമേ മുന്നോട്ട് പോകൂ. അവ അവസാനമില്ലാതെ പുതിയവ ഉണ്ടാക്കിയാൽ timers-നും requests-നും ഊഴം കിട്ടില്ല. process.nextTick callbacks promises-നും മുൻപ് ഓടും.",
          "Level-triggered-ഉം edge-triggered-ഉം: epoll മണി അടിക്കുന്ന രണ്ട് രീതികൾ. വായിക്കാത്ത ഡാറ്റ ഉള്ളിടത്തോളം level-triggered ഓർമ്മിപ്പിക്കും. Edge-triggered പുതിയ ഡാറ്റ വരുമ്പോൾ ഒരിക്കൽ മാത്രം പറയും. രണ്ടാമത്തേതിൽ എല്ലാം വായിക്കണം, അല്ലെങ്കിൽ ബാക്കി ശ്രദ്ധിക്കപ്പെടാതെ കിടക്കാം.",
          "Loop അളക്കുക: node:perf_hooks-ലെ monitorEventLoopDelay event loop എത്ര വൈകുന്നു എന്ന് കാണിക്കും. ഏറ്റവും പതുക്കെയുള്ള 1% നോക്കുക. Database വേഗമാണ്, പക്ഷേ ഇത് കൂടുന്നെങ്കിൽ എന്തോ main thread-നെ തടയുന്നുണ്ട്.",
          "Thundering herd: പല processes ഒരേ കാര്യത്തിനായി കാത്തിരിക്കുന്നു. ഒരു connection വരുമ്പോൾ എല്ലാം ഉണരും, ഒരാൾക്ക് മാത്രം കിട്ടും. ബാക്കിയുള്ളവ വെറുതെ ഉണർന്നു. പുതിയ systems-ന് ഒരാളെ മാത്രം ഉണർത്താം, അല്ലെങ്കിൽ ഓരോ process-നും സ്വന്തം വരി കൊടുക്കാം.",
          "ഫയലുകൾ വ്യത്യസ്തമാണ്: SSD-യിലെ സാധാരണ ഫയലുകൾക്ക് epoll സഹായിക്കില്ല, കാരണം OS അവയെ എപ്പോഴും തയ്യാർ എന്ന് പറയും. അതുകൊണ്ടാണ് Node ഫയൽ ജോലിക്ക് സഹായി threads ഉപയോഗിക്കുന്നത്.",
        ],
        interview: {
          howItIsAsked: [
            "ഒരു thread കൊണ്ട് Node.js ആയിരക്കണക്കിന് connections കൈകാര്യം ചെയ്യുന്നത് എങ്ങനെ?",
            "Blocking-ഉം non-blocking-ഉം I/O തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "epoll-ഉം kqueue-ഉം എന്ത് ചെയ്യുന്നു? select-നേക്കാൾ നല്ലത് എന്തുകൊണ്ട്?",
            "Node.js ശരിക്കും single-threaded ആണോ?",
            "Event loop-നെ തടയുന്നത് എന്ത്, അത് എങ്ങനെ കണ്ടുപിടിക്കും?",
            "setTimeout-ഉം promise-ഉം ഉള്ള ഈ കോഡ് ഏത് ക്രമത്തിൽ print ചെയ്യും?",
          ],
          qa: [
            {
              question: "ഒരു thread കൊണ്ട് Node.js 10,000 connections കൈകാര്യം ചെയ്യുന്നത് എങ്ങനെ?",
              sampleAnswer:
                "മിക്ക connections-ഉം കാത്തിരിക്കുക മാത്രമാണ്, കാത്തിരിക്കാൻ thread വേണ്ട. Node connections OS-നെ ഏൽപ്പിക്കും: Linux-ൽ epoll, Mac-ൽ kqueue. ഡാറ്റ വരുമ്പോൾ ഏത് connection ആണ് തയ്യാറെന്ന് OS പറയും, event loop അതിന്റെ callback ഓടിക്കും.\n\nഓരോ callback-ഉം ചെറുതാണെങ്കിൽ ഇത് നന്നായി പ്രവർത്തിക്കും. ഒന്ന് ഒരു സെക്കൻഡ് കണക്കുകൂട്ടിയാൽ 10,000 users-ഉം കാത്തിരിക്കും. അതുകൊണ്ട് ഭാരമുള്ള ജോലി worker threads-ലോ queue-വിലോ വേണം.",
            },
            {
              question: "Node.js single-threaded ആണോ?",
              sampleAnswer:
                "എന്റെ JavaScript ഒരു main thread-ലാണ് ഓടുന്നത്, പക്ഷേ process-ൽ കൂടുതൽ threads ഉണ്ട്. ഫയൽ ജോലി, password hashing, compression, DNS lookup എന്നിവയ്ക്കായി libuv-ന് 4 threads ഉണ്ട്. Garbage collection-ന് V8-ഉം threads ഉപയോഗിക്കും.\n\nNetwork calls ഈ pool ഉപയോഗിക്കില്ല. OS epoll അല്ലെങ്കിൽ kqueue വഴി അത് നോക്കും. JavaScript-ന് കൂടുതൽ CPU വേണമെങ്കിൽ worker threads അല്ലെങ്കിൽ പല Node processes തുടങ്ങും.",
            },
            {
              question: "select, poll എന്നിവയേക്കാൾ epoll നല്ലത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "select-ലും poll-ലും ആപ്പ് ഓരോ തവണയും മുഴുവൻ പട്ടികയും OS-ന് കൊടുക്കും, OS എല്ലാം പരിശോധിക്കും. 10,000 connections-ൽ 3 മാത്രം തയ്യാറാണെങ്കിൽ ആ ജോലി ഏതാണ്ട് മുഴുവൻ വെറുതെയാണ്.\n\nepoll-ൽ ഓരോ connection-ഉം ഒരിക്കൽ ചേർത്താൽ മതി. OS ഒരു ready list സൂക്ഷിച്ച് തയ്യാറായവ മാത്രം തരും. അതുകൊണ്ട് ചെലവ് എത്രപേർ connect ചെയ്തു എന്നതിനെയല്ല, എത്ര കാര്യങ്ങൾ നടക്കുന്നു എന്നതിനെ ആശ്രയിക്കും. select-ന് നിശ്ചിത പരിധിയുമുണ്ട്, പലപ്പോഴും 1,024.",
            },
            {
              question:
                "നിങ്ങളുടെ Node.js ആപ്പിലെ എല്ലാ requests-ഉം ഒരേസമയം പതുക്കെയാകുന്നു. എന്ത് പരിശോധിക്കും?",
              sampleAnswer:
                "ആദ്യം event loop delay-യും CPU-വും നോക്കും. Delay കൂടുതലാണ്, ഒരു core നിറഞ്ഞിരിക്കുന്നു എങ്കിൽ എന്തോ main thread-നെ തടയുന്നു. CPU profile എടുത്ത് Sync calls, വലിയ JSON, ഭാരമുള്ള loops എന്നിവ തിരയും. പിന്നെ ആ ജോലി worker-ലേക്ക് മാറ്റും അല്ലെങ്കിൽ ചെറുതാക്കും.\n\nLoop ശരിയാണ്, CPU ശാന്തമാണ് എങ്കിൽ ആപ്പ് കാത്തിരിക്കുകയാണ്. അപ്പോൾ പതുക്കെയുള്ള queries, തീർന്നുപോയ connection pool, സമയ പരിധിയില്ലാത്ത പുറത്തെ API എന്നിവ നോക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "രണ്ട് calls ഒരുമിച്ചാക്കുക",
          prompt:
            "getUser-നും getOrders-നും ഓരോ സെക്കൻഡ് വീതം വേണം, പരസ്പരം ആവശ്യമില്ല. ഏകദേശം 1 സെക്കൻഡ് മാത്രം എടുക്കുന്ന വരി ഏതാണ്?",
          codeBefore: `// Goal: about 1 second in total, not 2
`,
          codeAfter: `
showPage(user, orders);`,
          options: [
            {
              label: "const [user, orders] = await Promise.all([getUser(), getOrders()]);",
              isCorrect: true,
              feedback: "രണ്ട് calls-ഉം ഒരുമിച്ച് തുടങ്ങും, രണ്ടും തീരുന്നത് വരെ കാത്തിരിക്കും.",
            },
            {
              label: "const [user, orders] = [await getUser(), await getOrders()];",
              isCorrect: false,
              feedback:
                "ഒരുമിച്ചാണെന്ന് തോന്നും, പക്ഷേ ആദ്യത്തേത് തീർന്നശേഷമേ രണ്ടാമത്തേത് തുടങ്ങൂ. 2 സെക്കൻഡ് എടുക്കും.",
            },
            {
              label: "const [user, orders] = Promise.all([getUser(), getOrders()]);",
              isCorrect: false,
              feedback: "await ഇല്ലെങ്കിൽ കിട്ടുന്നത് ഫലമല്ല, ഒരു promise ആണ്. ഈ വരി പരാജയപ്പെടും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു server-ൽ 10,000 chat connections തുറന്നിരിക്കുന്നു. മിക്കതും ശാന്തമാണ്.",
            choices: [
              "One thread per connection",
              "An event loop with epoll",
              "One process per connection",
            ],
            answer: "An event loop with epoll",
            why: "ശാന്തമായ connections OS നോക്കും. പുതിയതുള്ളവ മാത്രം ഒരു thread കൈകാര്യം ചെയ്യും.",
          },
          {
            scenario:
              "ഓരോ upload-ന്റെയും വലുപ്പം server-ൽ മാറ്റുന്നു. ആ സമയം മറ്റെല്ലാ users-ഉം കാത്തിരിക്കുന്നു.",
            choices: [
              "Add async to the function",
              "Buy a faster database",
              "Move it to a worker or a queue",
            ],
            answer: "Move it to a worker or a queue",
            why: "വലുപ്പം മാറ്റുന്നത് കണക്കുകൂട്ടലാണ്. മറ്റുള്ളവർക്കായി main thread ഒഴിഞ്ഞിരിക്കണം.",
          },
          {
            scenario:
              "ഒരു പേജ് 300 ms വീതമുള്ള, പരസ്പരം ആവശ്യമില്ലാത്ത 4 API calls ഒന്നിന് ശേഷം ഒന്നായി ചെയ്യുന്നു.",
            choices: ["Promise.all", "Worker threads", "A larger thread pool"],
            answer: "Promise.all",
            why: "ഇത് കാത്തിരിപ്പ് മാത്രമാണ്. ഒരുമിച്ചായാൽ 1,200 ms ഏകദേശം 300 ms ആകും.",
          },
          {
            scenario: "20 users ഒരേ നിമിഷം login ചെയ്യുന്നു. ആ സെക്കൻഡുകളിൽ ഫയൽ വായന പതുക്കെയാകുന്നു.",
            choices: ["The network is full", "libuv's 4 threads are busy", "epoll is too slow"],
            answer: "libuv's 4 threads are busy",
            why: "Password hashing-ഉം ഫയൽ ജോലിയും ഒരേ 4 സഹായികളെ പങ്കിടുന്നു, അതുകൊണ്ട് വരി നിൽക്കണം.",
          },
          {
            scenario: "രാത്രി ഒരിക്കൽ, തനിച്ച് ഓടുന്ന ഒരു script. അത് readFileSync ഉപയോഗിക്കുന്നു.",
            choices: ["This is fine", "It must be rewritten at once", "It needs a thread pool"],
            answer: "This is fine",
            why: "അതേ thread-നായി മറ്റൊരാൾ കാത്തിരിക്കുമ്പോൾ മാത്രമേ blocking പ്രശ്നമാകൂ. ഇവിടെ ആരുമില്ല.",
          },
          {
            scenario: "API പതുക്കെയാണ്. CPU ഏതാണ്ട് വെറുതെയിരിക്കുന്നു, event loop വൈകുന്നുമില്ല.",
            choices: ["Add more cores", "Look at what it waits for", "Move the work to workers"],
            answer: "Look at what it waits for",
            why: "ആപ്പ് കാത്തിരിക്കുകയാണ്, കണക്കുകൂട്ടുകയല്ല. പതുക്കെയുള്ള query അല്ലെങ്കിൽ API നോക്കുക.",
          },
        ],
        quiz: {
          question:
            "ഒരു async function-നുള്ളിൽ 2 സെക്കൻഡ് കണക്കുകൂട്ടുന്ന loop ഉണ്ട്, അതിൽ await ഇല്ല. മറ്റ് users-ന് എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "ഒന്നുമില്ല. async loop-നെ മറ്റൊരു thread-ലേക്ക് മാറ്റും",
              isCorrect: false,
              feedback: "async thread ഉണ്ടാക്കില്ല. Loop main thread-ൽ തന്നെയാണ്.",
            },
            {
              label: "ഫയൽ വായിക്കുന്ന users മാത്രം കാത്തിരിക്കും",
              isCorrect: false,
              feedback: "എല്ലാവരും കാത്തിരിക്കണം, കാരണം JavaScript മുഴുവൻ ഓടിക്കുന്നത് main thread ആണ്.",
            },
            {
              label: "എല്ലാവരും 2 സെക്കൻഡ് കാത്തിരിക്കും",
              isCorrect: true,
              feedback:
                "ശരി. ശരിക്കും കാത്തിരിക്കുന്ന await മാത്രമേ thread വിട്ടുകൊടുക്കൂ. Loop worker-ലേക്ക് മാറ്റുക.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "One thread, thousands of users, in 65 seconds",
    goal: "See why waiting should not hold a thread, how the OS reports what is ready, and what freezes a Node.js app.",
    durationSeconds: 65,
    steps: [
      {
        sceneId: "io-blocking-wait",
        label: "1 · Blocking",
        badge: "What does the thread do while it waits?",
        caption:
          "This thread asked the database and now stands still for 200 ms. It does no work, but users 2, 3 and 4 cannot be served.",
        mlCaption:
          "ഈ thread database-നോട് ചോദിച്ച് 200 ms വെറുതെ നിൽക്കുന്നു. ജോലിയൊന്നും ചെയ്യുന്നില്ല, പക്ഷേ users 2, 3, 4 കാത്തിരിക്കണം.",
        durationMs: 11000,
        predict: {
          prompt:
            "10,000 users are connected, and most of them are quiet. Who should watch for new data?",
          options: [
            {
              label: "10,000 waiting threads",
              isCorrect: false,
              feedback: "It works, but it wastes a lot of memory. There is a better way.",
            },
            {
              label: "The operating system",
              isCorrect: true,
              feedback: "All network data passes through it, so it knows first.",
            },
          ],
        },
      },
      {
        sceneId: "io-epoll-doorbell",
        label: "2 · The bell",
        badge: "How does Node know that a reply is there?",
        caption:
          "The OS watches all connections, using epoll on Linux and kqueue on a Mac. When a reply arrives, it tells Node which one is ready.",
        mlCaption:
          "OS എല്ലാ connections-ഉം നോക്കുന്നു: Linux-ൽ epoll, Mac-ൽ kqueue. മറുപടി വരുമ്പോൾ ഏതാണ് തയ്യാറെന്ന് അത് Node-നോട് പറയും.",
        durationMs: 11000,
      },
      {
        sceneId: "io-node-event-loop",
        label: "3 · Event loop",
        badge: "What does Node do all day?",
        caption:
          "Node repeats three steps. Take what is ready, run your function, hand over the slow jobs. While user 1 waits, user 2 is served.",
        mlCaption:
          "Node മൂന്ന് പടികൾ ആവർത്തിക്കുന്നു. തയ്യാറായത് എടുക്കുക, നിങ്ങളുടെ function ഓടിക്കുക, പതുക്കെയുള്ള ജോലികൾ കൈമാറുക. User 1 കാത്തിരിക്കുമ്പോൾ user 2-നെ സഹായിക്കും.",
        durationMs: 11000,
      },
      {
        sceneId: "io-start-together",
        label: "4 · Overlap",
        badge: "How can you use this to go faster?",
        caption:
          "Three calls of one second each. One after another takes 3 seconds. Started together, the waits overlap and it takes about 1 second.",
        mlCaption:
          "ഒരു സെക്കൻഡ് വീതമുള്ള മൂന്ന് calls. ഒന്നിന് ശേഷം ഒന്നായാൽ 3 സെക്കൻഡ്. ഒരുമിച്ച് തുടങ്ങിയാൽ ഏകദേശം 1 സെക്കൻഡ്.",
        durationMs: 10000,
        predict: {
          prompt:
            "Node has 4 helper threads for password hashing. What happens with 8 hashes at once?",
          options: [
            {
              label: "4 run, and 4 wait in line",
              isCorrect: true,
              feedback: "Four helpers can do four jobs at a time. The rest must queue.",
            },
            {
              label: "All 8 run at the same time",
              isCorrect: false,
              feedback: "There are only 4 helpers. Press Next to see the times.",
            },
          ],
        },
      },
      {
        sceneId: "io-libuv-pool",
        label: "5 · Helpers",
        badge: "Is Node really only one thread?",
        caption:
          "Not quite. Four helper threads do password hashing and file work. With 8 hashes, the last 4 must queue and take twice as long.",
        mlCaption:
          "പൂർണ്ണമായും അല്ല. Password hashing-ഉം ഫയൽ ജോലിയും 4 സഹായി threads ചെയ്യും. 8 hashes വന്നാൽ അവസാനത്തെ 4 എണ്ണം കാത്തിരിക്കണം, ഇരട്ടി സമയം.",
        durationMs: 11000,
      },
      {
        sceneId: "io-cpu-block-trap",
        label: "6 · The trap",
        badge: "What freezes the whole app?",
        caption:
          "Resizing a photo on the main thread makes everyone wait for a second. In a worker thread, it disturbs nobody.",
        mlCaption:
          "Main thread-ൽ ചിത്രത്തിന്റെ വലുപ്പം മാറ്റിയാൽ എല്ലാവരും ഒരു സെക്കൻഡ് കാത്തിരിക്കണം. Worker thread-ൽ ആണെങ്കിൽ ആർക്കും തടസ്സമില്ല.",
        durationMs: 11000,
      },
    ],
  },
};
