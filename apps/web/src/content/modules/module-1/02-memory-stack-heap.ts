import type { StudyCard } from "@skillforge/shared";

export const MEMORY_STACK_HEAP_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
  title: "Memory: stack, heap & GC",
  category: "Type: Where your program keeps its data",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "processes-vs-threads-context-switching-cpu-scheduling-basics",
      label: "Processes vs threads",
    },
  ],
  oneLiner:
    "While your app runs, its data sits in RAM. Local values of a function go on the stack, and objects go on the heap. A cleaner called the garbage collector removes objects nobody can reach any more. The operating system (OS) keeps every app's memory private.",
  analogy:
    "Go back to the restaurant building. Each app is one locked kitchen, and RAM is all the counter space in the building.\n\nA recipe card has small notes on its back. That is the stack. When a step is finished, its note is torn off. Big things stand on the shared counter, the heap, and the note only says where they are.\n\nNobody tears things off the counter. A cleaner walks around and removes only what no note leads to.",
  whenToUse:
    "Think about memory when your app keeps things: a cache, uploaded files, a long list, open connections.\n\nDo not worry about normal variables inside a function. The language handles them.\n\nDo not change garbage collector settings first. Measure, and look for something you keep by mistake.",
  complexityOrCost:
    "Stack: almost free, and cleaned at once.\n\nHeap: quick to use, but the garbage collector must do work later.\n\nSwap (the SSD used as extra RAM): about 1,000 times slower than RAM.",
  commonTrap:
    "Thinking that a language with a garbage collector cannot leak memory.\n\nIt removes only what nothing leads to. A global Map that you never empty still leads to everything inside it.",
  guide: {
    whatIsIt:
      'Take two lines inside a function: const age = 25 and const user = { name: "Asha" }. When they run, both values need a place. That place is RAM, not the CPU. RAM only holds data. The CPU reads it, works with it and writes it back.\n\nEvery thread has a small area in RAM called the stack. When a function starts, it gets a note there for its local values, such as age = 25. When the function ends, that note is removed.\n\nObjects go to a bigger area, the heap. The note keeps only the address, which says where the object is. So the note says: user is at number 12. Number 12 on the heap holds the name.\n\nBoth areas belong to your process. The OS makes sure that no other app can look inside.',
    whyItMatters:
      "Why two areas? Because data lives for different lengths of time. A local value is needed only while its function runs. An object, such as a logged-in user, may be needed long after that.\n\nWhy a garbage collector? In languages such as C, you must free each object yourself. Forget one, and memory slowly fills up. Free one too early, and the app breaks. The garbage collector does this job for you.\n\nWhy does the OS control the real RAM? Because apps cannot be trusted with each other's data.\n\nIn your work, memory trouble looks like this: a server that restarts every few days, a browser tab that gets slower, or one big upload that stops the whole app.",
    analogyTable: {
      columns: ["In the restaurant", "In the computer", "What it does"],
      rows: [
        ["All the counter space", "RAM", "Holds everything that is open now"],
        [
          "Notes on the back of a recipe card",
          "Stack",
          "Local values of the functions that are running. One stack per thread",
        ],
        [
          "Shared counter in one kitchen",
          "Heap",
          "Objects, lists and other data that may stay longer",
        ],
        [
          'A note that says "at spot 12"',
          "Address (reference)",
          "Says where an object is. It is not the object",
        ],
        ["Cleaner", "Garbage collector", "Removes things that no note leads to"],
        ["Trays, all the same size", "Pages", "The fixed-size pieces the OS cuts memory into"],
        [
          "The manager's list of where each tray really is",
          "Page table",
          "Turns the app's own address into the real place in RAM",
        ],
        ["Trays moved to the back warehouse", "Swap", "Pages put on the SSD when RAM is full"],
      ],
    },
    sections: [
      {
        heading: "Stack vs heap, side by side",
        body: "Read this code slowly. The last three lines surprise almost every beginner.\n\nWhen you copy a variable that holds an object, you copy only the address. Now two variables lead to one object. Change it through one, and the other sees the change too.",
        code: {
          language: "js",
          title: "stack-heap.js",
          code: `function greet() {
  const age = 25; // the value is in greet's note, on the stack
  const user = { name: "Asha" }; // the object is on the heap, the note has its address
  return user; // gives back the address, not a copy of the object
}

const friend = greet(); // greet's note is gone, but the object is still on the heap
const same = friend; // copies the address: two variables, one object
same.name = "Ravi";
console.log(friend.name); // Ravi`,
        },
        table: {
          columns: ["Question", "Stack", "Heap"],
          rows: [
            [
              "What is there?",
              "Local values and addresses",
              "Objects, arrays, functions, long text",
            ],
            ["Who has one?", "Each thread has its own", "One per process, shared by its threads"],
            [
              "How big?",
              "Small. About 1 MB for Node's main thread",
              "Large. It grows until it reaches a limit",
            ],
            [
              "When is it cleaned?",
              "At once, when the function ends",
              "Later, by the garbage collector",
            ],
            [
              "What can go wrong?",
              "Stack overflow: too many function calls inside each other",
              "Memory leak: objects that are never freed",
            ],
          ],
        },
        points: [
          "Workers in JavaScript: each worker thread gets its own JavaScript heap. That is a special rule of JavaScript.",
          "The engine may be smarter: V8, which runs your JavaScript, can store some values differently to be faster. This picture is still the right way to think about your code.",
        ],
      },
      {
        heading: "Garbage collection: who cleans the heap?",
        body: "The garbage collector (GC) is part of the language engine. In Node.js and Chrome, that engine is V8. It runs by itself when it needs space.\n\nIt cannot know what you still need. It checks something simpler: can the program still reach this object?",
        numbered: true,
        points: [
          "Begin at the start points: functions that are running, global variables and active timers. They are called GC roots.",
          "Follow every address from there to an object, and from that object to the next one.",
          "Keep everything that was reached.",
          "Free the rest, so the space can be used again.",
        ],
        table: {
          columns: ["What you wrote", "Why the memory stays", "How to fix it"],
          rows: [
            [
              "A global Map used as a cache",
              "The Map leads to every item in it",
              "Set a maximum size, and remove old items",
            ],
            [
              "setInterval that never stops",
              "An active timer is a start point",
              "Call clearInterval when you are done",
            ],
            [
              "addEventListener on window",
              "The window still leads to your function and its data",
              "Call removeEventListener when you are done",
            ],
            [
              "A global array of all requests",
              "It grows by one on every request",
              "Send logs to a file or a log service instead",
            ],
          ],
        },
      },
      {
        heading: "Virtual memory: every app has its own addresses",
        body: "Two apps can both use address 42 without touching each other's data. The address in a program is not the real place in RAM. It is a virtual address.\n\nFor each process, the OS keeps a private list called the page table. It says, for example: your 42 is really place 7. A small part of the CPU, the MMU, looks this up each time memory is used.\n\nIf an app uses an address that is not on its list, the OS stops that app. This crash is called a segmentation fault.",
        points: [
          "Safety: an app has no address that leads into another app's private data.",
          "Order: an app sees one tidy row of addresses, even if the real pieces are spread all over RAM.",
          "RAM only when used: an app can reserve a lot of addresses. The OS gives real RAM only for the parts it touches.",
          "Two numbers in your tools: virtual size is what was reserved. RSS is the real RAM in use now. Watch RSS.",
        ],
      },
      {
        heading: "Paging: memory moves in fixed-size pieces",
        body: "The OS does not manage single bytes. It cuts memory into equal pieces called pages. A page is 4 KB on most servers and 16 KB on a Mac with an Apple chip.\n\nSometimes an app touches a page that is not in RAM at that moment. The CPU then calls the OS for help. This is a page fault. It sounds like an error, but it is usually normal.\n\nWhen RAM is full, the OS can move pages that were not used lately to the SSD. That space on the SSD is called swap.",
        table: {
          columns: ["Why the page is missing", "What the OS does", "What you feel"],
          rows: [
            [
              "The app uses new memory for the first time",
              "Gives it an empty page",
              "Nothing. It is very quick",
            ],
            [
              "The page was moved to the SSD",
              "Reads it back into RAM",
              "A wait, about 1,000 times longer than reading RAM",
            ],
            [
              "The address does not belong to the app",
              "Stops the app",
              "A crash: segmentation fault",
            ],
          ],
        },
        points: [
          "A little swap is fine: moving out pages that nobody uses makes room for others.",
          "A lot of swap is terrible: if the pages in use do not fit in RAM, they keep moving in and out, and the computer feels frozen.",
          "When there is no space left at all: Linux chooses a process and stops it. This part of Linux is called the OOM killer (out of memory).",
        ],
      },
      {
        heading: "Look at the memory of a real Node.js app",
        body: "This small app first shows its memory, then loads 200 MB, like a big upload. Run it and compare the two lines.\n\nThe surprise: heapUsed hardly changes. File data in Node.js sits in a Buffer, which is outside the JavaScript heap. It still uses real RAM.",
        code: {
          language: "js",
          title: "memory.mjs",
          code: `const mb = (bytes) => Math.round(bytes / 1024 / 1024) + " MB";

function show(label) {
  const m = process.memoryUsage();
  console.log(label, "rss", mb(m.rss), "| heapUsed", mb(m.heapUsed), "| external", mb(m.external));
}

show("before");
const file = Buffer.alloc(200 * 1024 * 1024, 1); // like a 200 MB upload
show("after ");
console.log("bytes:", file.length);

// On a Mac with Node 24:
// before rss 43 MB | heapUsed 4 MB | external 2 MB
// after  rss 245 MB | heapUsed 4 MB | external 202 MB`,
        },
        table: {
          columns: ["What you see", "Who stopped it", "What to do"],
          rows: [
            [
              "Maximum call stack size exceeded",
              "The JavaScript engine: the stack is full",
              "Find the function that keeps calling itself",
            ],
            [
              "JavaScript heap out of memory, exit code 134",
              "Node.js: the JavaScript heap reached its limit",
              "Look for a leak first. Then think about a higher limit",
            ],
            [
              "Killed, exit code 137, no message from Node",
              "Usually Linux or the container: total RAM went over the limit",
              "Check rss, not only heapUsed. Look for big files in RAM",
            ],
          ],
        },
        points: [
          "rss: all the real RAM the process uses. A container limit counts this.",
          "heapUsed: only your JavaScript objects.",
          "external: data outside the JavaScript heap, such as Buffers.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Does anything in the app get bigger with every request or click?",
        ifYes:
          "Give it a maximum size, or remove items when they are done. This is where most leaks begin.",
        ifNo: "Normal variables are cleaned for you. Keep the code simple.",
      },
      {
        question: "Could a file or a result be larger than about 50 MB?",
        ifYes: "Do not load it all at once. Use a stream or read it in small batches.",
        ifNo: "Loading it is fine. But multiply its size by the number of users who do this at the same time.",
      },
      {
        question: "Does heapUsed come back down after a busy time?",
        ifYes: "That is healthy. Memory that goes up and down is the garbage collector at work.",
        ifNo: "It is probably a leak. Compare two heap snapshots and see what grew.",
      },
    ],
    howItWorks: [
      "A request reaches your server. A function starts and gets a note on the stack.",
      "It loads a user from the database. The user object goes on the heap, and the note keeps its address.",
      "If the heap needs more space, the engine asks the OS. The OS gives real pages when they are first used.",
      "The function sends the reply and ends. Its note is removed at once.",
      "Now nothing leads to the user object. The garbage collector finds that out later and frees it.",
      "But if you also put the user in a global Map, it stays. If every request does that, memory grows until the app is stopped.",
    ],
    wordsToKnow: [
      {
        term: "Stack",
        plain: "Small memory area of one thread, with the local values of its running functions.",
      },
      { term: "Heap", plain: "Large memory area of a process, where objects live." },
      {
        term: "Address",
        plain:
          "A number that says where something is in memory. In JavaScript it is called a reference.",
      },
      {
        term: "Garbage collector",
        plain: "The part of the language that frees objects the program can no longer reach.",
      },
      { term: "Memory leak", plain: "Memory you no longer need, but that is never freed." },
      {
        term: "Stack overflow",
        plain: "A crash because too many function calls are open at once.",
      },
      {
        term: "Virtual memory",
        plain: "Each app gets its own private addresses. The OS links them to real RAM.",
      },
      { term: "Memory page", plain: "A fixed-size piece of memory, often 4 KB." },
      {
        term: "Page fault",
        plain: "The app touched a page that is not in RAM now, so the OS must help.",
      },
      { term: "Swap", plain: "Space on the SSD for pages that do not fit in RAM. It is slow." },
      { term: "RSS", plain: "The real RAM a process uses right now." },
    ],
    realWork: [
      {
        situation: "Your API server restarts every few days",
        notice:
          "The memory chart climbs slowly and never comes down. After a restart, everything is fine again.",
        think: "Which Map, array or listener gets one more item with every request?",
        act: "Take two heap snapshots an hour apart and compare what grew. Give the cache a maximum size, or keep that data in Redis.",
      },
      {
        situation: "A customer uploads a 2 GB file",
        notice:
          "The server stops with exit code 137. Every other customer loses their request too.",
        think:
          "Am I holding the whole file in RAM? With 5 uploads at once, that is 5 times as much.",
        act: "Stream the file to storage in small pieces. Set a maximum upload size.",
      },
      {
        situation: "The export works in testing but crashes for your biggest customer",
        notice: "500 rows are fine. With 2 million rows you see: JavaScript heap out of memory.",
        think:
          "My code loads every row before it writes the first one. Memory grows with the size of the customer.",
        act: "Read 1,000 rows, write them to the file, then read the next 1,000. Memory stays flat for any customer.",
      },
      {
        situation: "A React dashboard gets slower the longer it stays open",
        notice: "It is fast in the morning. By evening the tab uses more than 1 GB.",
        think:
          "What keeps running after the user leaves a page? A timer, a listener or a live connection?",
        act: "Return a cleanup function from useEffect that stops it. Check with the Memory tab in Chrome DevTools.",
      },
      {
        situation: "A phone app stutters on a long list",
        notice: "Scrolling is smooth with 50 items and terrible with 10,000.",
        think: "Every row and image is kept in memory, even those that are not on the screen.",
        act: "Draw only the rows that are visible, and load small versions of the images. Ready-made list components can do this.",
      },
      {
        situation: "You must choose a server size and pay for it every month",
        notice: "The hosting page asks: 512 MB or 2 GB?",
        think:
          "What is the highest rss when many people use the app? My quiet laptop does not tell me that.",
        act: "Run a load test, note the highest rss and add about 30% of free room. Set Node's heap limit below the container limit.",
      },
    ],
    realWorldUse:
      "Chrome: every tab has its own heap. In DevTools, the Memory tab can save a heap snapshot, which is a list of everything on the heap. Take one, use the page for a while, take another and compare. What only grows is your suspect.\n\nNode.js: user objects and JSON are on the JavaScript heap. Uploaded files are in Buffers outside it. Both count in rss.\n\nDocker and Kubernetes: a container has a memory limit. Go over it, and Linux stops the app with exit code 137. That is why teams set an alert on real memory use before it reaches the limit.\n\nRedis: it keeps all its data in RAM, which is why it is so fast. It is also why you set a maximum size and tell it which items to remove when it is full.",
    edgeCases: [
      "A function that never stops calling itself: each call adds a note to the stack until it is full. Node.js stopped after about 10,000 simple calls in our test. Fix: make sure there is a case where the function returns without calling itself.",
      "Very deep data: a correct recursive function can also fail if the data is thousands of levels deep. Fix: use a loop and keep your own list of what is left to visit. That list is on the heap, which has much more room.",
      "Changing a shared object by mistake: you pass user to a function, the function changes it, and the caller's user has changed too. Fix: make a copy first, for example with { ...user }. This copies only the first level. For everything inside it, use structuredClone(user).",
      "Memory stays high after a busy hour: the engine often keeps some freed space for the next busy time. This is not always a leak. Fix: watch heapUsed over several busy periods. If each low point is higher than the last, look for a leak.",
      "A tiny piece keeps a huge file alive: buffer.subarray(0, 10) gives you 10 bytes, but it still leads to the whole 200 MB. Fix: copy the small part with Buffer.from(), and let the big one go.",
    ],
    seniorEdgeCases: [
      "Young and old objects: most objects are needed only for a moment. V8 puts new objects in a small area and cleans it often and quickly. Objects that survive are moved to the old area, which is cleaned less often because that takes more work.",
      "GC pauses: for some steps, the garbage collector must stop your JavaScript for a moment. This is called stop-the-world. With a very large heap, the slowest 1% of requests (p99) can get slower. Create fewer large temporary objects, and stream big data.",
      "Limits inside a container: --max-old-space-size limits only the main part of the JavaScript heap. Buffers, stacks and Node itself need room too. With a 1 GB container, a value of about 700 is a careful start. Then measure.",
      "WeakMap: a normal Map keeps its keys alive. A WeakMap does not. Use it when you want to attach extra data to an object, and the data should disappear together with the object.",
      "Fragmentation: free memory can be split into many small gaps. There is enough space in total, but no single gap is large enough. So rss can stay high. Some garbage collectors move objects together to close the gaps.",
      "Swap on servers: many teams turn swap off or keep it small for databases. A clear crash and a restart can be better than a database that answers 1,000 times slower and makes every other service wait.",
    ],
    codeExample: {
      language: "js",
      title: "small-cache.mjs: a cache that cannot leak",
      code: `class SmallCache {
  #items = new Map(); // a Map remembers the order in which items were added

  constructor(maxItems) {
    this.maxItems = maxItems;
  }

  get(key) {
    if (!this.#items.has(key)) return undefined;
    const value = this.#items.get(key);
    this.#items.delete(key); // take it out and add it again,
    this.#items.set(key, value); // so it becomes the newest one
    return value;
  }

  set(key, value) {
    this.#items.delete(key);
    this.#items.set(key, value);
    if (this.#items.size > this.maxItems) {
      const oldest = this.#items.keys().next().value;
      this.#items.delete(oldest); // nothing leads to it now, so GC can free it
    }
  }
}

const cache = new SmallCache(2);
cache.set("asha", 1);
cache.set("ravi", 2);
cache.get("asha"); // asha was used just now
cache.set("meera", 3); // the cache is full, so ravi goes
console.log(cache.get("ravi"), cache.get("asha")); // undefined 1`,
    },
    fadedCode: {
      title: "Stop a leak in React",
      prompt:
        "This component loads prices every 5 seconds. When the user leaves the page, the timer must stop. Which line is missing?",
      codeBefore: `useEffect(() => {
  const timer = setInterval(loadPrices, 5000);
`,
      codeAfter: `
}, []);`,
      options: [
        {
          label: "  loadPrices = null;",
          isCorrect: false,
          feedback:
            "The timer still runs and still holds the old function. You must stop the timer itself.",
        },
        {
          label: "  return timer;",
          isCorrect: false,
          feedback: "React expects a function here. A timer number does not stop anything.",
        },
        {
          label: "  return () => clearInterval(timer);",
          isCorrect: true,
          feedback:
            "React calls this function when the component goes away. The timer stops, and its memory can be freed.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A function visits a folder tree and suddenly fails: Maximum call stack size exceeded.",
        choices: ["Memory leak", "Stack overflow", "Swapping"],
        answer: "Stack overflow",
        why: "Too many calls are open inside each other. Each one has a note on the small stack.",
      },
      {
        scenario:
          "A server uses 150 MB on Monday, 600 MB on Tuesday and 1.2 GB on Wednesday, with the same traffic.",
        choices: ["Memory leak", "Normal garbage collection", "Stack overflow"],
        answer: "Memory leak",
        why: "It grows although the work stays the same, so something is kept and never released.",
      },
      {
        scenario: "Memory jumps up during each request and falls back again, all day long.",
        choices: ["Memory leak", "Swapping", "Normal garbage collection"],
        answer: "Normal garbage collection",
        why: "Objects are created, then freed. A line that goes up and down around the same level is healthy.",
      },
      {
        scenario:
          "Exit code 137 during three large uploads. The last heapUsed value was only 90 MB.",
        choices: [
          "File data outside the heap",
          "A stack that is too small",
          "A full JavaScript heap",
        ],
        answer: "File data outside the heap",
        why: "Buffers do not count in heapUsed, but the container counts all the RAM.",
      },
      {
        scenario:
          "With 80 tabs open, the laptop almost freezes. The SSD is very busy and the CPU is quiet.",
        choices: ["Stack overflow", "Swapping", "Memory leak in one function"],
        answer: "Swapping",
        why: "RAM is full, so the OS keeps moving pages between RAM and the SSD, and the apps wait.",
      },
      {
        scenario:
          "Chrome and Spotify both store something at address 42. Neither one sees the other's data.",
        choices: ["Virtual memory", "Garbage collection", "A shared heap"],
        answer: "Virtual memory",
        why: "Each process has its own page table, so the same address leads to different places in RAM.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between the stack and the heap?",
        "How can JavaScript leak memory if it has a garbage collector?",
        "What is virtual memory, and why do we need it?",
        "What is a page fault? Is it always bad?",
        "Your Node.js service is killed with exit code 137. What do you check?",
        "How would you process a 10 GB file on a server with 1 GB of RAM?",
      ],
      qa: [
        {
          question: "What is the difference between the stack and the heap?",
          sampleAnswer:
            "Both are in RAM. The stack belongs to one thread and holds the local values of the functions that are running. It is small, and it is cleaned the moment a function ends.\n\nThe heap belongs to the process and holds objects that may live longer. In JavaScript, the garbage collector cleans it later. If too many calls are open, I get a stack overflow. If I keep objects I no longer need, I get a memory leak.",
        },
        {
          question: "How can there be a memory leak in a language with a garbage collector?",
          sampleAnswer:
            "The garbage collector frees only what the program can no longer reach. It does not know what I still need. A global Map without a limit, a timer I never clear or a listener I never remove keeps leading to old objects, so they stay.\n\nTo find it, I compare two heap snapshots and look at what grew. To fix it, I set a maximum size for the cache, or I clear the timer and remove the listener.",
        },
        {
          question: "What is virtual memory, and what is paging?",
          sampleAnswer:
            "Each process uses its own virtual addresses. The OS keeps a page table for each process, and the CPU uses it to find the real place in RAM. So one app cannot read another app's private memory.\n\nMemory is managed in fixed-size pages, often 4 KB. If a page is not in RAM when it is needed, there is a page fault and the OS brings it in. If that happens all the time because RAM is full, the system swaps and becomes very slow.",
        },
        {
          question: "Your Node.js container is killed with exit code 137. What do you do?",
          sampleAnswer:
            "137 means the process was stopped from outside, and most often the container went over its memory limit. I would confirm that in the container's status. Then I would compare rss with heapUsed.\n\nIf heapUsed keeps growing, I look for a leak with heap snapshots. If rss is high but heapUsed is low, I look for large Buffers, such as uploads, and change that code to streams. Only then would I think about giving it more memory.",
        },
      ],
    },
    quiz: {
      question: "const a = { count: 1 }; const b = a; b.count = 2; What is a.count now?",
      options: [
        {
          label: "1, because b is a separate copy",
          isCorrect: false,
          feedback: "const b = a copies only the address. There is still just one object.",
        },
        {
          label: "2, because both lead to the same object",
          isCorrect: true,
          feedback:
            "Right. a and b hold the same address, so a change through one is seen through the other.",
        },
        {
          label: "An error, because a is a const",
          isCorrect: false,
          feedback:
            "const means that a cannot be given a new value. The object itself can still be changed.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: നിങ്ങളുടെ പ്രോഗ്രാം ഡാറ്റ സൂക്ഷിക്കുന്ന സ്ഥലം",
        oneLiner:
          "ആപ്പ് ഓടുമ്പോൾ അതിന്റെ ഡാറ്റ RAM-ലാണ്. Function-ന്റെ local മൂല്യങ്ങൾ stack-ലും objects heap-ലും. ഇനി ആർക്കും എത്താൻ കഴിയാത്ത objects garbage collector എന്ന ക്ലീനർ നീക്കും. ഓരോ ആപ്പിന്റെയും മെമ്മറി സ്വകാര്യമായി സൂക്ഷിക്കുന്നത് OS ആണ്.",
        whatIsIt:
          'ഒരു function-നുള്ളിലെ രണ്ട് വരികൾ നോക്കാം: const age = 25, const user = { name: "Asha" }. ഇവ ഓടുമ്പോൾ രണ്ട് മൂല്യങ്ങൾക്കും ഒരു സ്ഥലം വേണം. ആ സ്ഥലം RAM ആണ്, CPU അല്ല. RAM ഡാറ്റ സൂക്ഷിക്കുക മാത്രം ചെയ്യും. CPU അത് വായിച്ച്, കണക്കുകൂട്ടി, തിരികെ എഴുതും.\n\nഓരോ thread-നും RAM-ൽ stack എന്ന ചെറിയ സ്ഥലമുണ്ട്. ഒരു function തുടങ്ങുമ്പോൾ അതിന്റെ local മൂല്യങ്ങൾക്കായി അവിടെ ഒരു കുറിപ്പ് കിട്ടും, ഉദാഹരണത്തിന് age = 25. Function തീരുമ്പോൾ ആ കുറിപ്പ് നീക്കും.\n\nObjects heap എന്ന വലിയ സ്ഥലത്താണ്. കുറിപ്പിൽ അതിന്റെ address മാത്രം, അതായത് object എവിടെയാണെന്ന്. കുറിപ്പ് പറയുന്നു: user നമ്പർ 12-ൽ. Heap-ലെ നമ്പർ 12-ലാണ് പേര്.\n\nരണ്ടും നിങ്ങളുടെ process-ന്റേതാണ്. മറ്റൊരു ആപ്പിനും ഉള്ളിലേക്ക് നോക്കാൻ കഴിയില്ലെന്ന് OS ഉറപ്പാക്കും.',
        whyItMatters:
          "എന്തിനാണ് രണ്ട് സ്ഥലങ്ങൾ? ഓരോ ഡാറ്റയും ഓരോ സമയത്തേക്കാണ് വേണ്ടത്. Local മൂല്യം function ഓടുമ്പോൾ മാത്രം മതി. Login ചെയ്ത user പോലുള്ള object അതിനുശേഷവും ഏറെനേരം വേണ്ടിവരാം.\n\nഎന്തിനാണ് garbage collector? C പോലുള്ള ഭാഷകളിൽ ഓരോ object-ഉം നിങ്ങൾ തന്നെ ഒഴിവാക്കണം. ഒന്ന് മറന്നാൽ മെമ്മറി പതുക്കെ നിറയും. നേരത്തെ ഒഴിവാക്കിയാൽ ആപ്പ് തകരും. ഈ ജോലി garbage collector നിങ്ങൾക്കായി ചെയ്യുന്നു.\n\nയഥാർത്ഥ RAM നിയന്ത്രിക്കുന്നത് OS ആകുന്നത് എന്തുകൊണ്ട്? മറ്റൊരാളുടെ ഡാറ്റയുടെ കാര്യത്തിൽ ആപ്പുകളെ വിശ്വസിക്കാൻ കഴിയില്ല.\n\nജോലിയിൽ മെമ്മറി പ്രശ്നം ഇങ്ങനെ കാണാം: കുറച്ച് ദിവസം കൂടുമ്പോൾ restart ആകുന്ന server, പതുക്കെയാകുന്ന browser ടാബ്, അല്ലെങ്കിൽ ആപ്പ് മുഴുവൻ നിർത്തുന്ന ഒരു വലിയ upload.",
        analogy:
          "റെസ്റ്റോറന്റ് കെട്ടിടത്തിലേക്ക് തിരിച്ചുപോകാം. ഓരോ ആപ്പും പൂട്ടിയ ഒരു അടുക്കളയാണ്. കെട്ടിടത്തിലെ മൊത്തം counter സ്ഥലമാണ് RAM.\n\nRecipe card-ന്റെ പുറകിൽ ചെറിയ കുറിപ്പുകളുണ്ട്. അതാണ് stack. ഒരു പടി തീർന്നാൽ അതിന്റെ കുറിപ്പ് കീറിക്കളയും. വലിയ സാധനങ്ങൾ പൊതു counter-ലാണ്, അതാണ് heap. അവ എവിടെയാണെന്ന് മാത്രം കുറിപ്പിൽ ഉണ്ടാകും.\n\nCounter-ലെ സാധനങ്ങൾ ആരും ഉടനെ മാറ്റില്ല. ഒരു ക്ലീനർ ചുറ്റിനടന്ന്, ഒരു കുറിപ്പിലും ഇല്ലാത്തത് മാത്രം നീക്കും.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["മൊത്തം counter സ്ഥലം", "RAM", "ഇപ്പോൾ തുറന്നിരിക്കുന്നതെല്ലാം സൂക്ഷിക്കുന്നു"],
            [
              "Recipe card-ന്റെ പുറകിലെ കുറിപ്പുകൾ",
              "Stack",
              "ഓടുന്ന functions-ന്റെ local മൂല്യങ്ങൾ. ഓരോ thread-നും ഒരു stack",
            ],
            ["ഒരു അടുക്കളയിലെ പൊതു counter", "Heap", "കൂടുതൽ നേരം വേണ്ടിവരാവുന്ന objects, lists, മറ്റ് ഡാറ്റ"],
            [
              '"സ്ഥലം 12-ൽ" എന്ന കുറിപ്പ്',
              "Address (reference)",
              "Object എവിടെയാണെന്ന് പറയുന്നു. അത് object അല്ല",
            ],
            ["ക്ലീനർ", "Garbage collector", "ഒരു കുറിപ്പും ചൂണ്ടാത്ത സാധനങ്ങൾ നീക്കുന്നു"],
            ["ഒരേ വലുപ്പമുള്ള ട്രേകൾ", "Pages", "OS മെമ്മറിയെ മുറിക്കുന്ന ഒരേ വലുപ്പമുള്ള കഷണങ്ങൾ"],
            [
              "ഓരോ ട്രേയും ശരിക്കും എവിടെയെന്ന മാനേജരുടെ പട്ടിക",
              "Page table",
              "ആപ്പിന്റെ സ്വന്തം address-നെ RAM-ലെ യഥാർത്ഥ സ്ഥലമാക്കി മാറ്റുന്നു",
            ],
            ["പുറകിലെ ഗോഡൗണിലേക്ക് മാറ്റിയ ട്രേകൾ", "Swap", "RAM നിറയുമ്പോൾ SSD-യിൽ വെക്കുന്ന pages"],
          ],
        },
        sections: [
          {
            heading: "Stack vs heap, അടുത്തടുത്ത്",
            body: "ഈ കോഡ് പതുക്കെ വായിക്കുക. അവസാനത്തെ മൂന്ന് വരികൾ മിക്ക തുടക്കക്കാരെയും അത്ഭുതപ്പെടുത്തും.\n\nObject ഉള്ള ഒരു variable പകർത്തുമ്പോൾ address മാത്രമേ പകർത്തൂ. ഇപ്പോൾ രണ്ട് variables ഒരേ object-ലേക്കാണ്. ഒന്നിലൂടെ മാറ്റിയാൽ മറ്റേതിലും ആ മാറ്റം കാണും.",
            code: {
              language: "js",
              title: "stack-heap.js",
              code: `function greet() {
  const age = 25; // the value is in greet's note, on the stack
  const user = { name: "Asha" }; // the object is on the heap, the note has its address
  return user; // gives back the address, not a copy of the object
}

const friend = greet(); // greet's note is gone, but the object is still on the heap
const same = friend; // copies the address: two variables, one object
same.name = "Ravi";
console.log(friend.name); // Ravi`,
            },
            table: {
              columns: ["ചോദ്യം", "Stack", "Heap"],
              rows: [
                [
                  "അവിടെ എന്താണ്?",
                  "Local മൂല്യങ്ങളും addresses-ഉം",
                  "Objects, arrays, functions, നീളമുള്ള text",
                ],
                ["ആർക്കാണ് ഉള്ളത്?", "ഓരോ thread-നും സ്വന്തം", "Process-ന് ഒന്ന്, അതിലെ threads പങ്കിടും"],
                ["എത്ര വലുത്?", "ചെറുത്. Node-ന്റെ main thread-ന് ഏകദേശം 1 MB", "വലുത്. ഒരു പരിധി വരെ വളരും"],
                ["എപ്പോൾ വൃത്തിയാകും?", "Function തീരുമ്പോൾ ഉടനെ", "പിന്നീട്, garbage collector വഴി"],
                [
                  "എന്ത് തെറ്റാം?",
                  "Stack overflow: ഒന്നിനുള്ളിൽ ഒന്നായി ഒരുപാട് function calls",
                  "Memory leak: ഒരിക്കലും ഒഴിവാകാത്ത objects",
                ],
              ],
            },
            points: [
              "JavaScript-ലെ workers: ഓരോ worker thread-നും സ്വന്തം JavaScript heap കിട്ടും. ഇത് JavaScript-ന്റെ പ്രത്യേക നിയമമാണ്.",
              "Engine കൂടുതൽ സമർത്ഥമാകാം: നിങ്ങളുടെ JavaScript ഓടിക്കുന്ന V8 വേഗത്തിനായി ചില മൂല്യങ്ങൾ വേറെ രീതിയിൽ സൂക്ഷിക്കാം. എന്നാലും കോഡിനെ കുറിച്ച് ചിന്തിക്കാൻ ഈ ചിത്രം തന്നെയാണ് ശരി.",
            ],
          },
          {
            heading: "Garbage collection: heap ആര് വൃത്തിയാക്കും?",
            body: "Garbage collector (GC) ഭാഷയുടെ engine-ന്റെ ഭാഗമാണ്. Node.js-ലും Chrome-ലും ആ engine V8 ആണ്. സ്ഥലം വേണ്ടപ്പോൾ അത് തനിയെ ഓടും.\n\nനിങ്ങൾക്ക് ഇനി എന്ത് വേണമെന്ന് അതിന് അറിയില്ല. അത് എളുപ്പമുള്ള ഒരു കാര്യം നോക്കും: പ്രോഗ്രാമിന് ഈ object-ലേക്ക് ഇപ്പോഴും എത്താൻ കഴിയുമോ?",
            numbered: true,
            points: [
              "തുടക്ക സ്ഥലങ്ങളിൽ നിന്ന് ആരംഭിക്കുന്നു: ഓടുന്ന functions, global variables, പ്രവർത്തിക്കുന്ന timers. ഇവയാണ് GC roots.",
              "അവിടെനിന്ന് ഓരോ address-ഉം പിന്തുടർന്ന് object-ലേക്കും അതിൽനിന്ന് അടുത്തതിലേക്കും പോകുന്നു.",
              "എത്തിയതെല്ലാം സൂക്ഷിക്കുന്നു.",
              "ബാക്കിയുള്ളത് ഒഴിവാക്കുന്നു. ആ സ്ഥലം വീണ്ടും ഉപയോഗിക്കാം.",
            ],
            table: {
              columns: ["നിങ്ങൾ എഴുതിയത്", "മെമ്മറി പോകാത്തത് എന്തുകൊണ്ട്", "എങ്ങനെ ശരിയാക്കാം"],
              rows: [
                [
                  "Cache ആയി ഉപയോഗിക്കുന്ന global Map",
                  "Map അതിലെ എല്ലാറ്റിലേക്കും ചൂണ്ടുന്നു",
                  "പരമാവധി വലുപ്പം വെക്കുക, പഴയത് നീക്കുക",
                ],
                [
                  "ഒരിക്കലും നിൽക്കാത്ത setInterval",
                  "പ്രവർത്തിക്കുന്ന timer ഒരു തുടക്ക സ്ഥലമാണ്",
                  "ആവശ്യം കഴിഞ്ഞാൽ clearInterval വിളിക്കുക",
                ],
                [
                  "window-ലെ addEventListener",
                  "Window ഇപ്പോഴും നിങ്ങളുടെ function-ലേക്കും അതിന്റെ ഡാറ്റയിലേക്കും ചൂണ്ടുന്നു",
                  "ആവശ്യം കഴിഞ്ഞാൽ removeEventListener വിളിക്കുക",
                ],
                [
                  "എല്ലാ requests-ഉം വെക്കുന്ന global array",
                  "ഓരോ request-ലും ഒന്ന് കൂടും",
                  "Logs ഒരു ഫയലിലേക്കോ log service-ലേക്കോ അയക്കുക",
                ],
              ],
            },
          },
          {
            heading: "Virtual memory: ഓരോ ആപ്പിനും സ്വന്തം addresses",
            body: "രണ്ട് ആപ്പുകൾക്കും 42 എന്ന address ഉപയോഗിക്കാം, പരസ്പരം ഡാറ്റ തൊടാതെ. പ്രോഗ്രാമിലെ address RAM-ലെ യഥാർത്ഥ സ്ഥലമല്ല. അത് virtual address ആണ്.\n\nഓരോ process-നും OS ഒരു സ്വകാര്യ പട്ടിക സൂക്ഷിക്കുന്നു. അതാണ് page table. അത് പറയും: നിന്റെ 42 ശരിക്കും സ്ഥലം 7 ആണ്. മെമ്മറി ഉപയോഗിക്കുമ്പോഴെല്ലാം CPU-വിലെ MMU എന്ന ചെറിയ ഭാഗം ഇത് നോക്കും.\n\nപട്ടികയിൽ ഇല്ലാത്ത address ഉപയോഗിച്ചാൽ OS ആ ആപ്പിനെ നിർത്തും. ഈ crash-നെ segmentation fault എന്ന് വിളിക്കും.",
            points: [
              "സുരക്ഷ: മറ്റൊരു ആപ്പിന്റെ സ്വകാര്യ ഡാറ്റയിലേക്ക് എത്തുന്ന address ഒരു ആപ്പിനും ഇല്ല.",
              "ചിട്ട: യഥാർത്ഥ കഷണങ്ങൾ RAM-ൽ പലയിടത്തായാലും ആപ്പിന് addresses ഒരു നിരയായി കാണാം.",
              "ഉപയോഗിക്കുമ്പോൾ മാത്രം RAM: ആപ്പിന് ഒരുപാട് addresses മാറ്റിവെക്കാം. തൊടുന്ന ഭാഗത്തിന് മാത്രമേ OS യഥാർത്ഥ RAM കൊടുക്കൂ.",
              "Tools-ലെ രണ്ട് സംഖ്യകൾ: virtual size എന്നത് മാറ്റിവെച്ചതാണ്. RSS എന്നത് ഇപ്പോൾ ശരിക്കും ഉപയോഗിക്കുന്ന RAM ആണ്. RSS നോക്കുക.",
            ],
          },
          {
            heading: "Paging: മെമ്മറി ഒരേ വലുപ്പമുള്ള കഷണങ്ങളായി",
            body: "OS ഓരോ byte-ഉം വേറെ കൈകാര്യം ചെയ്യുന്നില്ല. മെമ്മറിയെ pages എന്ന ഒരേ വലുപ്പമുള്ള കഷണങ്ങളാക്കും. മിക്ക servers-ലും ഒരു page 4 KB ആണ്. Apple chip ഉള്ള Mac-ൽ 16 KB.\n\nചിലപ്പോൾ ആപ്പ് തൊടുന്ന page ആ സമയത്ത് RAM-ൽ ഉണ്ടാകില്ല. അപ്പോൾ CPU OS-ന്റെ സഹായം തേടും. ഇതാണ് page fault. പേര് കേട്ടാൽ പിഴവാണെന്ന് തോന്നും, പക്ഷേ സാധാരണ ഇത് പതിവ് കാര്യമാണ്.\n\nRAM നിറഞ്ഞാൽ, അടുത്തിടെ ഉപയോഗിക്കാത്ത pages OS-ന് SSD-യിലേക്ക് മാറ്റാം. SSD-യിലെ ആ സ്ഥലമാണ് swap.",
            table: {
              columns: ["Page ഇല്ലാത്തത് എന്തുകൊണ്ട്", "OS എന്ത് ചെയ്യും", "നിങ്ങൾക്ക് അനുഭവപ്പെടുന്നത്"],
              rows: [
                [
                  "ആപ്പ് പുതിയ മെമ്മറി ആദ്യമായി ഉപയോഗിക്കുന്നു",
                  "ഒഴിഞ്ഞ ഒരു page കൊടുക്കും",
                  "ഒന്നുമില്ല. വളരെ വേഗമാണ്",
                ],
                [
                  "Page SSD-യിലേക്ക് മാറ്റിയിരുന്നു",
                  "RAM-ലേക്ക് തിരികെ വായിക്കും",
                  "കാത്തിരിപ്പ്. RAM വായിക്കുന്നതിന്റെ ഏകദേശം 1,000 മടങ്ങ്",
                ],
                ["ആ address ആപ്പിന്റേതല്ല", "ആപ്പിനെ നിർത്തും", "Crash: segmentation fault"],
              ],
            },
            points: [
              "കുറച്ച് swap കുഴപ്പമില്ല: ആരും ഉപയോഗിക്കാത്ത pages മാറ്റിയാൽ മറ്റുള്ളവയ്ക്ക് സ്ഥലം കിട്ടും.",
              "ഒരുപാട് swap വലിയ പ്രശ്നമാണ്: ഉപയോഗത്തിലുള്ള pages RAM-ൽ കൊള്ളുന്നില്ലെങ്കിൽ അവ വന്നും പോയും ഇരിക്കും. കമ്പ്യൂട്ടർ നിശ്ചലമായതുപോലെ തോന്നും.",
              "ഒട്ടും സ്ഥലമില്ലെങ്കിൽ: Linux ഒരു process തിരഞ്ഞെടുത്ത് നിർത്തും. Linux-ന്റെ ഈ ഭാഗമാണ് OOM killer (out of memory).",
            ],
          },
          {
            heading: "ഒരു യഥാർത്ഥ Node.js ആപ്പിന്റെ മെമ്മറി നോക്കാം",
            body: "ഈ ചെറിയ ആപ്പ് ആദ്യം സ്വന്തം മെമ്മറി കാണിക്കും. പിന്നെ വലിയ ഒരു upload പോലെ 200 MB എടുക്കും. ഓടിച്ചുനോക്കി രണ്ട് വരികളും താരതമ്യം ചെയ്യുക.\n\nഅത്ഭുതം ഇതാണ്: heapUsed ഏതാണ്ട് മാറുന്നില്ല. Node.js-ൽ ഫയൽ ഡാറ്റ Buffer-ലാണ്. അത് JavaScript heap-ന് പുറത്താണ്. എന്നാലും യഥാർത്ഥ RAM ഉപയോഗിക്കും.",
            code: {
              language: "js",
              title: "memory.mjs",
              code: `const mb = (bytes) => Math.round(bytes / 1024 / 1024) + " MB";

function show(label) {
  const m = process.memoryUsage();
  console.log(label, "rss", mb(m.rss), "| heapUsed", mb(m.heapUsed), "| external", mb(m.external));
}

show("before");
const file = Buffer.alloc(200 * 1024 * 1024, 1); // like a 200 MB upload
show("after ");
console.log("bytes:", file.length);

// On a Mac with Node 24:
// before rss 43 MB | heapUsed 4 MB | external 2 MB
// after  rss 245 MB | heapUsed 4 MB | external 202 MB`,
            },
            table: {
              columns: ["നിങ്ങൾ കാണുന്നത്", "ആരാണ് നിർത്തിയത്", "എന്ത് ചെയ്യണം"],
              rows: [
                [
                  "Maximum call stack size exceeded",
                  "JavaScript engine: stack നിറഞ്ഞു",
                  "സ്വയം വിളിച്ചുകൊണ്ടിരിക്കുന്ന function കണ്ടുപിടിക്കുക",
                ],
                [
                  "JavaScript heap out of memory, exit code 134",
                  "Node.js: JavaScript heap പരിധിയിലെത്തി",
                  "ആദ്യം leak ഉണ്ടോ എന്ന് നോക്കുക. പിന്നെ മാത്രം പരിധി കൂട്ടുന്നത് ആലോചിക്കുക",
                ],
                [
                  "Killed, exit code 137, Node-ന്റെ സന്ദേശമില്ല",
                  "സാധാരണ Linux അല്ലെങ്കിൽ container: മൊത്തം RAM പരിധി കടന്നു",
                  "heapUsed മാത്രമല്ല, rss നോക്കുക. RAM-ൽ വലിയ ഫയലുകൾ ഉണ്ടോ എന്ന് നോക്കുക",
                ],
              ],
            },
            points: [
              "rss: process ഉപയോഗിക്കുന്ന മുഴുവൻ യഥാർത്ഥ RAM. Container പരിധി കണക്കാക്കുന്നത് ഇതാണ്.",
              "heapUsed: നിങ്ങളുടെ JavaScript objects മാത്രം.",
              "external: JavaScript heap-ന് പുറത്തുള്ള ഡാറ്റ, ഉദാഹരണത്തിന് Buffers.",
            ],
          },
        ],
        realWork: [
          {
            situation: "നിങ്ങളുടെ API server കുറച്ച് ദിവസം കൂടുമ്പോൾ restart ആകുന്നു",
            notice: "മെമ്മറി ചാർട്ട് പതുക്കെ കയറുന്നു, ഒരിക്കലും ഇറങ്ങുന്നില്ല. Restart കഴിഞ്ഞാൽ വീണ്ടും എല്ലാം ശരി.",
            think: "ഓരോ request-ലും ഒന്ന് വീതം കൂടുന്ന Map, array അല്ലെങ്കിൽ listener ഏതാണ്?",
            act: "ഒരു മണിക്കൂർ ഇടവിട്ട് രണ്ട് heap snapshots എടുത്ത് എന്താണ് വളർന്നതെന്ന് നോക്കുക. Cache-ന് പരമാവധി വലുപ്പം വെക്കുക, അല്ലെങ്കിൽ ആ ഡാറ്റ Redis-ൽ വെക്കുക.",
          },
          {
            situation: "ഒരു customer 2 GB ഫയൽ upload ചെയ്യുന്നു",
            notice: "Server exit code 137-ൽ നിൽക്കുന്നു. മറ്റെല്ലാ customers-ന്റെയും requests നഷ്ടപ്പെടുന്നു.",
            think: "ഞാൻ ഫയൽ മുഴുവൻ RAM-ൽ പിടിക്കുകയാണോ? ഒരേസമയം 5 uploads വന്നാൽ അതിന്റെ 5 മടങ്ങ്.",
            act: "ഫയൽ ചെറിയ കഷണങ്ങളായി storage-ലേക്ക് stream ചെയ്യുക. Upload-ന് പരമാവധി വലുപ്പം വെക്കുക.",
          },
          {
            situation: "Export ടെസ്റ്റിൽ ശരിയാണ്, പക്ഷേ ഏറ്റവും വലിയ customer-ന് crash ആകുന്നു",
            notice: "500 rows കുഴപ്പമില്ല. 20 ലക്ഷം rows വന്നാൽ കാണാം: JavaScript heap out of memory.",
            think:
              "ആദ്യത്തെ row എഴുതും മുൻപ് എന്റെ കോഡ് എല്ലാ rows-ഉം എടുക്കുന്നു. Customer വലുതാകുമ്പോൾ മെമ്മറിയും കൂടും.",
            act: "1,000 rows വായിക്കുക, ഫയലിൽ എഴുതുക, പിന്നെ അടുത്ത 1,000. ഏത് customer ആയാലും മെമ്മറി ഒരുപോലെ നിൽക്കും.",
          },
          {
            situation: "തുറന്നുവെക്കുന്തോറും React dashboard പതുക്കെയാകുന്നു",
            notice: "രാവിലെ വേഗമുണ്ട്. വൈകുന്നേരം ടാബ് 1 GB-യിൽ കൂടുതൽ ഉപയോഗിക്കുന്നു.",
            think:
              "User ഒരു പേജ് വിട്ടശേഷവും എന്താണ് ഓടിക്കൊണ്ടിരിക്കുന്നത്? Timer, listener, അതോ live connection?",
            act: "അത് നിർത്തുന്ന ഒരു cleanup function useEffect-ൽ നിന്ന് return ചെയ്യുക. Chrome DevTools-ലെ Memory ടാബിൽ പരിശോധിക്കുക.",
          },
          {
            situation: "നീളമുള്ള list-ൽ ഫോൺ ആപ്പ് തടസ്സപ്പെടുന്നു",
            notice: "50 items ആണെങ്കിൽ സ്ക്രോളിംഗ് സുഗമം, 10,000 ആയാൽ വളരെ മോശം.",
            think: "സ്ക്രീനിൽ ഇല്ലാത്തവ ഉൾപ്പെടെ എല്ലാ വരികളും ചിത്രങ്ങളും മെമ്മറിയിലാണ്.",
            act: "കാണുന്ന വരികൾ മാത്രം വരയ്ക്കുക, ചിത്രങ്ങളുടെ ചെറിയ പതിപ്പുകൾ എടുക്കുക. ഇത് ചെയ്യുന്ന list components തയ്യാറായി കിട്ടും.",
          },
          {
            situation: "Server വലുപ്പം തിരഞ്ഞെടുത്ത് മാസംതോറും പണം കൊടുക്കണം",
            notice: "Hosting പേജ് ചോദിക്കുന്നു: 512 MB വേണോ 2 GB വേണോ?",
            think:
              "ഒരുപാട് പേർ ഉപയോഗിക്കുമ്പോൾ ഏറ്റവും കൂടിയ rss എത്രയാണ്? തിരക്കില്ലാത്ത എന്റെ ലാപ്‌ടോപ്പ് അത് പറയില്ല.",
            act: "Load test ഓടിച്ച് ഏറ്റവും കൂടിയ rss കുറിച്ചുവെക്കുക, ഏകദേശം 30% ഒഴിവ് കൂട്ടുക. Node-ന്റെ heap പരിധി container പരിധിയേക്കാൾ താഴെ വെക്കുക.",
          },
        ],
        realWorldUse:
          "Chrome: ഓരോ ടാബിനും സ്വന്തം heap ഉണ്ട്. DevTools-ലെ Memory ടാബിൽ heap snapshot എടുക്കാം. Heap-ലുള്ള എല്ലാറ്റിന്റെയും പട്ടികയാണത്. ഒന്ന് എടുക്കുക, പേജ് കുറച്ചുനേരം ഉപയോഗിക്കുക, മറ്റൊന്ന് എടുത്ത് താരതമ്യം ചെയ്യുക. എപ്പോഴും വളരുന്നത് മാത്രമാണ് സംശയിക്കേണ്ടത്.\n\nNode.js: user objects-ഉം JSON-ഉം JavaScript heap-ലാണ്. Upload ചെയ്ത ഫയലുകൾ അതിന് പുറത്ത് Buffers-ലാണ്. രണ്ടും rss-ൽ കണക്കാക്കും.\n\nDocker, Kubernetes: container-ന് ഒരു മെമ്മറി പരിധിയുണ്ട്. അത് കടന്നാൽ Linux exit code 137-ൽ ആപ്പ് നിർത്തും. അതുകൊണ്ടാണ് പരിധിയിലെത്തും മുൻപ് അറിയാൻ teams alert വെക്കുന്നത്.\n\nRedis: എല്ലാ ഡാറ്റയും RAM-ൽ വെക്കുന്നു, അതുകൊണ്ടാണ് ഇത്ര വേഗം. അതുകൊണ്ടുതന്നെ പരമാവധി വലുപ്പവും, നിറയുമ്പോൾ ഏത് നീക്കണമെന്നും നിങ്ങൾ പറഞ്ഞുകൊടുക്കണം.",
        thinkFirst: [
          {
            question: "ഓരോ request-ലും ക്ലിക്കിലും ആപ്പിൽ എന്തെങ്കിലും വലുതാകുന്നുണ്ടോ?",
            ifYes:
              "അതിന് പരമാവധി വലുപ്പം വെക്കുക, അല്ലെങ്കിൽ ആവശ്യം കഴിഞ്ഞവ നീക്കുക. മിക്ക leaks-ഉം ഇവിടെയാണ് തുടങ്ങുന്നത്.",
            ifNo: "സാധാരണ variables തനിയെ വൃത്തിയാകും. കോഡ് ലളിതമായി വെക്കുക.",
          },
          {
            question: "ഒരു ഫയലോ ഫലമോ ഏകദേശം 50 MB-യിൽ കൂടുതലാകാമോ?",
            ifYes: "എല്ലാം ഒരുമിച്ച് എടുക്കരുത്. Stream ഉപയോഗിക്കുക, അല്ലെങ്കിൽ ചെറിയ ഭാഗങ്ങളായി വായിക്കുക.",
            ifNo: "മുഴുവൻ എടുക്കാം. പക്ഷേ ഒരേസമയം ഇത് ചെയ്യുന്ന users-ന്റെ എണ്ണം കൊണ്ട് വലുപ്പം ഗുണിച്ചുനോക്കുക.",
          },
          {
            question: "തിരക്ക് കഴിഞ്ഞാൽ heapUsed തിരികെ കുറയുന്നുണ്ടോ?",
            ifYes: "നല്ലത്. കയറിയും ഇറങ്ങിയും പോകുന്ന മെമ്മറി garbage collector ജോലി ചെയ്യുന്നതിന്റെ അടയാളമാണ്.",
            ifNo: "മിക്കവാറും leak ആണ്. രണ്ട് heap snapshots താരതമ്യം ചെയ്ത് എന്താണ് വളർന്നതെന്ന് നോക്കുക.",
          },
        ],
        howItWorks: [
          "Server-ൽ ഒരു request വരുന്നു. ഒരു function തുടങ്ങുന്നു, അതിന് stack-ൽ ഒരു കുറിപ്പ് കിട്ടുന്നു.",
          "അത് database-ൽ നിന്ന് user-നെ എടുക്കുന്നു. User object heap-ലേക്ക് പോകുന്നു, കുറിപ്പിൽ അതിന്റെ address.",
          "Heap-ന് കൂടുതൽ സ്ഥലം വേണമെങ്കിൽ engine OS-നോട് ചോദിക്കും. ആദ്യം ഉപയോഗിക്കുമ്പോൾ OS യഥാർത്ഥ pages കൊടുക്കും.",
          "Function മറുപടി അയച്ച് തീരുന്നു. അതിന്റെ കുറിപ്പ് ഉടനെ നീക്കുന്നു.",
          "ഇപ്പോൾ user object-ലേക്ക് ഒന്നും ചൂണ്ടുന്നില്ല. Garbage collector പിന്നീട് അത് കണ്ടെത്തി ഒഴിവാക്കും.",
          "പക്ഷേ ആ user-നെ ഒരു global Map-ലും വെച്ചാൽ അത് പോകില്ല. എല്ലാ request-ലും അങ്ങനെ ചെയ്താൽ ആപ്പ് നിൽക്കുന്നത് വരെ മെമ്മറി കൂടും.",
        ],
        wordsToKnow: [
          {
            term: "Stack",
            plain: "ഒരു thread-ന്റെ ചെറിയ മെമ്മറി സ്ഥലം. ഓടുന്ന functions-ന്റെ local മൂല്യങ്ങൾ ഇവിടെയാണ്.",
          },
          { term: "Heap", plain: "Process-ന്റെ വലിയ മെമ്മറി സ്ഥലം. Objects ഇവിടെയാണ്." },
          {
            term: "Address",
            plain:
              "മെമ്മറിയിൽ ഒരു സാധനം എവിടെയെന്ന് പറയുന്ന സംഖ്യ. JavaScript-ൽ ഇതിനെ reference എന്ന് വിളിക്കും.",
          },
          {
            term: "Garbage collector",
            plain: "പ്രോഗ്രാമിന് ഇനി എത്താൻ കഴിയാത്ത objects ഒഴിവാക്കുന്ന, ഭാഷയുടെ ഭാഗം.",
          },
          { term: "Memory leak", plain: "ഇനി വേണ്ടാത്ത, പക്ഷേ ഒരിക്കലും ഒഴിവാകാത്ത മെമ്മറി." },
          { term: "Stack overflow", plain: "ഒരേസമയം തീരാത്ത function calls ഒരുപാടായാൽ വരുന്ന crash." },
          {
            term: "Virtual memory",
            plain: "ഓരോ ആപ്പിനും സ്വന്തം സ്വകാര്യ addresses. OS അവയെ യഥാർത്ഥ RAM-മായി ബന്ധിപ്പിക്കും.",
          },
          { term: "Memory page", plain: "ഒരേ വലുപ്പമുള്ള ഒരു മെമ്മറി കഷണം, പലപ്പോഴും 4 KB." },
          { term: "Page fault", plain: "ആപ്പ് തൊട്ട page ഇപ്പോൾ RAM-ൽ ഇല്ല, അതുകൊണ്ട് OS സഹായിക്കണം." },
          { term: "Swap", plain: "RAM-ൽ കൊള്ളാത്ത pages വെക്കുന്ന SSD-യിലെ സ്ഥലം. ഇത് പതുക്കെയാണ്." },
          { term: "RSS", plain: "Process ഇപ്പോൾ ശരിക്കും ഉപയോഗിക്കുന്ന RAM." },
        ],
        whenToUse:
          "ആപ്പ് എന്തെങ്കിലും സൂക്ഷിക്കുമ്പോൾ മെമ്മറിയെ കുറിച്ച് ചിന്തിക്കുക: cache, upload ചെയ്ത ഫയലുകൾ, നീളമുള്ള list, തുറന്ന connections.\n\nFunction-നുള്ളിലെ സാധാരണ variables-നെ കുറിച്ച് വിഷമിക്കേണ്ട. ഭാഷ അത് നോക്കിക്കോളും.\n\nആദ്യം തന്നെ garbage collector settings മാറ്റരുത്. അളന്നുനോക്കി, അറിയാതെ പിടിച്ചുവെച്ചിരിക്കുന്നത് എന്താണെന്ന് കണ്ടെത്തുക.",
        complexityOrCost:
          "Stack: ചെലവ് ഏതാണ്ട് ഇല്ല, ഉടനെ വൃത്തിയാകും.\n\nHeap: ഉപയോഗിക്കാൻ വേഗമാണ്, പക്ഷേ garbage collector പിന്നീട് ജോലി ചെയ്യണം.\n\nSwap (SSD അധിക RAM ആയി ഉപയോഗിക്കുന്നത്): RAM-നേക്കാൾ ഏകദേശം 1,000 മടങ്ങ് പതുക്കെ.",
        commonTrap:
          "Garbage collector ഉള്ള ഭാഷയിൽ memory leak വരില്ലെന്ന് കരുതുന്നത്.\n\nഒന്നും ചൂണ്ടാത്തത് മാത്രമേ അത് നീക്കൂ. ഒരിക്കലും ഒഴിക്കാത്ത global Map അതിനുള്ളിലെ എല്ലാറ്റിലേക്കും ഇപ്പോഴും ചൂണ്ടുന്നു.",
        edgeCases: [
          "സ്വയം വിളിക്കുന്നത് നിർത്താത്ത function: ഓരോ call-ഉം stack-ൽ ഒരു കുറിപ്പ് കൂട്ടും, നിറയുന്നത് വരെ. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഏകദേശം 10,000 ലളിതമായ calls കഴിഞ്ഞ് Node.js നിർത്തി. പരിഹാരം: സ്വയം വിളിക്കാതെ return ചെയ്യുന്ന ഒരു സാഹചര്യം ഉണ്ടെന്ന് ഉറപ്പാക്കുക.",
          "വളരെ ആഴമുള്ള ഡാറ്റ: ആയിരക്കണക്കിന് തട്ടുകളുള്ള ഡാറ്റയിൽ ശരിയായ recursive function പോലും പരാജയപ്പെടാം. പരിഹാരം: loop ഉപയോഗിക്കുക, ഇനി നോക്കാനുള്ളവയുടെ പട്ടിക സ്വന്തമായി സൂക്ഷിക്കുക. ആ പട്ടിക heap-ലാണ്, അവിടെ കൂടുതൽ സ്ഥലമുണ്ട്.",
          "പങ്കിട്ട object അറിയാതെ മാറ്റുന്നത്: user-നെ ഒരു function-ന് കൊടുക്കുന്നു, അത് മാറ്റുന്നു, അപ്പോൾ വിളിച്ചയാളുടെ user-ഉം മാറി. പരിഹാരം: ആദ്യം പകർപ്പ് എടുക്കുക, ഉദാഹരണത്തിന് { ...user }. ഇത് ആദ്യത്തെ തട്ട് മാത്രമേ പകർത്തൂ. ഉള്ളിലുള്ളതെല്ലാം വേണമെങ്കിൽ structuredClone(user) ഉപയോഗിക്കുക.",
          "തിരക്ക് കഴിഞ്ഞിട്ടും മെമ്മറി കുറയുന്നില്ല: അടുത്ത തിരക്കിനായി engine പലപ്പോഴും ഒഴിഞ്ഞ സ്ഥലം കുറച്ച് കൈയിൽ വെക്കും. ഇത് എപ്പോഴും leak അല്ല. പരിഹാരം: പല തിരക്കുള്ള സമയങ്ങളിൽ heapUsed നോക്കുക. ഓരോ താഴ്ന്ന നിലയും മുൻപത്തേതിനേക്കാൾ ഉയർന്നതാണെങ്കിൽ leak തിരയുക.",
          "ചെറിയ ഒരു കഷണം വലിയ ഫയലിനെ പിടിച്ചുവെക്കുന്നു: buffer.subarray(0, 10) തരുന്നത് 10 bytes ആണ്, പക്ഷേ അത് ഇപ്പോഴും 200 MB മുഴുവനിലേക്കും ചൂണ്ടുന്നു. പരിഹാരം: ചെറിയ ഭാഗം Buffer.from() കൊണ്ട് പകർത്തി വലിയത് വിട്ടുകളയുക.",
        ],
        seniorEdgeCases: [
          "പുതിയതും പഴയതുമായ objects: മിക്ക objects-ഉം ഒരു നിമിഷത്തേക്ക് മാത്രമേ വേണ്ടൂ. V8 പുതിയവയെ ചെറിയ ഒരു സ്ഥലത്ത് വെച്ച് ഇടയ്ക്കിടെ വേഗം വൃത്തിയാക്കും. ബാക്കിയാകുന്നവയെ പഴയവയുടെ സ്ഥലത്തേക്ക് മാറ്റും. അത് വൃത്തിയാക്കാൻ കൂടുതൽ ജോലി വേണം, അതുകൊണ്ട് വല്ലപ്പോഴുമേ ചെയ്യൂ.",
          "GC pauses: ചില പടികൾക്കായി garbage collector-ന് നിങ്ങളുടെ JavaScript അല്പനേരം നിർത്തേണ്ടിവരും. ഇതാണ് stop-the-world. Heap വളരെ വലുതാണെങ്കിൽ ഏറ്റവും പതുക്കെയുള്ള 1% requests (p99) കൂടുതൽ പതുക്കെയാകാം. വലിയ താൽക്കാലിക objects കുറയ്ക്കുക, വലിയ ഡാറ്റ stream ചെയ്യുക.",
          "Container-നുള്ളിലെ പരിധികൾ: --max-old-space-size JavaScript heap-ന്റെ പ്രധാന ഭാഗത്തെ മാത്രമേ പരിമിതപ്പെടുത്തൂ. Buffers, stacks, Node എന്നിവയ്ക്കും സ്ഥലം വേണം. 1 GB container ആണെങ്കിൽ ഏകദേശം 700 സുരക്ഷിതമായ തുടക്കമാണ്. പിന്നെ അളക്കുക.",
          "WeakMap: സാധാരണ Map അതിന്റെ keys-നെ പിടിച്ചുവെക്കും. WeakMap പിടിച്ചുവെക്കില്ല. ഒരു object-നൊപ്പം അധിക ഡാറ്റ ചേർക്കണം, object പോകുമ്പോൾ അതും പോകണം എന്നുള്ളപ്പോൾ ഉപയോഗിക്കുക.",
          "Fragmentation: ഒഴിഞ്ഞ മെമ്മറി പല ചെറിയ വിടവുകളായി ചിതറാം. ആകെ സ്ഥലം മതിയാകും, പക്ഷേ ഒരൊറ്റ വിടവും വേണ്ടത്ര വലുതല്ല. അതുകൊണ്ട് rss ഉയർന്നുതന്നെ നിൽക്കാം. ചില garbage collectors objects അടുപ്പിച്ചുവെച്ച് വിടവുകൾ അടയ്ക്കും.",
          "Servers-ലെ swap: database servers-ൽ പല teams-ഉം swap ഓഫ് ആക്കുകയോ ചെറുതാക്കുകയോ ചെയ്യും. 1,000 മടങ്ങ് പതുക്കെ മറുപടി തന്ന് മറ്റെല്ലാ services-നെയും കാത്തിരിപ്പിക്കുന്ന database-നേക്കാൾ, വ്യക്തമായ ഒരു crash-ഉം restart-ഉം നല്ലതാകാം.",
        ],
        interview: {
          howItIsAsked: [
            "Stack-ഉം heap-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Garbage collector ഉണ്ടായിട്ടും JavaScript-ൽ memory leak എങ്ങനെ വരും?",
            "Virtual memory എന്താണ്, അത് എന്തിന് വേണം?",
            "Page fault എന്താണ്? അത് എപ്പോഴും മോശമാണോ?",
            "നിങ്ങളുടെ Node.js service exit code 137-ൽ നിൽക്കുന്നു. എന്ത് പരിശോധിക്കും?",
            "1 GB RAM ഉള്ള server-ൽ 10 GB ഫയൽ എങ്ങനെ കൈകാര്യം ചെയ്യും?",
          ],
          qa: [
            {
              question: "Stack-ഉം heap-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
              sampleAnswer:
                "രണ്ടും RAM-ലാണ്. Stack ഒരു thread-ന്റേതാണ്. ഓടുന്ന functions-ന്റെ local മൂല്യങ്ങൾ അതിലുണ്ട്. ചെറുതാണ്, function തീരുന്ന നിമിഷം വൃത്തിയാകും.\n\nHeap process-ന്റേതാണ്. കൂടുതൽ നേരം വേണ്ടിവരാവുന്ന objects അവിടെയാണ്. JavaScript-ൽ garbage collector അത് പിന്നീട് വൃത്തിയാക്കും. തീരാത്ത calls ഒരുപാടായാൽ stack overflow. വേണ്ടാത്ത objects പിടിച്ചുവെച്ചാൽ memory leak.",
            },
            {
              question: "Garbage collector ഉള്ള ഭാഷയിൽ memory leak എങ്ങനെ ഉണ്ടാകും?",
              sampleAnswer:
                "പ്രോഗ്രാമിന് ഇനി എത്താൻ കഴിയാത്തത് മാത്രമേ garbage collector ഒഴിവാക്കൂ. എനിക്ക് ഇനി എന്ത് വേണമെന്ന് അതിന് അറിയില്ല. പരിധിയില്ലാത്ത global Map, നിർത്താത്ത timer, നീക്കാത്ത listener എന്നിവ പഴയ objects-ലേക്ക് ചൂണ്ടിക്കൊണ്ടിരിക്കും. അതുകൊണ്ട് അവ പോകില്ല.\n\nകണ്ടുപിടിക്കാൻ രണ്ട് heap snapshots താരതമ്യം ചെയ്ത് എന്താണ് വളർന്നതെന്ന് നോക്കും. ശരിയാക്കാൻ cache-ന് പരമാവധി വലുപ്പം വെക്കും, അല്ലെങ്കിൽ timer നിർത്തി listener നീക്കും.",
            },
            {
              question: "Virtual memory എന്താണ്, paging എന്താണ്?",
              sampleAnswer:
                "ഓരോ process-ഉം സ്വന്തം virtual addresses ഉപയോഗിക്കുന്നു. OS ഓരോ process-നും ഒരു page table സൂക്ഷിക്കും. CPU അത് നോക്കി RAM-ലെ യഥാർത്ഥ സ്ഥലം കണ്ടെത്തും. അതുകൊണ്ട് ഒരു ആപ്പിന് മറ്റൊന്നിന്റെ സ്വകാര്യ മെമ്മറി വായിക്കാൻ കഴിയില്ല.\n\nമെമ്മറി ഒരേ വലുപ്പമുള്ള pages ആയാണ് കൈകാര്യം ചെയ്യുന്നത്, പലപ്പോഴും 4 KB. വേണ്ട page RAM-ൽ ഇല്ലെങ്കിൽ page fault വരും, OS അത് കൊണ്ടുവരും. RAM നിറഞ്ഞ് ഇത് തുടർച്ചയായി നടന്നാൽ system swap ചെയ്ത് വളരെ പതുക്കെയാകും.",
            },
            {
              question: "നിങ്ങളുടെ Node.js container exit code 137-ൽ നിൽക്കുന്നു. എന്ത് ചെയ്യും?",
              sampleAnswer:
                "137 എന്നാൽ process-നെ പുറത്തുനിന്ന് നിർത്തി എന്നാണ്. മിക്കപ്പോഴും container മെമ്മറി പരിധി കടന്നതാണ് കാരണം. Container-ന്റെ status നോക്കി അത് ഉറപ്പാക്കും. പിന്നെ rss-ഉം heapUsed-ഉം താരതമ്യം ചെയ്യും.\n\nheapUsed വളർന്നുകൊണ്ടിരിക്കുകയാണെങ്കിൽ heap snapshots കൊണ്ട് leak തിരയും. rss കൂടുതലും heapUsed കുറവുമാണെങ്കിൽ uploads പോലുള്ള വലിയ Buffers തിരഞ്ഞ്, ആ കോഡ് streams ആക്കും. അതിനുശേഷം മാത്രമേ കൂടുതൽ മെമ്മറി കൊടുക്കുന്നത് ആലോചിക്കൂ.",
            },
          ],
        },
        fadedCode: {
          title: "React-ലെ leak നിർത്തുക",
          prompt:
            "ഈ component ഓരോ 5 സെക്കൻഡിലും വിലകൾ എടുക്കുന്നു. User പേജ് വിടുമ്പോൾ timer നിൽക്കണം. ഏത് വരിയാണ് വിട്ടുപോയത്?",
          codeBefore: `useEffect(() => {
  const timer = setInterval(loadPrices, 5000);
`,
          codeAfter: `
}, []);`,
          options: [
            {
              label: "  loadPrices = null;",
              isCorrect: false,
              feedback: "Timer ഇപ്പോഴും ഓടും, പഴയ function പിടിച്ചുവെക്കുകയും ചെയ്യും. Timer തന്നെ നിർത്തണം.",
            },
            {
              label: "  return timer;",
              isCorrect: false,
              feedback: "React ഇവിടെ ഒരു function ആണ് പ്രതീക്ഷിക്കുന്നത്. Timer നമ്പർ ഒന്നും നിർത്തില്ല.",
            },
            {
              label: "  return () => clearInterval(timer);",
              isCorrect: true,
              feedback:
                "Component പോകുമ്പോൾ React ഈ function വിളിക്കും. Timer നിൽക്കും, അതിന്റെ മെമ്മറി ഒഴിവാക്കാം.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "Folder tree മുഴുവൻ നോക്കുന്ന function പെട്ടെന്ന് പരാജയപ്പെടുന്നു: Maximum call stack size exceeded.",
            choices: ["Memory leak", "Stack overflow", "Swapping"],
            answer: "Stack overflow",
            why: "ഒന്നിനുള്ളിൽ ഒന്നായി ഒരുപാട് calls തീരാതെ കിടക്കുന്നു. ഓരോന്നിനും ചെറിയ stack-ൽ ഒരു കുറിപ്പുണ്ട്.",
          },
          {
            scenario:
              "ഒരേ തിരക്കാണെങ്കിലും server തിങ്കളാഴ്ച 150 MB, ചൊവ്വാഴ്ച 600 MB, ബുധനാഴ്ച 1.2 GB ഉപയോഗിക്കുന്നു.",
            choices: ["Memory leak", "Normal garbage collection", "Stack overflow"],
            answer: "Memory leak",
            why: "ജോലി ഒരുപോലെയാണ്, പക്ഷേ മെമ്മറി വളരുന്നു. അതായത് എന്തോ പിടിച്ചുവെച്ച് വിട്ടുകൊടുക്കുന്നില്ല.",
          },
          {
            scenario: "ഓരോ request-ലും മെമ്മറി കയറുന്നു, പിന്നെ ഇറങ്ങുന്നു. ദിവസം മുഴുവൻ ഇങ്ങനെ.",
            choices: ["Memory leak", "Swapping", "Normal garbage collection"],
            answer: "Normal garbage collection",
            why: "Objects ഉണ്ടാകുന്നു, പിന്നെ ഒഴിവാകുന്നു. ഒരേ നിലയ്ക്ക് ചുറ്റും കയറിയിറങ്ങുന്ന വര നല്ല ലക്ഷണമാണ്.",
          },
          {
            scenario: "മൂന്ന് വലിയ uploads-നിടെ exit code 137. അവസാനം കണ്ട heapUsed 90 MB മാത്രം.",
            choices: [
              "File data outside the heap",
              "A stack that is too small",
              "A full JavaScript heap",
            ],
            answer: "File data outside the heap",
            why: "Buffers heapUsed-ൽ കണക്കാക്കില്ല, പക്ഷേ container മുഴുവൻ RAM-ഉം കണക്കാക്കും.",
          },
          {
            scenario: "80 ടാബുകൾ തുറന്നപ്പോൾ ലാപ്‌ടോപ്പ് ഏതാണ്ട് നിശ്ചലമായി. SSD-ക്ക് നല്ല തിരക്ക്, CPU ശാന്തം.",
            choices: ["Stack overflow", "Swapping", "Memory leak in one function"],
            answer: "Swapping",
            why: "RAM നിറഞ്ഞു. OS pages RAM-നും SSD-ക്കും ഇടയിൽ മാറ്റിക്കൊണ്ടിരിക്കുന്നു, ആപ്പുകൾ കാത്തിരിക്കുന്നു.",
          },
          {
            scenario: "Chrome-ഉം Spotify-യും 42 എന്ന address-ൽ ഓരോന്ന് സൂക്ഷിക്കുന്നു. പരസ്പരം ഡാറ്റ കാണുന്നില്ല.",
            choices: ["Virtual memory", "Garbage collection", "A shared heap"],
            answer: "Virtual memory",
            why: "ഓരോ process-നും സ്വന്തം page table ഉണ്ട്. അതുകൊണ്ട് ഒരേ address RAM-ലെ വേറെ സ്ഥലങ്ങളിലേക്കാണ്.",
          },
        ],
        quiz: {
          question: "const a = { count: 1 }; const b = a; b.count = 2; ഇപ്പോൾ a.count എത്രയാണ്?",
          options: [
            {
              label: "1, കാരണം b വേറെ ഒരു പകർപ്പാണ്",
              isCorrect: false,
              feedback: "const b = a എന്നത് address മാത്രമേ പകർത്തൂ. Object ഇപ്പോഴും ഒന്നേയുള്ളൂ.",
            },
            {
              label: "2, കാരണം രണ്ടും ഒരേ object-ലേക്കാണ്",
              isCorrect: true,
              feedback: "ശരി. a-യിലും b-യിലും ഒരേ address ആണ്. ഒന്നിലൂടെ മാറ്റിയാൽ മറ്റേതിലും കാണാം.",
            },
            {
              label: "Error, കാരണം a ഒരു const ആണ്",
              isCorrect: false,
              feedback: "const എന്നാൽ a-ക്ക് പുതിയ മൂല്യം കൊടുക്കാൻ കഴിയില്ല എന്നാണ്. Object-നെ മാറ്റാം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Where your data lives, in 68 seconds",
    goal: "See the stack, the heap, the cleaner and the private map of each app, and what goes wrong when memory runs out.",
    durationSeconds: 68,
    steps: [
      {
        sceneId: "memory-stack-heap-intro",
        label: "1 · Stack & heap",
        badge: "Where do your variables go?",
        caption:
          "The number 25 is in the function's note on the stack. The user object is on the heap. The note keeps only its address: number 12.",
        mlCaption:
          "25 എന്ന സംഖ്യ stack-ലെ function-ന്റെ കുറിപ്പിലാണ്. User object heap-ലാണ്. കുറിപ്പിൽ അതിന്റെ address മാത്രം: നമ്പർ 12.",
        durationMs: 10000,
        predict: {
          prompt: "Next, the function ends. What disappears at once?",
          options: [
            {
              label: "Its note on the stack",
              isCorrect: true,
              feedback: "The note is removed the moment the function ends. No cleaner is needed.",
            },
            {
              label: "The object on the heap",
              isCorrect: false,
              feedback: "The object stays for now. Press Next to see what happens.",
            },
          ],
        },
      },
      {
        sceneId: "memory-function-returns",
        label: "2 · Function ends",
        badge: "What happens when a function ends?",
        caption:
          "The note disappears at once. The object is still on the heap, but now nothing points to it. Someone has to clean it up.",
        mlCaption:
          "കുറിപ്പ് ഉടനെ പോകും. Object ഇപ്പോഴും heap-ൽ ഉണ്ട്, പക്ഷേ ഇനി ഒന്നും അതിലേക്ക് ചൂണ്ടുന്നില്ല. ആരെങ്കിലും അത് വൃത്തിയാക്കണം.",
        durationMs: 9000,
      },
      {
        sceneId: "memory-gc-sweep",
        label: "3 · Cleaner",
        badge: "What does the garbage collector remove?",
        caption:
          "The garbage collector follows the arrows. What it reaches, it keeps, even a cache you forgot. What it cannot reach, it removes.",
        mlCaption:
          "Garbage collector അമ്പുകൾ പിന്തുടരും. എത്താൻ കഴിയുന്നത് സൂക്ഷിക്കും, നിങ്ങൾ മറന്നുപോയ cache പോലും. എത്താൻ കഴിയാത്തത് നീക്കും.",
        durationMs: 10000,
      },
      {
        sceneId: "memory-virtual-map",
        label: "4 · Private map",
        badge: "Why can't Spotify read Chrome's memory?",
        caption:
          "Both apps use address 42. The OS keeps a separate map for each app, so each 42 leads to a different place in real RAM.",
        mlCaption:
          "രണ്ട് ആപ്പുകളും 42 എന്ന address ഉപയോഗിക്കുന്നു. OS ഓരോ ആപ്പിനും വേറെ map സൂക്ഷിക്കുന്നു. അതുകൊണ്ട് ഓരോ 42-ഉം RAM-ലെ വേറെ സ്ഥലത്തേക്കാണ്.",
        durationMs: 10000,
      },
      {
        sceneId: "memory-paging",
        label: "5 · RAM is full",
        badge: "What if the data does not fit in RAM?",
        caption:
          "The OS moves a page that was not used lately to the SSD, and brings in the one the app needs. The app must wait.",
        mlCaption:
          "അടുത്തിടെ ഉപയോഗിക്കാത്ത ഒരു page OS SSD-യിലേക്ക് മാറ്റും. ആപ്പിന് വേണ്ടത് RAM-ലേക്ക് കൊണ്ടുവരും. ആപ്പ് കാത്തിരിക്കണം.",
        durationMs: 10000,
        predict: {
          prompt: "A global cache gets one more item with every request. How will the app fail?",
          options: [
            {
              label: "At once, with an error",
              isCorrect: false,
              feedback: "One small item is no problem. The trouble comes later. Press Next.",
            },
            {
              label: "Slowly, after hours or days",
              isCorrect: true,
              feedback: "Each item is small, so nobody notices until memory is full.",
            },
          ],
        },
      },
      {
        sceneId: "memory-overflow-vs-leak",
        label: "6 · Two crashes",
        badge: "Which crash is fast, and which is slow?",
        caption:
          "A function that keeps calling itself fills the small stack in milliseconds. A forgotten cache fills the big heap slowly, over hours or days.",
        mlCaption:
          "സ്വയം വിളിച്ചുകൊണ്ടിരിക്കുന്ന function ചെറിയ stack milliseconds-ൽ നിറയ്ക്കും. മറന്നുപോയ cache വലിയ heap പതുക്കെ, മണിക്കൂറുകളോ ദിവസങ്ങളോ കൊണ്ട് നിറയ്ക്കും.",
        durationMs: 9000,
      },
      {
        sceneId: "memory-real-app",
        label: "7 · Real app",
        badge: "Which number should you watch?",
        caption:
          "heapUsed shows only JavaScript objects. An uploaded file is outside it. The container counts everything, so watch rss.",
        mlCaption:
          "heapUsed കാണിക്കുന്നത് JavaScript objects മാത്രം. Upload ചെയ്ത ഫയൽ അതിന് പുറത്താണ്. Container എല്ലാം കണക്കാക്കും, അതുകൊണ്ട് rss നോക്കുക.",
        durationMs: 10000,
      },
    ],
  },
};
