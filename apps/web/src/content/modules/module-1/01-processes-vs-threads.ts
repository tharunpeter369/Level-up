import type { StudyCard } from "@skillforge/shared";

export const PROCESSES_VS_THREADS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "processes-vs-threads-context-switching-cpu-scheduling-basics",
  title: "Processes vs threads",
  category: "Type: How your computer runs programs",
  oneLiner:
    "A process is a running app with its own private memory. A thread is one line of work inside it. The operating system (OS) keeps moving threads on and off the CPU cores, so quickly that everything seems to run at once.",
  analogy:
    "Think of a restaurant building with many locked kitchens. A chef can follow only one recipe card at a time.\n\nWhen the manager says switch, the chef bookmarks the current step, puts the card down and picks up another card.\n\nSwitching cards in the same kitchen is quick. Walking to a different kitchen is slower, because the chef must find where everything is kept there.",
  whenToUse:
    "Processes: when one crash must not hurt the rest, or data must stay private. Examples: browser tabs, separate services.\n\nThreads: when workers need the same big data quickly. Examples: games, video, image work.\n\nNeither: when the work is mostly waiting. Do not create one thread per user. Use an event loop.",
  complexityOrCost:
    "Switching threads in one process is cheaper. Switching to another process costs more, because the memory map changes too.\n\nEvery thread also needs memory for its own stack.",
  commonTrap:
    "Thinking that more threads always means more speed.\n\nWith 4 cores, only 4 threads can run at the same moment. For heavy calculation, 1,000 threads just add queueing and switching.",
  guide: {
    whatIsIt:
      "You double-click Chrome. Until now, the app was only a file on your SSD. The OS copies what it needs into RAM and gives it a private area there. That running copy is a process.\n\nA process cannot do anything by itself. It needs at least one thread: a list of steps for a CPU core to follow. The first one is called the main thread.\n\nA process can start more threads. They sit side by side in the same process, never inside each other. They share its memory (the heap), and each has its own small stack.\n\nSo the process holds things, the thread is the work to do, and the CPU core does that work.",
    whyItMatters:
      "Why separate processes? Safety. Without walls, one buggy app could read your bank password or damage every other app. With walls, it mostly hurts only itself.\n\nWhy several threads? So one app can do two jobs at once. One thread saves your file while another keeps the buttons working.\n\nWhy switching? A laptop may have 8 cores but hundreds of threads, so they must take turns.\n\nThis matters in your own code. A bad choice can crash the whole app, fill the RAM, or waste time on switching.",
    analogyTable: {
      columns: ["In the restaurant", "In the computer", "What it does"],
      rows: [
        ["Back warehouse", "SSD", "Keeps apps and files safe, even with the power off"],
        [
          "All the counter space",
          "RAM",
          "Holds everything that is open now. It only stores; it never calculates",
        ],
        ["Chef", "CPU core", "Does the actual work, one step at a time. 4 cores = 4 chefs"],
        ["One locked kitchen", "Process", "One running app with its private part of RAM"],
        [
          "Recipe card with a bookmark",
          "Thread",
          "One list of steps, and the place reached so far",
        ],
        ["Shared counter in that kitchen", "Heap", "Data that every thread in the process can use"],
        [
          "Notes on the back of the card",
          "Stack",
          "Small private notes of one thread: the function it is in and its local variables",
        ],
        [
          "Building manager",
          "Operating system",
          "Puts up the walls and decides which card each chef works on next",
        ],
      ],
    },
    sections: [
      {
        heading: "See a real process and its threads",
        body: "This is a very small Node.js app. Run it, then look at it from a second terminal.",
        code: {
          language: "js",
          title: "app.mjs",
          code: `// Start it with: node app.mjs
console.log("My process ID is", process.pid);
setInterval(() => {}, 1000); // keeps the app running so you can look at it

// In a second terminal, use the number it printed instead of 12345:
//   Mac:    ps -M 12345
//   Linux:  ps -T -p 12345`,
        },
        points: [
          "You started one process. The process ID (PID) is its roll number in the OS.",
          "Each line in the result is one thread. Node 24 on a Mac showed 7. Your number may differ.",
          "Only the main thread runs your JavaScript. The others are Node's own helpers, for jobs such as cleaning up memory.",
          "No terminal? On a Mac, open Activity Monitor and look at the Threads column.",
        ],
      },
      {
        heading: "Process vs thread, side by side",
        body: "Almost every difference comes from one fact: processes have separate memory, and threads in one process share it.\n\nJavaScript has a special rule. A worker thread in Node.js lives in the same process but gets its own JavaScript heap, so a normal object you send to it is copied. To truly share memory, you use a SharedArrayBuffer.",
        table: {
          columns: ["Question", "Process", "Thread"],
          rows: [
            ["Whose memory?", "Its own, private", "Shared with the other threads in its process"],
            ["What is private to it?", "All its memory", "Its stack and its bookmark"],
            [
              "Cost to start",
              "Higher: needs a new memory area",
              "Lower: the memory is already there",
            ],
            [
              "How does it talk to another?",
              "Sends a message through the OS",
              "Reads the same memory directly",
            ],
            [
              "What if its memory breaks?",
              "Other processes keep running",
              "The whole process stops, with all its threads",
            ],
            ["Choose it for", "Safety and separation", "Fast sharing of the same data"],
          ],
        },
      },
      {
        heading: "Context switching: how one core handles many threads",
        body: "A core runs one thread at a time. To run another, it must first put the current one away safely. That is a context switch.\n\nInside each core are a few tiny, very fast slots called registers. They hold the values in use right now. One of them, the program counter, is the bookmark: it says which step comes next.\n\nOne switch takes roughly a few microseconds (millionths of a second). That is tiny, but your code makes no progress during it. Too many switches add up.",
        numbered: true,
        points: [
          "Pause thread A at its current step.",
          "Save A's registers, including its bookmark, in RAM.",
          "Load B's registers and bookmark from RAM.",
          "Continue B from exactly where it stopped last time. B does not notice the gap.",
        ],
        table: {
          columns: [
            "What changes?",
            "Next thread is in the same process",
            "It is in another process",
          ],
          rows: [
            ["Registers and bookmark", "Swapped", "Swapped"],
            ["Memory map (page table)", "Stays the same", "Swapped too"],
            ["Data kept close to the core (cache)", "Often still useful", "Mostly not useful now"],
            ["Result", "Quicker", "Slower"],
          ],
        },
      },
      {
        heading: "CPU scheduling: who runs next?",
        body: "The scheduler is the part of the OS that picks the next thread for each core. To do that, it keeps track of what state each thread is in.\n\nYou decide how many threads your app creates. The OS decides when each one runs. The number of cores decides how many can run at the same moment.",
        table: {
          columns: ["State", "Meaning", "In the restaurant"],
          rows: [
            ["Running", "A core is working on it now", "A chef is cooking from this card"],
            ["Ready", "It could run, but the cores are busy", "The card is in the queue"],
            [
              "Waiting",
              "It needs something first, such as a database reply. It uses no core",
              "The dish is in the oven, so the chef takes another card",
            ],
          ],
        },
        points: [
          "Taking turns: a thread gets a short turn called a time slice, often a few milliseconds. Then the OS can take the core back. That is called preemption.",
          "Leaving early: a thread that must wait for a file, the network or a timer gives up its core at once.",
          "Fairness: a thread that has had less CPU time is picked sooner, so nobody is forgotten.",
          "Priority: urgent work, such as playing sound, can go before less urgent work.",
          "Concurrency: many tasks make progress by taking turns. This works even with 1 core.",
          "Parallelism: tasks run at the very same moment. This needs 2 or more cores.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "If one worker crashes, must the others keep running?",
        ifYes: "Use separate processes. The walls between them contain the damage.",
        ifNo: "Threads in one process are lighter and share data more easily.",
      },
      {
        question: "Is the work mostly heavy calculation, such as resizing images?",
        ifYes: "Use a small pool of workers, about one per CPU core.",
        ifNo: "It is probably waiting for a database or the network. Use async code and an event loop.",
      },
      {
        question: "Must the workers keep changing the same data in memory?",
        ifYes:
          "Use threads, and protect each change with a lock so only one thread edits at a time.",
        ifNo: "Keep them separate and let them send messages. Then they cannot damage each other's data.",
      },
    ],
    howItWorks: [
      "You open an app. The OS creates a process: a private area in RAM and a process ID.",
      "The OS creates the main thread inside it and marks it Ready.",
      "The scheduler gives the thread a free core. Now it is Running.",
      "The thread asks the database for data, so it becomes Waiting. The core switches to another thread.",
      "The reply arrives. The thread becomes Ready, gets a core again and continues from its bookmark.",
      "The app ends. The OS takes back its memory, and the process that started it reads its final result.",
    ],
    wordsToKnow: [
      {
        term: "Processor vs process",
        plain: "The processor (CPU) is a chip you can touch. A process is a running app.",
      },
      { term: "Process", plain: "A running app with its own private memory." },
      {
        term: "Thread",
        plain: "One line of work inside a process. It shares memory with the other threads there.",
      },
      {
        term: "Context switch",
        plain: "Saving one thread's place and loading another's, so a core can change jobs.",
      },
      { term: "Scheduler", plain: "The part of the OS that picks which thread runs next." },
      { term: "Time slice", plain: "The short turn a thread gets on a core." },
      {
        term: "Preemption",
        plain: "The OS takes the core back before the thread has finished its work.",
      },
      { term: "Concurrency", plain: "Many tasks make progress by taking turns." },
      { term: "Parallelism", plain: "Many tasks run at the same moment, on different cores." },
    ],
    realWork: [
      {
        situation: "Your Node.js server has 8 cores, but only one is busy",
        notice:
          "Under heavy traffic the API gets slow. The monitoring shows one core at 100% and the others almost idle.",
        think:
          "One Node process runs my JavaScript on one main thread. It cannot use the other cores by itself.",
        act: "Run several Node processes, about one per core, and spread the requests between them. Most hosting platforms call this setting the number of instances.",
      },
      {
        situation: "Users upload photos, and you must create small versions",
        notice: "While one photo is resized, everybody's requests are slow.",
        think:
          "This is calculation, not waiting. It needs a core, and it must not be the core of my main thread.",
        act: "Use a small pool of worker threads, or send the job to a separate worker service through a queue.",
      },
      {
        situation: "One bad request takes the whole product down",
        notice: "A strange PDF crashes the converter, and login and payments stop with it.",
        think: "Everything runs in one process, so one crash ends everything.",
        act: "Run the risky part in its own process or container, and restart it automatically. The rest keeps working.",
      },
      {
        situation: "The database says: too many connections",
        notice: "It began after you started more servers.",
        think:
          "Postgres uses one process per connection. 20 servers with 20 connections each are 400 processes.",
        act: "Give each server a small pool, and add up the total. If you need more, put a connection pooler such as PgBouncer in between.",
      },
      {
        situation: "Your web page freezes while it works through a big file",
        notice:
          "The user cannot click or type, and the browser says that the page does not respond.",
        think: "The main thread of the tab does the calculation, so it has no time for clicks.",
        act: "Move the calculation to a Web Worker. The page stays usable, and you can show the progress.",
      },
      {
        situation: "You upgrade to a server with more cores, and nothing gets faster",
        notice: "The bill doubles, but the pages load just as slowly.",
        think: "Were the cores busy before? If not, the app was waiting for something else.",
        act: "First look at CPU use. If it is low, search for slow queries or slow outside APIs. Buy cores only when they are really full.",
      },
    ],
    realWorldUse:
      "Chrome uses both. Each website usually gets its own process. If a YouTube tab crashes, your bank tab keeps running, and YouTube cannot read the bank tab's memory.\n\nInside one tab, several threads share the work. The main thread runs JavaScript and handles clicks. The compositor thread keeps scrolling smooth. That is why a page can sometimes still scroll while its JavaScript is busy.\n\nYour Node.js app is one process, and its main thread runs your JavaScript. While one request waits for Postgres, it serves other users. A small pool of 4 helper threads, from a library called libuv, handles slow file and crypto work.\n\nPostgres starts a separate process for each connection. That is safe but heavy, so real apps keep a small set of connections open and reuse them.",
    edgeCases: [
      "One thread per user: 10,000 users would mean 10,000 threads. Each one sets aside stack space, and the scheduler has to manage them all. Fix: use async code when the work is mostly waiting.",
      "More busy threads than cores: 500 heavy jobs on 4 cores keep interrupting each other. When switching eats most of the time, it is called thrashing. Fix: run about one job per core and keep the rest in a queue.",
      "A crash in one thread: if C or C++ code touches memory it must not, the whole process stops, because the threads share that memory. An ordinary JavaScript error in a Node.js worker is softer. It stops only that worker, as long as you listen for the worker's error event. If nobody listens, the whole app exits.",
      "Counting cores: do not write a fixed number such as 8 in your code, because every machine is different. In Node.js, ask os.availableParallelism(). In a container, also check the CPU limit it was given.",
      "Waiting is not working: a thread that waits for the database uses almost no CPU. If your API is slow but CPU use is low, more cores will probably not help. Look at what it is waiting for.",
    ],
    seniorEdgeCases: [
      "Why a process switch costs more: each process has its own page table, the map from its addresses to real RAM. The core remembers recent lookups in a small store called the TLB. After a switch to another process, those lookups no longer apply, so the first memory reads are slower. Modern CPUs label the lookups by process to reduce this cost.",
      "Hardware threads: a chip sold as 8 cores / 16 threads lets each core hold two threads at once. The two share the parts of one core, so this is not as fast as 16 real cores.",
      "Stack size: a thread often reserves 1 to 8 MB of addresses for its stack. Real RAM is used only for the part it touches, so 1,000 threads do not instantly fill 8 GB.",
      "Cloning a process: fork makes a copy of a process. At first both copies share the same RAM. A piece is copied only when one of them changes it, which is called copy-on-write. If a lot changes, RAM use can jump. Redis can show this while saving in the background.",
      "Zombie process: it has finished, but its parent has not read its result with wait(). It uses no CPU and almost no memory, but it keeps its PID. Too many zombies can use up all the PIDs.",
      "Orphan process: it is still running, but its parent has ended. The OS gives it a new parent, usually PID 1, which reads its result when it finishes.",
      "Starvation: if urgent threads never stop, a low-priority thread may never get a turn. Many schedulers slowly raise the priority of a thread that has waited too long.",
    ],
    codeExample: {
      language: "js",
      title: "pool.mjs: create the workers once, then reuse them",
      code: `import { Worker } from "node:worker_threads";
import os from "node:os";

// Leave 1 core free for the main thread
const POOL_SIZE = Math.max(1, os.availableParallelism() - 1);
const queue = []; // jobs waiting for a free worker
const idle = []; // workers with nothing to do

// Create the workers ONCE, when the app starts
for (let i = 0; i < POOL_SIZE; i++) {
  const worker = new Worker(new URL("./resize.mjs", import.meta.url));
  worker.on("message", (result) => {
    worker.finish(result); // give the answer to whoever asked
    idle.push(worker); // this worker is free again
    startNext();
  });
  idle.push(worker);
}

function startNext() {
  if (queue.length === 0 || idle.length === 0) return;
  const worker = idle.pop();
  const job = queue.shift();
  worker.finish = job.resolve;
  worker.postMessage(job.data);
}

// 1,000 calls to run() still use only POOL_SIZE workers
export function run(data) {
  return new Promise((resolve) => {
    queue.push({ data, resolve });
    startNext();
  });
}

// resize.mjs listens with parentPort.on("message") and posts back a result.
// A real app must also handle a worker that fails.`,
    },
    fadedCode: {
      title: "Choose the pool size",
      prompt:
        "You resize many images, which is heavy CPU work. How many workers should you create?",
      codeBefore: `import os from "node:os";

`,
      codeAfter: `
// Create this many workers once, then reuse them from a queue`,
      options: [
        {
          label: "const POOL_SIZE = images.length;",
          isCorrect: false,
          feedback:
            "10,000 images would create 10,000 workers. They would fill the RAM and fight over a few cores.",
        },
        {
          label: "const POOL_SIZE = os.availableParallelism();",
          isCorrect: true,
          feedback:
            "About one busy worker per core. Every core has work, and there is little extra switching.",
        },
        {
          label: "const POOL_SIZE = 1000;",
          isCorrect: false,
          feedback:
            "On 8 cores, only 8 workers can run at one moment. The other 992 just wait and cause switching.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A bug in one browser tab must not crash the other tabs or let it read their passwords.",
        choices: ["Threads in one process", "Separate processes", "An event loop"],
        answer: "Separate processes",
        why: "Each process has private memory, so the damage stays in one tab.",
      },
      {
        scenario:
          "A thread asked Postgres for data. The reply has not arrived yet. What state is the thread in?",
        choices: ["Running", "Ready", "Waiting"],
        answer: "Waiting",
        why: "It cannot continue without the reply, so it uses no core. Ready would mean that only a free core is missing.",
      },
      {
        scenario: "A game updates movement and sound while using the same 2 GB map in memory.",
        choices: ["Threads that share memory", "Separate processes", "One process per frame"],
        answer: "Threads that share memory",
        why: "All threads can read the one map, so nobody copies 2 GB. Changes to shared data still need a lock.",
      },
      {
        scenario: "An old computer has 1 core, yet music plays while you type. What is this?",
        choices: ["Parallelism", "Concurrency", "A zombie process"],
        answer: "Concurrency",
        why: "One core runs one thread at a time. The tasks take very fast turns, so they only seem to run together.",
      },
      {
        scenario:
          "A thread is in the middle of a long calculation. The OS stops it and runs another thread. What happened?",
        choices: ["The thread crashed", "The thread finished", "Its time slice ended"],
        answer: "Its time slice ended",
        why: "The OS took the core back so others get a turn. The thread is Ready and will continue later.",
      },
      {
        scenario: "A Node.js API has 10,000 users, and it mostly waits for the database.",
        choices: ["One thread per user", "An event loop", "One process per user"],
        answer: "An event loop",
        why: "Waiting needs no core. One thread can start many requests and handle each reply when it arrives.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between a process and a thread?",
        "What happens during a context switch?",
        "Why is switching processes slower than switching threads?",
        "How does the OS decide which thread runs next?",
        "What is the difference between concurrency and parallelism?",
        "What happens if you create one thread per request?",
      ],
      qa: [
        {
          question: "What is the difference between a process and a thread?",
          sampleAnswer:
            "A process is a running program with its own private memory. A thread is a line of work inside a process. Threads in one process share the heap, but each has its own stack and registers.\n\nSo processes are safer, because a crash usually stays inside one of them. Threads are lighter and share data faster, but they need care when they change the same data. Chrome uses both: separate processes for sites, and several threads inside each one.",
        },
        {
          question: "What happens during a context switch, and why does it cost time?",
          sampleAnswer:
            "The OS pauses the running thread, saves its registers and program counter, loads those of the next thread, and continues there.\n\nIf the next thread is in another process, the memory map changes too. The direct cost is a few microseconds. There is also a hidden cost: the CPU cache is full of the old thread's data, so the new one starts slowly.",
        },
        {
          question: "How does the OS decide which thread runs next?",
          sampleAnswer:
            "The scheduler looks at the threads that are ready and picks one for each free core. It considers fairness, meaning how much CPU time each has had, and priority.\n\nA thread runs until its time slice ends, it has to wait for something, or a more urgent thread needs the core. Because the OS can take the core back, one busy thread cannot freeze the whole machine.",
        },
        {
          question: "You have 4 cores and a Node.js API. How do you use all 4?",
          sampleAnswer:
            "One Node process runs my JavaScript on one main thread, so it can keep only about one core busy with JavaScript. I would run around 4 Node processes and spread the requests between them, with a load balancer or Node's cluster module. If one crashes, the others keep serving.\n\nFor a heavy job, such as resizing images, I would use a small pool of worker threads so the main thread stays free.",
        },
      ],
    },
    quiz: {
      question:
        "A core switches from thread A to thread B. What must be saved so A can continue later?",
      options: [
        {
          label: "A copy of all the data in A's heap",
          isCorrect: false,
          feedback: "That data simply stays in RAM. Copying it on every switch would be very slow.",
        },
        {
          label: "A's registers, including its bookmark",
          isCorrect: true,
          feedback:
            "The registers hold the values in use, and the program counter says which step comes next. That is enough to continue.",
        },
        {
          label: "Nothing. A starts again from the beginning",
          isCorrect: false,
          feedback:
            "Then no long job would ever finish. A continues from the exact step where it stopped.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: കമ്പ്യൂട്ടർ എങ്ങനെ പ്രോഗ്രാമുകൾ ഓടിക്കുന്നു",
        oneLiner:
          "സ്വന്തമായി സ്വകാര്യ മെമ്മറിയുള്ള, ഓടിക്കൊണ്ടിരിക്കുന്ന ഒരു ആപ്പാണ് process. അതിനുള്ളിലെ ഒരു ജോലിയുടെ വഴിയാണ് thread. OS ഈ threads-നെ CPU cores-ൽ വളരെ വേഗം മാറിമാറി ഓടിക്കുന്നു. അതുകൊണ്ട് എല്ലാം ഒരുമിച്ച് ഓടുന്നതായി നമുക്ക് തോന്നും.",
        whatIsIt:
          "നിങ്ങൾ Chrome തുറക്കുന്നു. അതുവരെ ആ ആപ്പ് SSD-യിലെ ഒരു ഫയൽ മാത്രമായിരുന്നു. OS ആവശ്യമുള്ള ഭാഗങ്ങൾ RAM-ലേക്ക് പകർത്തി, അതിന് അവിടെ ഒരു സ്വകാര്യ സ്ഥലം കൊടുക്കുന്നു. അങ്ങനെ ഓടുന്ന ആ പകർപ്പാണ് process.\n\nProcess-ന് തനിയെ ഒന്നും ചെയ്യാൻ കഴിയില്ല. അതിന് ഒരു thread എങ്കിലും വേണം. CPU core ഓരോന്നായി ചെയ്യേണ്ട പടികളുടെ പട്ടികയാണ് thread. ആദ്യത്തേതിനെ main thread എന്ന് വിളിക്കും.\n\nഒരു process-ന് കൂടുതൽ threads തുടങ്ങാം. അവ ഒരേ process-ൽ അടുത്തടുത്താണ്, ഒന്നിനുള്ളിൽ മറ്റൊന്നല്ല. അവ മെമ്മറി (heap) പങ്കിടും. ഓരോന്നിനും സ്വന്തമായി ചെറിയ stack ഉണ്ട്.\n\nചുരുക്കത്തിൽ: process സാധനങ്ങൾ സൂക്ഷിക്കുന്നു, thread ചെയ്യാനുള്ള ജോലിയാണ്, ആ ജോലി ചെയ്യുന്നത് CPU core ആണ്.",
        whyItMatters:
          "എന്തിനാണ് വേറെ വേറെ processes? സുരക്ഷയ്ക്ക്. മതിലുകൾ ഇല്ലെങ്കിൽ തകരാറുള്ള ഒരു ആപ്പിന് നിങ്ങളുടെ ബാങ്ക് പാസ്‌വേഡ് വായിക്കാനോ മറ്റ് ആപ്പുകളെ കേടാക്കാനോ കഴിയും.\n\nഎന്തിനാണ് പല threads? ഒരു ആപ്പിന് ഒരേസമയം രണ്ട് ജോലി ചെയ്യാൻ. ഒരു thread ഫയൽ save ചെയ്യുമ്പോൾ മറ്റൊന്ന് ബട്ടണുകൾ പ്രവർത്തിപ്പിക്കും.\n\nഎന്തിനാണ് മാറിമാറി ഓടുന്നത്? ലാപ്‌ടോപ്പിൽ 8 cores ഉണ്ടാകാം, പക്ഷേ threads നൂറുകണക്കിനാണ്. അതുകൊണ്ട് അവ ഊഴമെടുക്കണം.\n\nനിങ്ങളുടെ കോഡിലും ഇത് പ്രധാനമാണ്. തെറ്റായ രീതി തിരഞ്ഞെടുത്താൽ ആപ്പ് മുഴുവൻ crash ആകാം, RAM നിറയാം, അല്ലെങ്കിൽ മാറിമാറി ഓടാൻ മാത്രം സമയം പോകാം.",
        analogy:
          "പൂട്ടിയ പല അടുക്കളകളുള്ള ഒരു റെസ്റ്റോറന്റ് കെട്ടിടം ഓർക്കുക. ഒരു ഷെഫിന് ഒരു സമയം ഒരു recipe card മാത്രമേ നോക്കി ചെയ്യാൻ കഴിയൂ.\n\nമാനേജർ മാറാൻ പറയുമ്പോൾ ഷെഫ് എത്തിയ സ്ഥലത്ത് അടയാളം വെച്ച്, ആ card മാറ്റിവെച്ച് അടുത്തത് എടുക്കും.\n\nഒരേ അടുക്കളയിൽ card മാറ്റാൻ എളുപ്പമാണ്. വേറെ അടുക്കളയിലേക്ക് പോകാൻ കൂടുതൽ സമയം വേണം, കാരണം അവിടെ ഓരോന്നും എവിടെയാണെന്ന് കണ്ടുപിടിക്കണം.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["പുറകിലെ ഗോഡൗൺ", "SSD", "കറന്റ് പോയാലും ആപ്പുകളും ഫയലുകളും സൂക്ഷിക്കുന്നു"],
            [
              "മൊത്തം counter സ്ഥലം",
              "RAM",
              "ഇപ്പോൾ തുറന്നിരിക്കുന്നതെല്ലാം ഇവിടെയാണ്. സൂക്ഷിക്കും, പക്ഷേ കണക്കുകൂട്ടില്ല",
            ],
            ["ഷെഫ്", "CPU core", "യഥാർത്ഥ ജോലി ഓരോ പടിയായി ചെയ്യുന്നു. 4 cores = 4 ഷെഫുമാർ"],
            ["പൂട്ടിയ ഒരു അടുക്കള", "Process", "സ്വകാര്യ RAM ഭാഗമുള്ള, ഓടുന്ന ഒരു ആപ്പ്"],
            ["അടയാളം വെച്ച recipe card", "Thread", "ചെയ്യേണ്ട പടികളും ഇതുവരെ എത്തിയ സ്ഥലവും"],
            ["ആ അടുക്കളയിലെ പൊതു counter", "Heap", "ആ process-ലെ എല്ലാ threads-നും ഉപയോഗിക്കാവുന്ന ഡാറ്റ"],
            [
              "Card-ന്റെ പിന്നിലെ കുറിപ്പുകൾ",
              "Stack",
              "ഒരു thread-ന്റെ മാത്രം ചെറിയ കുറിപ്പുകൾ: ഏത് function-ലാണ്, അതിലെ local variables",
            ],
            [
              "കെട്ടിടത്തിന്റെ മാനേജർ",
              "Operating system",
              "മതിലുകൾ പണിയുന്നു, ഓരോ ഷെഫും അടുത്തതായി ഏത് card എടുക്കണമെന്ന് തീരുമാനിക്കുന്നു",
            ],
          ],
        },
        sections: [
          {
            heading: "ഒരു യഥാർത്ഥ process-ഉം അതിന്റെ threads-ഉം കാണാം",
            body: "ഇത് വളരെ ചെറിയ ഒരു Node.js ആപ്പാണ്. ഇത് ഓടിച്ച ശേഷം രണ്ടാമതൊരു terminal തുറന്ന് അതിനെ നോക്കുക.",
            code: {
              language: "js",
              title: "app.mjs",
              code: `// Start it with: node app.mjs
console.log("My process ID is", process.pid);
setInterval(() => {}, 1000); // keeps the app running so you can look at it

// In a second terminal, use the number it printed instead of 12345:
//   Mac:    ps -M 12345
//   Linux:  ps -T -p 12345`,
            },
            points: [
              "നിങ്ങൾ ഒരു process തുടങ്ങി. OS അതിന് കൊടുക്കുന്ന roll number ആണ് process ID (PID).",
              "ഫലത്തിലെ ഓരോ വരിയും ഒരു thread ആണ്. Mac-ൽ Node 24 കാണിച്ചത് 7 ആണ്. നിങ്ങളുടേത് വ്യത്യാസപ്പെടാം.",
              "നിങ്ങളുടെ JavaScript ഓടിക്കുന്നത് main thread മാത്രമാണ്. ബാക്കിയുള്ളവ മെമ്മറി വൃത്തിയാക്കുന്നത് പോലുള്ള ജോലികൾക്ക് Node തന്നെ ഉണ്ടാക്കുന്ന സഹായികളാണ്.",
              "Terminal ഇല്ലേ? Mac-ൽ Activity Monitor തുറന്ന് Threads എന്ന കോളം നോക്കുക.",
            ],
          },
          {
            heading: "Process-ഉം thread-ഉം: വ്യത്യാസങ്ങൾ",
            body: "മിക്ക വ്യത്യാസങ്ങൾക്കും കാരണം ഒന്നാണ്: processes-ന് വേറെ വേറെ മെമ്മറിയാണ്, ഒരേ process-ലെ threads മെമ്മറി പങ്കിടുന്നു.\n\nJavaScript-ൽ ഒരു പ്രത്യേക കാര്യമുണ്ട്. Node.js-ലെ worker thread അതേ process-ൽ തന്നെയാണ്, പക്ഷേ അതിന് സ്വന്തം JavaScript heap ഉണ്ട്. അതുകൊണ്ട് നിങ്ങൾ അയക്കുന്ന സാധാരണ object-ന്റെ ഒരു പകർപ്പാണ് അതിന് കിട്ടുന്നത്. മെമ്മറി ശരിക്കും പങ്കിടാൻ SharedArrayBuffer ഉപയോഗിക്കണം.",
            table: {
              columns: ["ചോദ്യം", "Process", "Thread"],
              rows: [
                ["മെമ്മറി ആരുടേത്?", "സ്വന്തം, സ്വകാര്യം", "അതേ process-ലെ മറ്റ് threads-മായി പങ്കിടുന്നു"],
                [
                  "സ്വന്തമായി എന്തുണ്ട്?",
                  "അതിന്റെ മുഴുവൻ മെമ്മറിയും",
                  "സ്വന്തം stack-ഉം എത്തിയ സ്ഥലത്തിന്റെ അടയാളവും",
                ],
                ["തുടങ്ങാനുള്ള ചെലവ്", "കൂടുതൽ: പുതിയ മെമ്മറി സ്ഥലം വേണം", "കുറവ്: മെമ്മറി അവിടെത്തന്നെ ഉണ്ട്"],
                ["മറ്റൊന്നുമായി സംസാരിക്കാൻ", "OS വഴി സന്ദേശം അയക്കണം", "ഒരേ മെമ്മറി നേരിട്ട് വായിക്കാം"],
                [
                  "മെമ്മറിയിൽ ഗുരുതര പിഴവ് വന്നാൽ?",
                  "മറ്റ് processes തുടർന്നും ഓടും",
                  "ആ process-ഉം അതിലെ എല്ലാ threads-ഉം നിൽക്കും",
                ],
                ["എപ്പോൾ തിരഞ്ഞെടുക്കണം", "സുരക്ഷയും വേർതിരിവും വേണ്ടപ്പോൾ", "ഒരേ ഡാറ്റ വേഗം പങ്കിടാൻ"],
              ],
            },
          },
          {
            heading: "Context switching: ഒരു core പല threads-നെ കൈകാര്യം ചെയ്യുന്നത്",
            body: "ഒരു core ഒരു സമയം ഒരു thread മാത്രമേ ഓടിക്കൂ. മറ്റൊന്ന് ഓടിക്കാൻ ആദ്യം ഇപ്പോഴത്തേത് സുരക്ഷിതമായി മാറ്റിവെക്കണം. ഇതാണ് context switch.\n\nഓരോ core-നുള്ളിലും registers എന്ന, വളരെ വേഗമുള്ള കുറച്ച് ചെറിയ സ്ഥലങ്ങളുണ്ട്. ഇപ്പോൾ ഉപയോഗിക്കുന്ന മൂല്യങ്ങൾ അവയിലാണ്. അതിലൊന്നാണ് program counter. അടുത്തത് ഏത് പടിയാണെന്ന് പറയുന്ന അടയാളമാണത്.\n\nഒരു switch-ന് ഏകദേശം ഏതാനും microseconds (സെക്കൻഡിന്റെ പത്തുലക്ഷത്തിൽ ഒരു ഭാഗം) മതി. ഇത് വളരെ ചെറുതാണ്, പക്ഷേ ആ സമയത്ത് നിങ്ങളുടെ കോഡ് മുന്നോട്ട് പോകില്ല. Switches കൂടുതലായാൽ നഷ്ടവും കൂടും.",
            numbered: true,
            points: [
              "Thread A-യെ ഇപ്പോഴത്തെ പടിയിൽ നിർത്തുന്നു.",
              "A-യുടെ registers, അടയാളം ഉൾപ്പെടെ, RAM-ൽ സൂക്ഷിക്കുന്നു.",
              "B-യുടെ registers-ഉം അടയാളവും RAM-ൽ നിന്ന് തിരികെ എടുക്കുന്നു.",
              "കഴിഞ്ഞ തവണ നിർത്തിയ അതേ സ്ഥലത്തുനിന്ന് B തുടരുന്നു. ഇടയ്ക്ക് നിന്നത് B അറിയുന്നില്ല.",
            ],
            table: {
              columns: ["എന്താണ് മാറുന്നത്?", "അടുത്ത thread അതേ process-ൽ", "അടുത്ത thread വേറെ process-ൽ"],
              rows: [
                ["Registers-ഉം അടയാളവും", "മാറും", "മാറും"],
                ["Memory map (page table)", "മാറില്ല", "ഇതും മാറും"],
                ["Core-ന് അടുത്തുള്ള ഡാറ്റ (cache)", "പലപ്പോഴും വീണ്ടും ഉപയോഗിക്കാം", "മിക്കതും ഇനി ഉപകാരമില്ല"],
                ["ഫലം", "കൂടുതൽ വേഗം", "വേഗം കുറവ്"],
              ],
            },
          },
          {
            heading: "CPU scheduling: അടുത്തത് ആര് ഓടും?",
            body: "ഓരോ core-നും അടുത്ത thread തിരഞ്ഞെടുക്കുന്ന OS-ന്റെ ഭാഗമാണ് scheduler. അതിനായി ഓരോ thread-ഉം ഏത് അവസ്ഥയിലാണെന്ന് അത് നോക്കിവെക്കുന്നു.\n\nആപ്പിൽ എത്ര threads വേണമെന്ന് നിങ്ങൾ തീരുമാനിക്കും. ഓരോന്നും എപ്പോൾ ഓടണമെന്ന് OS തീരുമാനിക്കും. ഒരേ നിമിഷം എത്രയെണ്ണം ഓടുമെന്നത് cores-ന്റെ എണ്ണമാണ് തീരുമാനിക്കുന്നത്.",
            table: {
              columns: ["അവസ്ഥ", "അർത്ഥം", "റെസ്റ്റോറന്റിൽ"],
              rows: [
                ["Running", "ഒരു core ഇപ്പോൾ ഇത് ചെയ്യുന്നു", "ഷെഫ് ഈ card നോക്കി പാചകം ചെയ്യുന്നു"],
                ["Ready", "ഓടാൻ തയ്യാർ, പക്ഷേ cores തിരക്കിലാണ്", "Card വരിയിൽ കാത്തിരിക്കുന്നു"],
                [
                  "Waiting",
                  "ആദ്യം മറ്റെന്തോ കിട്ടണം, ഉദാഹരണത്തിന് database മറുപടി. Core ഉപയോഗിക്കുന്നില്ല",
                  "വിഭവം oven-ലാണ്, അതിനാൽ ഷെഫ് മറ്റൊരു card എടുക്കുന്നു",
                ],
              ],
            },
            points: [
              "ഊഴമെടുക്കൽ: ഓരോ thread-നും time slice എന്ന ചെറിയ ഊഴം കിട്ടും, പലപ്പോഴും ഏതാനും milliseconds. അതുകഴിഞ്ഞാൽ OS-ന് core തിരിച്ചെടുക്കാം. ഇതാണ് preemption.",
              "നേരത്തെ മാറൽ: ഫയലിനോ network-നോ timer-നോ കാത്തിരിക്കേണ്ട thread ഉടൻ core വിട്ടുകൊടുക്കും.",
              "നീതി: കുറച്ച് CPU സമയം മാത്രം കിട്ടിയ thread-നെ നേരത്തെ തിരഞ്ഞെടുക്കും. ആരെയും മറക്കില്ല.",
              "മുൻഗണന (priority): ശബ്ദം കേൾപ്പിക്കുന്നത് പോലുള്ള തിരക്കുള്ള ജോലി ആദ്യം നടക്കാം.",
              "Concurrency: പല ജോലികൾ ഊഴമിട്ട് മുന്നോട്ട് പോകുന്നു. ഇതിന് 1 core മതി.",
              "Parallelism: ജോലികൾ ശരിക്കും ഒരേ നിമിഷം നടക്കുന്നു. ഇതിന് 2 cores എങ്കിലും വേണം.",
            ],
          },
        ],
        realWork: [
          {
            situation: "നിങ്ങളുടെ Node.js server-ന് 8 cores ഉണ്ട്, പക്ഷേ ഒന്നിന് മാത്രം തിരക്ക്",
            notice: "തിരക്ക് കൂടുമ്പോൾ API പതുക്കെയാകുന്നു. ഒരു core 100%, ബാക്കിയുള്ളവ ഏതാണ്ട് വെറുതെയിരിക്കുന്നു.",
            think:
              "ഒരു Node process എന്റെ JavaScript ഒരു main thread-ലാണ് ഓടിക്കുന്നത്. മറ്റ് cores ഉപയോഗിക്കാൻ അതിന് തനിയെ കഴിയില്ല.",
            act: "ഏകദേശം ഓരോ core-നും ഒന്ന് എന്ന കണക്കിൽ പല Node processes ഓടിച്ച് requests വീതിക്കുക. മിക്ക hosting platforms-ലും ഈ setting-ന്റെ പേര് instances എന്നാണ്.",
          },
          {
            situation: "Users ഫോട്ടോ upload ചെയ്യുന്നു, ചെറിയ പതിപ്പുകൾ ഉണ്ടാക്കണം",
            notice: "ഒരു ഫോട്ടോയുടെ വലുപ്പം മാറ്റുമ്പോൾ എല്ലാവരുടെയും requests പതുക്കെയാകുന്നു.",
            think: "ഇത് കാത്തിരിപ്പല്ല, കണക്കുകൂട്ടലാണ്. ഒരു core വേണം, അത് എന്റെ main thread-ന്റെ core ആകരുത്.",
            act: "ചെറിയ worker thread pool ഉപയോഗിക്കുക, അല്ലെങ്കിൽ queue വഴി വേറെ ഒരു worker service-ലേക്ക് ജോലി അയക്കുക.",
          },
          {
            situation: "മോശം ഒരു request product മുഴുവൻ നിർത്തുന്നു",
            notice:
              "വിചിത്രമായ ഒരു PDF converter-നെ crash ആക്കുന്നു, അതോടെ login-ഉം payments-ഉം നിൽക്കുന്നു.",
            think: "എല്ലാം ഒരു process-ലാണ്, അതുകൊണ്ട് ഒരു crash എല്ലാം അവസാനിപ്പിക്കും.",
            act: "അപകട സാധ്യതയുള്ള ഭാഗം സ്വന്തം process-ലോ container-ലോ ഓടിക്കുക, തനിയെ restart ആക്കുക. ബാക്കിയുള്ളത് തുടർന്നും പ്രവർത്തിക്കും.",
          },
          {
            situation: "Database പറയുന്നു: too many connections",
            notice: "കൂടുതൽ servers തുടങ്ങിയശേഷമാണ് ഇത് വന്നത്.",
            think:
              "Postgres ഓരോ connection-നും ഓരോ process ഉപയോഗിക്കും. 20 connections വീതമുള്ള 20 servers എന്നാൽ 400 processes.",
            act: "ഓരോ server-നും ചെറിയ pool കൊടുക്കുക, ആകെ എത്രയെന്ന് കൂട്ടിനോക്കുക. കൂടുതൽ വേണമെങ്കിൽ ഇടയിൽ PgBouncer പോലുള്ള connection pooler വെക്കുക.",
          },
          {
            situation: "വലിയ ഫയൽ കൈകാര്യം ചെയ്യുമ്പോൾ വെബ് പേജ് നിശ്ചലമാകുന്നു",
            notice:
              "User-ന് ക്ലിക്ക് ചെയ്യാനോ ടൈപ്പ് ചെയ്യാനോ കഴിയുന്നില്ല, പേജ് പ്രതികരിക്കുന്നില്ലെന്ന് browser പറയുന്നു.",
            think: "ടാബിന്റെ main thread ആണ് കണക്കുകൂട്ടുന്നത്, അതുകൊണ്ട് ക്ലിക്കുകൾക്ക് സമയമില്ല.",
            act: "കണക്കുകൂട്ടൽ ഒരു Web Worker-ലേക്ക് മാറ്റുക. പേജ് ഉപയോഗിക്കാം, എത്രയായി എന്ന് കാണിക്കുകയും ചെയ്യാം.",
          },
          {
            situation: "കൂടുതൽ cores ഉള്ള server എടുത്തു, എന്നിട്ടും വേഗം കൂടുന്നില്ല",
            notice: "ചെലവ് ഇരട്ടിയായി, പക്ഷേ പേജുകൾ അതേ പതുക്കെ തന്നെ.",
            think: "മുൻപ് cores-ന് തിരക്കുണ്ടായിരുന്നോ? ഇല്ലെങ്കിൽ ആപ്പ് മറ്റെന്തിനെയോ കാത്തിരിക്കുകയായിരുന്നു.",
            act: "ആദ്യം CPU ഉപയോഗം നോക്കുക. കുറവാണെങ്കിൽ പതുക്കെയുള്ള queries അല്ലെങ്കിൽ പുറത്തെ APIs തിരയുക. Cores ശരിക്കും നിറയുമ്പോൾ മാത്രം കൂടുതൽ വാങ്ങുക.",
          },
        ],
        realWorldUse:
          "Chrome രണ്ടും ഉപയോഗിക്കുന്നു. സാധാരണ ഓരോ വെബ്സൈറ്റിനും സ്വന്തം process കിട്ടും. YouTube ടാബ് crash ആയാലും ബാങ്ക് ടാബ് തുടർന്നും ഓടും. ബാങ്ക് ടാബിന്റെ മെമ്മറി YouTube-ന് വായിക്കാനും കഴിയില്ല.\n\nഒരു ടാബിനുള്ളിൽ പല threads ജോലി പങ്കിടുന്നു. Main thread JavaScript ഓടിക്കുകയും ക്ലിക്കുകൾ നോക്കുകയും ചെയ്യും. Compositor thread സ്ക്രോളിംഗ് സുഗമമാക്കും. അതുകൊണ്ടാണ് JavaScript തിരക്കിലായാലും ചിലപ്പോൾ പേജ് സ്ക്രോൾ ചെയ്യാൻ കഴിയുന്നത്.\n\nനിങ്ങളുടെ Node.js ആപ്പ് ഒരു process ആണ്. നിങ്ങളുടെ JavaScript ഓടിക്കുന്നത് അതിന്റെ main thread ആണ്. ഒരു request Postgres-നെ കാത്തിരിക്കുമ്പോൾ അത് മറ്റ് users-നെ സഹായിക്കും. സമയമെടുക്കുന്ന file, crypto ജോലികൾ libuv എന്ന library-യുടെ 4 സഹായി threads ചെയ്യും.\n\nPostgres ഓരോ connection-നും വേറെ process തുടങ്ങും. ഇത് സുരക്ഷിതമാണ്, പക്ഷേ ഭാരമുള്ളതാണ്. അതുകൊണ്ട് യഥാർത്ഥ ആപ്പുകൾ കുറച്ച് connections തുറന്നുവെച്ച് വീണ്ടും വീണ്ടും ഉപയോഗിക്കും.",
        thinkFirst: [
          {
            question: "ഒരു worker crash ആയാലും ബാക്കിയുള്ളവ ഓടിക്കൊണ്ടിരിക്കണോ?",
            ifYes: "വേറെ വേറെ processes ഉപയോഗിക്കുക. അവയ്ക്കിടയിലെ മതിൽ പ്രശ്നം പടരാതെ നോക്കും.",
            ifNo: "ഒരു process-ലെ threads ഭാരം കുറഞ്ഞതാണ്, ഡാറ്റ പങ്കിടാനും എളുപ്പമാണ്.",
          },
          {
            question: "ജോലി കൂടുതലും വലിയ കണക്കുകൂട്ടലാണോ, ഉദാഹരണത്തിന് ചിത്രങ്ങളുടെ വലുപ്പം മാറ്റുന്നത്?",
            ifYes: "ഓരോ CPU core-നും ഏകദേശം ഒന്ന് എന്ന കണക്കിൽ ചെറിയ worker pool ഉപയോഗിക്കുക.",
            ifNo: "മിക്കവാറും database-നെയോ network-നെയോ കാത്തിരിക്കുകയാണ്. Async കോഡും event loop-ഉം ഉപയോഗിക്കുക.",
          },
          {
            question: "Workers മെമ്മറിയിലെ ഒരേ ഡാറ്റ തുടർച്ചയായി മാറ്റണോ?",
            ifYes: "Threads ഉപയോഗിക്കുക. ഒരു സമയം ഒരാൾ മാത്രം മാറ്റാൻ lock വെക്കുക.",
            ifNo: "അവയെ വേർതിരിച്ച് നിർത്തി സന്ദേശങ്ങൾ അയക്കാൻ അനുവദിക്കുക. അപ്പോൾ ഒന്നിന് മറ്റൊന്നിന്റെ ഡാറ്റ കേടാക്കാൻ കഴിയില്ല.",
          },
        ],
        howItWorks: [
          "നിങ്ങൾ ഒരു ആപ്പ് തുറക്കുന്നു. OS ഒരു process ഉണ്ടാക്കുന്നു: RAM-ൽ സ്വകാര്യ സ്ഥലവും ഒരു process ID-യും.",
          "OS അതിനുള്ളിൽ main thread ഉണ്ടാക്കി Ready എന്ന് അടയാളപ്പെടുത്തുന്നു.",
          "Scheduler ആ thread-ന് ഒഴിവുള്ള ഒരു core കൊടുക്കുന്നു. ഇപ്പോൾ അത് Running ആണ്.",
          "Thread database-നോട് ഡാറ്റ ചോദിക്കുന്നു, അതോടെ Waiting ആകുന്നു. Core മറ്റൊരു thread-ലേക്ക് മാറുന്നു.",
          "മറുപടി വരുന്നു. Thread വീണ്ടും Ready ആകുന്നു, core കിട്ടുമ്പോൾ അടയാളം വെച്ച സ്ഥലത്തുനിന്ന് തുടരുന്നു.",
          "ആപ്പ് അവസാനിക്കുന്നു. OS അതിന്റെ മെമ്മറി തിരിച്ചെടുക്കുന്നു. അതിനെ തുടങ്ങിയ process അവസാന ഫലം വായിക്കുന്നു.",
        ],
        wordsToKnow: [
          {
            term: "Processor vs process",
            plain: "Processor (CPU) തൊടാവുന്ന ഒരു ചിപ്പാണ്. Process ഓടിക്കൊണ്ടിരിക്കുന്ന ഒരു ആപ്പാണ്.",
          },
          { term: "Process", plain: "സ്വന്തം സ്വകാര്യ മെമ്മറിയുള്ള, ഓടുന്ന ഒരു ആപ്പ്." },
          {
            term: "Thread",
            plain: "Process-നുള്ളിലെ ഒരു ജോലിയുടെ വഴി. അവിടെയുള്ള മറ്റ് threads-മായി മെമ്മറി പങ്കിടുന്നു.",
          },
          {
            term: "Context switch",
            plain: "ഒരു thread എത്തിയ സ്ഥലം സൂക്ഷിച്ച് മറ്റൊന്നിന്റേത് എടുത്ത് core ജോലി മാറ്റുന്നത്.",
          },
          { term: "Scheduler", plain: "അടുത്തത് ഏത് thread ഓടണമെന്ന് തീരുമാനിക്കുന്ന OS-ന്റെ ഭാഗം." },
          { term: "Time slice", plain: "ഒരു thread-ന് core-ൽ കിട്ടുന്ന ചെറിയ ഊഴം." },
          { term: "Preemption", plain: "Thread-ന്റെ ജോലി തീരും മുൻപ് OS core തിരിച്ചെടുക്കുന്നത്." },
          { term: "Concurrency", plain: "പല ജോലികൾ ഊഴമിട്ട് മുന്നോട്ട് പോകുന്നത്." },
          { term: "Parallelism", plain: "പല ജോലികൾ വേറെ വേറെ cores-ൽ ഒരേ നിമിഷം നടക്കുന്നത്." },
        ],
        whenToUse:
          "Processes: ഒരു crash ബാക്കിയുള്ളവയെ ബാധിക്കരുത്, അല്ലെങ്കിൽ ഡാറ്റ സ്വകാര്യമായിരിക്കണം എന്നുള്ളപ്പോൾ. ഉദാഹരണം: browser tabs, വേറെ വേറെ services.\n\nThreads: ഒരേ വലിയ ഡാറ്റ പല workers-നും വേഗം വേണ്ടപ്പോൾ. ഉദാഹരണം: games, video, ചിത്രങ്ങൾ.\n\nരണ്ടും വേണ്ട: ജോലി കൂടുതലും കാത്തിരിപ്പാണെങ്കിൽ. ഓരോ user-നും ഓരോ thread ഉണ്ടാക്കരുത്. Event loop ഉപയോഗിക്കുക.",
        complexityOrCost:
          "ഒരേ process-ലെ threads തമ്മിൽ മാറാൻ ചെലവ് കുറവാണ്. വേറെ process-ലേക്ക് മാറാൻ കൂടുതലാണ്, കാരണം memory map-ഉം മാറണം.\n\nഓരോ thread-നും സ്വന്തം stack-നുള്ള മെമ്മറിയും വേണം.",
        commonTrap:
          "Threads കൂടിയാൽ എപ്പോഴും വേഗം കൂടുമെന്ന് കരുതുന്നത്.\n\n4 cores ഉണ്ടെങ്കിൽ ഒരേ നിമിഷം 4 threads മാത്രമേ ഓടൂ. വലിയ കണക്കുകൂട്ടലിന് 1,000 threads ഉണ്ടാക്കിയാൽ വരിയും മാറലും മാത്രമേ കൂടൂ.",
        edgeCases: [
          "ഓരോ user-നും ഓരോ thread: 10,000 users ഉണ്ടെങ്കിൽ 10,000 threads. ഓരോന്നും stack-ന് സ്ഥലം മാറ്റിവെക്കും, scheduler എല്ലാറ്റിനെയും നോക്കണം. പരിഹാരം: ജോലി കൂടുതലും കാത്തിരിപ്പാണെങ്കിൽ async കോഡ് ഉപയോഗിക്കുക.",
          "Cores-നേക്കാൾ കൂടുതൽ തിരക്കുള്ള threads: 4 cores-ൽ 500 വലിയ ജോലികൾ പരസ്പരം തടസ്സപ്പെടുത്തും. മാറാൻ മാത്രം മിക്ക സമയവും പോകുന്നതിനെ thrashing എന്ന് വിളിക്കും. പരിഹാരം: ഓരോ core-നും ഏകദേശം ഒരു ജോലി, ബാക്കി വരിയിൽ.",
          "ഒരു thread-ലെ crash: C അല്ലെങ്കിൽ C++ കോഡ് തൊടാൻ പാടില്ലാത്ത മെമ്മറി തൊട്ടാൽ process മുഴുവൻ നിൽക്കും, കാരണം threads ആ മെമ്മറി പങ്കിടുന്നു. Node.js worker-ലെ സാധാരണ JavaScript error അത്ര ഗുരുതരമല്ല. Worker-ന്റെ error event നിങ്ങൾ കേൾക്കുന്നുണ്ടെങ്കിൽ ആ worker മാത്രമേ നിൽക്കൂ. ആരും കേൾക്കുന്നില്ലെങ്കിൽ ആപ്പ് മുഴുവൻ നിൽക്കും.",
          "Cores എണ്ണുന്നത്: 8 പോലുള്ള ഒരു സംഖ്യ കോഡിൽ നേരിട്ട് എഴുതരുത്, കാരണം ഓരോ കമ്പ്യൂട്ടറും വ്യത്യസ്തമാണ്. Node.js-ൽ os.availableParallelism() ചോദിക്കുക. Container-ൽ ആണെങ്കിൽ അതിന് കൊടുത്ത CPU പരിധിയും നോക്കുക.",
          "കാത്തിരിപ്പ് ജോലിയല്ല: database-നെ കാത്തിരിക്കുന്ന thread CPU ഏതാണ്ട് ഉപയോഗിക്കുന്നില്ല. API പതുക്കെയാണ്, പക്ഷേ CPU ഉപയോഗം കുറവാണെങ്കിൽ cores കൂട്ടിയിട്ട് കാര്യമുണ്ടാകില്ല. എന്തിനെയാണ് കാത്തിരിക്കുന്നതെന്ന് നോക്കുക.",
        ],
        seniorEdgeCases: [
          "Process switch-ന് ചെലവ് കൂടുന്നത് എന്തുകൊണ്ട്: ഓരോ process-നും സ്വന്തം page table ഉണ്ട്. അതിന്റെ addresses യഥാർത്ഥ RAM-ൽ എവിടെയാണെന്ന് പറയുന്ന map ആണത്. അടുത്തിടെ നോക്കിയവ core TLB എന്ന ചെറിയ സ്ഥലത്ത് ഓർത്തുവെക്കും. വേറെ process-ലേക്ക് മാറിയാൽ അവ ഉപകരിക്കില്ല, അതുകൊണ്ട് ആദ്യത്തെ മെമ്മറി വായനകൾ പതുക്കെയാകും. പുതിയ CPU-കൾ ഓരോ process-ന്റേതും പേരിട്ട് സൂക്ഷിച്ച് ഈ ചെലവ് കുറയ്ക്കുന്നു.",
          "Hardware threads: 8 cores / 16 threads എന്ന് പറയുന്ന ചിപ്പിൽ ഓരോ core-നും ഒരേസമയം രണ്ട് threads പിടിക്കാം. അവ ഒരു core-ന്റെ ഭാഗങ്ങൾ പങ്കിടുന്നു. അതുകൊണ്ട് 16 യഥാർത്ഥ cores-ന്റെ വേഗം കിട്ടില്ല.",
          "Stack വലുപ്പം: ഒരു thread പലപ്പോഴും stack-നായി 1 മുതൽ 8 MB വരെ addresses മാറ്റിവെക്കും. ശരിക്കും തൊടുന്ന ഭാഗത്തിന് മാത്രമേ RAM ഉപയോഗിക്കൂ. അതുകൊണ്ട് 1,000 threads ഉടനെ 8 GB നിറയ്ക്കില്ല.",
          "Process-ന്റെ പകർപ്പ്: fork ഒരു process-ന്റെ പകർപ്പ് ഉണ്ടാക്കും. ആദ്യം രണ്ടും ഒരേ RAM പങ്കിടും. ഒന്ന് മാറ്റം വരുത്തുമ്പോൾ ആ ഭാഗം മാത്രം പകർത്തും. ഇതാണ് copy-on-write. മാറ്റങ്ങൾ കൂടുതലായാൽ RAM ഉപയോഗം പെട്ടെന്ന് കൂടാം. Redis background-ൽ save ചെയ്യുമ്പോൾ ഇത് കാണാം.",
          "Zombie process: ജോലി തീർന്നു, പക്ഷേ parent wait() വഴി അതിന്റെ ഫലം വായിച്ചിട്ടില്ല. ഇത് CPU ഉപയോഗിക്കില്ല, മെമ്മറിയും ഏതാണ്ട് ഇല്ല, പക്ഷേ PID വിട്ടുകൊടുക്കില്ല. ഇവ ഒരുപാടായാൽ PID-കൾ തീർന്നുപോകാം.",
          "Orphan process: ഇപ്പോഴും ഓടുന്നു, പക്ഷേ അതിന്റെ parent അവസാനിച്ചു. OS അതിന് പുതിയ parent-നെ കൊടുക്കും, സാധാരണ PID 1. അത് തീരുമ്പോൾ ഫലം വായിക്കുന്നത് ആ പുതിയ parent ആണ്.",
          "Starvation: തിരക്കുള്ള threads ഒരിക്കലും നിർത്തിയില്ലെങ്കിൽ priority കുറഞ്ഞ thread-ന് ഊഴം കിട്ടാതെ പോകാം. ഏറെ നേരം കാത്തിരുന്ന thread-ന്റെ priority പല schedulers-ഉം പതുക്കെ കൂട്ടും.",
        ],
        interview: {
          howItIsAsked: [
            "Process-ഉം thread-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Context switch സമയത്ത് എന്താണ് നടക്കുന്നത്?",
            "Thread switch-നേക്കാൾ process switch പതുക്കെയാകുന്നത് എന്തുകൊണ്ട്?",
            "അടുത്തത് ഏത് thread ഓടണമെന്ന് OS എങ്ങനെ തീരുമാനിക്കും?",
            "Concurrency-യും parallelism-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "ഓരോ request-നും ഓരോ thread ഉണ്ടാക്കിയാൽ എന്ത് സംഭവിക്കും?",
          ],
          qa: [
            {
              question: "Process-ഉം thread-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
              sampleAnswer:
                "സ്വന്തം സ്വകാര്യ മെമ്മറിയുള്ള, ഓടുന്ന ഒരു പ്രോഗ്രാമാണ് process. അതിനുള്ളിലെ ഒരു ജോലിയുടെ വഴിയാണ് thread. ഒരേ process-ലെ threads heap പങ്കിടും, പക്ഷേ ഓരോന്നിനും സ്വന്തം stack-ഉം registers-ഉം ഉണ്ട്.\n\nഅതുകൊണ്ട് processes കൂടുതൽ സുരക്ഷിതമാണ്: ഒരു crash സാധാരണ അതിനുള്ളിൽ ഒതുങ്ങും. Threads ഭാരം കുറഞ്ഞതാണ്, ഡാറ്റ വേഗം പങ്കിടും, പക്ഷേ ഒരേ ഡാറ്റ മാറ്റുമ്പോൾ ശ്രദ്ധിക്കണം. Chrome രണ്ടും ഉപയോഗിക്കുന്നു: sites-ന് വേറെ processes, ഓരോന്നിനുള്ളിലും പല threads.",
            },
            {
              question: "Context switch സമയത്ത് എന്താണ് നടക്കുന്നത്, അതിന് സമയമെടുക്കുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "ഓടുന്ന thread-നെ OS നിർത്തി, അതിന്റെ registers-ഉം program counter-ഉം സൂക്ഷിക്കും. പിന്നെ അടുത്ത thread-ന്റേത് എടുത്ത് അവിടെനിന്ന് തുടരും.\n\nഅടുത്ത thread വേറെ process-ൽ ആണെങ്കിൽ memory map-ഉം മാറും. നേരിട്ടുള്ള ചെലവ് ഏതാനും microseconds ആണ്. മറഞ്ഞിരിക്കുന്ന ഒരു ചെലവുമുണ്ട്: CPU cache-ൽ പഴയ thread-ന്റെ ഡാറ്റയാണ്, അതുകൊണ്ട് പുതിയതിന്റെ തുടക്കം പതുക്കെയാകും.",
            },
            {
              question: "അടുത്തത് ഏത് thread ഓടണമെന്ന് OS എങ്ങനെ തീരുമാനിക്കും?",
              sampleAnswer:
                "Ready ആയ threads നോക്കി, ഒഴിവുള്ള ഓരോ core-നും scheduler ഒന്നിനെ തിരഞ്ഞെടുക്കും. ഓരോന്നിനും ഇതുവരെ എത്ര CPU സമയം കിട്ടി എന്നതും (നീതി) priority-യും നോക്കും.\n\nTime slice തീരുന്നത് വരെ, അല്ലെങ്കിൽ എന്തിനെങ്കിലും കാത്തിരിക്കേണ്ടി വരുന്നത് വരെ, അല്ലെങ്കിൽ കൂടുതൽ തിരക്കുള്ള thread വരുന്നത് വരെ ഒരു thread ഓടും. OS-ന് core തിരിച്ചെടുക്കാൻ കഴിയുന്നതുകൊണ്ട് തിരക്കുള്ള ഒരു thread-ന് കമ്പ്യൂട്ടർ മുഴുവൻ നിശ്ചലമാക്കാൻ കഴിയില്ല.",
            },
            {
              question: "4 cores-ഉം ഒരു Node.js API-യും ഉണ്ട്. 4 cores-ഉം എങ്ങനെ ഉപയോഗിക്കും?",
              sampleAnswer:
                "ഒരു Node process എന്റെ JavaScript ഒരു main thread-ലാണ് ഓടിക്കുന്നത്. അതുകൊണ്ട് JavaScript-ന് ഏകദേശം ഒരു core മാത്രമേ ഉപയോഗിക്കാൻ കഴിയൂ. ഞാൻ ഏകദേശം 4 Node processes ഓടിച്ച്, load balancer അല്ലെങ്കിൽ Node-ന്റെ cluster module വഴി requests വീതിക്കും. ഒന്ന് crash ആയാലും മറ്റുള്ളവ തുടരും.\n\nചിത്രങ്ങളുടെ വലുപ്പം മാറ്റുന്നത് പോലുള്ള വലിയ ജോലിക്ക് ചെറിയ worker thread pool ഉപയോഗിക്കും. അപ്പോൾ main thread ഒഴിവായിരിക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "Pool size തിരഞ്ഞെടുക്കുക",
          prompt:
            "നിങ്ങൾ ഒരുപാട് ചിത്രങ്ങളുടെ വലുപ്പം മാറ്റുന്നു. ഇത് CPU-ന് ഭാരമുള്ള ജോലിയാണ്. എത്ര workers ഉണ്ടാക്കണം?",
          codeBefore: `import os from "node:os";

`,
          codeAfter: `
// Create this many workers once, then reuse them from a queue`,
          options: [
            {
              label: "const POOL_SIZE = images.length;",
              isCorrect: false,
              feedback:
                "10,000 ചിത്രങ്ങൾക്ക് 10,000 workers ഉണ്ടാകും. അവ RAM നിറയ്ക്കും, കുറച്ച് cores-നായി മത്സരിക്കും.",
            },
            {
              label: "const POOL_SIZE = os.availableParallelism();",
              isCorrect: true,
              feedback:
                "ഓരോ core-നും ഏകദേശം ഒരു worker. എല്ലാ cores-നും ജോലിയുണ്ട്, അനാവശ്യ മാറ്റങ്ങൾ കുറവാണ്.",
            },
            {
              label: "const POOL_SIZE = 1000;",
              isCorrect: false,
              feedback:
                "8 cores-ൽ ഒരേ നിമിഷം 8 workers മാത്രമേ ഓടൂ. ബാക്കി 992 എണ്ണം കാത്തിരുന്ന് switching കൂട്ടും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "ഒരു browser ടാബിലെ പിഴവ് മറ്റ് ടാബുകളെ crash ആക്കരുത്, അവയുടെ പാസ്‌വേഡുകൾ വായിക്കാനും കഴിയരുത്.",
            choices: ["Threads in one process", "Separate processes", "An event loop"],
            answer: "Separate processes",
            why: "ഓരോ process-നും സ്വകാര്യ മെമ്മറിയാണ്, അതുകൊണ്ട് പ്രശ്നം ഒരു ടാബിൽ ഒതുങ്ങും.",
          },
          {
            scenario: "ഒരു thread Postgres-നോട് ഡാറ്റ ചോദിച്ചു. മറുപടി വന്നിട്ടില്ല. ആ thread ഏത് അവസ്ഥയിലാണ്?",
            choices: ["Running", "Ready", "Waiting"],
            answer: "Waiting",
            why: "മറുപടി ഇല്ലാതെ തുടരാൻ കഴിയില്ല, അതുകൊണ്ട് core ഉപയോഗിക്കുന്നില്ല. Ready ആണെങ്കിൽ ഒഴിവുള്ള ഒരു core മാത്രമേ വേണ്ടൂ.",
          },
          {
            scenario: "ഒരു game മെമ്മറിയിലെ ഒരേ 2 GB map ഉപയോഗിച്ച് ചലനവും ശബ്ദവും പുതുക്കുന്നു.",
            choices: ["Threads that share memory", "Separate processes", "One process per frame"],
            answer: "Threads that share memory",
            why: "എല്ലാ threads-നും ഒരേ map വായിക്കാം, ആരും 2 GB പകർത്തേണ്ട. പങ്കിടുന്ന ഡാറ്റ മാറ്റാൻ lock വേണം.",
          },
          {
            scenario:
              "ഒരു പഴയ കമ്പ്യൂട്ടറിൽ 1 core മാത്രം. എന്നിട്ടും ടൈപ്പ് ചെയ്യുമ്പോൾ പാട്ട് കേൾക്കാം. ഇത് എന്താണ്?",
            choices: ["Parallelism", "Concurrency", "A zombie process"],
            answer: "Concurrency",
            why: "ഒരു core ഒരു സമയം ഒരു thread മാത്രമേ ഓടിക്കൂ. ജോലികൾ വളരെ വേഗം ഊഴമെടുക്കുന്നതുകൊണ്ട് ഒരുമിച്ചാണെന്ന് തോന്നുന്നു.",
          },
          {
            scenario:
              "ഒരു thread വലിയൊരു കണക്കുകൂട്ടലിന്റെ നടുവിലാണ്. OS അതിനെ നിർത്തി മറ്റൊരു thread ഓടിക്കുന്നു. എന്താണ് സംഭവിച്ചത്?",
            choices: ["The thread crashed", "The thread finished", "Its time slice ended"],
            answer: "Its time slice ended",
            why: "മറ്റുള്ളവർക്കും ഊഴം കിട്ടാൻ OS core തിരിച്ചെടുത്തു. ആ thread Ready ആണ്, പിന്നീട് തുടരും.",
          },
          {
            scenario: "ഒരു Node.js API-ക്ക് 10,000 users ഉണ്ട്. അത് കൂടുതലും database-നെ കാത്തിരിക്കുകയാണ്.",
            choices: ["One thread per user", "An event loop", "One process per user"],
            answer: "An event loop",
            why: "കാത്തിരിക്കാൻ core വേണ്ട. ഒരു thread-ന് പല requests തുടങ്ങിവെച്ച് മറുപടി വരുമ്പോൾ ഓരോന്നും കൈകാര്യം ചെയ്യാം.",
          },
        ],
        quiz: {
          question:
            "ഒരു core thread A-യിൽ നിന്ന് thread B-യിലേക്ക് മാറുന്നു. A-യ്ക്ക് പിന്നീട് തുടരാൻ എന്ത് സൂക്ഷിക്കണം?",
          options: [
            {
              label: "A-യുടെ heap-ലെ മുഴുവൻ ഡാറ്റയുടെയും പകർപ്പ്",
              isCorrect: false,
              feedback: "ആ ഡാറ്റ RAM-ൽ തന്നെ ഉണ്ടാകും. ഓരോ തവണയും പകർത്തിയാൽ വളരെ പതുക്കെയാകും.",
            },
            {
              label: "A-യുടെ registers, എത്തിയ സ്ഥലത്തിന്റെ അടയാളം ഉൾപ്പെടെ",
              isCorrect: true,
              feedback:
                "ഉപയോഗിക്കുന്ന മൂല്യങ്ങൾ registers-ൽ ഉണ്ട്, അടുത്ത പടി ഏതെന്ന് program counter പറയും. തുടരാൻ അത് മതി.",
            },
            {
              label: "ഒന്നും വേണ്ട. A ആദ്യം മുതൽ തുടങ്ങും",
              isCorrect: false,
              feedback: "അങ്ങനെയെങ്കിൽ വലിയ ജോലികൾ ഒരിക്കലും തീരില്ല. A നിർത്തിയ അതേ പടിയിൽ നിന്ന് തുടരും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Processes, threads and the CPU in 75 seconds",
    goal: "See what a process and a thread are, how they share a CPU core, and which one to choose.",
    durationSeconds: 75,
    steps: [
      {
        sceneId: "process-vs-thread-intro",
        label: "1 · Process",
        badge: "What happens when you open an app?",
        caption:
          "You open an app. The OS copies it from the SSD into RAM as a process, like its own locked kitchen. Inside is one thread, T1. A CPU core does the work.",
        mlCaption:
          "നിങ്ങൾ ഒരു ആപ്പ് തുറക്കുന്നു. OS അതിനെ SSD-യിൽ നിന്ന് RAM-ലേക്ക് ഒരു process ആയി പകർത്തുന്നു. ഇത് പൂട്ടിയ ഒരു അടുക്കള പോലെയാണ്. അതിനുള്ളിൽ T1 എന്ന ഒരു thread. ജോലി ചെയ്യുന്നത് CPU core.",
        durationMs: 10000,
      },
      {
        sceneId: "process-vs-thread-workers",
        label: "2 · Threads",
        badge: "What is a thread?",
        caption:
          "The app starts two more threads. T1, T2 and T3 sit side by side in one process. They share the heap, but each has its own stack.",
        mlCaption:
          "ആപ്പ് രണ്ട് threads കൂടി തുടങ്ങുന്നു. T1, T2, T3 ഒരേ process-ൽ അടുത്തടുത്താണ്. അവ heap പങ്കിടും, പക്ഷേ ഓരോന്നിനും സ്വന്തം stack ഉണ്ട്.",
        durationMs: 9000,
      },
      {
        sceneId: "process-vs-thread-sharing",
        label: "3 · Sharing",
        badge: "How do they share data?",
        caption:
          "Threads can read the same memory, so sharing is almost instant. Processes are walled off, so their data is usually copied through the OS.",
        mlCaption:
          "Threads-ന് ഒരേ മെമ്മറി വായിക്കാം, അതുകൊണ്ട് പങ്കിടൽ വളരെ വേഗമാണ്. Processes-ന് ഇടയിൽ മതിലുണ്ട്, അതുകൊണ്ട് ഡാറ്റ സാധാരണ OS വഴി പകർത്തണം.",
        durationMs: 9000,
        predict: {
          prompt: "Next, worker 2 breaks its memory. Which setup keeps workers 1 and 3 alive?",
          options: [
            {
              label: "3 threads in 1 process",
              isCorrect: false,
              feedback:
                "They share one memory. If it breaks, all three stop. Press Next to see it.",
            },
            {
              label: "3 separate processes",
              isCorrect: true,
              feedback: "Each one has its own memory, so the damage stays inside worker 2.",
            },
          ],
        },
      },
      {
        sceneId: "process-vs-thread-crash",
        label: "4 · Crash",
        badge: "What if one of them crashes?",
        caption:
          "With separate processes, only P2 stops. Threads in one process share memory, so a serious memory crash takes all of them down.",
        mlCaption:
          "വേറെ വേറെ processes ആണെങ്കിൽ P2 മാത്രം നിൽക്കും. ഒരേ process-ലെ threads മെമ്മറി പങ്കിടുന്നു, അതുകൊണ്ട് ഗുരുതരമായ memory crash വന്നാൽ എല്ലാം നിൽക്കും.",
        durationMs: 9000,
      },
      {
        sceneId: "process-vs-thread-scheduler",
        label: "5 · Turns",
        badge: "Who runs next?",
        caption:
          "Five threads, two cores. The scheduler gives each Ready thread a short turn. A thread waiting for the database uses no core until the reply arrives.",
        mlCaption:
          "5 threads, 2 cores. Ready ആയ ഓരോ thread-നും scheduler ചെറിയ ഊഴം കൊടുക്കും. Database-നെ കാത്തിരിക്കുന്ന thread മറുപടി വരുന്നത് വരെ core ഉപയോഗിക്കില്ല.",
        durationMs: 10000,
        predict: {
          prompt: "T1's turn ends in the middle of its work. What must be saved before T2 starts?",
          options: [
            {
              label: "T1's place and the values in use",
              isCorrect: true,
              feedback: "Like a bookmark and a few notes. That is enough to continue later.",
            },
            {
              label: "A copy of all of T1's memory",
              isCorrect: false,
              feedback: "Not needed. That memory simply stays in RAM.",
            },
          ],
        },
      },
      {
        sceneId: "process-vs-thread-switch",
        label: "6 · Switch",
        badge: "What is a context switch?",
        caption:
          "This is a context switch. The core saves T1's values and bookmark in RAM, then loads T2's. Later, T1 continues from the same step.",
        mlCaption:
          "ഇതാണ് context switch. Core T1-ന്റെ മൂല്യങ്ങളും അടയാളവും RAM-ൽ സൂക്ഷിച്ച് T2-ന്റേത് എടുക്കുന്നു. പിന്നീട് T1 അതേ പടിയിൽ നിന്ന് തുടരും.",
        durationMs: 10000,
      },
      {
        sceneId: "process-vs-thread-chrome",
        label: "7 · Chrome",
        badge: "How does a real app use both?",
        caption:
          "Chrome uses both. Each site usually gets its own process for safety. Inside a tab, threads share the work, so scrolling stays smooth.",
        mlCaption:
          "Chrome രണ്ടും ഉപയോഗിക്കുന്നു. സുരക്ഷയ്ക്കായി ഓരോ site-നും സാധാരണ സ്വന്തം process ഉണ്ട്. ഒരു ടാബിനുള്ളിൽ threads ജോലി പങ്കിടുന്നു, അതുകൊണ്ട് സ്ക്രോളിംഗ് സുഗമമാണ്.",
        durationMs: 9000,
      },
      {
        sceneId: "process-vs-thread-usecases",
        label: "8 · Choose",
        badge: "Which one should you choose?",
        caption:
          "Need safety? Use processes. Need to share big data fast? Use threads. Mostly waiting for a database? Use an event loop.",
        mlCaption:
          "സുരക്ഷ വേണോ? Processes. വലിയ ഡാറ്റ വേഗം പങ്കിടണോ? Threads. കൂടുതലും database-നെ കാത്തിരിക്കുകയാണോ? Event loop.",
        durationMs: 9000,
      },
    ],
  },
};
