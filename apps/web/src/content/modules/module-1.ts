// Module 1: CS Fundamentals — validated against StudyCardSchema from @skillforge/shared.
// Every slug matches the exact parsed slug from docs/top-1-percent-swe-syllabus.md.
import type { StudyCard } from "@skillforge/shared";

// ── 1.1 Operating Systems ────────────────────────────────────────────────────

const PROCESSES_VS_THREADS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "processes-vs-threads-context-switching-cpu-scheduling-basics",
  title: "Processes vs threads",
  category: "Type: OS execution model (how programs run)",
  oneLiner:
    "A process is an isolated running program with its own private memory, while threads are lighter workers inside that process that share the same memory.",
  analogy:
    "A process is like a separate kitchen with its own locked fridge and stove. Threads are multiple chefs inside that same kitchen sharing one fridge — faster to pass ingredients, but two chefs grabbing the same pan causes chaos unless they coordinate.",
  whenToUse:
    "USE processes when you need crash isolation and separate memory (browser tabs, microservices, Postgres backends). USE threads when workers must share large data quickly with low startup cost (worker pools, parallel math). DO NOT spawn one unbounded OS thread per incoming request — use an event loop or a bounded pool.",
  complexityOrCost:
    "Process switch: slower (flushes memory map) · Thread switch: faster (shared memory)",
  commonTrap:
    "Spawning thousands of OS threads hoping for instant speed — each thread uses stack memory (often 1–8 MB) and forces the CPU to waste time context switching (thrashing).",
  guide: {
    whatIsIt:
      "When you launch a program like Node or Chrome, the operating system (OS) creates a process — a private container with its own memory, open files, and security rules. Inside one process, you can create one or more threads that actually run instructions on CPU cores while sharing that process's memory.",
    whyItMatters:
      "Choosing wrong wastes gigabytes of RAM or brings down your whole app. If one thread crashes from a bad pointer, the whole process dies; if a separate process crashes, the other processes stay alive. And when runnable threads far outnumber CPU cores, the CPU spends more time switching tasks than finishing work.",
    thinkFirst: [
      {
        question: "If one worker crashes, must the other workers keep running safely?",
        ifYes: "Use separate processes (crash isolation + private memory).",
        ifNo: "Threads inside one process are lighter and cheaper to communicate.",
      },
      {
        question: "Is the work CPU-heavy (video encoding, image resize) or mostly waiting on I/O?",
        ifYes: "Match worker count to CPU cores (bounded pool) to avoid context-switch thrashing.",
        ifNo: "Use async non-blocking I/O on a small event loop instead of thousands of idle threads.",
      },
      {
        question: "Do workers need to read and update the same in-memory data constantly?",
        ifYes: "Use threads (or shared buffers) and guard shared writes with locks or atomics.",
        ifNo: "Use processes talking over pipes, sockets, or HTTP — zero shared-memory race bugs.",
      },
    ],
    howItWorks: [
      "Launching an app creates a process with its own virtual address space and file descriptors.",
      "The OS starts a main thread inside that process to execute your code line by line.",
      "If extra threads are spawned, they share the heap and open files, but each keeps its own tiny call stack and CPU registers.",
      "The OS scheduler gives each runnable thread a short turn (time slice) on a CPU core.",
      "Switching threads saves and restores registers; switching processes also swaps the memory page table, which is heavier.",
      "When a child process finishes, its parent reads its exit status so it does not linger as a zombie process.",
    ],
    wordsToKnow: [
      {
        term: "Process",
        plain: "A running program inside its own private memory box.",
      },
      {
        term: "Thread",
        plain: "A worker inside a process that shares its memory with sibling threads.",
      },
      {
        term: "Context switch",
        plain: "Saving one worker's desk state and loading another's onto a CPU core.",
      },
      {
        term: "Scheduler",
        plain: "The OS traffic cop deciding which ready thread runs next on each core.",
      },
      {
        term: "Copy-on-write (fork)",
        plain: "Parent and child share memory pages until one writes — only then is a copy made.",
      },
      {
        term: "Zombie process",
        plain:
          "A finished child process whose entry stays in the OS table until the parent reads its result.",
      },
    ],
    realWorldUse:
      "Chrome gives each browser tab its own process so one crashed tab never kills the rest; Postgres uses one process per client connection; Java and Go run bounded worker/goroutine pools inside one process.",
    edgeCases: [
      "fork + copy-on-write: duplicating a large process looks cheap at first, but if the child writes to many pages, physical RAM usage suddenly doubles (classic Redis background-save spike).",
      "Thread-per-request overload: creating 10,000 OS threads wastes gigabytes on stacks and triggers heavy scheduling overhead — use a bounded thread pool or async I/O.",
      "Context-switch thrashing: running 500 CPU-busy threads on 4 cores makes every request slower because CPU caches get wiped on every switch.",
      "Zombie vs orphan processes: if a parent forgets to wait() on a finished child, it stays a zombie holding a PID slot; if the parent dies first, the child becomes an orphan adopted by PID 1.",
    ],
    codeExample: {
      language: "js",
      title: "Bounded worker pool vs spawning unlimited workers in Node.js",
      code: `import { Worker } from "node:worker_threads";
import os from "node:os";

// Size CPU-bound workers to available cores, not per HTTP request
const POOL_SIZE = Math.max(1, os.cpus().length - 1);

function runInWorker(payload) {
  return new Promise((resolve, reject) => {
    const worker = new Worker("./heavy-task.js", { workerData: payload });
    worker.once("message", resolve);
    worker.once("error", reject);
  });
}

console.log("Safe max CPU workers:", POOL_SIZE);`,
    },
    fadedCode: {
      title: "Choosing worker count — fill the missing line",
      prompt: "Which pool size avoids context-switch thrashing for CPU-heavy image resizing?",
      codeBefore: `import os from "node:os";
// Avoid spawning 1000 threads on a 4-core machine
`,
      codeAfter: `
// Create workers once and reuse them via a queue`,
      options: [
        {
          label: "const POOL_SIZE = os.cpus().length;",
          isCorrect: true,
          feedback:
            "Yes! Matching CPU-bound workers to CPU cores maximizes throughput and minimizes context-switch waste.",
        },
        {
          label: "const POOL_SIZE = incomingRequests.length;",
          isCorrect: false,
          feedback:
            "Spawning one worker per request explodes memory and causes heavy thrashing under traffic spikes.",
        },
        {
          label: "const POOL_SIZE = 1000;",
          isCorrect: false,
          feedback:
            "1,000 busy threads on a few cores mostly fight over the scheduler and wipe CPU caches.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A browser must ensure one buggy web page tab cannot read passwords from another tab or crash the whole browser.",
        choices: ["Separate processes", "Shared threads", "Single event loop"],
        answer: "Separate processes",
        why: "Processes have isolated virtual memory — a crash or exploit in one tab stays contained.",
      },
      {
        scenario:
          "A game engine updates physics and audio every frame while reading the exact same 2 GB world map in memory.",
        choices: ["Separate processes", "Threads with synchronization", "Fork per frame"],
        answer: "Threads with synchronization",
        why: "Threads share the same address space without copying 2 GB, as long as shared writes are guarded.",
      },
      {
        scenario:
          "A Node.js API mostly waits on Postgres and external HTTP APIs for 10,000 concurrent users.",
        choices: ["Fork per request", "One OS thread per user", "Non-blocking event loop"],
        answer: "Non-blocking event loop",
        why: "I/O wait uses zero CPU cores — an event loop handles thousands of sockets with tiny memory.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain the difference between a process and a thread.",
        "Why is a context switch between processes slower than between threads?",
        "What happens if you spawn one thread per incoming HTTP request?",
        "What is a zombie process?",
      ],
      qa: [
        {
          question:
            "Why is switching between two processes more expensive than switching between two threads?",
          sampleAnswer:
            "Both save and restore CPU registers, which is fast. But processes have separate virtual memory spaces, so the OS must also switch the page table base register and often flush cached address translations (the TLB), causing more cache misses right after the switch.",
        },
        {
          question: "When would you still pick multiple processes instead of threads?",
          sampleAnswer:
            "Whenever fault isolation or security matters more than microsecond memory sharing — for example, browser tabs, worker sandboxes, or running separate app instances behind a load balancer so a crash or leak in one worker cannot take down the others.",
        },
      ],
    },
    quiz: {
      question: "What do two threads inside the SAME process share?",
      options: [
        {
          label: "The heap memory and open file descriptors",
          isCorrect: true,
          feedback:
            "Threads share the process's heap, code, and open files, while each thread keeps its own private stack and registers.",
        },
        {
          label: "Each other's private call stack",
          isCorrect: false,
          feedback: "Every thread needs its own stack so local function calls do not collide.",
        },
        {
          label: "Nothing — threads are completely isolated like separate processes",
          isCorrect: false,
          feedback: "That describes separate processes. Threads share memory inside one process.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: OS എക്സിക്യൂഷൻ മോഡൽ (പ്രോഗ്രാമുകൾ എങ്ങനെ ഓടുന്നു)",
        oneLiner:
          "Process എന്നാൽ സ്വന്തമായി വേർതിരിച്ച മെമ്മറിയുള്ള ഒരു റണ്ണിംഗ് പ്രോഗ്രാമാണ്. Thread എന്നാൽ ആ പ്രോഗ്രാമിനുള്ളിൽ ഒരേ മെമ്മറി പങ്കിട്ട് പ്രവർത്തിക്കുന്ന ചെറിയ worker ആണ്.",
        whatIsIt:
          "Node അല്ലെങ്കിൽ Chrome പോലൊരു ആപ്പ് തുറക്കുമ്പോൾ, OS ഒരു process ഉണ്ടാക്കുന്നു — സ്വന്തം മെമ്മറിയും ഫയൽ ലിസ്റ്റും ഉള്ള ഒരു സുരക്ഷിത പെട്ടി. അതിനുള്ളിൽ കോഡ് ഓടിക്കാൻ ഒന്നോ അതിലധികമോ threads ഉണ്ടാകാം; അവ ഒരേ മെമ്മറി പങ്കിടുന്നു.",
        whyItMatters:
          "തെറ്റായ രീതി തിരഞ്ഞെടുത്താൽ RAM മുഴുവൻ നിറയുകയോ ആപ്പ് മുഴുവൻ crash ആകുകയോ ചെയ്യും. ഒരു thread crash ആയാൽ ആ process മുഴുവൻ നിലയ്ക്കും. എന്നാൽ വേറെ process ആണെങ്കിൽ ബാക്കിയുള്ളവ സുരക്ഷിതമായി തുടരും.",
        analogy:
          "Process എന്നാൽ സ്വന്തം ഫ്രിഡ്ജും അടുപ്പും ഉള്ള വേറൊരു അടുക്കള പോലെയാണ്. Threads എന്നാൽ ഒരേ അടുക്കളയിൽ ഒരുമിച്ച് പാചകം ചെയ്യുന്ന രണ്ട് ഷെഫുമാരാണ് — സാധനങ്ങൾ വേഗം കൈമാറാം, പക്ഷേ ശ്രദ്ധിച്ചില്ലെങ്കിൽ ഒരേ പാത്രത്തിൽ തമ്മിൽ തട്ടും.",
        realWorldUse:
          "Chrome ഓരോ ടാബിനും വേറെ process നൽകുന്നു (ഒന്ന് crash ആയാലും ബാക്കിയുള്ളവ ഓടും). Postgres ഓരോ കണക്ഷനും വേറെ process ഉപയോഗിക്കുന്നു. Java/Go പോലുള്ളവ bounded worker pool ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "ഒരു worker crash ആയാൽ ബാക്കിയുള്ളവ സുരക്ഷിതമായി തുടരണമോ?",
            ifYes: "വേർതിരിച്ച processes ഉപയോഗിക്കുക (crash isolation + private memory).",
            ifNo: "ഒരു process-നുള്ളിലെ threads കൂടുതൽ ഭാരം കുറഞ്ഞതും വേഗമുള്ളതുമാണ്.",
          },
          {
            question: "ജോലി CPU-heavy ആണോ അതോ I/O കാത്തിരിപ്പാണോ?",
            ifYes: "CPU cores-ന് തുല്യമായ bounded worker pool ഉപയോഗിക്കുക.",
            ifNo: "ആയിരക്കണക്കിന് threads ഉണ്ടാക്കുന്നതിന് പകരം non-blocking event loop ഉപയോഗിക്കുക.",
          },
          {
            question: "Workers-ന് മെമ്മറിയിലെ ഒരേ ഡാറ്റ തുടർച്ചയായി വായിക്കുകയും മാറ്റുകയും ചെയ്യേണ്ടതുണ്ടോ?",
            ifYes: "Threads ഉപയോഗിച്ച് lock അല്ലെങ്കിൽ atomic ops വഴി സുരക്ഷിതമാക്കുക.",
            ifNo: "Sockets അല്ലെങ്കിൽ HTTP വഴി സംസാരിക്കുന്ന processes ഉപയോഗിക്കുക.",
          },
        ],
        howItWorks: [
          "ആപ്പ് തുടങ്ങുമ്പോൾ OS അതിന് സ്വന്തം virtual memory ഉള്ള ഒരു process നൽകുന്നു.",
          "കോഡ് ഓടിക്കാൻ OS ആ process-നുള്ളിൽ ഒരു main thread തുടങ്ങുന്നു.",
          "കൂടുതൽ threads ഉണ്ടാക്കിയാൽ അവ heap മെമ്മറിയും ഫയലുകളും പങ്കിടും, പക്ഷേ ഓരോന്നിനും സ്വന്തം stack ഉണ്ടാകും.",
          "OS scheduler ഓരോ ready thread-നും CPU core-ൽ ചെറിയ സമയം (time slice) നൽകുന്നു.",
          "Thread മാറ്റുമ്പോൾ registers മാത്രം മാറ്റിയാൽ മതി; process മാറ്റുമ്പോൾ memory page table-ഉം മാറ്റണം (അത് സമയമെടുക്കും).",
          "Child process തീരുമ്പോൾ parent അതിന്റെ exit status വായിക്കണം, അല്ലെങ്കിൽ അത് zombie process ആയി കിടക്കും.",
        ],
        wordsToKnow: [
          { term: "Process", plain: "സ്വന്തമായി വേർതിരിച്ച മെമ്മറി പെട്ടിയുള്ള ഒരു പ്രോഗ്രാം." },
          { term: "Thread", plain: "ഒരു process-നുള്ളിൽ മെമ്മറി പങ്കിട്ട് ജോലി ചെയ്യുന്ന ചെറിയ worker." },
          { term: "Context switch", plain: "ഒരു worker-നെ നിർത്തി മറ്റൊന്നിനെ CPU-ൽ കയറ്റുന്നത്." },
          { term: "Scheduler", plain: "അടുത്തതായി ഏത് thread ഓടണമെന്ന് തീരുമാനിക്കുന്ന OS സംവിധാനം." },
          {
            term: "Copy-on-write (fork)",
            plain: "ആരെങ്കിലും മാറ്റം വരുത്തുന്നത് വരെ parent-ഉം child-ഉം ഒരേ മെമ്മറി പങ്കിടുന്ന രീതി.",
          },
          {
            term: "Zombie process",
            plain: "പൂർത്തിയായെങ്കിലും parent അതിന്റെ ഫലം വായിക്കാത്തതിനാൽ ടേബിളിൽ കുടുങ്ങിയ process.",
          },
        ],
        whenToUse:
          "Crash isolation ഉം സുരക്ഷയും വേണമെങ്കിൽ processes ഉപയോഗിക്കുക (browser tabs, microservices). വലിയ ഡാറ്റ വേഗം പങ്കിടണമെങ്കിൽ threads ഉപയോഗിക്കുക. ഓരോ request-നും ഓരോ OS thread ഒരിക്കലും ഉണ്ടാക്കരുത് — pool അല്ലെങ്കിൽ event loop ഉപയോഗിക്കുക.",
        complexityOrCost: "Process switch: കൂടുതൽ സമയം · Thread switch: വേഗം (മെമ്മറി പങ്കിടുന്നത് കൊണ്ട്)",
        commonTrap:
          "വേഗം കൂട്ടാൻ ആയിരക്കണക്കിന് OS threads ഉണ്ടാക്കുന്നത് — ഓരോന്നിനും RAM നഷ്ടപ്പെടുകയും context switching കാരണം സിസ്റ്റം മന്ദഗതിയിലാകുകയും ചെയ്യും.",
        edgeCases: [
          "fork + copy-on-write: ആദ്യം ചെലവ് കുറവായി തോന്നുമെങ്കിലും, child കൂടുതൽ pages എഴുതുമ്പോൾ RAM പെട്ടെന്ന് ഇരട്ടിയാകും.",
          "Thread-per-request: 10,000 threads ഉണ്ടാക്കിയാൽ GB കണക്കിന് stack മെമ്മറി നഷ്ടപ്പെടും.",
          "Context-switch thrashing: 4 core-ൽ 500 CPU-busy threads ഓടിയാൽ CPU cache ഇടയ്ക്കിടെ നഷ്ടമാകും.",
          "Zombie vs orphan: parent exit status വായിക്കാതിരുന്നാൽ zombie; parent ആദ്യം മരിച്ചാൽ child orphan ആയി PID 1 ഏറ്റെടുക്കും.",
        ],
        interview: {
          howItIsAsked: [
            "Process-ഉം thread-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Thread switch-നേക്കാൾ process switch വേഗം കുറവായിരിക്കുന്നത് എന്തുകൊണ്ട്?",
            "ഓരോ HTTP request-നും ഓരോ thread ഉണ്ടാക്കിയാൽ എന്ത് സംഭവിക്കും?",
            "Zombie process എന്നാൽ എന്താണ്?",
          ],
          qa: [
            {
              question: "Process switch എന്തുകൊണ്ടാണ് thread switch-നേക്കാൾ സമയമെടുക്കുന്നത്?",
              sampleAnswer:
                "രണ്ടിലും CPU registers മാറ്റണം. എന്നാൽ process-കൾക്ക് വേറെ മെമ്മറി സ്പേസ് ആയതിനാൽ OS-ന് page table മാറ്റുകയും TLB cache കളയുകയും ചെയ്യേണ്ടി വരും. അതാണ് process switch കൂടുതൽ ഭാരമുള്ളതാക്കുന്നത്.",
            },
            {
              question: "Threads ഉള്ളപ്പോൾ എപ്പോഴാണ് processes തന്നെ തിരഞ്ഞെടുക്കുക?",
              sampleAnswer:
                "ഒരു crash അല്ലെങ്കിൽ bug മറ്റു ഭാഗങ്ങളെ ബാധിക്കരുത് എന്നുണ്ടെങ്കിൽ processes ആണ് നല്ലത് — ഉദാഹരണത്തിന് browser tabs അല്ലെങ്കിൽ microservices.",
            },
          ],
        },
        fadedCode: {
          title: "Worker count തിരഞ്ഞെടുക്കൽ — വിട്ട ലൈൻ പൂരിപ്പിക്കുക",
          prompt: "CPU-heavy ജോലിക്ക് context-switch thrashing ഒഴിവാക്കാൻ ഏത് ലൈൻ ഉപയോഗിക്കണം?",
          codeBefore: `import os from "node:os";
// Avoid spawning 1000 threads on a 4-core machine
`,
          codeAfter: `
// Create workers once and reuse them via a queue`,
          options: [
            {
              label: "const POOL_SIZE = 1000;",
              isCorrect: false,
              feedback: "കുറഞ്ഞ core-കളിൽ 1,000 threads ഓടിക്കുന്നത് switching കാരണം വേഗത കുറയ്ക്കും.",
            },
            {
              label: "const POOL_SIZE = os.cpus().length;",
              isCorrect: true,
              feedback:
                "ശരിയാണ്! CPU cores-ന്റെ എണ്ണത്തിന് തുല്യമായ worker pool context-switch നഷ്ടം കുറയ്ക്കും.",
            },
            {
              label: "const POOL_SIZE = incomingRequests.length;",
              isCorrect: false,
              feedback: "ഓരോ request-നും പുതിയ worker ഉണ്ടാക്കിയാൽ RAM നിറയുകയും സിസ്റ്റം തകരുകയും ചെയ്യും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു browser-ൽ ഒരു ടാബ് crash ആയാൽ മറ്റു ടാബുകൾക്ക് ഒന്നും സംഭവിക്കരുത്, പാസ്വേഡും ചോരരുത്.",
            choices: ["Separate processes", "Shared threads", "Single event loop"],
            answer: "Separate processes",
            why: "Process-കൾക്ക് വേർതിരിച്ച മെമ്മറി ആയതിനാൽ ഒരു ടാബിന്റെ പ്രശ്നം മറ്റൊന്നിനെ ബാധിക്കില്ല.",
          },
          {
            scenario: "ഒരു game engine-ൽ physics ഉം audio ഉം 2 GB ഉള്ള ഒരേ world map വേഗം വായിക്കണം.",
            choices: ["Separate processes", "Threads with synchronization", "Fork per frame"],
            answer: "Threads with synchronization",
            why: "2 GB copy ചെയ്യാതെ ഒരേ മെമ്മറി പങ്കിടാൻ threads ആണ് അനുയോജ്യം.",
          },
          {
            scenario:
              "ഒരു Node.js API പ്രധാനമായും Postgres-ഉം external API-കളും കാത്തിരിക്കുകയാണ് (10,000 users).",
            choices: ["Fork per request", "One OS thread per user", "Non-blocking event loop"],
            answer: "Non-blocking event loop",
            why: "I/O കാത്തിരിപ്പിന് CPU വേണ്ട — event loop കുറഞ്ഞ മെമ്മറിയിൽ ആയിരക്കണക്കിന് കണക്ഷനുകൾ കൈകാര്യം ചെയ്യും.",
          },
        ],
        quiz: {
          question: "ഒരേ process-നുള്ളിലെ രണ്ട് threads എന്താണ് പങ്കിടുന്നത്?",
          options: [
            {
              label: "ഒന്നുമില്ല — എല്ലാം വേർതിരിച്ചിരിക്കുന്നു",
              isCorrect: false,
              feedback: "അത് വേർതിരിച്ച processes-ന്റെ കാര്യമാണ്.",
            },
            {
              label: "Heap മെമ്മറിയും തുറന്ന ഫയലുകളും (open file descriptors)",
              isCorrect: true,
              feedback: "ശരി! Heap-ഉം open files-ഉം പങ്കിടുന്നു, എന്നാൽ ഓരോ thread-നും സ്വന്തം stack ഉണ്ട്.",
            },
            {
              label: "പരസ്പരമുള്ള private call stack",
              isCorrect: false,
              feedback: "Local function calls തമ്മിൽ കലരാതിരിക്കാൻ ഓരോ thread-നും സ്വന്തം stack വേണം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Crash & switching cost: 4 Processes vs 4 Threads",
    goal: "Compare memory isolation, startup cost, and what happens if worker #2 crashes.",
    leftLabel: "4 Separate Processes",
    rightLabel: "4 Threads (1 Process)",
    steps: [
      {
        badge: "1 · Start",
        caption: "Processes each get private memory. Threads share one heap inside one process.",
        left: {
          title: "4 private memory boxes",
          detail: "OS sets up 4 page tables",
          metric: "Higher RAM · Strong isolation",
          progress: 65,
          tone: "primary",
        },
        right: {
          title: "1 shared memory box",
          detail: "4 tiny stacks share 1 heap",
          metric: "Lower RAM · Shared state",
          progress: 30,
          tone: "ok",
        },
      },
      {
        badge: "2 · Switch",
        caption:
          "Switching processes swaps the memory map (flushing TLB cache). Switching threads keeps the same map.",
        left: {
          title: "Heavy context switch",
          detail: "Save registers + swap page table",
          metric: "Slower switch",
          progress: 78,
          tone: "warn",
        },
        right: {
          title: "Light context switch",
          detail: "Save registers · keep heap map",
          metric: "Faster switch",
          progress: 35,
          tone: "ok",
        },
        predict: {
          prompt:
            "Suppose Worker #2 throws an unhandled fatal crash (segfault). Which setup keeps Workers #1, #3, and #4 running?",
          options: [
            {
              label: "4 Separate Processes",
              isCorrect: true,
              feedback:
                "Yes! Only process #2 exits; processes #1, #3, and #4 keep running untouched.",
            },
            {
              label: "4 Threads in 1 Process",
              isCorrect: false,
              feedback:
                "A fatal crash in one thread kills the entire parent process — all 4 workers die together.",
            },
          ],
        },
      },
      {
        badge: "3 · Crash",
        caption: "Process #2 dies alone. Thread #2 takes the whole process down with it.",
        left: {
          title: "3 workers stay alive",
          detail: "Only box #2 restarts",
          metric: "Isolated failure",
          progress: 100,
          tone: "ok",
        },
        right: {
          title: "All 4 workers stop",
          detail: "Shared process crashes together",
          metric: "Full restart needed",
          progress: 100,
          tone: "bad",
        },
      },
    ],
  },
};

const MEMORY_STACK_HEAP_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
  title: "Memory: stack, heap & GC",
  category: "Type: OS & runtime memory model",
  oneLiner:
    "Every process sees a neat fake address space (virtual memory) split into a fast stack for function calls and a flexible heap for objects — backed on demand by real RAM pages.",
  analogy:
    "The stack is a neat sticky-note pad where you only add or tear off the top sheet (super fast). The heap is a storage warehouse where you request a locker of any size and a janitor (garbage collector) clears lockers once nobody holds the key.",
  whenToUse:
    "USE this mental model to debug stack overflows, memory leaks in Node/JS, slow p99 pauses from GC, or Linux OOM kills. DO NOT confuse virtual memory allocated with real physical RAM (RSS) currently in use.",
  complexityOrCost: "Stack push/pop: O(1) instant · Heap + GC: extra tracking & rare pause spikes",
  commonTrap:
    "Thinking a garbage collector makes memory leaks impossible — keeping a reference in a global Map, cache, or forgotten event listener stops GC from ever freeing that memory.",
  guide: {
    whatIsIt:
      "Inside a running program, the stack stores active function calls and tiny local variables in strict last-in, first-out order. The heap holds dynamic objects, arrays, and closures that outlive one function call. Virtual memory lets the OS pretend every process owns huge continuous RAM while actually mapping 4 KB chunks (pages) to real RAM or disk swap.",
    whyItMatters:
      "In production, memory bugs show up as sudden crashes (OOM killer), crawling latency (swap storm when pages spill to disk), or mystery p99 spikes (stop-the-world GC pauses). Knowing stack vs heap vs paging tells you where to look immediately.",
    thinkFirst: [
      {
        question: "Did the app crash instantly with StackOverflow / Maximum call stack exceeded?",
        ifYes: "Check deep or infinite recursion — convert to a loop or add a base case.",
        ifNo: "Check heap usage (RSS vs heapUsed) for unbounded caches, listeners, or buffers.",
      },
      {
        question: "Does RAM keep growing forever even after requests finish?",
        ifYes:
          "Something still holds a reference (global array, Map, timer, event listener) so GC cannot free it.",
        ifNo: "Spikes that fall back down are normal allocation + GC cycles.",
      },
      {
        question: "Is the server suddenly 100x slower even when CPU is low?",
        ifYes: "Check disk swap — the OS may be thrashing pages between RAM and SSD.",
        ifNo: "Look at long GC pauses or lock contention instead.",
      },
    ],
    howItWorks: [
      "Calling a function pushes a frame (locals + return address) onto the fast, fixed-size stack.",
      "Returning pops that frame instantly — zero garbage collection needed.",
      "Creating objects allocates space on the heap; the OS maps virtual 4 KB pages to physical RAM only when touched.",
      "In managed runtimes (Node/V8, Java), the garbage collector traces reachable objects from roots (globals, active stack).",
      "Unreachable heap objects get reclaimed — sometimes causing brief pauses when old-generation memory fills up.",
      "If physical RAM runs out across all processes, Linux swaps pages to disk or invokes the OOM killer.",
    ],
    wordsToKnow: [
      {
        term: "Stack",
        plain: "Fast, small scratchpad for active function calls (last-in, first-out).",
      },
      {
        term: "Heap",
        plain: "Larger pool for objects and arrays that live across function calls.",
      },
      { term: "Virtual memory", plain: "Each process's private fake map of memory addresses." },
      {
        term: "RSS (Resident Set Size)",
        plain: "How much real physical RAM your process is actually occupying.",
      },
      {
        term: "Paging / Swap",
        plain: "Moving 4 KB memory chunks between fast RAM and much slower disk.",
      },
      {
        term: "OOM killer",
        plain:
          "Linux emergency brake that kills the biggest memory-hungry process to save the machine.",
      },
    ],
    realWorldUse:
      "Sizing Docker container memory limits for Node/Java services, diagnosing heap leaks in Chrome DevTools, and tuning V8 max-old-space-size to avoid sudden OOM restarts.",
    edgeCases: [
      "Stack overflow: recursive functions without a tight base case (or huge depth like DFS on a 100k chain) blow the fixed call stack.",
      "GC memory leak: forgotten event listeners, setInterval closures, or unbounded in-memory caches stay reachable forever.",
      "Swap storm (page-fault thrashing): allocating past physical RAM makes the OS constantly swap pages to disk — turning 100 ns reads into millisecond stalls.",
      "Linux OOM killer: containers killed with exit code 137 when RSS exceeds the cgroup memory limit.",
      "Stop-the-world GC pauses: big old-generation cleanups pause your app briefly, creating sharp p99 tail latency spikes.",
    ],
    codeExample: {
      language: "js",
      title: "Spotting a classic memory leak (unbounded cache) and capping it",
      code: `// LEAK: keeps every user forever — GC can never free entries
const leakyCache = new Map();

// SAFER: cap size so old entries are evicted
const MAX_ENTRIES = 1000;
const boundedCache = new Map();

function saveUser(id, profile) {
  if (boundedCache.size >= MAX_ENTRIES) {
    const oldestKey = boundedCache.keys().next().value;
    boundedCache.delete(oldestKey);
  }
  boundedCache.set(id, profile);
}`,
    },
    fadedCode: {
      title: "Preventing unbounded heap growth — fill the missing line",
      prompt: "When boundedCache hits MAX_ENTRIES, which line stops a memory leak?",
      codeBefore: `if (boundedCache.size >= MAX_ENTRIES) {
  const oldestKey = boundedCache.keys().next().value;
  `,
      codeAfter: `
}
boundedCache.set(id, profile);`,
      options: [
        {
          label: "console.log(oldestKey);",
          isCorrect: false,
          feedback:
            "Logging does not remove the reference — the Map still grows forever until OOM.",
        },
        {
          label: "const temp = oldestKey;",
          isCorrect: false,
          feedback: "Copying the key keeps both the key and entry alive inside the Map.",
        },
        {
          label: "boundedCache.delete(oldestKey);",
          isCorrect: true,
          feedback:
            "Dropping the oldest key removes the reference so the garbage collector can reclaim that memory.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A DFS function on a 50,000-node linked tree suddenly throws RangeError: Maximum call stack size exceeded.",
        choices: ["Stack overflow", "Heap leak", "Swap storm"],
        answer: "Stack overflow",
        why: "50,000 nested calls exhausted the small fixed-size call stack — convert recursion to an explicit array stack.",
      },
      {
        scenario:
          "A Node server starts at 120 MB RAM and climbs to 2 GB over 3 days until Docker kills it with exit code 137.",
        choices: ["Stack overflow", "Heap leak + OOM kill", "CPU throttling"],
        answer: "Heap leak + OOM kill",
        why: "Something keeps holding references on the heap (cache/listener), pushing RSS past the container limit.",
      },
      {
        scenario: "Your laptop freezes and disk LED blinks nonstop after opening 80 browser tabs.",
        choices: ["DNS failure", "Stack overflow", "Page-fault thrashing (swap)"],
        answer: "Page-fault thrashing (swap)",
        why: "Working set exceeds physical RAM, so the OS spends all its time paging memory to and from disk.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain the difference between stack memory and heap memory.",
        "If JavaScript/Java has garbage collection, how can you still have a memory leak?",
        "What is virtual memory and why is it different from physical RAM?",
        "What is a stop-the-world GC pause?",
      ],
      qa: [
        {
          question: "How can a memory leak happen in a garbage-collected language like JavaScript?",
          sampleAnswer:
            "Garbage collection only frees objects that are no longer reachable from roots like globals or active call stacks. If you forget to remove an event listener, clear a timer, or bound an in-memory Map cache, the runtime thinks you still need that data and never frees it.",
        },
        {
          question: "Why does virtual memory matter for backend engineers?",
          sampleAnswer:
            "Every process sees its own protected virtual address space mapped onto 4 KB pages. That gives isolation and lets you allocate lazily, but real performance depends on RSS fitting in physical RAM — once pages spill to disk swap, latency drops off a cliff, or the Linux OOM killer terminates the process.",
        },
      ],
    },
    quiz: {
      question:
        "Which memory region holds a local primitive variable inside a short helper function, and how is it freed?",
      options: [
        {
          label: "The heap — waits for the OS swapper to delete it",
          isCorrect: false,
          feedback: "Swapping moves pages to disk; it does not free live variables.",
        },
        {
          label: "Disk page cache — freed on reboot",
          isCorrect: false,
          feedback: "Page cache holds file blocks read from disk, not local function variables.",
        },
        {
          label: "The stack — freed automatically the instant the function returns",
          isCorrect: true,
          feedback:
            "Stack frames are popped immediately on return with zero garbage-collection overhead.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: OS ഉം runtime മെമ്മറി മോഡലും",
        oneLiner:
          "ഓരോ process-നും virtual memory എന്നൊരു വ്യാജ മെമ്മറി മാപ്പ് ഉണ്ട്. വേഗതയുള്ള stack function call-കൾക്കും, വലിപ്പമുള്ള heap objects-നും ഉപയോഗിക്കുന്നു.",
        whatIsIt:
          "ഒരു function ഓടുമ്പോഴുള്ള ചെറിയ local variables stack-ൽ സൂക്ഷിക്കുന്നു. കൂടുതൽ നേരം നിലനിൽക്കേണ്ട objects heap-ൽ സൂക്ഷിക്കുന്നു. Virtual memory വഴി OS ഓരോ process-നും സുരക്ഷിതമായി RAM 4 KB pages ആയി വീതിച്ചു നൽകുന്നു.",
        whyItMatters:
          "Production-ൽ മെമ്മറി പിഴവുകൾ OOM crash, swap കാരണം കടുത്ത വേഗതക്കുറവ്, അല്ലെങ്കിൽ GC pause മൂലമുള്ള p99 spike ആയിട്ടാണ് വരുന്നത്.",
        analogy:
          "Stack എന്നാൽ മുകളിൽ നിന്ന് മാത്രം എടുക്കുകയും വെക്കുകയും ചെയ്യുന്ന ഒരു sticky-note പാഡ് പോലെയാണ്. Heap എന്നാൽ ആവശ്യമുള്ള വലിപ്പത്തിൽ സ്ഥലം കിട്ടുന്ന ഒരു store room പോലെയാണ് — ആരും ഉപയോഗിക്കാത്ത സാധനങ്ങൾ GC വൃത്തിയാക്കും.",
        realWorldUse:
          "Docker container RAM limit നിശ്ചയിക്കൽ, Chrome DevTools-ൽ memory leak കണ്ടെത്തൽ, V8 heap limit tuning.",
        thinkFirst: [
          {
            question: "Maximum call stack exceeded എന്നാണോ crash ആയത്?",
            ifYes: "ആഴത്തിലുള്ള recursion പരിശോധിക്കുക — loop ആക്കി മാറ്റുക.",
            ifNo: "വളർന്നു കൊണ്ടിരിക്കുന്ന cache അല്ലെങ്കിൽ listener കാരണം heap leak ആണോ എന്ന് നോക്കുക.",
          },
          {
            question: "Requests തീർന്ന ശേഷവും RAM താഴേക്ക് പോകുന്നില്ലേ?",
            ifYes:
              "എവിടെയോ reference (Map, listener, timer) ബാക്കി കിടപ്പുണ്ട് — GC-ക്ക് അത് കളയാൻ പറ്റില്ല.",
            ifNo: "കയറിയിറങ്ങുന്നത് സാധാരണ GC പ്രവർത്തനമാണ്.",
          },
          {
            question: "CPU കുറവായിട്ടും server പെട്ടെന്ന് വളരെ വേഗത കുറഞ്ഞോ?",
            ifYes: "Disk swap പരിശോധിക്കുക — RAM തികയാതെ disk-ലേക്ക് മാറ്റുകയാകാം.",
            ifNo: "GC pause അല്ലെങ്കിൽ lock കാത്തിരിപ്പ് നോക്കുക.",
          },
        ],
        howItWorks: [
          "Function വിളിക്കുമ്പോൾ അതിന്റെ frame വേഗത്തിൽ stack-ലേക്ക് കയറും.",
          "Return ചെയ്യുമ്പോൾ ആ frame ഉടൻ ഒഴിയും — GC വേണ്ട.",
          "Object ഉണ്ടാക്കുമ്പോൾ heap-ൽ സ്ഥലം കൊടുക്കും; ഉപയോഗിക്കുമ്പോൾ മാത്രമേ OS യഥാർത്ഥ RAM നൽകൂ.",
          "Node/Java പോലുള്ള runtimes-ൽ GC ഉപയോഗത്തിലില്ലാത്ത heap objects കണ്ടെത്തും.",
          "വേണ്ടാത്ത objects വൃത്തിയാക്കുമ്പോൾ ചിലപ്പോൾ ചെറിയ pause ഉണ്ടാകാം.",
          "RAM മുഴുവൻ തീർന്നാൽ Linux swap ഉപയോഗിക്കുകയോ OOM killer വഴി വലിയ process നിർത്തുകയോ ചെയ്യും.",
        ],
        wordsToKnow: [
          { term: "Stack", plain: "Function call-കൾ സൂക്ഷിക്കുന്ന വേഗമുള്ള ചെറിയ സ്ഥലം." },
          { term: "Heap", plain: "വലിയ objects-ഉം arrays-ഉം സൂക്ഷിക്കുന്ന തുറന്ന മെമ്മറി." },
          { term: "Virtual memory", plain: "ഓരോ process-നും OS നൽകുന്ന സ്വകാര്യ മെമ്മറി മാപ്പ്." },
          { term: "RSS", plain: "Process യഥാർത്ഥത്തിൽ ഉപയോഗിക്കുന്ന physical RAM അളവ്." },
          { term: "Paging / Swap", plain: "RAM തികയാത്തപ്പോൾ 4 KB chunks disk-ലേക്ക് മാറ്റുന്നത്." },
          { term: "OOM killer", plain: "സിസ്റ്റം രക്ഷിക്കാൻ Linux വലിയ process-നെ നിർത്തുന്ന സംവിധാനം." },
        ],
        whenToUse:
          "Stack overflow, Node memory leak, p99 GC spike, Linux OOM kill എന്നിവ debug ചെയ്യാൻ ഈ മോഡൽ ഉപയോഗിക്കുക. Virtual memory allocation കണ്ടു RAM ഉപയോഗം എന്ന് തെറ്റിദ്ധരിക്കരുത്.",
        complexityOrCost: "Stack: O(1) വേഗം · Heap + GC: ട്രാക്കിംഗ് ചെലവും അപൂർവ്വം pause spike-ഉം",
        commonTrap:
          "GC ഉള്ളത് കൊണ്ട് memory leak ഉണ്ടാകില്ലെന്ന് കരുതുന്നത് — global Map അല്ലെങ്കിൽ forgotten listener ഉണ്ടെങ്കിൽ GC അത് കളയില്ല.",
        edgeCases: [
          "Stack overflow: ആഴത്തിലുള്ള recursion stack നിറയ്ക്കും.",
          "GC memory leak: മാറ്റാത്ത listeners അല്ലെങ്കിൽ unbounded cache.",
          "Swap storm: RAM കവിഞ്ഞ് disk-ലേക്ക് പോകുമ്പോൾ വേഗത കുത്തനെ കുറയും.",
          "OOM killer: Docker memory limit കവിഞ്ഞാൽ exit code 137.",
          "GC pause: പഴയ objects വൃത്തിയാക്കുമ്പോൾ p99 latency കൂടും.",
        ],
        interview: {
          howItIsAsked: [
            "Stack-ഉം heap-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Garbage collector ഉണ്ടായിട്ടും memory leak എങ്ങനെ ഉണ്ടാകാം?",
            "Virtual memory-ഉം physical RAM-ഉം തമ്മിൽ എന്താണ് വ്യത്യാസം?",
            "Stop-the-world GC pause എന്നാൽ എന്താണ്?",
          ],
          qa: [
            {
              question: "JavaScript-ൽ GC ഉണ്ടായിട്ടും memory leak എങ്ങനെ സംഭവിക്കും?",
              sampleAnswer:
                "എവിടെയെങ്കിലും നിന്ന് എത്താൻ പറ്റാത്ത (unreachable) objects മാത്രമേ GC കളയൂ. Event listener നീക്കാതിരുന്നാലോ cache limit വെക്കാതിരുന്നാലോ ആ objects എന്നും മെമ്മറിയിൽ കിടക്കും.",
            },
            {
              question: "Virtual memory backend engineer അറിയേണ്ടത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "Virtual memory സുരക്ഷ നൽകുമെങ്കിലും വേഗത യഥാർത്ഥ RAM (RSS) അനുസരിച്ചിരിക്കും. RAM തീർന്ന് swap തുടങ്ങിയാൽ latency വളരെ കൂടും അല്ലെങ്കിൽ OOM killer process നിർത്തും.",
            },
          ],
        },
        fadedCode: {
          title: "Heap growth തടയുക — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "boundedCache MAX_ENTRIES-ൽ എത്തുമ്പോൾ ഏത് ലൈൻ memory leak തടയും?",
          codeBefore: `if (boundedCache.size >= MAX_ENTRIES) {
  const oldestKey = boundedCache.keys().next().value;
  `,
          codeAfter: `
}
boundedCache.set(id, profile);`,
          options: [
            {
              label: "boundedCache.delete(oldestKey);",
              isCorrect: true,
              feedback: "പഴയ key മാറ്റുമ്പോൾ reference നഷ്ടമാകും, അങ്ങനെ GC ആ മെമ്മറി തിരികെ എടുക്കും.",
            },
            {
              label: "console.log(oldestKey);",
              isCorrect: false,
              feedback: "Log ചെയ്യുന്നത് reference മാറ്റില്ല — Map വീണ്ടും വളരും.",
            },
            {
              label: "const temp = oldestKey;",
              isCorrect: false,
              feedback: "അത് copy മാത്രമാണ് — entry Map-ൽ തന്നെ കിടക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "50,000-node tree-ൽ recursive DFS ഓടിയപ്പോൾ Maximum call stack size exceeded വന്നു.",
            choices: ["Stack overflow", "Heap leak", "Swap storm"],
            answer: "Stack overflow",
            why: "ചെറിയ call stack നിറഞ്ഞതാണ് കാരണം — loop ഉപയോഗിക്കുക.",
          },
          {
            scenario: "Node server 120 MB-ൽ തുടങ്ങി 3 ദിവസം കൊണ്ട് 2 GB ആയി exit code 137-ൽ crash ആയി.",
            choices: ["Stack overflow", "Heap leak + OOM kill", "CPU throttling"],
            answer: "Heap leak + OOM kill",
            why: "Cache അല്ലെങ്കിൽ listener വഴി heap വളർന്ന് container limit കടന്നു.",
          },
          {
            scenario: "80 ടാബുകൾ തുറന്നപ്പോൾ ലാപ്ടോപ്പ് നിശ്ചലമായി disk LED തുടർച്ചയായി മിന്നി.",
            choices: ["DNS failure", "Stack overflow", "Page-fault thrashing (swap)"],
            answer: "Page-fault thrashing (swap)",
            why: "RAM തികയാതെ OS disk swap ചെയ്തതാണ് വേഗത കുറയാൻ കാരണം.",
          },
        ],
        quiz: {
          question: "ഒരു ചെറിയ function-നുള്ളിലെ local variable എവിടെയാണ് വെക്കുക, എങ്ങനെ ഒഴിയും?",
          options: [
            {
              label: "Stack-ൽ — function return ചെയ്യുമ്പോൾ തന്നെ തനിയെ ഒഴിയും",
              isCorrect: true,
              feedback: "ശരി! Stack frame ഉടൻ pop ആകും, GC ആവശ്യമില്ല.",
            },
            {
              label: "Heap-ൽ — OS swapper അത് delete ചെയ്യും",
              isCorrect: false,
              feedback: "Swap ചെയ്യുന്നത് disk-ലേക്ക് മാറ്റലാണ്, delete ചെയ്യലല്ല.",
            },
            {
              label: "Disk page cache-ൽ — reboot-ൽ മാത്രം ഒഴിയും",
              isCorrect: false,
              feedback: "Page cache ഫയലുകൾക്ക് വേണ്ടിയുള്ളതാണ്.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Stack vs Heap inside a running process",
    goal: "See how fast automatic stack cleanup compares to flexible heap allocation with GC.",
    leftLabel: "Call Stack",
    rightLabel: "Heap + Garbage Collector",
    steps: [
      {
        badge: "1 · Allocate",
        caption:
          "Calling a function pushes locals on the stack instantly. Objects request space on the heap.",
        left: {
          title: "Push frame (x = 42)",
          detail: "Moves one pointer down",
          metric: "~1 ns · fixed size",
          progress: 25,
          tone: "ok",
        },
        right: {
          title: "Allocate { user, items }",
          detail: "Tracks size & live pointers",
          metric: "Flexible size · lives longer",
          progress: 50,
          tone: "primary",
        },
        predict: {
          prompt:
            "The function returns. Which memory area is freed instantly without running the garbage collector?",
          options: [
            {
              label: "Heap",
              isCorrect: false,
              feedback:
                "Heap objects stay alive until the GC proves nothing still references them.",
            },
            {
              label: "Call Stack",
              isCorrect: true,
              feedback: "Yes! Returning simply moves the stack pointer back up — instant cleanup.",
            },
          ],
        },
      },
      {
        badge: "2 · Return",
        caption:
          "Stack pops immediately. Heap keeps objects alive if anything still references them.",
        left: {
          title: "Frame popped cleanly",
          detail: "Zero leftover garbage",
          metric: "0 GC work",
          progress: 100,
          tone: "ok",
        },
        right: {
          title: "Check reachability",
          detail: "Global Map keeps object pinned",
          metric: "Freed only when unreferenced",
          progress: 75,
          tone: "warn",
        },
      },
      {
        badge: "3 · Overflow",
        caption:
          "Too many nested calls crash the stack. Unbounded references grow the heap until OOM.",
        left: {
          title: "StackOverflow error",
          detail: "Infinite recursion hits limit",
          metric: "Typical cap: ~1–8 MB",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "GC pause or OOM kill",
          detail: "Or disk swap slowdown",
          metric: "Bound caches & listeners",
          progress: 100,
          tone: "bad",
        },
      },
    ],
  },
};

const CONCURRENCY_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
  title: "Concurrency: races, locks & deadlocks",
  category: "Type: OS coordination model (safe shared work)",
  oneLiner:
    "Concurrency bugs happen when two workers touch the same data at the same time. Use mutexes (1 owner), semaphores (N permits), or avoid shared mutable state altogether.",
  analogy:
    "A mutex is a single bathroom key — only the person who locked the door can unlock it. A semaphore is a parking lot gate with 5 tickets — up to 5 cars enter at once, and the 6th waits until one exits.",
  whenToUse:
    "USE a mutex when exactly one worker may touch shared state at a time. USE a semaphore to cap concurrent access (like max 10 DB connections). DO NOT reach for locks first if message passing, immutable data, or atomic ops remove shared state completely.",
  complexityOrCost: "Adds brief wait + lock overhead · prevents silent data corruption",
  commonTrap:
    "Acquiring two locks in opposite order (Worker A takes Lock 1 then 2; Worker B takes Lock 2 then 1) — creating a deadlock where both freeze forever.",
  guide: {
    whatIsIt:
      "A race condition happens when two workers interleave read-check-write steps so the final result depends on unlucky timing. A mutex lets only one worker inside a critical section at a time. A semaphore holds a counter of permits so up to N workers can proceed together. A deadlock happens when workers wait in a circle forever.",
    whyItMatters:
      "Concurrency bugs rarely show up on your laptop — they strike under real production traffic, silently losing updates, double-charging wallets, or hanging your entire server until restart.",
    thinkFirst: [
      {
        question: "Can you eliminate shared mutable state (immutable data, queues, or atomic ops)?",
        ifYes: "Do that first — zero locks means zero deadlocks.",
        ifNo: "Protect the critical section explicitly with a mutex, semaphore, or DB transaction.",
      },
      {
        question: "Should only ONE worker enter at a time, or up to N workers?",
        ifYes: "Use a mutex (single owner locks AND unlocks it).",
        ifNo: "Use a semaphore initialized to N permits (pool limit / rate gate).",
      },
      {
        question: "Must one worker hold multiple locks at the same time?",
        ifYes:
          "Always acquire them in one strict global order (e.g., Lock A before Lock B) to break circular wait.",
        ifNo: "Single-lock critical sections cannot circular-deadlock; keep them tiny.",
      },
    ],
    howItWorks: [
      "Spot the critical section — the few lines that read and modify shared state.",
      "Wrap check-then-act logic together (do not check outside the lock and write inside).",
      "Before entering, acquire the mutex (if locked, sleep until released).",
      "Finish the tiny memory update quickly — never run slow network calls while holding a lock.",
      "Release the lock inside a finally block so errors never leave it stuck forever.",
      "To prevent deadlocks, break at least one of the 4 conditions — usually circular wait via fixed lock order.",
    ],
    wordsToKnow: [
      {
        term: "Race condition",
        plain: "Bug where unlucky timing makes two workers corrupt shared data.",
      },
      { term: "Mutex", plain: "A lock with 1 owner at a time — only the owner unlocks it." },
      {
        term: "Semaphore",
        plain: "A counter of N permits limiting how many workers enter together.",
      },
      {
        term: "Critical section",
        plain: "The exact code block touching shared data that must stay protected.",
      },
      { term: "Deadlock", plain: "Workers wait in a circle for locks each other holds — forever." },
      {
        term: "Starvation",
        plain: "One unlucky worker keeps getting skipped and never gets the lock.",
      },
    ],
    realWorldUse:
      "Connection pools (semaphore of max 20 connections), atomic bank balance transfers (ordered locks), and protecting in-memory job queues across worker threads.",
    edgeCases: [
      "Four deadlock conditions: mutual exclusion, hold-and-wait, no preemption, and circular wait (must hold ALL 4 to deadlock — breaking circular wait with fixed lock order is the easiest fix).",
      "Check-then-act race: checking if (!exists) insert() without a lock or unique constraint lets two workers both insert duplicates.",
      "Starvation under unfair locks: fast high-priority tasks keep cutting in line ahead of a slow writer.",
      "Priority inversion: a low-priority thread holds a lock needed by a high-priority thread while a medium thread steals the CPU.",
      "Mutex vs semaphore: a mutex has ownership (same thread unlocks it); a semaphore is just a permit counter (one thread can release/signal for another).",
    ],
    codeExample: {
      language: "js",
      title: "Breaking circular deadlock by locking two accounts in fixed ID order",
      code: `async function transfer(fromAcc, toAcc, amount) {
  // Always lock lower id first so A->B and B->A never deadlock
  const [first, second] =
    fromAcc.id < toAcc.id ? [fromAcc, toAcc] : [toAcc, fromAcc];

  await first.lock();
  try {
    await second.lock();
    try {
      if (fromAcc.balance < amount) throw new Error("Insufficient funds");
      fromAcc.balance -= amount;
      toAcc.balance += amount;
    } finally {
      second.unlock();
    }
  } finally {
    first.unlock();
  }
}`,
    },
    fadedCode: {
      title: "Deadlock-safe lock order — fill the missing line",
      prompt:
        "Which ordering ensures transfer(1, 2) and transfer(2, 1) acquire locks in the exact same order?",
      codeBefore: `async function transfer(fromAcc, toAcc, amount) {
  `,
      codeAfter: `
  await first.lock();
  await second.lock();`,
      options: [
        {
          label: "const [first, second] = [toAcc, fromAcc];",
          isCorrect: false,
          feedback: "Still flips order based on caller direction — deadlocks just as easily.",
        },
        {
          label:
            "const [first, second] = fromAcc.id < toAcc.id ? [fromAcc, toAcc] : [toAcc, fromAcc];",
          isCorrect: true,
          feedback: "Fixed ascending ID order breaks circular wait completely, stopping deadlocks.",
        },
        {
          label: "const [first, second] = [fromAcc, toAcc];",
          isCorrect: false,
          feedback:
            "If one request sends (1, 2) and another sends (2, 1), they lock opposite accounts and deadlock.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Allow at most 5 concurrent PDF conversions at the same time so RAM stays safe.",
        choices: ["Semaphore (permits = 5)", "Mutex (1 owner)", "No sync needed"],
        answer: "Semaphore (permits = 5)",
        why: "A semaphore caps concurrency at N slots — a mutex would needlessly limit you to 1.",
      },
      {
        scenario: "Two background threads both increment the same plain shared counter in memory.",
        choices: [
          "Semaphore (permits = 5)",
          "Mutex or atomic increment",
          "Read-write lock (shared mode)",
        ],
        answer: "Mutex or atomic increment",
        why: "Read-add-write is not atomic; an atomic op or mutex prevents lost increments.",
      },
      {
        scenario:
          "Two threads freeze permanently at 0% CPU after both trying to lock account A and account B.",
        choices: ["Stack overflow", "Cache miss", "Deadlock (circular wait)"],
        answer: "Deadlock (circular wait)",
        why: "Opposite lock acquisition order creates a permanent wait cycle — sort lock order by ID.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between a mutex and a semaphore?",
        "What are the four conditions for a deadlock and how do you prevent one?",
        "Why can check-then-act fail even when each individual call is thread-safe?",
      ],
      qa: [
        {
          question: "How do you explain mutex vs semaphore in one clear sentence?",
          sampleAnswer:
            "A mutex enforces exclusive ownership — only one thread enters and that same thread unlocks it. A semaphore tracks a count of permits so up to N threads can access a resource pool at once, and any thread can release a permit.",
        },
        {
          question: "What is the most practical way to prevent deadlocks in real code?",
          sampleAnswer:
            "Break circular wait by enforcing a single global lock order (for example, always lock records by ascending primary key ID), keep critical sections tiny with no network calls inside, and always release locks in finally blocks.",
        },
      ],
    },
    quiz: {
      question:
        "Which of the following is the simplest, most reliable way to break a two-lock deadlock?",
      options: [
        {
          label: "Catch errors only without unlocking",
          isCorrect: false,
          feedback:
            "Forgetting to unlock leaves the lock held forever, freezing every future caller.",
        },
        {
          label: "Always acquire multiple locks in one fixed order (like ascending ID)",
          isCorrect: true,
          feedback:
            "Fixed order breaks the circular wait condition so two threads can never wait on each other in a loop.",
        },
        {
          label: "Make the critical section wait longer before locking",
          isCorrect: false,
          feedback: "Delays only hide the timing bug temporarily — under load it still deadlocks.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: OS കോർഡിനേഷൻ മോഡൽ (സുരക്ഷിതമായ പങ്കിട്ട ജോലി)",
        oneLiner:
          "രണ്ട് workers ഒരേ സമയം ഒരേ ഡാറ്റ മാറ്റുമ്പോഴാണ് race condition ഉണ്ടാകുന്നത്. Mutex (1 ഉടമ), Semaphore (N അനുമതികൾ), അല്ലെങ്കിൽ പങ്കിട്ട ഡാറ്റ ഒഴിവാക്കൽ വഴി ഇത് തടയാം.",
        whatIsIt:
          "ഒരു worker വായിച്ച ഡാറ്റ മറ്റൊന്ന് മാറ്റിയിട്ട് ആദ്യത്തേത് തെറ്റായി എഴുതുന്നതാണ് race condition. Mutex ഒരൊറ്റ worker-നെ മാത്രമേ അകത്തേക്ക് വിടൂ. Semaphore ഒരേ സമയം N workers-നെ അനുവദിക്കും. പരസ്പരം കാത്തുനിൽക്കുന്ന ചക്രമാണ് deadlock.",
        whyItMatters:
          "ഇത്തരം bugs ലാപ്ടോപ്പിൽ കാണാറില്ല — യഥാർത്ഥ traffic-ലാണ് പണം രണ്ടുതവണ കുറയുകയോ സർവർ നിശ്ചലമാകുകയോ ചെയ്യുന്നത്.",
        analogy:
          "Mutex എന്നാൽ ഒരു bathroom key പോലെയാണ് — പൂട്ടിയ ആൾ തന്നെ തുറക്കണം. Semaphore എന്നാൽ 5 ടിക്കറ്റുള്ള parking gate പോലെയാണ് — ഒരേ സമയം 5 കാറുകൾക്ക് കയറാം.",
        realWorldUse:
          "DB connection pools (semaphore), ബാങ്ക് ബാലൻസ് കൈമാറ്റം (ordered locks), worker thread queues സംരക്ഷണം.",
        thinkFirst: [
          {
            question: "പങ്കിട്ട ഡാറ്റ ഒഴിവാക്കാൻ പറ്റുമോ (immutable data / message queue / atomic op)?",
            ifYes: "അതാണ് ഏറ്റവും നല്ലത് — lock ഇല്ലെങ്കിൽ deadlock-ഉം ഇല്ല.",
            ifNo: "Mutex, semaphore അല്ലെങ്കിൽ DB transaction ഉപയോഗിക്കുക.",
          },
          {
            question: "ഒരേ സമയം ഒരാൾ മതിയോ അതോ N പേർ വേണമോ?",
            ifYes: "Mutex ഉപയോഗിക്കുക.",
            ifNo: "N permits ഉള്ള Semaphore ഉപയോഗിക്കുക.",
          },
          {
            question: "ഒരേ സമയം ഒന്നിൽ കൂടുതൽ locks എടുക്കണോ?",
            ifYes: "എപ്പോഴും ഒരേ ക്രമത്തിൽ (ഉദാ: ascending ID) lock എടുക്കുക.",
            ifNo: "ഒറ്റ lock deadlock ആകില്ല — പക്ഷേ ചെറിയ സമയത്തേക്ക് മാത്രം പിടിക്കുക.",
          },
        ],
        howItWorks: [
          "പങ്കിട്ട ഡാറ്റ മാറ്റുന്ന ചെറിയ ഭാഗം (critical section) കണ്ടെത്തുക.",
          "Check ചെയ്യുന്നതും update ചെയ്യുന്നതും ഒരുമിച്ച് lock-നുള്ളിൽ വെക്കുക.",
          "അകത്ത് കടക്കും മുൻപ് mutex acquire ചെയ്യുക.",
          "വേഗത്തിൽ update തീർക്കുക — lock-നുള്ളിൽ slow API call ചെയ്യരുത്.",
          "Error വന്നാലും lock തുറക്കാൻ finally block-ൽ release ചെയ്യുക.",
          "Deadlock തടയാൻ എപ്പോഴും ഒരേ ക്രമത്തിൽ locks എടുക്കുക.",
        ],
        wordsToKnow: [
          { term: "Race condition", plain: "സമയപ്പിഴവ് കാരണം രണ്ട് workers ഡാറ്റ തെറ്റിക്കുന്നത്." },
          { term: "Mutex", plain: "ഒരൊറ്റ worker-ന് മാത്രം പ്രവേശനം നൽകുന്ന lock." },
          { term: "Semaphore", plain: "ഒരേ സമയം N പേർക്ക് കടക്കാനുള്ള permit counter." },
          { term: "Critical section", plain: "സംരക്ഷിക്കേണ്ട പങ്കിട്ട ഡാറ്റ മാറ്റുന്ന കോഡ് ഭാഗം." },
          { term: "Deadlock", plain: "രണ്ട് workers പരസ്പരം കാത്തുനിൽക്കുന്ന അവസാനിക്കാത്ത കുരുക്ക്." },
          { term: "Starvation", plain: "ഒരു worker-ന് മാത്രം ഒരിക്കലും അവസരം കിട്ടാത്ത അവസ്ഥ." },
        ],
        whenToUse:
          "ഒരേ സമയം ഒരാൾ മതിയെങ്കിൽ mutex, pool limit വേണമെങ്കിൽ semaphore ഉപയോഗിക്കുക. പങ്കിട്ട mutable state ഒഴിവാക്കാൻ കഴിയുമെങ്കിൽ ആദ്യം അതാണ് തിരഞ്ഞെടുക്കേണ്ടത്.",
        complexityOrCost: "ചെറിയ കാത്തിരിപ്പും lock ചെലവും · ഡാറ്റ സുരക്ഷിതമാക്കുന്നു",
        commonTrap: "രണ്ട് locks വിപരീത ക്രമത്തിൽ എടുത്ത് deadlock ഉണ്ടാക്കുന്നത്.",
        edgeCases: [
          "4 deadlock വ്യവസ്ഥകൾ: mutual exclusion, hold-and-wait, no preemption, circular wait.",
          "Check-then-act race: lock ഇല്ലാതെ exists നോക്കി insert ചെയ്യുമ്പോൾ duplicate വരും.",
          "Starvation: unfair lock കാരണം ഒരാൾക്ക് മാത്രം ഊഴം കിട്ടാതെ വരാം.",
          "Priority inversion: ചെറിയ ജോലി വലിയ ജോലിക്ക് വേണ്ട lock പിടിച്ചുവെക്കുന്നത്.",
          "Mutex vs semaphore: mutex-ന് ഉടമസ്ഥത ഉണ്ട്; semaphore വെറും permit counter ആണ്.",
        ],
        interview: {
          howItIsAsked: [
            "Mutex-ഉം semaphore-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Deadlock ഉണ്ടാകുന്ന 4 വ്യവസ്ഥകളും അത് തടയുന്ന വഴിയും?",
            "Check-then-act എന്തുകൊണ്ട് പരാജയപ്പെടാം?",
          ],
          qa: [
            {
              question: "Mutex-ഉം semaphore-ഉം ഒറ്റവാക്യത്തിൽ എങ്ങനെ പറയും?",
              sampleAnswer:
                "Mutex ഒരാൾക്ക് മാത്രമേ അകത്ത് കടക്കാൻ അനുമതി നൽകൂ, അയാൾ തന്നെ അത് തുറക്കണം. Semaphore ഒരു permit counter ആണ് — N പേർക്ക് ഒരുമിച്ച് കടക്കാം.",
            },
            {
              question: "Production-ൽ deadlock എങ്ങനെ തടയാം?",
              sampleAnswer:
                "എല്ലാ records-ഉം ഒരേ ക്രമത്തിൽ (ascending ID) lock ചെയ്യുക, lock-നുള്ളിൽ external API calls ഒഴിവാക്കുക, finally-ൽ unlock ചെയ്യുക.",
            },
          ],
        },
        fadedCode: {
          title: "Deadlock-safe lock order — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "transfer(1, 2)-ഉം transfer(2, 1)-ഉം ഒരേ ക്രമത്തിൽ lock എടുക്കാൻ ഏത് ലൈൻ വേണം?",
          codeBefore: `async function transfer(fromAcc, toAcc, amount) {
  `,
          codeAfter: `
  await first.lock();
  await second.lock();`,
          options: [
            {
              label: "const [first, second] = [fromAcc, toAcc];",
              isCorrect: false,
              feedback: "ഇത് വിപരീത ക്രമത്തിൽ lock എടുത്ത് deadlock ഉണ്ടാക്കും.",
            },
            {
              label: "const [first, second] = [toAcc, fromAcc];",
              isCorrect: false,
              feedback: "ഇതും direction അനുസരിച്ച് ക്രമം മാറ്റുന്നതിനാൽ deadlock ആകും.",
            },
            {
              label:
                "const [first, second] = fromAcc.id < toAcc.id ? [fromAcc, toAcc] : [toAcc, fromAcc];",
              isCorrect: true,
              feedback: "ശരി! Ascending ID ക്രമം circular wait ഒഴിവാക്കുന്നു.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "RAM സുരക്ഷിതമാക്കാൻ ഒരേ സമയം പരമാവധി 5 PDF conversion മാത്രമേ അനുവദിക്കാവൂ.",
            choices: ["Semaphore (permits = 5)", "Mutex (1 owner)", "No sync needed"],
            answer: "Semaphore (permits = 5)",
            why: "N slots പരിമിതപ്പെടുത്താൻ semaphore ആണ് ശരിയായ ഉപകരണം.",
          },
          {
            scenario: "രണ്ട് background threads ഒരേ plain counter മെമ്മറിയിൽ കൂട്ടുന്നു.",
            choices: [
              "Semaphore (permits = 5)",
              "Mutex or atomic increment",
              "Read-write lock (shared mode)",
            ],
            answer: "Mutex or atomic increment",
            why: "Increment atomic അല്ലാത്തതിനാൽ lost update തടയാൻ mutex അല്ലെങ്കിൽ atomic op വേണം.",
          },
          {
            scenario: "A, B accounts lock ചെയ്യാൻ നോക്കി രണ്ട് threads 0% CPU-ൽ എന്നെന്നേക്കുമായി നിന്നു.",
            choices: ["Stack overflow", "Cache miss", "Deadlock (circular wait)"],
            answer: "Deadlock (circular wait)",
            why: "വിപരീത lock ക്രമം കാരണം circular wait ഉണ്ടായി — ID അനുസരിച്ച് lock എടുക്കുക.",
          },
        ],
        quiz: {
          question: "രണ്ട് lock-കൾ തമ്മിലുള്ള deadlock തടയാനുള്ള ഏറ്റവും ലളിതമായ വഴി ഏതാണ്?",
          options: [
            {
              label: "Lock എടുക്കും മുൻപ് കുറച്ച് കൂടുതൽ sleep ചെയ്യുക",
              isCorrect: false,
              feedback: "അത് bug ഒളിപ്പിക്കുക മാത്രമേ ചെയ്യൂ — load വരുമ്പോൾ വീണ്ടും deadlock ആകും.",
            },
            {
              label: "Error വന്നാൽ unlock ചെയ്യാതിരിക്കുക",
              isCorrect: false,
              feedback: "അത് lock എന്നെന്നേക്കുമായി അടച്ചിട്ട് എല്ലാവരെയും തടയും.",
            },
            {
              label: "എപ്പോഴും ഒരേ ക്രമത്തിൽ (ascending ID) locks എടുക്കുക",
              isCorrect: true,
              feedback: "അതെ! Fixed lock order circular wait എന്ന വ്യവസ്ഥ തകർക്കുന്നു.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Two threads increment counter = 0",
    goal: "Watch how unprotected read-modify-write loses an update vs a mutex.",
    leftLabel: "No lock (lost update)",
    rightLabel: "With Mutex (safe)",
    steps: [
      {
        badge: "1 · Read",
        caption: "Both threads start at the same moment. Without a lock, both read 0.",
        left: {
          title: "T1 & T2 both read 0",
          detail: "Interleaved reads collide",
          metric: "counter = 0 (stale!)",
          progress: 33,
          tone: "warn",
        },
        right: {
          title: "T1 locks mutex, reads 0",
          detail: "T2 sleeps waiting cleanly",
          metric: "1 thread inside",
          progress: 33,
          tone: "primary",
        },
        predict: {
          prompt:
            "Both threads add 1 and write back. After BOTH finish without a lock, what is counter?",
          options: [
            {
              label: "1 (one increment is silently lost!)",
              isCorrect: true,
              feedback: "Yes! Both computed 0 + 1 = 1 and overwrote each other.",
            },
            {
              label: "2 (always exact)",
              isCorrect: false,
              feedback:
                "Without a lock or atomic op, the second write overwrites the first with 1.",
            },
          ],
        },
      },
      {
        badge: "2 · Write",
        caption:
          "With no lock, both write 1. With a mutex, T1 writes 1 and unlocks so T2 reads fresh 1.",
        left: {
          title: "Both write 1",
          detail: "T2 overwrites T1's update",
          metric: "counter = 1 (BUG!)",
          progress: 70,
          tone: "bad",
        },
        right: {
          title: "T1 writes 1, unlocks",
          detail: "T2 wakes up and reads 1",
          metric: "counter = 1 -> next: 2",
          progress: 70,
          tone: "primary",
        },
      },
      {
        badge: "3 · Final",
        caption: "Mutex guarantees both increments stick — counter ends at 2 every single time.",
        left: {
          title: "Corrupted final value",
          detail: "Silent data loss under load",
          metric: "Final: 1 (expected 2)",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Exact final value",
          detail: "Serialized critical section",
          metric: "Final: 2 (correct)",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const NON_BLOCKING_IO_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "blocking-vs-non-blocking-i-o-async-i-o-and-how-epoll-kqueue-enable-node-s-model",
  title: "Non-blocking I/O, epoll & Node",
  category: "Type: OS I/O model (how 1 thread serves 10k users)",
  oneLiner:
    "Instead of parking one heavy thread to wait on every slow network socket, Node registers all sockets with the OS (epoll on Linux, kqueue on macOS) and wakes up only when data actually arrives.",
  analogy:
    "A blocking restaurant hires 1 waiter per table who stands frozen until that customer finishes eating. A non-blocking restaurant has 1 sharp waiter who drops off menus, keeps moving, and walks over only when a table presses its buzzer (epoll/kqueue).",
  whenToUse:
    "USE non-blocking event-loop I/O for high-concurrency network apps (APIs, chat servers, proxies, streaming). DO NOT run heavy CPU work (image resize, huge JSON.parse, sync crypto) directly on Node's single JS thread — offload to worker threads or a queue.",
  complexityOrCost: "epoll/kqueue: O(ready events) · not O(total open connections)",
  commonTrap:
    "Thinking Node never uses threads — libuv still runs a small background thread pool (default 4 threads) for disk fs calls and dns.lookup(), and a single slow CPU loop blocks every user at once.",
  guide: {
    whatIsIt:
      "In blocking I/O, calling read() pauses your thread until the network or disk replies. In non-blocking I/O, the OS returns immediately and tracks thousands of waiting sockets for you. epoll (Linux) and kqueue (macOS) maintain a ready list so your event loop only visits sockets that actually have bytes waiting — not all 10,000 idle ones.",
    whyItMatters:
      "This is how one single Node.js process handles 10,000 concurrent HTTP or WebSocket connections with a fraction of the RAM of a thread-per-request server. It also explains why one tiny synchronous loop freezes every single customer simultaneously.",
    thinkFirst: [
      {
        question: "Does this endpoint mostly wait on network sockets (DB, Redis, external APIs)?",
        ifYes: "Event loop + epoll/kqueue handles thousands of callers effortlessly on one thread.",
        ifNo: "It burns CPU — offload to worker_threads or a background job queue.",
      },
      {
        question: "Is it calling local fs or dns.lookup() heavily?",
        ifYes:
          "Remember libuv's default 4-thread pool can saturate — tune UV_THREADPOOL_SIZE or use dns.resolve().",
        ifNo: "Network TCP sockets bypass the thread pool via epoll/kqueue directly.",
      },
      {
        question: "Are fast producers pushing data faster than slow clients can read?",
        ifYes:
          "Respect stream backpressure (pause/drain) so RAM does not explode buffering responses.",
        ifNo: "Normal async streaming stays lightweight.",
      },
    ],
    howItWorks: [
      "Your server opens a network socket and sets it to non-blocking mode.",
      "Node hands the socket to the OS multiplexer (epoll on Linux, kqueue on macOS).",
      "Thousands of idle sockets sleep inside the kernel using tiny memory — zero JS threads blocked.",
      "When packets arrive on socket #412, the OS puts #412 onto the ready list in O(1).",
      "The event loop asks epoll/kqueue for ready events, receives [#412], and runs only its callback.",
      "When the callback finishes fast, the loop immediately handles the next ready event.",
    ],
    wordsToKnow: [
      { term: "Blocking I/O", plain: "Thread freezes and waits doing nothing until data arrives." },
      {
        term: "Non-blocking I/O",
        plain: "Ask OS to notify later so the thread keeps serving others.",
      },
      {
        term: "epoll / kqueue",
        plain: "OS bell board that hands you only the sockets ready right now.",
      },
      {
        term: "libuv thread pool",
        plain: "Hidden 4-thread helper pool Node uses for fs and dns.lookup().",
      },
      {
        term: "File descriptor (ulimit -n)",
        plain: "OS ticket number assigned to every open socket or file.",
      },
      {
        term: "Backpressure",
        plain: "Slowing down a fast writer so a slow reader does not blow up RAM.",
      },
    ],
    realWorldUse:
      "Node.js, Nginx, Redis, Envoy proxy, and Go's netpoller all rely on epoll/kqueue to serve huge connection counts with minimal RAM.",
    edgeCases: [
      "CPU-heavy work (bcrypt sync, image resize, 50 MB JSON.parse) freezes Node's single JS thread — every other user's ping stalls.",
      "dns.lookup() vs dns.resolve*(): dns.lookup() uses the 4-thread libuv pool (can choke under spikes); dns.resolve*() uses c-ares async DNS directly.",
      "select/poll vs epoll/kqueue: old select/poll scans all O(n) sockets on every tick; epoll/kqueue returns only the O(k) ready sockets.",
      "Open file-descriptor limit (ulimit -n / EMFILE): every socket needs an FD; default limits (like 1024) break before you ever reach 10k connections.",
      "Backpressure: piping a fast file or DB stream into a slow mobile client without respecting drain buffers gigabytes in RAM.",
    ],
    codeExample: {
      language: "js",
      title: "Why sync CPU work freezes the event loop — and async yields cleanly",
      code: `// BAD: blocks ALL users until the loop ends
function badHealthCheck() {
  const end = Date.now() + 500;
  while (Date.now() < end) {} // event loop frozen!
  return "ok";
}

// GOOD: I/O yields to epoll/kqueue while waiting for DB or HTTP
async function goodHandler(req, res) {
  const data = await fetch("https://api.example.com/status");
  return res.end(await data.text());
}`,
    },
    fadedCode: {
      title: "Avoiding libuv thread pool saturation — fill the missing line",
      prompt: "Which DNS call bypasses libuv's 4-thread pool using c-ares async sockets?",
      codeBefore: `import dns from "node:dns/promises";
// Under heavy load, lookup() can saturate UV_THREADPOOL_SIZE=4
`,
      codeAfter: `
console.log(addresses);`,
      options: [
        {
          label: 'const addresses = await dns.resolve4("example.com");',
          isCorrect: true,
          feedback:
            "dns.resolve4 talks over non-blocking c-ares sockets directly instead of consuming a libuv thread.",
        },
        {
          label: 'const addresses = await dns.lookup("example.com");',
          isCorrect: false,
          feedback:
            "dns.lookup calls OS getaddrinfo on libuv's 4-thread pool, which can bottleneck under spikes.",
        },
        {
          label: 'const addresses = await fs.readFile("hosts");',
          isCorrect: false,
          feedback:
            "File reads also go through libuv's thread pool and do not resolve live DNS records.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "An Nginx or Node server holds 10,000 mostly idle SSE connections without allocating 10,000 threads.",
        choices: [
          "epoll / kqueue ready-event loop",
          "Blocking thread-per-socket",
          "Busy-wait while loop",
        ],
        answer: "epoll / kqueue ready-event loop",
        why: "epoll/kqueue tracks idle sockets inside the kernel and wakes the loop only when bytes arrive.",
      },
      {
        scenario:
          "Resizing uploaded 4K photos inside an Express route makes /health take 4 seconds for everyone.",
        choices: [
          "Raise ulimit -n",
          "Move CPU work to worker pool/queue",
          "Enable HTTP keep-alive",
        ],
        answer: "Move CPU work to worker pool/queue",
        why: "CPU work starves Node's single JS thread — offload it off the event loop.",
      },
      {
        scenario:
          "At 1,024 concurrent sockets your Node server crashes with EMFILE: too many open files.",
        choices: [
          "Increase libuv thread pool size",
          "Enable TCP keep-alive pooling",
          "Raise OS open FD limit (ulimit -n)",
        ],
        answer: "Raise OS open FD limit (ulimit -n)",
        why: "Every TCP socket consumes one file descriptor; default 1024 caps connections before RAM runs out.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How does a single-threaded Node.js server handle 10,000 concurrent connections?",
        "What is the difference between select/poll and epoll/kqueue?",
        "What actually blocks Node's event loop in production?",
        "What uses libuv's thread pool?",
      ],
      qa: [
        {
          question: "How does Node serve 10,000 concurrent connections on one JS thread?",
          sampleAnswer:
            "It registers all non-blocking network sockets with the OS kernel using epoll on Linux or kqueue on macOS. Idle sockets consume almost no CPU and no JS thread. Only when bytes actually arrive does epoll hand the ready socket back to the event loop in O(ready) time.",
        },
        {
          question: "Does Node literally have only one thread for everything?",
          sampleAnswer:
            "Your JavaScript runs on one main thread, which is why CPU-heavy loops block everyone. Under the hood, libuv maintains a small worker pool (4 threads by default) for things that lack clean non-blocking OS APIs like local file I/O, zlib, crypto, and dns.lookup().",
        },
      ],
    },
    quiz: {
      question:
        "Why is epoll (Linux) so much faster than older select() when 10,000 sockets are open but only 3 have data?",
      options: [
        {
          label: "epoll returns only the 3 ready sockets instead of scanning all 10,000 every time",
          isCorrect: true,
          feedback:
            "O(ready events) stays fast even as idle connection count climbs into the tens of thousands.",
        },
        {
          label: "epoll skips TCP encryption automatically",
          isCorrect: false,
          feedback: "epoll only tracks I/O readiness — TLS is handled separately.",
        },
        {
          label: "epoll spawns 10,000 CPU cores",
          isCorrect: false,
          feedback: "Hardware cores stay fixed; epoll is just a smarter kernel notification queue.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: OS I/O മോഡൽ (1 thread 10k users-നെ എങ്ങനെ സേവിക്കും)",
        oneLiner:
          "ഓരോ socket-നും വേറെ thread നിർത്തുന്നതിന് പകരം Node OS-ലെ epoll/kqueue വഴി കാത്തിരിക്കുന്നു — ഡാറ്റ എത്തുമ്പോൾ മാത്രം ആ callback ഓടിക്കും.",
        whatIsIt:
          "Blocking I/O-ൽ ഡാറ്റ വരും വരെ thread നിശ്ചലമായിരിക്കും. Non-blocking I/O-ൽ epoll (Linux) / kqueue (macOS) ആയിരക്കണക്കിന് sockets നിരീക്ഷിച്ച് ഡാറ്റയുള്ളവയെ മാത്രം ready list-ൽ നൽകും.",
        whyItMatters:
          "ഇതുവഴിയാണ് ഒരു Node.js server കുറഞ്ഞ RAM ഉപയോഗിച്ച് 10,000 കണക്ഷനുകൾ കൈകാര്യം ചെയ്യുന്നത്. അതേ സമയം ഒരു slow CPU loop എല്ലാവരെയും തടയും എന്നും ഇതിൽ നിന്ന് മനസ്സിലാക്കാം.",
        analogy:
          "Blocking എന്നാൽ ഓരോ മേശയ്ക്കും ഓരോ waiter നിൽക്കുന്നതുപോലെയാണ്. Non-blocking എന്നാൽ ഒരൊറ്റ waiter എല്ലാവർക്കും buzzer നൽകി, അടിക്കുന്ന മേശയിൽ മാത്രം ചെല്ലുന്നതുപോലെയാണ്.",
        realWorldUse:
          "വലിയ connection count കുറഞ്ഞ RAM-ൽ കൈകാര്യം ചെയ്യാൻ Node.js, Nginx, Redis, Envoy proxy, Go netpoller എന്നിവയെല്ലാം epoll/kqueue ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "ഈ route പ്രധാനമായും network (DB, Redis, API) കാത്തിരിക്കുകയാണോ?",
            ifYes: "Event loop + epoll/kqueue സുഖമായി ആയിരങ്ങളെ കൈകാര്യം ചെയ്യും.",
            ifNo: "CPU-heavy ജോലിയാണ് — worker_threads അല്ലെങ്കിൽ background queue-ലേക്ക് മാറ്റുക.",
          },
          {
            question: "കൂടുതലായി fs അല്ലെങ്കിൽ dns.lookup() വിളിക്കുന്നുണ്ടോ?",
            ifYes:
              "libuv-ൽ 4 threads മാത്രമാണുള്ളത് — UV_THREADPOOL_SIZE അല്ലെങ്കിൽ dns.resolve() ഉപയോഗിക്കുക.",
            ifNo: "TCP sockets നേരിട്ട് epoll/kqueue ഉപയോഗിക്കും.",
          },
          {
            question: "Slow clients-നേക്കാൾ വേഗത്തിൽ server ഡാറ്റ തള്ളുന്നുണ്ടോ?",
            ifYes: "Backpressure (pause/drain) പാലിക്കുക — അല്ലെങ്കിൽ RAM നിറയും.",
            ifNo: "സാധാരണ async streaming സുരക്ഷിതമാണ്.",
          },
        ],
        howItWorks: [
          "Socket non-blocking mode-ൽ തുറക്കുന്നു.",
          "Node അത് OS-ന്റെ epoll / kqueue-ൽ ഏൽപ്പിക്കുന്നു.",
          "ആയിരക്കണക്കിന് idle sockets kernel-ൽ ഉറങ്ങും — JS thread free ആയിരിക്കും.",
          "Socket #412-ൽ ഡാറ്റ വരുമ്പോൾ OS അത് ready list-ൽ ചേർക്കുന്നു.",
          "Event loop ready sockets മാത്രം എടുത്ത് callback ഓടിക്കുന്നു.",
          "Callback വേഗം തീർത്ത് അടുത്ത ready event-ലേക്ക് പോകുന്നു.",
        ],
        wordsToKnow: [
          { term: "Blocking I/O", plain: "ഡാറ്റ എത്തും വരെ thread നിശ്ചലമായി കാത്തിരിക്കുന്നത്." },
          { term: "Non-blocking I/O", plain: "ഡാറ്റ വരുമ്പോൾ അറിയിക്കാൻ പറഞ്ഞ് മറ്റു ജോലി തുടരുന്നത്." },
          { term: "epoll / kqueue", plain: "ഡാറ്റയുള്ള sockets മാത്രം തിരികെ നൽകുന്ന OS സംവിധാനം." },
          {
            term: "libuv thread pool",
            plain: "fs ഉം dns.lookup()-ഉം നടത്താൻ Node ഉപയോഗിക്കുന്ന 4 threads.",
          },
          { term: "File descriptor (ulimit -n)", plain: "ഓരോ തുറന്ന socket-നും OS നൽകുന്ന നമ്പർ." },
          {
            term: "Backpressure",
            plain: "Slow client-ന് താങ്ങാൻ പറ്റുന്ന വേഗതയിലേക്ക് writer-നെ കുറയ്ക്കൽ.",
          },
        ],
        whenToUse:
          "API, chat, streaming പോലുള്ള I/O-heavy ജോലികൾക്ക് non-blocking event loop ഉപയോഗിക്കുക. Image resize, വലിയ JSON.parse പോലുള്ള CPU ജോലികൾ event loop-ൽ ചെയ്യരുത്.",
        complexityOrCost: "epoll/kqueue: O(ready events) · O(total connections) അല്ല",
        commonTrap:
          "Node-ൽ ഒരു thread മാത്രമേയുള്ളൂ എന്ന് കരുതുന്നത് — fs-നും dns.lookup()-നും libuv 4-thread pool ഉപയോഗിക്കുന്നുണ്ട്.",
        edgeCases: [
          "CPU-heavy ജോലി JS thread മുഴുവൻ തടയും.",
          "dns.lookup() 4-thread pool നിറയ്ക്കാം; dns.resolve*() നേരിട്ട് c-ares ഉപയോഗിക്കും.",
          "select/poll O(n) മുഴുവൻ scan ചെയ്യുമ്പോൾ epoll O(ready) മാത്രം നോക്കുന്നു.",
          "ulimit -n കുറവാണെങ്കിൽ EMFILE error വരും.",
          "Backpressure നോക്കാതിരുന്നാൽ RAM നിറയും.",
        ],
        interview: {
          howItIsAsked: [
            "Single-threaded Node.js 10,000 connections എങ്ങനെ കൈകാര്യം ചെയ്യുന്നു?",
            "select/poll-ഉം epoll/kqueue-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "Node event loop-നെ യഥാർത്ഥത്തിൽ block ചെയ്യുന്നത് എന്തൊക്കെ?",
            "libuv thread pool ഉപയോഗിക്കുന്നത് ഏതൊക്കെ calls?",
          ],
          qa: [
            {
              question: "Node 10,000 connections എങ്ങനെ ഒറ്റ JS thread-ൽ നടത്തുന്നു?",
              sampleAnswer:
                "എല്ലാ network sockets-ഉം epoll/kqueue വഴി kernel-ൽ ഏൽപ്പിക്കുന്നു. Idle sockets CPU എടുക്കില്ല; ഡാറ്റ വരുമ്പോൾ മാത്രം ready event കിട്ടി callback ഓടിക്കുന്നു.",
            },
            {
              question: "Node-ൽ എല്ലാം ഒറ്റ thread-ലാണോ?",
              sampleAnswer:
                "JS കോഡ് ഒറ്റ main thread-ലാണ്. പക്ഷേ local file I/O, zlib, crypto, dns.lookup() എന്നിവയ്ക്ക് libuv 4-thread pool ഉപയോഗിക്കുന്നു.",
            },
          ],
        },
        fadedCode: {
          title: "libuv pool നിറയാതിരിക്കുക — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "c-ares async sockets വഴി libuv 4-thread pool ഒഴിവാക്കുന്ന DNS call ഏത്?",
          codeBefore: `import dns from "node:dns/promises";
// Under heavy load, lookup() can saturate UV_THREADPOOL_SIZE=4
`,
          codeAfter: `
console.log(addresses);`,
          options: [
            {
              label: 'const addresses = await fs.readFile("hosts");',
              isCorrect: false,
              feedback: "File വായിക്കുന്നതും thread pool ഉപയോഗിക്കുന്നു.",
            },
            {
              label: 'const addresses = await dns.resolve4("example.com");',
              isCorrect: true,
              feedback:
                "dns.resolve4 നേരിട്ട് c-ares async sockets ഉപയോഗിക്കും — thread pool തിരക്കിലാവില്ല.",
            },
            {
              label: 'const addresses = await dns.lookup("example.com");',
              isCorrect: false,
              feedback: "dns.lookup libuv 4-thread pool ഉപയോഗിച്ച് തിരക്കിലാകും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "10,000 threads ഇല്ലാതെ തന്നെ Node server 10,000 idle SSE connections പിടിച്ചു വെക്കുന്നു.",
            choices: [
              "epoll / kqueue ready-event loop",
              "Blocking thread-per-socket",
              "Busy-wait while loop",
            ],
            answer: "epoll / kqueue ready-event loop",
            why: "Idle sockets kernel-ൽ ഉറങ്ങും; ഡാറ്റ വരുമ്പോൾ മാത്രം event loop ഉണരും.",
          },
          {
            scenario:
              "Express route-ൽ 4K photo resize ചെയ്യുമ്പോൾ എല്ലാവർക്കും /health 4 സെക്കന്റ് slow ആകുന്നു.",
            choices: [
              "Raise ulimit -n",
              "Move CPU work to worker pool/queue",
              "Enable HTTP keep-alive",
            ],
            answer: "Move CPU work to worker pool/queue",
            why: "CPU ജോലി event loop തടയുന്നു — worker-ലേക്ക് മാറ്റുക.",
          },
          {
            scenario: "1,024 കണക്ഷനിൽ EMFILE: too many open files എന്ന് crash വരുന്നു.",
            choices: [
              "Increase libuv thread pool size",
              "Enable TCP keep-alive pooling",
              "Raise OS open FD limit (ulimit -n)",
            ],
            answer: "Raise OS open FD limit (ulimit -n)",
            why: "ഓരോ socket-നും ഒരു file descriptor വേണം; 1024 പരിധി കൂട്ടണം.",
          },
        ],
        quiz: {
          question: "10,000 sockets-ൽ 3-ൽ മാത്രം ഡാറ്റ ഉള്ളപ്പോൾ epoll എന്തുകൊണ്ടാണ് select()-നേക്കാൾ വേഗം?",
          options: [
            {
              label: "epoll 10,000 CPU cores ഉണ്ടാക്കുന്നത് കൊണ്ട്",
              isCorrect: false,
              feedback: "Cores മാറില്ല — notification രീതി മികച്ചതാണ്.",
            },
            {
              label: "10,000-ഉം വീണ്ടും scan ചെയ്യാതെ ready ആയ 3 sockets മാത്രം നൽകുന്നത് കൊണ്ട്",
              isCorrect: true,
              feedback: "ശരി! O(ready) സമയം മാത്രമേ എടുക്കൂ.",
            },
            {
              label: "epoll TLS encryption ഒഴിവാക്കുന്നത് കൊണ്ട്",
              isCorrect: false,
              feedback: "epoll I/O readiness മാത്രമാണ് നോക്കുന്നത്.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "10,000 concurrent connections (9,997 idle)",
    goal: "Compare thread-per-request blocking I/O vs one event loop powered by epoll/kqueue.",
    leftLabel: "Thread per connection",
    rightLabel: "Event loop + epoll",
    steps: [
      {
        badge: "1 · Connect",
        caption: "10,000 clients open HTTP/SSE connections, most waiting silently for updates.",
        left: {
          title: "10,000 OS threads parked",
          detail: "Stacks eat gigabytes of RAM",
          metric: "~10 GB+ stack memory",
          progress: 85,
          tone: "bad",
        },
        right: {
          title: "10,000 FDs in epoll",
          detail: "Kernel tracks sockets cheaply",
          metric: "Tens of MBs total",
          progress: 22,
          tone: "ok",
        },
        predict: {
          prompt:
            "Data arrives on just 3 of the 10,000 sockets. How many sockets does epoll wake the Node event loop for?",
          options: [
            {
              label: "All 10,000 sockets must be scanned",
              isCorrect: false,
              feedback: "That is older select()/poll(). epoll/kqueue avoids scanning idle sockets.",
            },
            {
              label: "Only the 3 ready sockets",
              isCorrect: true,
              feedback: "Yes! O(ready) delivery is the exact superpower of epoll and kqueue.",
            },
          ],
        },
      },
      {
        badge: "2 · Ready",
        caption: "Kernel places only the 3 active sockets in the ready queue.",
        left: {
          title: "Scheduler scans & switches",
          detail: "High wake-up & cache cost",
          metric: "Heavy context switches",
          progress: 92,
          tone: "warn",
        },
        right: {
          title: "epoll returns 3 ready fds",
          detail: "Zero wasted checks on idle 9,997",
          metric: "O(3) work done",
          progress: 45,
          tone: "ok",
        },
      },
      {
        badge: "3 · Trap",
        caption:
          "Event loop wins on I/O wait, but one synchronous CPU loop stalls all 10,000 clients.",
        left: {
          title: "High RAM, survives CPU block",
          detail: "1 slow thread blocks only 1 user",
          metric: "Isolated stall",
          progress: 100,
          tone: "warn",
        },
        right: {
          title: "Tiny RAM, watch CPU work!",
          detail: "Offload heavy CPU to workers",
          metric: "Fastest for I/O-bound",
          progress: 100,
          tone: "primary",
        },
      },
    ],
  },
};

const FILE_SYSTEMS_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "file-systems-page-cache-system-calls",
  title: "File systems, page cache & syscalls",
  category: "Type: Advanced OS internals (disk & kernel)",
  oneLiner:
    "When your app writes a file, the OS usually saves it to RAM (page cache) first and returns fast. Databases call fsync() to force real disk durability before confirming a commit.",
  analogy:
    "Writing to a file is like tossing a receipt into your desk inbox (RAM page cache — instant!). Calling fsync() is waiting until the receipt is physically locked in the fireproof safe (SSD/HDD).",
  whenToUse:
    "USE buffered page-cache writes and batched I/O for logs, temp files, and sequential streams, and call fsync() only when writes must survive power cuts (WAL/commits). DO NOT assume write() returning OK means data is already persisted on SSD, and DO NOT issue millions of tiny 1-byte syscalls.",
  complexityOrCost: "Syscall switch: ~100–500 ns · Page cache hit: ~µs · fsync: ~ms",
  commonTrap:
    "Assuming write() returning success means data survived a power cut — without fsync(), data still sitting in the RAM page cache is lost.",
  guide: {
    whatIsIt:
      "A system call (syscall) is a safe bridge where user code asks the privileged OS kernel to read disks or sockets. To stay fast, the OS keeps recently read or written file blocks in unused RAM called the page cache.",
    whyItMatters:
      "Reads right after writes look magically instant because of the page cache, yet power loss wipes unflushed pages. High syscall rates (reading 1 byte at a time) also burn CPU switching between user mode and kernel mode.",
    thinkFirst: [
      {
        question: "Must this write survive a sudden power cut right after returning OK?",
        ifYes: "Call fsync() (like Postgres WAL commits do) and accept the disk flush latency.",
        ifNo: "Buffered page-cache writes are much faster for logs or temp files.",
      },
      {
        question: "Are you making millions of tiny read()/write() syscalls?",
        ifYes: "Buffer data into larger chunks (e.g., 64 KB) to cut user-to-kernel mode switches.",
        ifNo: "Normal buffered I/O is plenty fast.",
      },
    ],
    howItWorks: [
      "App invokes write() — CPU switches from user mode into kernel mode (syscall).",
      "Kernel copies bytes into RAM page cache and marks the page dirty.",
      "Kernel returns immediately so your app feels instant.",
      "Later, OS flushes dirty pages to SSD in the background — unless you call fsync() first.",
      "Future reads hit the page cache in RAM until memory pressure evicts it.",
    ],
    wordsToKnow: [
      { term: "System call (syscall)", plain: "Formal request from your app to the OS kernel." },
      { term: "Page cache", plain: "OS RAM buffer holding recently used disk blocks." },
      { term: "fsync()", plain: "Command forcing dirty RAM pages to persist physically on disk." },
    ],
    realWorldUse:
      "Postgres Write-Ahead Log (WAL) durability, Kafka relying directly on OS page cache for blazing throughput, and buffered file streams.",
    edgeCases: [
      "Power loss before fsync() loses acknowledged writes sitting only in the RAM page cache.",
      "Page cache warming vs cold restart: a freshly booted DB server feels slow until hot indexes warm back into page cache.",
      "Excessive tiny syscalls hurt throughput due to repeated user-to-kernel mode switches and TLB overhead.",
    ],
    codeExample: {
      language: "js",
      title: "Buffered write vs explicit fsync() for crash durability",
      code: `import fs from "node:fs/promises";

async function appendDurableRecord(filePath, line) {
  const fh = await fs.open(filePath, "a");
  try {
    await fh.write(line);  // copies to OS RAM page cache
    await fh.sync();       // fsync(): flush physically to disk before returning
  } finally {
    await fh.close();
  }
}`,
    },
    fadedCode: {
      title: "Guarantee disk durability before ACK — fill the missing line",
      prompt:
        "Which call forces the OS to flush buffered dirty pages to SSD before returning commit OK?",
      codeBefore: `const fh = await fs.open("wal.log", "a");
await fh.write(commitRecord);
`,
      codeAfter: `
return { committed: true };`,
      options: [
        {
          label: "await fh.stat();",
          isCorrect: false,
          feedback:
            "stat() only reads file metadata like size — it does not flush dirty RAM pages to disk.",
        },
        {
          label: 'await fs.access("wal.log");',
          isCorrect: false,
          feedback: "access() only checks file permissions and never persists buffered writes.",
        },
        {
          label: "await fh.sync();",
          isCorrect: true,
          feedback:
            "fh.sync() calls fsync() so the commit record survives an immediate power failure.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A financial ledger confirms a deposit after write() returns, then loses the last 2 seconds of deposits during a sudden power cut.",
        choices: [
          "Call fsync() before ACK",
          "Increase process stack size",
          "Switch to UDP sockets",
        ],
        answer: "Call fsync() before ACK",
        why: "write() only reached the volatile RAM page cache; fsync() forces durable storage flush.",
      },
      {
        scenario:
          "A parser calls read(1 byte) 50 million times to scan a 50 MB file and pegs CPU in kernel (%sys) time.",
        choices: [
          "Create a separate process per byte",
          "Batch reads into 64 KB buffered chunks",
          "Call fsync() after every byte",
        ],
        answer: "Batch reads into 64 KB buffered chunks",
        why: "Buffering eliminates tens of millions of expensive user-to-kernel syscall switches.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Why do reads right after a write feel so fast?",
        "Why do databases call fsync() before returning commit success?",
        "Why does reading a file 1 byte at a time waste CPU?",
      ],
      qa: [
        {
          question: "Why do databases call fsync() instead of trusting write()?",
          sampleAnswer:
            "write() only copies data into the OS RAM page cache and returns right away. A power outage wipes that RAM. Calling fsync() tells the OS and disk to flush the commit log physically to durable storage first.",
        },
        {
          question:
            "How does Kafka achieve such high disk throughput without an internal RAM cache?",
          sampleAnswer:
            "Kafka appends sequentially straight to files and lets the OS page cache keep hot segments in RAM, then uses sendfile() zero-copy syscalls to push bytes straight from page cache to the network socket without extra user-space copies.",
        },
      ],
    },
    quiz: {
      question:
        "Why does reading a file right after writing it usually happen in microseconds instead of milliseconds?",
      options: [
        {
          label: "SSDs automatically double their clock speed after every write",
          isCorrect: false,
          feedback:
            "Physical SSD speed does not change — serving from RAM page cache is what feels instant.",
        },
        {
          label: "User-space JavaScript permanently pins every file inside the CPU L1 cache",
          isCorrect: false,
          feedback:
            "L1 cache is only kilobytes per core; large files live in the OS RAM page cache.",
        },
        {
          label: "The OS serves it straight from the RAM page cache",
          isCorrect: true,
          feedback: "Hot file blocks stay in unused RAM until evicted or flushed to disk.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Advanced OS internals (disk & kernel)",
        oneLiner:
          "File എഴുതുമ്പോൾ OS ആദ്യം RAM-ലെ page cache-ൽ വേഗം വെക്കും. വൈദ്യുതി പോയാലും ഡാറ്റ നഷ്ടപ്പെടാതിരിക്കാൻ databases fsync() വിളിക്കുന്നു.",
        whatIsIt:
          "User code-ൽ നിന്ന് OS kernel-ലേക്കുള്ള സുരക്ഷിത അപേക്ഷയാണ് system call. വേഗത കൂട്ടാൻ OS വായിച്ചതും എഴുതിയതുമായ disk blocks RAM-ൽ (page cache) സൂക്ഷിക്കുന്നു.",
        whyItMatters:
          "write() കഴിഞ്ഞ ഉടനെ read വേഗമാകുന്നത് page cache കാരണമാണ്, പക്ഷേ power cut വന്നാൽ flush ചെയ്യാത്ത ഡാറ്റ നഷ്ടപ്പെടും.",
        analogy:
          "Page cache മേശപ്പുറത്തെ inbox പോലെയാണ്; fsync() എന്നാൽ അത് fireproof safe-ൽ പൂട്ടിവെക്കുന്നത് പോലെയാണ്.",
        realWorldUse:
          "Postgres WAL durability ഉറപ്പാക്കൽ, ഉയർന്ന വേഗതയ്ക്ക് Kafka OS page cache ഉപയോഗിക്കൽ, buffered file streams.",
        thinkFirst: [
          {
            question: "OK തിരികെ നൽകിയ ഉടൻ power cut വന്നാലും ഈ write നിലനിൽക്കണോ?",
            ifYes: "Postgres WAL പോലെ fsync() വിളിച്ച് disk flush ചെലവ് അംഗീകരിക്കുക.",
            ifNo: "Logs, temp files എന്നിവയ്ക്ക് buffered page-cache writes വളരെ വേഗമാണ്.",
          },
          {
            question: "ദശലക്ഷക്കണക്കിന് ചെറിയ read()/write() syscalls ചെയ്യുന്നുണ്ടോ?",
            ifYes: "Mode switch കുറയ്ക്കാൻ 64 KB പോലുള്ള വലിയ chunks ആയി buffer ചെയ്യുക.",
            ifNo: "സാധാരണ buffered I/O തന്നെ മതിയാകും.",
          },
        ],
        howItWorks: [
          "App write() വിളിക്കുമ്പോൾ CPU user mode-ൽ നിന്ന് kernel mode-ലേക്ക് മാറുന്നു (syscall).",
          "Kernel bytes RAM page cache-ലേക്ക് പകർത്തി dirty എന്ന് അടയാളപ്പെടുത്തുന്നു.",
          "വേഗതയ്ക്കായി kernel ഉടൻ തന്നെ return ചെയ്യുന്നു.",
          "പിന്നീട് OS background-ൽ dirty pages SSD-ലേക്ക് മാറ്റും — fsync() വിളിച്ചാൽ ഉടൻ flush ചെയ്യും.",
          "Memory നിറഞ്ഞ് മാറ്റുന്നത് വരെ ഭാവി വായനകൾ RAM page cache-ൽ നിന്ന് തന്നെ കിട്ടും.",
        ],
        wordsToKnow: [
          { term: "System call", plain: "App-ൽ നിന്ന് OS kernel-ലേക്കുള്ള അപേക്ഷ." },
          { term: "Page cache", plain: "അടുത്തിടെ ഉപയോഗിച്ച disk blocks വെക്കുന്ന RAM buffer." },
          { term: "fsync()", plain: "ഡാറ്റ physical disk-ൽ ഉറപ്പാക്കുന്ന command." },
        ],
        whenToUse:
          "Logs, temp files, sequential streams എന്നിവയ്ക്ക് page-cache writes ഉപയോഗിക്കുക; power cut അതിജീവിക്കേണ്ട commits-ന് fsync() നിർബന്ധമാണ്. write() വിജയിച്ചാൽ disk-ൽ എത്തി എന്ന് കരുതരുത്.",
        complexityOrCost: "Syscall: ~100–500 ns · Page cache hit: ~µs · fsync: ~ms",
        commonTrap: "write() വിജയിച്ചാൽ power cut-ൽ ഡാറ്റ സുരക്ഷിതമാണെന്ന് കരുതുന്നത്.",
        edgeCases: [
          "fsync() നടത്തും മുൻപ് power പോയാൽ സമ്മതിച്ച writes നഷ്ടപ്പെടും.",
          "DB restart ചെയ്ത ഉടൻ page cache തണുപ്പായതിനാൽ (cold) ആദ്യ queries slow ആകും.",
          "വളരെ ചെറിയ syscalls കൂടുതൽ ആയാൽ user/kernel mode switch കാരണം CPU നഷ്ടപ്പെടും.",
        ],
        interview: {
          howItIsAsked: [
            "Write കഴിഞ്ഞ ഉടൻ വായന ഇത്ര വേഗമാകുന്നത് എന്തുകൊണ്ട്?",
            "Commit OK പറയുന്നതിന് മുൻപ് database fsync() വിളിക്കുന്നത് എന്തുകൊണ്ട്?",
            "1 byte വീതം file വായിക്കുന്നത് CPU പാഴാക്കുന്നത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "write()-നെ വിശ്വസിക്കാതെ database fsync() വിളിക്കുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "write() ഡാറ്റ RAM page cache-ൽ മാത്രമേ എഴുതൂ; power പോയാൽ അത് നഷ്ടമാകും. fsync() ഡാറ്റ physical disk-ൽ എത്തിയെന്ന് ഉറപ്പാക്കുന്നു.",
            },
            {
              question: "സ്വന്തം RAM cache ഇല്ലാതെ Kafka ഇത്ര വേഗത നേടുന്നത് എങ്ങനെ?",
              sampleAnswer:
                "Kafka files-ൽ തുടർച്ചയായി എഴുതി OS page cache ഉപയോഗിക്കുന്നു, പിന്നെ sendfile() zero-copy syscall വഴി നേരിട്ട് network-ലേക്ക് അയക്കുന്നു.",
            },
          ],
        },
        fadedCode: {
          title: "Disk durability ഉറപ്പാക്കുക — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "Commit OK പറയും മുൻപ് dirty pages SSD-ലേക്ക് flush ചെയ്യുന്ന call ഏതാണ്?",
          codeBefore: `const fh = await fs.open("wal.log", "a");
await fh.write(commitRecord);
`,
          codeAfter: `
return { committed: true };`,
          options: [
            {
              label: "await fh.sync();",
              isCorrect: true,
              feedback:
                "fh.sync() fsync() വിളിക്കുന്നു; അതിനാൽ ഉടൻ power cut വന്നാലും commit record നഷ്ടപ്പെടില്ല.",
            },
            {
              label: "await fh.stat();",
              isCorrect: false,
              feedback:
                "stat() ഫയലിന്റെ വലിപ്പം പോലുള്ള metadata മാത്രമേ വായിക്കൂ — RAM pages flush ചെയ്യില്ല.",
            },
            {
              label: 'await fs.access("wal.log");',
              isCorrect: false,
              feedback: "access() permissions മാത്രമേ നോക്കൂ; buffered writes disk-ൽ ഉറപ്പാക്കില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "write() വിജയിച്ച ശേഷം power cut വന്നപ്പോൾ അവസാന 2 സെക്കന്റിലെ deposits നഷ്ടപ്പെട്ടു.",
            choices: [
              "Increase process stack size",
              "Switch to UDP sockets",
              "Call fsync() before ACK",
            ],
            answer: "Call fsync() before ACK",
            why: "write() RAM page cache-ൽ മാത്രമേ എത്തിയുള്ളൂ; durability-ക്ക് fsync() വേണം.",
          },
          {
            scenario: "50 MB file 1 byte വീതം 5 കോടി തവണ വായിക്കുമ്പോൾ kernel (%sys) CPU നിറയുന്നു.",
            choices: [
              "Batch reads into 64 KB buffered chunks",
              "Call fsync() after every byte",
              "Create a separate process per byte",
            ],
            answer: "Batch reads into 64 KB buffered chunks",
            why: "Buffering വഴി ദശലക്ഷക്കണക്കിന് user-to-kernel syscall switches ഒഴിവാക്കാം.",
          },
        ],
        quiz: {
          question: "File എഴുതിയ ഉടൻ വായിക്കുമ്പോൾ milliseconds-ന് പകരം microseconds-ൽ കിട്ടുന്നത് എന്തുകൊണ്ട്?",
          options: [
            {
              label: "RAM-ലെ page cache-ൽ നിന്ന് നേരിട്ട് നൽകുന്നത് കൊണ്ട്",
              isCorrect: true,
              feedback: "അടുത്തിടെ എഴുതിയ blocks OS RAM-ൽ സൂക്ഷിക്കുന്നതിനാൽ disk വായന ഒഴിവാക്കാം.",
            },
            {
              label: "SSD വേഗത ഇരട്ടിയാകുന്നത് കൊണ്ട്",
              isCorrect: false,
              feedback: "Physical SSD വേഗത മാറില്ല — RAM page cache ആണ് വേഗത നൽകുന്നത്.",
            },
            {
              label: "JS എല്ലാ ഫയലുകളും CPU L1 cache-ൽ വെക്കുന്നത് കൊണ്ട്",
              isCorrect: false,
              feedback: "L1 cache കുറഞ്ഞ kilobytes മാത്രമാണ്; വലിയ files OS RAM page cache-ലാണ്.",
            },
          ],
        },
      },
    },
  },
};

// ── 1.2 Networking ───────────────────────────────────────────────────────────

const DNS_RESOLUTION_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "dns-resolution-step-by-step",
  title: "DNS resolution step by step",
  category: "Type: Networking lookup (name to IP phonebook)",
  oneLiner:
    "DNS turns a human domain name like api.example.com into a server's numeric IP address by checking local caches first and then walking a global hierarchy of servers.",
  analogy:
    "Like asking for someone's apartment number: first check your own phone contacts (cache), then ask the city directory (root), then the building manager (TLD .com), and finally the floor receptionist (authoritative server).",
  whenToUse:
    "USE DNS TTL tuning for fast failover during outages or blue/green migrations. DO NOT expect instant cutover when lowering TTL — browsers, OSes, and ISPs often cache aggressively anyway.",
  complexityOrCost: "Cache hit: ~0 ms · Cold lookup: ~20–100 ms (cached for TTL seconds)",
  commonTrap:
    "Assuming DNS changes propagate instantaneously everywhere — old TTL entries (plus ISP/browser caches) keep sending users to the old IP until caches expire.",
  guide: {
    whatIsIt:
      "Computers connect to IP addresses (like 93.184.216.34), not names. DNS (Domain Name System) is the distributed phonebook that translates domain names to IPs using a tree of servers plus heavy caching at every layer.",
    whyItMatters:
      "Every cold website visit starts with DNS. Too short a TTL floods DNS servers and adds latency; too long a TTL traps users on a dead IP during an outage.",
    thinkFirst: [
      {
        question: "Are you planning a migration or needing fast outage failover?",
        ifYes:
          "Lower TTL (e.g. 60s) hours/days BEFORE the switch so old caches drain ahead of time.",
        ifNo: "Use longer TTL (e.g. 300s–3600s) to cut lookup latency and DNS query cost.",
      },
      {
        question: "Is a domain suddenly returning errors only for some users?",
        ifYes: "Check negative caching (NXDOMAIN), stale ISP caches, or CNAME chain issues.",
        ifNo: "Verify your authoritative A/AAAA records and health checks.",
      },
    ],
    howItWorks: [
      "Browser checks its own DNS cache, then asks the OS cache and hosts file.",
      "On a miss, the OS queries your configured recursive resolver (ISP, 1.1.1.1, or 8.8.8.8).",
      "The resolver checks its cache; on a miss, it asks a Root server where .com lives.",
      "The .com TLD server points the resolver to the domain's authoritative nameserver.",
      "The authoritative server returns the real IP (A/AAAA record) plus a TTL lifetime.",
      "Every hop caches the answer for TTL seconds so repeat lookups skip the walk.",
    ],
    wordsToKnow: [
      {
        term: "Recursive resolver",
        plain: "Helper server (like 1.1.1.1) that walks DNS on your behalf.",
      },
      { term: "TLD server", plain: "Server managing a top ending like .com, .org, or .in." },
      {
        term: "Authoritative server",
        plain: "Official owner holding the final IP record for a domain.",
      },
      { term: "TTL (Time To Live)", plain: "How many seconds caches may reuse a DNS answer." },
      { term: "NXDOMAIN", plain: "DNS reply saying this domain does not exist (also cached!)." },
      { term: "CNAME", plain: "Alias pointing one domain name to another name." },
    ],
    realWorldUse:
      "Geo-routing users to the nearest CDN edge, active-passive cloud failover, and verifying domain ownership for SSL certificates.",
    edgeCases: [
      "OS/browser/ISP caches ignoring very short TTLs (like 5 seconds).",
      "NXDOMAIN negative caching: a typo queried before a record exists gets cached as 'missing' for minutes.",
      "UDP 512-byte limit: oversized DNS answers (many records or DNSSEC) fall back to TCP.",
      "CNAME chains add extra hops and cannot be placed at the zone apex (root example.com).",
      "DNS timeout hangs much longer than instant connection refused.",
    ],
    codeExample: {
      language: "bash",
      title: "Trace the real DNS lookup path from your terminal",
      code: `# See the IP answer and exact remaining TTL
dig example.com A

# Trace every hop from root -> TLD -> authoritative server
dig +trace example.com`,
    },
    fadedCode: {
      title: "Choosing DNS TTL before a cutover — fill the missing line",
      prompt:
        "You are moving api.example.com to a new IP tomorrow. Which record TTL prepares caches cleanly?",
      codeBefore: `// Update record 24 hours BEFORE migration
api.example.com.  `,
      codeAfter: `  IN  A  203.0.113.10
// After cutover settles, raise TTL back up`,
      options: [
        {
          label: "NXDOMAIN",
          isCorrect: false,
          feedback:
            "NXDOMAIN means the domain does not exist — that breaks traffic instead of setting TTL.",
        },
        {
          label: "60",
          isCorrect: true,
          feedback:
            "A 60-second TTL lets most clients switch to the new IP quickly once you flip the record.",
        },
        {
          label: "86400",
          isCorrect: false,
          feedback: "24 hours traps users on the old IP long after you update the record.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "You created a new subdomain and hit it 1 minute before deploying DNS; now it still fails 5 minutes later.",
        choices: ["CORS preflight", "NXDOMAIN negative caching", "TCP congestion"],
        answer: "NXDOMAIN negative caching",
        why: "Resolvers cache 'domain not found' answers too, delaying discovery until the negative TTL expires.",
      },
      {
        scenario:
          "You need example.com (bare root domain) to point to a load balancer hostname without breaking MX email records.",
        choices: ["PTR reverse DNS record", "Standard CNAME at apex", "ALIAS / ANAME flattening"],
        answer: "ALIAS / ANAME flattening",
        why: "Standard DNS forbids CNAME at the zone apex alongside MX/NS records.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Walk me through DNS resolution step by step.",
        "What is the trade-off between a short TTL and a long TTL?",
        "Why doesn't changing a DNS record switch 100% of users instantly?",
      ],
      qa: [
        {
          question: "Short TTL vs long TTL — how do you pick?",
          sampleAnswer:
            "Long TTL (like 1 hour) cuts lookup latency and DNS load because answers stay cached. Short TTL (like 60s) speeds up failover and migrations. I use long TTL normally and lower it ahead of planned cutovers.",
        },
        {
          question: "Why does DNS mostly use UDP, and when does it switch to TCP?",
          sampleAnswer:
            "Most queries and answers fit in a single tiny UDP packet, avoiding TCP's 3-way handshake overhead. When a response exceeds 512 bytes (or for zone transfers / DNSSEC), DNS falls back to TCP.",
        },
      ],
    },
    quiz: {
      question: "Which DNS server actually holds the official IP address for your domain?",
      options: [
        {
          label: "Browser cache",
          isCorrect: false,
          feedback: "The browser cache only holds a temporary copy with a TTL.",
        },
        {
          label: "Authoritative nameserver",
          isCorrect: true,
          feedback:
            "Yes! Root and TLD servers only point the way; the authoritative server owns the real record.",
        },
        {
          label: "Root server",
          isCorrect: false,
          feedback: "Root servers only know where TLD servers (.com, .org) live.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Networking lookup (പേര് IP ആക്കി മാറ്റുന്ന ഫോൺബുക്ക്)",
        oneLiner:
          "DNS എന്നത് example.com പോലുള്ള പേരുകളെ സെർവറിന്റെ IP നമ്പറാക്കി മാറ്റുന്ന സംവിധാനമാണ് — ആദ്യം local cache നോക്കി, പിന്നെ root → TLD → authoritative വഴി കണ്ടെത്തും.",
        whatIsIt:
          "കമ്പ്യൂട്ടറുകൾ പേരുകൾക്ക് പകരം IP address വഴിയാണ് ബന്ധപ്പെടുന്നത്. Caching ഉപയോഗിച്ച് വേഗത്തിൽ domain name-നെ IP ആക്കി മാറ്റുന്ന ആഗോള ഫോൺബുക്കാണ് DNS.",
        whyItMatters:
          "എല്ലാ പുതിയ website സന്ദർശനവും DNS-ൽ നിന്നാണ് തുടങ്ങുന്നത്. TTL വളരെ കുറച്ചാൽ DNS load കൂടും; വളരെ കൂട്ടിയാൽ outage സമയത്ത് പുതിയ IP-ലേക്ക് മാറാൻ വൈകും.",
        analogy:
          "ആദ്യം നിങ്ങളുടെ ഫോൺ contacts (cache) നോക്കുന്നു, കിട്ടിയില്ലെങ്കിൽ city directory (root), പിന്നെ building manager (TLD), അവസാനം reception (authoritative) ചോദിക്കുന്നതുപോലെയാണ്.",
        realWorldUse:
          "ഉപയോക്താവിനെ ഏറ്റവും അടുത്തുള്ള CDN edge-ലേക്ക് നയിക്കാനും, Cloud outage സമയത്ത് failover നടത്താനും, SSL certificate-ന് domain ഉടമസ്ഥത തെളിയിക്കാനും DNS ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Migration അല്ലെങ്കിൽ വേഗത്തിലുള്ള failover വേണോ?",
            ifYes: "മാറ്റത്തിന് മുൻപ് തന്നെ TTL കുറയ്ക്കുക (ഉദാ: 60s).",
            ifNo: "Lookup latency കുറയ്ക്കാൻ വലിയ TTL (300s–3600s) ഉപയോഗിക്കുക.",
          },
          {
            question: "ചില users-ന് മാത്രം domain load ആകുന്നില്ലേ?",
            ifYes: "NXDOMAIN negative caching, പഴയ ISP cache, CNAME chain എന്നിവ പരിശോധിക്കുക.",
            ifNo: "Authoritative A/AAAA records പരിശോധിക്കുക.",
          },
        ],
        howItWorks: [
          "Browser cache, OS cache, hosts file എന്നിവ ആദ്യം നോക്കുന്നു.",
          "ഇല്ലെങ്കിൽ recursive resolver (1.1.1.1 / ISP) നോക്കുന്നു.",
          "Resolver Root server-നോട് .com എവിടെയെന്ന് ചോദിക്കുന്നു.",
          ".com TLD server authoritative nameserver-ന്റെ വിലാസം നൽകുന്നു.",
          "Authoritative server യഥാർത്ഥ IP-ഉം TTL സമയവും തിരികെ നൽകുന്നു.",
          "എല്ലാ നിലകളിലും ആ ഉത്തരം TTL നേരത്തേക്ക് cache ചെയ്യും.",
        ],
        wordsToKnow: [
          { term: "Recursive resolver", plain: "നിങ്ങൾക്കായി DNS മുഴുവൻ തിരഞ്ഞു കണ്ടെത്തുന്ന സഹായി സെർവർ." },
          { term: "TLD server", plain: ".com, .org പോലുള്ള അവസാന ഭാഗം നിയന്ത്രിക്കുന്ന സെർവർ." },
          { term: "Authoritative server", plain: "ഒരു domain-ന്റെ യഥാർത്ഥ IP സൂക്ഷിക്കുന്ന ഉടമസ്ഥ സെർവർ." },
          { term: "TTL", plain: "Cache-ൽ DNS ഉത്തരം എത്ര സെക്കന്റ് സൂക്ഷിക്കാം എന്ന പരിധി." },
          { term: "NXDOMAIN", plain: "Domain നിലവിലില്ല എന്ന DNS മറുപടി (ഇതും cache ആകും)." },
          { term: "CNAME", plain: "ഒരു domain പേരിനെ മറ്റൊന്നിലേക്ക് ചൂണ്ടുന്ന alias." },
        ],
        whenToUse:
          "Failover/migration-ന് TTL tune ചെയ്യാൻ DNS ഉപയോഗിക്കുക. TTL കുറച്ചാൽ ഉടൻ തന്നെ എല്ലായിടത്തും മാറുമെന്ന് കരുതരുത്.",
        complexityOrCost: "Cache hit: ~0 ms · Cold lookup: ~20–100 ms",
        commonTrap: "DNS മാറ്റം ഉടൻ തന്നെ ലോകമെമ്പാടും ബാധിക്കുമെന്ന് കരുതുന്നത്.",
        edgeCases: [
          "OS/browser/ISP cache ചിലപ്പോൾ ചെറിയ TTL (ഉദാ: 5s) അവഗണിക്കും.",
          "NXDOMAIN negative caching തെറ്റായ മറുപടി മിനിറ്റുകളോളം cache ചെയ്യും.",
          "512 byte-ൽ കൂടിയ UDP മറുപടി (DNSSEC / നിരവധി records) TCP-ലേക്ക് മാറും.",
          "CNAME chain അധിക lookup hops ഉണ്ടാക്കും; zone apex-ൽ CNAME അനുവദിക്കില്ല.",
          "DNS timeout ഉണ്ടായാൽ connection refused-നേക്കാൾ കൂടുതൽ നേരം request കുടുങ്ങി നിൽക്കും.",
        ],
        interview: {
          howItIsAsked: [
            "DNS resolution step by step ആയി പറയുക.",
            "Short TTL-ഉം long TTL-ഉം തമ്മിലുള്ള trade-off?",
            "DNS മാറ്റിയാൽ 100% users ഉടൻ മാറാത്തത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "Short TTL vs long TTL എങ്ങനെ തിരഞ്ഞെടുക്കും?",
              sampleAnswer:
                "സാധാരണ സമയത്ത് latency കുറയ്ക്കാൻ long TTL നല്ലതാണ്. Migration അല്ലെങ്കിൽ failover വേണ്ടി വന്നാൽ അതിന് മുൻപേ TTL കുറയ്ക്കും.",
            },
            {
              question: "DNS കൂടുതലും UDP ഉപയോഗിക്കുന്നതും ചിലപ്പോൾ TCP-യിലേക്ക് മാറുന്നതും എപ്പോൾ?",
              sampleAnswer:
                "ചെറിയ queries-ന് handshake ഒഴിവാക്കാൻ UDP മതി. 512 bytes-ൽ കൂടിയാൽ (അല്ലെങ്കിൽ zone transfer) TCP ഉപയോഗിക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "Migration-ന് മുൻപ് TTL — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "നാളെ IP മാറ്റാൻ പോകുന്ന api.example.com-ന് ഏത് TTL ആണ് നല്ലത്?",
          codeBefore: `// Update record 24 hours BEFORE migration
api.example.com.  `,
          codeAfter: `  IN  A  203.0.113.10
// After cutover settles, raise TTL back up`,
          options: [
            {
              label: "86400",
              isCorrect: false,
              feedback: "24 മണിക്കൂർ ആക്കിയാൽ പഴയ IP-ൽ clients കുടുങ്ങും.",
            },
            {
              label: "NXDOMAIN",
              isCorrect: false,
              feedback: "ഇത് TTL അല്ല, domain ഇല്ലെന്ന error ആണ്.",
            },
            {
              label: "60",
              isCorrect: true,
              feedback: "60 സെക്കന്റ് TTL ആക്കിയാൽ പുതിയ IP-ലേക്ക് clients വേഗം മാറും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Record ചേർക്കും മുൻപ് subdomain തുറന്നു നോക്കിയതിനാൽ 5 മിനിറ്റ് കഴിഞ്ഞിട്ടും കിട്ടുന്നില്ല.",
            choices: ["NXDOMAIN negative caching", "TCP congestion", "CORS preflight"],
            answer: "NXDOMAIN negative caching",
            why: "'ഇല്ല' എന്ന മറുപടിയും resolver cache ചെയ്യും.",
          },
          {
            scenario: "Root domain (example.com) MX record തകർക്കാതെ load balancer-ലേക്ക് ചൂണ്ടണം.",
            choices: [
              "Standard CNAME at apex",
              "ALIAS / ANAME flattening",
              "PTR reverse DNS record",
            ],
            answer: "ALIAS / ANAME flattening",
            why: "Zone apex-ൽ സാധാരണ CNAME അനുവദിക്കില്ല.",
          },
        ],
        quiz: {
          question: "Domain-ന്റെ ഔദ്യോഗിക IP address ഏത് സെർവറിലാണ് ഉള്ളത്?",
          options: [
            {
              label: "Root server",
              isCorrect: false,
              feedback: "Root സെർവറിന് .com, .org പോലുള്ള TLD സെർവറുകൾ എവിടെയെന്ന് മാത്രമേ അറിയൂ.",
            },
            {
              label: "Browser cache",
              isCorrect: false,
              feedback: "Browser cache എന്നത് TTL തീരും വരെ മാത്രം സൂക്ഷിക്കുന്ന താൽക്കാലിക copy ആണ്.",
            },
            {
              label: "Authoritative nameserver",
              isCorrect: true,
              feedback:
                "Root ഉം TLD സെർവറുകളും വഴി കാണിക്കുക മാത്രമേ ചെയ്യൂ — യഥാർത്ഥ A/AAAA IP record സൂക്ഷിക്കുന്നത് Authoritative nameserver ആണ്.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "DNS lookup hierarchy on a cache miss",
    goal: "Follow how a recursive resolver walks root, TLD, and authoritative servers to find the IP.",
    nodes: [
      { id: "client", label: "Browser/OS", sublabel: "Local cache", col: 0, row: 0 },
      { id: "resolver", label: "Resolver", sublabel: "1.1.1.1 / ISP", col: 1, row: 0 },
      { id: "root", label: "Root", sublabel: "Finds .com", col: 2, row: 0 },
      { id: "tld", label: ".com TLD", sublabel: "Finds NS", col: 3, row: 0 },
      { id: "auth", label: "Authoritative", sublabel: "Final IP + TTL", col: 2, row: 1 },
    ],
    edges: [
      { id: "e1", from: "client", to: "resolver", label: "query" },
      { id: "e2", from: "resolver", to: "root", label: "ask root" },
      { id: "e3", from: "root", to: "tld", label: ".com ref" },
      { id: "e4", from: "tld", to: "auth", label: "domain NS" },
      { id: "e5", from: "auth", to: "client", label: "IP + TTL" },
    ],
    steps: [
      {
        badge: "1 · Cache miss",
        caption: "Browser and OS caches miss, so the query goes to your recursive resolver.",
        activeNodeIds: ["client", "resolver"],
        activeEdgeIds: ["e1"],
        packet: { edgeId: "e1", label: "api.ex.com", tone: "primary" },
        nodeStates: [{ id: "resolver", tone: "primary", tag: "check cache" }],
        metrics: [],
      },
      {
        badge: "2 · Root -> TLD",
        caption: "Resolver asks Root where .com lives, then moves to the .com TLD server.",
        activeNodeIds: ["resolver", "root", "tld"],
        activeEdgeIds: ["e2", "e3"],
        packet: { edgeId: "e3", label: ".com?", tone: "warn" },
        nodeStates: [{ id: "tld", tone: "warn", tag: "lookup NS" }],
        predict: {
          prompt: "Which server gives the final real IP address (A record) and TTL?",
          options: [
            {
              label: "Authoritative nameserver",
              isCorrect: true,
              feedback: "Yes! TLD only hands back the authoritative server address.",
            },
            {
              label: "Root server",
              isCorrect: false,
              feedback: "Root only knows where TLDs like .com live.",
            },
          ],
        },
        metrics: [],
      },
      {
        badge: "3 · Authoritative",
        caption: "Authoritative server replies with the IP address and TTL; every layer caches it.",
        activeNodeIds: ["auth", "client"],
        activeEdgeIds: ["e4", "e5"],
        packet: { edgeId: "e5", label: "93.184.x.x", tone: "ok" },
        nodeStates: [
          { id: "auth", tone: "ok", tag: "owner" },
          { id: "client", tone: "ok", tag: "cached!" },
        ],
        metrics: [],
      },
    ],
  },
};

const TCP_UDP_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
  title: "TCP vs UDP & the 3-way handshake",
  category: "Type: Transport layer protocols (how bytes travel)",
  oneLiner:
    "TCP guarantees every byte arrives intact and in order using a 3-way handshake and acknowledgements. UDP skips the setup and retransmits so low-latency streams stay fast.",
  analogy:
    "TCP is registered courier delivery with signatures and re-sending lost boxes (reliable, slower start). UDP is tossing postcards down a chute — no receipt, super fast, fine if one video frame drops.",
  whenToUse:
    "USE TCP when losing or reordering bytes breaks correctness (APIs, databases, payments, file downloads). USE UDP when real-time speed beats perfection (video calls, gaming, DNS, QUIC/HTTP3). DO NOT open a brand new TCP connection per API request — reuse connections with keep-alive pooling.",
  complexityOrCost: "TCP setup: 1 RTT (3-way handshake) · UDP setup: 0 RTT",
  commonTrap:
    "Opening thousands of short-lived TCP connections without keep-alive — exhausting ephemeral ports with sockets stuck in TIME_WAIT.",
  guide: {
    whatIsIt:
      "Inside the TCP/IP stack, IP moves packets between machines without guaranteeing delivery. TCP adds reliability on top: a 3-way handshake (SYN, SYN-ACK, ACK), sequence numbers, retries, and flow control. UDP sends thin datagrams directly with almost zero overhead.",
    whyItMatters:
      "Every high-RTT link pays a full round trip just to open a TCP connection before a single API byte is sent. Picking UDP vs TCP — and reusing TCP sockets — directly shapes app latency and stability.",
    thinkFirst: [
      {
        question: "Would one missing or out-of-order byte corrupt the result?",
        ifYes: "Use TCP (guaranteed ordered delivery and retransmissions).",
        ifNo: "Use UDP (lower latency for real-time audio/video/games or DNS).",
      },
      {
        question: "Are you making lots of requests to the same backend/database?",
        ifYes:
          "Reuse connections with HTTP keep-alive or a connection pool to avoid handshake RTT and TIME_WAIT.",
        ifNo: "Single short-lived TCP connections are fine for rare calls.",
      },
    ],
    howItWorks: [
      "Client picks a starting sequence number and sends SYN.",
      "Server allocates socket state and replies SYN-ACK (acknowledging client + sending its own sequence number).",
      "Client sends ACK — connection is now ESTABLISHED and data flows both ways.",
      "TCP numbers every byte, acknowledges received chunks, and retransmits lost packets.",
      "When done, both sides close cleanly via a 4-way teardown (FIN/ACK), entering TIME_WAIT briefly.",
    ],
    wordsToKnow: [
      {
        term: "RTT (Round Trip Time)",
        plain: "Time for one message to reach the server and bounce back.",
      },
      { term: "SYN / ACK", plain: "TCP greeting flags meaning 'let us start' and 'got it'." },
      {
        term: "TIME_WAIT",
        plain: "Short cooldown after closing a TCP socket so stray packets do not collide.",
      },
      {
        term: "SYN flood",
        plain: "Attack sending fake SYNs without finishing ACK to fill server queues.",
      },
      {
        term: "Half-open connection",
        plain: "One side crashed silently; the other thinks the socket is still alive.",
      },
    ],
    realWorldUse:
      "TCP powers HTTP/1.1, HTTP/2, Postgres, Redis, and SSH. UDP powers Zoom/WebRTC video calls, online games, DNS queries, and HTTP/3 (QUIC).",
    edgeCases: [
      "SYN floods: attackers skip the final ACK to exhaust memory — fixed with SYN cookies.",
      "TIME_WAIT exhaustion: opening and closing thousands of connections per second eats ephemeral ports — fix with keep-alive/pooling.",
      "Half-open sockets after silent crashes/NAT drops: use TCP keep-alive, app heartbeats, and request timeouts.",
      "High-RTT cost: 3-way handshake adds 1 RTT before HTTP bytes even begin.",
    ],
    codeExample: {
      language: "js",
      title: "Reusing TCP connections with an HTTP keep-alive agent in Node",
      code: `import http from "node:http";

// Reuse open TCP sockets instead of repeating the 3-way handshake
const keepAliveAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 50,
});

http.get("http://internal-api.local/orders", { agent: keepAliveAgent }, (res) => {
  res.resume(); // drain response so socket returns to pool
});`,
    },
    fadedCode: {
      title: "Enable TCP socket reuse — fill the missing line",
      prompt: "Which agent option stops Node from opening a fresh TCP handshake on every request?",
      codeBefore: `const agent = new http.Agent({
  `,
      codeAfter: `
  maxSockets: 50,
});`,
      options: [
        {
          label: "keepAlive: true,",
          isCorrect: true,
          feedback:
            "keepAlive reuses idle TCP sockets in the pool, saving handshake RTT and avoiding TIME_WAIT exhaustion.",
        },
        {
          label: "timeout: 1,",
          isCorrect: false,
          feedback: "A 1 ms timeout drops healthy connections instead of pooling them.",
        },
        {
          label: "port: 0,",
          isCorrect: false,
          feedback: "Port 0 does not enable connection reuse.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Live video call where showing a slightly blurry current frame beats pausing 2 seconds for an old packet.",
        choices: ["TCP", "Long polling", "UDP (WebRTC)"],
        answer: "UDP (WebRTC)",
        why: "Late video frames are useless — UDP avoids head-of-line retransmit stalls.",
      },
      {
        scenario: "Transferring a bank invoice JSON where missing one digit ruins the total.",
        choices: ["TCP", "ICMP", "UDP"],
        answer: "TCP",
        why: "TCP guarantees intact, ordered delivery with automatic retransmits.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain the TCP 3-way handshake.",
        "TCP vs UDP — when do you pick each?",
        "Why does connection pooling matter at the TCP level?",
      ],
      qa: [
        {
          question: "Why does TCP need a 3-way handshake instead of 2 steps?",
          sampleAnswer:
            "Both client and server must confirm two things: that they can send AND that the other side received their starting sequence number. SYN -> SYN-ACK -> ACK proves both directions work before application data starts.",
        },
        {
          question:
            "What goes wrong if a microservice opens a brand new TCP connection on every call?",
          sampleAnswer:
            "Every request wastes an extra RTT on the handshake (plus TLS), and closed sockets linger in TIME_WAIT until ephemeral ports run out under high QPS. Connection pooling / keep-alive fixes both.",
        },
      ],
    },
    quiz: {
      question: "What is the exact sequence of flags in a TCP 3-way handshake?",
      options: [
        {
          label: "SYN -> SYN-ACK -> ACK",
          isCorrect: true,
          feedback: "Correct! Both sides synchronize sequence numbers and acknowledge each other.",
        },
        {
          label: "GET -> 200 OK -> FIN",
          isCorrect: false,
          feedback: "Those are HTTP messages and a TCP close flag, not the handshake.",
        },
        {
          label: "ACK -> FIN -> SYN",
          isCorrect: false,
          feedback: "FIN closes a connection; SYN starts it.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Transport layer protocols (bytes എങ്ങനെ സഞ്ചരിക്കും)",
        oneLiner:
          "TCP 3-way handshake-ഉം ACK-ഉം ഉപയോഗിച്ച് ഡാറ്റ ക്രമത്തിൽ നഷ്ടപ്പെടാതെ എത്തിക്കും. UDP വേഗത്തിനായി handshake ഒഴിവാക്കുന്നു.",
        whatIsIt:
          "IP പാക്കറ്റുകൾ അയക്കുമെങ്കിലും എത്തുമെന്ന് ഉറപ്പ് നൽകില്ല. TCP അതിനുമുകളിൽ SYN/SYN-ACK/ACK handshake-ഉം retry-ഉം ചേർക്കുന്നു. UDP നേരിട്ട് ചെറിയ datagrams വേഗം അയക്കുന്നു.",
        whyItMatters:
          "ഓരോ പുതിയ TCP കണക്ഷനും ഒരു RTT സമയം നഷ്ടപ്പെടും. ശരിയായ protocol തിരഞ്ഞെടുക്കുന്നതും keep-alive ഉപയോഗിക്കുന്നതും വേഗത കൂട്ടും.",
        analogy:
          "TCP ഒപ്പിട്ട് വാങ്ങുന്ന registered courier പോലെയാണ്. UDP വേഗത്തിൽ അയക്കുന്ന postcard പോലെയാണ് — ഒരെണ്ണം പോയാലും വീഡിയോ call നിർത്തില്ല.",
        realWorldUse:
          "കൃത്യത വേണ്ട HTTP/1.1, HTTP/2, Postgres, Redis, SSH എന്നിവ TCP ഉപയോഗിക്കുന്നു. വേഗത പ്രധാനമായ Zoom/WebRTC video calls, online games, DNS, HTTP/3 (QUIC) എന്നിവ UDP ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "ഒരു byte നഷ്ടപ്പെട്ടാൽ ഡാറ്റ തെറ്റുമോ?",
            ifYes: "TCP ഉപയോഗിക്കുക.",
            ifNo: "കുറഞ്ഞ latency-ക്ക് UDP ഉപയോഗിക്കുക.",
          },
          {
            question: "ഒരേ server-ലേക്ക് ധാരാളം calls പോകുന്നുണ്ടോ?",
            ifYes: "Keep-alive / connection pooling ഉപയോഗിക്കുക.",
            ifNo: "അപൂർവ്വം calls-ന് സാധാരണ കണക്ഷൻ മതി.",
          },
        ],
        howItWorks: [
          "Client SYN അയക്കുന്നു.",
          "Server SYN-ACK മറുപടി നൽകുന്നു.",
          "Client ACK അയക്കുന്നതോടെ കണക്ഷൻ തുറക്കുന്നു.",
          "TCP bytes-ന് നമ്പർ നൽകി നഷ്ടപ്പെട്ടവ വീണ്ടും അയക്കുന്നു.",
          "അവസാനം FIN/ACK വഴി അടച്ച് TIME_WAIT-ലേക്ക് പോകുന്നു.",
        ],
        wordsToKnow: [
          { term: "RTT", plain: "ഒരു message പോയി തിരിച്ചുവരാൻ എടുക്കുന്ന സമയം." },
          { term: "SYN / ACK", plain: "കണക്ഷൻ തുടങ്ങാനും ലഭിച്ചെന്ന് അറിയിക്കാനുമുള്ള TCP flags." },
          { term: "TIME_WAIT", plain: "Socket അടച്ച ശേഷമുള്ള ചെറിയ കാത്തിരിപ്പ് സമയം." },
          { term: "SYN flood", plain: "വ്യാജ SYN അയച്ച് server queue നിറയ്ക്കുന്ന ആക്രമണം." },
          { term: "Half-open connection", plain: "ഒരു ഭാഗം silent ആയി crash ആയ തുറന്ന socket." },
        ],
        whenToUse:
          "API, DB, payment എന്നിവയ്ക്ക് TCP. Video, gaming, DNS എന്നിവയ്ക്ക് UDP. HTTP requests-ൽ keep-alive ഉപയോഗിക്കുക.",
        complexityOrCost: "TCP setup: 1 RTT · UDP setup: 0 RTT",
        commonTrap: "Keep-alive ഇല്ലാതെ ആയിരക്കണക്കിന് TCP connections തുറന്ന് TIME_WAIT-ൽ port തീർക്കുന്നത്.",
        edgeCases: [
          "SYN flood തടയാൻ SYN cookies ഉപയോഗിക്കുന്നു.",
          "TIME_WAIT മൂലം ports തീരാതിരിക്കാൻ HTTP keep-alive / connection pooling ഉപയോഗിക്കുക.",
          "Silent crash/NAT drop കഴിഞ്ഞുള്ള half-open socket അറിയാൻ heartbeat/timeout വേണം.",
          "High-RTT network-ൽ 3-way handshake കാരണം HTTP bytes തുടങ്ങും മുൻപേ 1 RTT അധികം നഷ്ടപ്പെടും.",
        ],
        interview: {
          howItIsAsked: [
            "TCP 3-way handshake വിശദീകരിക്കുക.",
            "TCP vs UDP എപ്പോൾ ഉപയോഗിക്കും?",
            "Connection pooling എന്തുകൊണ്ട് പ്രധാനം?",
          ],
          qa: [
            {
              question: "TCP-ക്ക് 3-way handshake വേണ്ടത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "രണ്ട് ദിശയിലേക്കും അയക്കാനും sequence number ശരിയാണെന്ന് ഉറപ്പിക്കാനും SYN -> SYN-ACK -> ACK വേണം.",
            },
            {
              question: "ഓരോ microservice call-നും പുതിയ TCP connection തുറന്നാൽ എന്ത് പ്രശ്നം വരും?",
              sampleAnswer:
                "ഓരോ call-ലും handshake (കൂടാതെ TLS) കാരണം അധിക RTT നഷ്ടപ്പെടും. കൂടാതെ അടച്ച sockets TIME_WAIT-ൽ കിടന്ന് ephemeral ports തീരും — keep-alive pooling ഇത് തടയുന്നു.",
            },
          ],
        },
        fadedCode: {
          title: "TCP reuse ചെയ്യുക — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "ഓരോ request-ലും പുതിയ handshake ഒഴിവാക്കാൻ ഏത് option വേണം?",
          codeBefore: `const agent = new http.Agent({
  `,
          codeAfter: `
  maxSockets: 50,
});`,
          options: [
            {
              label: "port: 0,",
              isCorrect: false,
              feedback: "port: 0 എന്നത് random port മാത്രമാണ്, connection pooling ഓൺ ചെയ്യില്ല.",
            },
            {
              label: "keepAlive: true,",
              isCorrect: true,
              feedback:
                "keepAlive തുറന്ന TCP sockets വീണ്ടും ഉപയോഗിക്കുന്നു — അതുവഴി handshake RTT ലാഭിക്കാനും TIME_WAIT ഒഴിവാക്കാനും കഴിയും.",
            },
            {
              label: "timeout: 1,",
              isCorrect: false,
              feedback: "1 ms timeout നല്ല connections വരെ വെട്ടിക്കളയും — sockets reuse ചെയ്യില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "പഴയ frame-നായി കാത്തിരിക്കുന്നതിനേക്കാൾ പുതിയ frame കാണിക്കേണ്ട video call.",
            choices: ["Long polling", "UDP (WebRTC)", "TCP"],
            answer: "UDP (WebRTC)",
            why: "Retransmit stall ഒഴിവാക്കാൻ UDP ആണ് നല്ലത്.",
          },
          {
            scenario: "ഒരു അക്കം തെറ്റിയാൽ പ്രശ്നമാകുന്ന bank invoice JSON.",
            choices: ["ICMP", "UDP", "TCP"],
            answer: "TCP",
            why: "TCP ഡാറ്റ കൃത്യമായി ക്രമത്തിൽ എത്തിക്കും.",
          },
        ],
        quiz: {
          question: "TCP 3-way handshake-ന്റെ ശരിയായ ക്രമം ഏത്?",
          options: [
            {
              label: "ACK -> FIN -> SYN",
              isCorrect: false,
              feedback: "FIN കണക്ഷൻ അടയ്ക്കാനാണ് ഉപയോഗിക്കുന്നത്; തുടങ്ങുന്നത് SYN കൊണ്ടാണ്.",
            },
            {
              label: "SYN -> SYN-ACK -> ACK",
              isCorrect: true,
              feedback: "ഇതാണ് ശരിയായ ക്രമം — ഇരുവശവും sequence numbers കൈമാറി പരസ്പരം കണക്ഷൻ ഉറപ്പാക്കുന്നു.",
            },
            {
              label: "GET -> 200 OK -> FIN",
              isCorrect: false,
              feedback: "GET ഉം 200 OK ഉം HTTP സന്ദേശങ്ങളാണ്, FIN TCP അടയ്ക്കാനുള്ള flag ആണ്.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "TCP 3-way handshake before data flows",
    goal: "Trace SYN, SYN-ACK, and ACK between client and server.",
    nodes: [
      { id: "client", label: "Client", sublabel: "Browser / app", col: 0, row: 0 },
      { id: "server", label: "Server", sublabel: "Port 443", col: 2, row: 0 },
    ],
    edges: [
      { id: "syn", from: "client", to: "server", label: "1. SYN" },
      { id: "synack", from: "server", to: "client", label: "2. SYN-ACK" },
      { id: "ack", from: "client", to: "server", label: "3. ACK" },
    ],
    steps: [
      {
        badge: "1 · SYN",
        caption: "Client initiates with SYN and its starting sequence number (seq=100).",
        activeNodeIds: ["client", "server"],
        activeEdgeIds: ["syn"],
        packet: { edgeId: "syn", label: "SYN", tone: "primary" },
        nodeStates: [{ id: "client", tone: "primary", tag: "SYN_SENT" }],
        metrics: [],
      },
      {
        badge: "2 · SYN-ACK",
        caption:
          "Server acknowledges (ack=101) and sends its own starting sequence number (seq=500).",
        activeNodeIds: ["server", "client"],
        activeEdgeIds: ["synack"],
        packet: { edgeId: "synack", label: "SYN-ACK", tone: "warn" },
        nodeStates: [{ id: "server", tone: "warn", tag: "SYN_RCVD" }],
        predict: {
          prompt: "What must the client send next before HTTP/TLS bytes start flowing?",
          options: [
            {
              label: "FIN",
              isCorrect: false,
              feedback: "FIN closes the connection instead of opening it.",
            },
            {
              label: "ACK",
              isCorrect: true,
              feedback: "Yes! Client sends ACK (ack=501) and both sides enter ESTABLISHED.",
            },
          ],
        },
        metrics: [],
      },
      {
        badge: "3 · ESTABLISHED",
        caption: "Client sends ACK. Both sides now know packets flow cleanly in both directions.",
        activeNodeIds: ["client", "server"],
        activeEdgeIds: ["ack"],
        packet: { edgeId: "ack", label: "ACK", tone: "ok" },
        nodeStates: [
          { id: "client", tone: "ok", tag: "ESTABLISHED" },
          { id: "server", tone: "ok", tag: "ESTABLISHED" },
        ],
        metrics: [],
      },
    ],
  },
};

const HTTPS_TLS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "https-and-the-tls-handshake-certificates",
  title: "HTTPS, TLS handshake & certs",
  category: "Type: Security protocol (encrypted HTTP)",
  oneLiner:
    "HTTPS runs HTTP inside a locked TLS tunnel. The TLS handshake uses slow asymmetric crypto once to verify identity and agree on a secret key, then switches to fast symmetric encryption.",
  analogy:
    "Like checking a courier's government ID badge (certificate) and agreeing on a shared padlock code inside an envelope (handshake), then locking every box cheaply with that shared key.",
  whenToUse:
    "ALWAYS use HTTPS/TLS for every public web app and API (even internal services in zero-trust setups). DO NOT roll custom crypto or disable cert validation in production.",
  complexityOrCost: "TLS 1.3: 1 RTT handshake · TLS 1.2: 2 RTT handshake",
  commonTrap:
    "Thinking asymmetric RSA/ECC encrypts every API response — it is too slow for bulk data, so it only sets up the fast symmetric session key.",
  guide: {
    whatIsIt:
      "Plain HTTP lets anyone on public Wi-Fi read or tamper with cookies and passwords. TLS fixes three things: privacy (encryption), integrity (tamper detection), and identity (X.509 certificates signed by a trusted Certificate Authority).",
    whyItMatters:
      "Expired certificates, missing intermediate chain certs, or clock skew take entire production APIs offline immediately — while TLS 1.3 cuts a full round trip off every new visitor's latency.",
    thinkFirst: [
      {
        question: "Why does TLS switch from asymmetric to symmetric encryption?",
        ifYes:
          "Because symmetric ciphers (AES-GCM / ChaCha20) are orders of magnitude faster for bulk traffic.",
        ifNo: "Asymmetric math runs only during the handshake to prove identity and exchange keys.",
      },
      {
        question: "Are users getting SSL certificate errors on mobile but not desktop?",
        ifYes:
          "Check for missing intermediate certificates in the server chain or device clock skew.",
        ifNo: "Check cert expiry date and SAN (Subject Alternative Name) domain match.",
      },
    ],
    howItWorks: [
      "ClientHello: browser sends supported TLS version, cipher suites, and key share.",
      "ServerHello: server picks ciphers, sends its key share + signed certificate chain.",
      "Browser verifies the cert signature up to a trusted root CA, checks expiry, and checks the domain SAN.",
      "Both sides derive the exact same temporary symmetric session key (Diffie-Hellman).",
      "All HTTP headers, cookies, and JSON bodies now flow encrypted with that fast symmetric key.",
    ],
    wordsToKnow: [
      {
        term: "Asymmetric crypto",
        plain: "Public/private key pair — great for proving identity, slow for big data.",
      },
      {
        term: "Symmetric crypto",
        plain: "One shared secret key — super fast for encrypting all HTTP traffic.",
      },
      {
        term: "Certificate Authority (CA)",
        plain: "Trusted organization (like Let's Encrypt) vouching a domain is genuine.",
      },
      {
        term: "SAN (Subject Alt Name)",
        plain: "Exact list of domain names a certificate is allowed to cover.",
      },
      {
        term: "0-RTT",
        plain:
          "TLS 1.3 shortcut for repeat visitors — fast, but risky for non-idempotent POSTs (replay risk).",
      },
    ],
    realWorldUse:
      "Automated Let's Encrypt TLS renewals, terminating HTTPS at Nginx/Cloudflare edge, and mTLS between microservices.",
    edgeCases: [
      "Expired certificate or SAN mismatch (cert covers example.com but not api.example.com).",
      "Missing intermediate cert chain: works in some desktop browsers that cache intermediates, fails in curl/Node/mobile.",
      "TLS 1.2 (2 RTT) vs TLS 1.3 (1 RTT; 0-RTT risks replay attacks if used on POST/payment endpoints).",
      "Client clock skew making a valid cert look expired or not-yet-valid.",
      "Certificate pinning rollout risks: bricking old mobile apps when you rotate certs.",
    ],
    codeExample: {
      language: "bash",
      title: "Inspect a live site's TLS version, expiry, and certificate chain",
      code: `# Print certificate issuer, SANs, and expiry dates
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates -subject`,
    },
    fadedCode: {
      title: "TLS handshake security — fill the missing line",
      prompt:
        "After verifying the cert and deriving a shared secret, which cipher style encrypts bulk HTTP responses?",
      codeBefore: `// 1. Verify server cert using asymmetric signature
// 2. Agree on shared key via ECDHE
// 3. Encrypt HTTP traffic with: `,
      codeAfter: ` // fast & tamper-proof`,
      options: [
        {
          label: "plain base64 encoding",
          isCorrect: false,
          feedback: "Base64 is trivial to decode — zero privacy or security.",
        },
        {
          label: "asymmetric RSA on every packet",
          isCorrect: false,
          feedback:
            "Asymmetric RSA is far too slow for bulk HTTP payloads — it only secures the handshake.",
        },
        {
          label: "symmetric encryption (AES-GCM / ChaCha20)",
          isCorrect: true,
          feedback:
            "Symmetric encryption is fast enough for gigabytes of web traffic once the key is shared.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Your new API works in Chrome but curl and Android fail with 'unable to verify the first certificate'.",
        choices: ["Missing intermediate cert in chain", "CORS missing header", "TCP TIME_WAIT"],
        answer: "Missing intermediate cert in chain",
        why: "Serve the fullchain PEM, not just the leaf certificate.",
      },
      {
        scenario:
          "You want to enable TLS 1.3 0-RTT on your API to save 1 RTT on repeat mobile visits.",
        choices: [
          "Replaces TCP session resumption",
          "Safe only for idempotent reads (GET)",
          "Safe for non-idempotent POST /charge",
        ],
        answer: "Safe only for idempotent reads (GET)",
        why: "0-RTT packets can be replayed by an attacker, so never allow them on state-changing writes.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain how HTTPS and the TLS handshake work.",
        "Why does TLS use both asymmetric and symmetric encryption?",
        "What changes between TLS 1.2 and TLS 1.3?",
      ],
      qa: [
        {
          question: "Why use asymmetric AND symmetric encryption instead of just one?",
          sampleAnswer:
            "Asymmetric crypto solves the trust problem — you can verify the server's signed certificate without sharing a secret beforehand — but it is too slow for bulk HTTP traffic. So the handshake uses it once to establish a fast symmetric session key.",
        },
        {
          question: "How is TLS 1.3 faster than TLS 1.2?",
          sampleAnswer:
            "TLS 1.3 removes older weak ciphers and sends the client's key share right inside ClientHello, shrinking the handshake from 2 RTT down to 1 RTT (or 0-RTT for repeat idempotent visits).",
        },
      ],
    },
    quiz: {
      question: "What does an HTTPS certificate (signed by a trusted CA) primarily prove?",
      options: [
        {
          label: "That the website's backend code has zero bugs",
          isCorrect: false,
          feedback: "CAs only verify domain ownership, never app logic.",
        },
        {
          label: "That the server uses HTTP/3",
          isCorrect: false,
          feedback: "TLS runs on HTTP/1.1, HTTP/2, and HTTP/3.",
        },
        {
          label: "That you are really talking to the true owner of that domain name",
          isCorrect: true,
          feedback: "Yes! Certificates stop man-in-the-middle impersonation.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Security protocol (encrypted HTTP)",
        oneLiner:
          "HTTPS എന്നാൽ സുരക്ഷിത TLS tunnel-നുള്ളിൽ ഓടുന്ന HTTP ആണ്. Handshake സമയത്ത് server തിരിച്ചറിയാൻ asymmetric crypto-ഉം, പിന്നീട് ഡാറ്റ അയക്കാൻ വേഗതയുള്ള symmetric crypto-ഉം ഉപയോഗിക്കുന്നു.",
        whatIsIt:
          "സാധാരണ HTTP ആണെങ്കിൽ വൈ-ഫൈയിലുള്ള ആർക്കും passwords വായിക്കാം. TLS മൂന്ന് കാര്യങ്ങൾ ഉറപ്പാക്കുന്നു: സ്വകാര്യത (encryption), മാറ്റമില്ലായ്മ (integrity), യഥാർത്ഥ സെർവർ (certificates).",
        whyItMatters:
          "Certificate expire ആയാലോ chain വിട്ടുപോയാലോ ആപ്പ് മുഴുവൻ നിൽക്കും. TLS 1.3 handshake സമയം 1 RTT ആയി കുറയ്ക്കുന്നു.",
        analogy:
          "Courier-ന്റെ ID card (certificate) നോക്കി ഉറപ്പിച്ച്, ഒരു shared പൂട്ടിന്റെ കോഡ് പങ്കിട്ട് എല്ലാ ബോക്സുകളും വേഗത്തിൽ പൂട്ടി അയക്കുന്നതുപോലെയാണ്.",
        realWorldUse:
          "Let's Encrypt auto-renewals, Nginx അല്ലെങ്കിൽ Cloudflare edge-ൽ HTTPS അവസാനിപ്പിക്കൽ (TLS termination), microservices തമ്മിലുള്ള mTLS എന്നിവയിൽ TLS വ്യാപകമായി ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Asymmetric-ൽ നിന്ന് symmetric-ലേക്ക് മാറുന്നത് എന്തുകൊണ്ട്?",
            ifYes: "Symmetric (AES-GCM / ChaCha20) വലിയ ഡാറ്റയ്ക്ക് വളരെ വേഗതയുള്ളതാണ്.",
            ifNo: "Asymmetric handshake-ൽ മാത്രം മതി.",
          },
          {
            question: "Desktop-ൽ ഓടിയിട്ട് mobile-ൽ cert error വരുന്നുണ്ടോ?",
            ifYes: "Missing intermediate cert അല്ലെങ്കിൽ device clock skew പരിശോധിക്കുക.",
            ifNo: "Expiry date ഉം domain SAN-ഉം പരിശോധിക്കുക.",
          },
        ],
        howItWorks: [
          "ClientHello: browser TLS version ഉം key share ഉം അയക്കുന്നു.",
          "ServerHello: server certificate chain ഉം key share ഉം നൽകുന്നു.",
          "Browser trusted CA, expiry, SAN എന്നിവ പരിശോധിക്കുന്നു.",
          "രണ്ടു വശവും ഒരേ temporary symmetric key ഉണ്ടാക്കുന്നു.",
          "പിന്നീട് എല്ലാ HTTP ഡാറ്റയും ആ key ഉപയോഗിച്ച് encrypt ചെയ്യുന്നു.",
        ],
        wordsToKnow: [
          {
            term: "Asymmetric crypto",
            plain: "Public/private key ജോഡി — തിരിച്ചറിയലിന് മികച്ചത്, വേഗത കുറവ്.",
          },
          { term: "Symmetric crypto", plain: "ഒരേ shared key — വലിയ ഡാറ്റയ്ക്ക് വളരെ വേഗം." },
          { term: "CA", plain: "Domain യഥാർത്ഥമാണെന്ന് സാക്ഷ്യപ്പെടുത്തുന്ന trusted സ്ഥാപനം." },
          { term: "SAN", plain: "Certificate അനുവദിക്കുന്ന domain പേരുകളുടെ ലിസ്റ്റ്." },
          { term: "0-RTT", plain: "TLS 1.3 shortcut — പക്ഷേ POST-ൽ replay risk ഉണ്ട്." },
        ],
        whenToUse:
          "എല്ലാ public web apps-ലും APIs-ലും HTTPS നിർബന്ധമായും ഉപയോഗിക്കുക. Production-ൽ cert verification ഓഫാക്കരുത്.",
        complexityOrCost: "TLS 1.3: 1 RTT · TLS 1.2: 2 RTT",
        commonTrap: "എല്ലാ API ഡാറ്റയും asymmetric RSA ഉപയോഗിച്ച് encrypt ചെയ്യുന്നു എന്ന് കരുതുന്നത്.",
        edgeCases: [
          "Expired certificate അല്ലെങ്കിൽ SAN mismatch (example.com cover ചെയ്യും പക്ഷേ api.example.com ഇല്ല).",
          "Missing intermediate cert chain: desktop browser ചിലപ്പോൾ cached copy വെച്ച് ഓടും, പക്ഷേ curl/Node/mobile പരാജയപ്പെടും.",
          "TLS 1.2 (2 RTT) vs TLS 1.3 (1 RTT; POST/payment-ൽ 0-RTT ഉപയോഗിച്ചാൽ replay risk).",
          "Client clock skew കാരണം ശരിയായ cert വരെ expired ആയി കാണിക്കാം.",
          "Certificate pinning ചെയ്താൽ പഴയ mobile apps-ൽ cert rotate ചെയ്യുമ്പോൾ app തകരാൻ സാധ്യതയുണ്ട്.",
        ],
        interview: {
          howItIsAsked: [
            "HTTPS-ഉം TLS handshake-ഉം എങ്ങനെ പ്രവർത്തിക്കുന്നു?",
            "Asymmetric-ഉം symmetric-ഉം എന്തിന്?",
            "TLS 1.2 vs TLS 1.3?",
          ],
          qa: [
            {
              question: "രണ്ട് encryption രീതികളും ഉപയോഗിക്കുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "Asymmetric തിരിച്ചറിയലിനും key കൈമാറ്റത്തിനും; symmetric പിന്നീട് എല്ലാ HTTP ഡാറ്റയും വേഗത്തിൽ encrypt ചെയ്യാനും.",
            },
            {
              question: "TLS 1.2-നേക്കാൾ TLS 1.3 വേഗതയുള്ളതാകുന്നത് എങ്ങനെ?",
              sampleAnswer:
                "TLS 1.3 പഴയ ദുർബലമായ ciphers ഒഴിവാക്കി ClientHello-ൽ തന്നെ key share അയക്കുന്നു; അങ്ങനെ handshake 2 RTT-ൽ നിന്ന് 1 RTT ആയി കുറയും.",
            },
          ],
        },
        fadedCode: {
          title: "TLS bulk encryption — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "Shared key കിട്ടിയ ശേഷം HTTP traffic encrypt ചെയ്യുന്നത് ഏതാണ്?",
          codeBefore: `// 1. Verify server cert using asymmetric signature
// 2. Agree on shared key via ECDHE
// 3. Encrypt HTTP traffic with: `,
          codeAfter: ` // fast & tamper-proof`,
          options: [
            {
              label: "symmetric encryption (AES-GCM / ChaCha20)",
              isCorrect: true,
              feedback:
                "Shared key കിട്ടിയ ശേഷം വലിയ HTTP ഡാറ്റ വേഗത്തിലും സുരക്ഷിതമായും encrypt ചെയ്യാൻ symmetric cipher ആണ് മികച്ചത്.",
            },
            {
              label: "plain base64 encoding",
              isCorrect: false,
              feedback: "Base64 വെറും encoding ആണ്, encryption അല്ല — ആർക്കും തിരിച്ച് വായിക്കാം.",
            },
            {
              label: "asymmetric RSA on every packet",
              isCorrect: false,
              feedback: "Asymmetric RSA ഓരോ packet-നും വളരെ slow ആണ് — handshake-ൽ മാത്രം ഉപയോഗിക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "Chrome-ൽ ഓടുന്നു, പക്ഷേ curl-ലും Android-ലും 'unable to verify the first certificate' വരുന്നു.",
            choices: ["CORS missing header", "TCP TIME_WAIT", "Missing intermediate cert in chain"],
            answer: "Missing intermediate cert in chain",
            why: "Fullchain PEM നൽകണം.",
          },
          {
            scenario: "TLS 1.3 0-RTT എന്തിലാണ് സുരക്ഷിതമായി ഉപയോഗിക്കാവുന്നത്?",
            choices: [
              "Safe only for idempotent reads (GET)",
              "Safe for non-idempotent POST /charge",
              "Replaces TCP session resumption",
            ],
            answer: "Safe only for idempotent reads (GET)",
            why: "Replay ആക്രമണ സാധ്യതയുള്ളതിനാൽ writes-ന് ഉപയോഗിക്കരുത്.",
          },
        ],
        quiz: {
          question: "Trusted CA ഒപ്പിട്ട HTTPS certificate പ്രധാനമായും എന്ത് തെളിയിക്കുന്നു?",
          options: [
            {
              label: "നിങ്ങൾ ശരിയായ domain ഉടമയുമായി തന്നെയാണ് സംസാരിക്കുന്നത് എന്ന്",
              isCorrect: true,
              feedback:
                "CA ഒപ്പിട്ട certificate വ്യാജ server-നെ (man-in-the-middle) തിരിച്ചറിയാനും തടയാനും സഹായിക്കുന്നു.",
            },
            {
              label: "ആപ്പിൽ bugs ഒന്നും ഇല്ല എന്ന്",
              isCorrect: false,
              feedback: "CA domain ഉടമസ്ഥത മാത്രമേ പരിശോധിക്കൂ, app code അല്ല.",
            },
            {
              label: "Server HTTP/3 ഉപയോഗിക്കുന്നു എന്ന്",
              isCorrect: false,
              feedback: "TLS എന്നത് HTTP/1.1, HTTP/2, HTTP/3 എല്ലാത്തിലും പ്രവർത്തിക്കുന്നു.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "TLS 1.3 handshake (1 round trip)",
    goal: "Watch certificate verification and symmetric key setup before HTTP traffic begins.",
    nodes: [
      { id: "browser", label: "Browser", sublabel: "Verifies CA", col: 0, row: 0 },
      { id: "server", label: "Server", sublabel: "Holds cert", col: 2, row: 0 },
    ],
    edges: [
      { id: "hello", from: "browser", to: "server", label: "ClientHello + key share" },
      { id: "cert", from: "server", to: "browser", label: "ServerHello + Cert" },
      { id: "data", from: "browser", to: "server", label: "Encrypted HTTP" },
    ],
    steps: [
      {
        badge: "1 · ClientHello",
        caption: "Browser sends supported ciphers and its key share right on the first message.",
        activeNodeIds: ["browser", "server"],
        activeEdgeIds: ["hello"],
        packet: { edgeId: "hello", label: "Hello + Key", tone: "primary" },
        nodeStates: [],
        metrics: [],
      },
      {
        badge: "2 · Cert & Key",
        caption:
          "Server sends its key share and signed cert chain. Browser verifies signature, SAN, and expiry.",
        activeNodeIds: ["server", "browser"],
        activeEdgeIds: ["cert"],
        packet: { edgeId: "cert", label: "Cert + Share", tone: "warn" },
        predict: {
          prompt:
            "Once both sides verify the cert and derive the shared key, what encrypts the HTTP GET?",
          options: [
            {
              label: "Fast symmetric session key (AES-GCM)",
              isCorrect: true,
              feedback: "Yes! Asymmetric crypto finishes its job during the handshake.",
            },
            {
              label: "Plain unencrypted HTTP",
              isCorrect: false,
              feedback: "Everything inside TLS is encrypted from this point onward.",
            },
          ],
        },
        nodeStates: [],
        metrics: [],
      },
      {
        badge: "3 · Locked Pipe",
        caption: "Encrypted HTTP flows safely inside the symmetric tunnel after just 1 RTT.",
        activeNodeIds: ["browser", "server"],
        activeEdgeIds: ["data"],
        packet: { edgeId: "data", label: "AES-GCM GET", tone: "ok" },
        nodeStates: [
          { id: "browser", tone: "ok", tag: "verified" },
          { id: "server", tone: "ok", tag: "TLS 1.3" },
        ],
        metrics: [],
      },
    ],
  },
};

const HTTP_VERSIONS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "http-1-1-vs-http-2-vs-http-3-status-codes-headers-caching-headers",
  title: "HTTP/1.1 vs 2 vs 3, status & cache",
  category: "Type: Web application protocol (rules & caching)",
  oneLiner:
    "HTTP evolved from 1 request per connection (1.1), to multiplexed streams over TCP (2), to QUIC over UDP (3) to kill head-of-line blocking. Headers like Cache-Control and ETag stop needless reloads.",
  analogy:
    "HTTP/1.1 is one checkout lane where a slow shopper blocks everyone behind them. HTTP/2 shares lanes nicely but one spilled cart (lost TCP packet) still freezes the whole lane. HTTP/3 gives every order its own scooter (independent QUIC stream).",
  whenToUse:
    "USE Cache-Control: private for user-specific responses and ETag for cheap 304 checks. USE HTTP/2 or HTTP/3 for modern web apps. DO NOT put Cache-Control: public on responses containing personal user data without strict Vary rules.",
  complexityOrCost: "ETag 304: tiny header check · Cache hit: 0 origin calls",
  commonTrap:
    "Forgetting Vary headers (like Vary: Origin or Accept-Encoding) or mixing up 401 (who are you?) with 403 (you are not allowed) and 502/503/504.",
  guide: {
    whatIsIt:
      "HTTP defines how browsers and APIs request data, report status codes, and cache responses. Major upgrades solved head-of-line blocking: HTTP/2 multiplexed many requests over one TCP socket, and HTTP/3 moved to QUIC (UDP) so one lost packet only stalls that single stream.",
    whyItMatters:
      "Right caching headers cut server load by 90% and make pages feel instant. Clear status codes (401 vs 403, 429 with Retry-After, 307 keeping POST) prevent subtle API bugs and accidental data leaks across CDNs.",
    thinkFirst: [
      {
        question: "Does this response contain private data for one logged-in user?",
        ifYes:
          "Set Cache-Control: private (or no-store for secrets) so CDNs never serve it to someone else.",
        ifNo: "Set public, max-age / s-maxage or immutable on versioned static assets.",
      },
      {
        question: "Is a server rejecting a request because the user is not logged in?",
        ifYes:
          "Return 401 Unauthorized (unauthenticated). Use 403 Forbidden only when logged in but lacking permission.",
        ifNo: "Return 429 (with Retry-After) for rate limits, 502 bad upstream, 503 overloaded, 504 timeout.",
      },
    ],
    howItWorks: [
      "Client sends HTTP method, path, headers (Authorization, If-None-Match), and optional body.",
      "CDN/proxy checks Cache-Control and Vary headers to see if a cached copy is safe to reuse.",
      "If stale, origin checks ETag — returning tiny 304 Not Modified if unchanged.",
      "On HTTP/2, many streams share one TCP socket (binary framing + header compression).",
      "On HTTP/3 (QUIC/UDP), a dropped packet pauses only its own stream, never siblings.",
    ],
    wordsToKnow: [
      {
        term: "Head-of-line blocking",
        plain: "One slow/lost request stalling every request waiting behind it.",
      },
      {
        term: "Multiplexing",
        plain: "Sending many requests and answers at the same time on one connection.",
      },
      {
        term: "ETag / 304",
        plain: "Fingerprint tag letting server reply 'nothing changed' with zero body.",
      },
      {
        term: "Vary header",
        plain: "Tells caches which request headers split separate cached versions.",
      },
      {
        term: "307 / 308 vs 301 / 302",
        plain: "307/308 strictly keep POST as POST; 301/302 may rewrite it to GET.",
      },
    ],
    realWorldUse:
      "Caching hashed JS bundles for 1 year (immutable), returning 429 Retry-After on API rate limits, and serving mobile apps fast over lossy 4G using HTTP/3.",
    edgeCases: [
      "401 (unauthenticated) vs 403 (authenticated, forbidden).",
      "307/308 preserve HTTP method; 301/302 historically rewrite POST to GET.",
      "502 (bad upstream response) vs 503 (overloaded/unavailable) vs 504 (upstream timeout).",
      "Missing Vary header leaking one origin's CORS or gzip copy to another client.",
      "HTTP/2 still suffers TCP-level head-of-line blocking on packet loss — fixed by QUIC in HTTP/3.",
    ],
    codeExample: {
      language: "http",
      title: "Safe caching headers for static assets vs private API JSON",
      code: `# Versioned static JS/CSS bundle (safe to cache forever at CDN + browser)
Cache-Control: public, max-age=31536000, immutable

# Logged-in user profile (never cache on shared CDN)
Cache-Control: private, max-age=0, must-revalidate
ETag: "profile-v12"`,
    },
    fadedCode: {
      title: "Protect private user responses — fill the missing line",
      prompt:
        "Which header prevents a shared CDN from caching one user's private dashboard and showing it to another user?",
      codeBefore: `res.setHeader("Content-Type", "application/json");
`,
      codeAfter: `
res.json(currentUserBilling);`,
      options: [
        {
          label: `res.status(304);`,
          isCorrect: false,
          feedback: "304 is only for valid conditional cache hits with If-None-Match.",
        },
        {
          label: `res.setHeader("Cache-Control", "private, no-store");`,
          isCorrect: true,
          feedback: "private/no-store forbids shared CDNs from storing personal billing data.",
        },
        {
          label: `res.setHeader("Cache-Control", "public, max-age=3600");`,
          isCorrect: false,
          feedback: "public caches private billing data for an hour and leaks it to other users!",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A user is logged in as a viewer and tries to delete an organization (admin only).",
        choices: ["401 Unauthorized", "403 Forbidden", "502 Bad Gateway"],
        answer: "403 Forbidden",
        why: "Identity is known, permission is denied — that is 403, not 401.",
      },
      {
        scenario: "An API Gateway waits 30 seconds for a payment service that never answers.",
        choices: ["307 Temporary Redirect", "429 Too Many Requests", "504 Gateway Timeout"],
        answer: "504 Gateway Timeout",
        why: "504 specifically means an upstream server timed out.",
      },
      {
        scenario:
          "On spotty mobile 4G, one lost packet stalls ALL 6 parallel image streams on HTTP/2.",
        choices: [
          "TCP head-of-line blocking (HTTP/3 fixes)",
          "Missing ETag revalidation",
          "Missing HTTP keep-alive",
        ],
        answer: "TCP head-of-line blocking (HTTP/3 fixes)",
        why: "QUIC over UDP isolates packet loss to the single affected stream.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Compare HTTP/1.1, HTTP/2, and HTTP/3.",
        "401 vs 403, and 502 vs 503 vs 504?",
        "How do Cache-Control, ETag, and Vary work together?",
      ],
      qa: [
        {
          question: "Why did we still need HTTP/3 after HTTP/2 added multiplexing?",
          sampleAnswer:
            "HTTP/2 multiplexes streams over ONE TCP connection. If a single packet drops on flaky Wi-Fi or 4G, TCP pauses delivery of ALL streams until it retransmits. HTTP/3 uses QUIC over UDP so packet loss only pauses that single stream.",
        },
        {
          question: "How do Cache-Control, ETag, and Vary work together on an API response?",
          sampleAnswer:
            "Cache-Control decides whether caches may store a response and for how long (private for user data, public/immutable for versioned assets). Once stale, ETag lets the origin return a tiny 304 Not Modified. Vary tells shared caches which request headers require separate copies (such as Accept-Encoding or Origin).",
        },
      ],
    },
    quiz: {
      question: "Which redirect status code guarantees a POST request stays a POST?",
      options: [
        {
          label: "304",
          isCorrect: false,
          feedback: "304 Not Modified is a cache revalidation status, not a redirect.",
        },
        {
          label: "307 / 308",
          isCorrect: true,
          feedback: "307 (temporary) and 308 (permanent) preserve the HTTP method and body.",
        },
        {
          label: "301 / 302",
          isCorrect: false,
          feedback: "Older clients historically rewrite POST to GET on 301/302.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Web application protocol (നിയമങ്ങളും caching-ഉം)",
        oneLiner:
          "HTTP/1.1 ഒരു സമയം ഒരു request, HTTP/2 TCP-യിൽ multiplexing, HTTP/3 UDP/QUIC-ൽ head-of-line blocking ഇല്ലാതെ വേഗത്തിൽ പ്രവർത്തിക്കുന്നു. Cache-Control ഉം ETag ഉം server load കുറയ്ക്കുന്നു.",
        whatIsIt:
          "Browser-ഉം API-ഉം എങ്ങനെ ഡാറ്റ ചോദിക്കണം, status codes നൽകണം, cache ചെയ്യണം എന്ന് HTTP തീരുമാനിക്കുന്നു. HTTP/3 ഓരോ stream-ഉം സ്വതന്ത്രമായി അയക്കുന്നതിനാൽ ഒരു packet പോയാൽ മറ്റുള്ളവ നിൽക്കില്ല.",
        whyItMatters:
          "ശരിയായ caching headers server load 90% കുറയ്ക്കും. 401 vs 403, 502/503/504, private vs public എന്നിവ തെറ്റിയാൽ വലിയ bugs ഉണ്ടാകും.",
        analogy:
          "HTTP/1.1 ഒരു checkout line ആണ്. HTTP/2-ൽ എല്ലാവരും ഒരു line പങ്കിടുന്നു, പക്ഷേ ഒരാൾ വീണാൽ എല്ലാവരും നിൽക്കും. HTTP/3-ൽ ഓരോരുത്തർക്കും സ്വന്തം scooter ഉണ്ട്.",
        realWorldUse:
          "Static JS/CSS bundles ഒരു വർഷം cache ചെയ്യാൻ (immutable), API rate limit-ന് 429 Retry-After നൽകാൻ, ദുർബലമായ mobile 4G-ൽ HTTP/3 ഉപയോഗിക്കാൻ എന്നിവയിൽ ഇത് സഹായിക്കുന്നു.",
        thinkFirst: [
          {
            question: "ഈ ഡാറ്റ ഒരു login ചെയ്ത user-ന്റേത് മാത്രമാണോ?",
            ifYes: "Cache-Control: private (അല്ലെങ്കിൽ no-store) നൽകുക.",
            ifNo: "Static assets-ന് public, max-age, immutable നൽകാം.",
          },
          {
            question: "Login ചെയ്യാത്തതിനാലാണോ reject ചെയ്യുന്നത്?",
            ifYes: "401 നൽകുക. Login ചെയ്തിട്ടും അനുവാദം ഇല്ലെങ്കിൽ 403.",
            ifNo: "Rate limit: 429 · Upstream bad: 502 · Overloaded: 503 · Timeout: 504.",
          },
        ],
        howItWorks: [
          "Client method, path, headers അയക്കുന്നു.",
          "CDN Cache-Control ഉം Vary ഉം നോക്കി cache ഉപയോഗിക്കണോ എന്ന് തീരുമാനിക്കുന്നു.",
          "പഴയതാണെങ്കിൽ ETag പരിശോധിച്ച് മാറ്റമില്ലെങ്കിൽ 304 നൽകുന്നു.",
          "HTTP/2 TCP-യിൽ streams ഒരുമിച്ച് അയക്കുന്നു.",
          "HTTP/3 UDP/QUIC-ൽ ഒരു packet പോയാലും ആ stream മാത്രം നിർത്തുന്നു.",
        ],
        wordsToKnow: [
          { term: "Head-of-line blocking", plain: "ഒരു പതുക്കെയുള്ള request പിന്നിലുള്ളവയെ എല്ലാം തടയുന്നത്." },
          { term: "Multiplexing", plain: "ഒരൊറ്റ കണക്ഷനിൽ പല requests ഒരുമിച്ച് അയക്കുന്നത്." },
          { term: "ETag / 304", plain: "മാറ്റമില്ലെങ്കിൽ body ഇല്ലാതെ മറുപടി നൽകുന്ന tag." },
          { term: "Vary header", plain: "Cache ഏത് header അടിസ്ഥാനത്തിൽ വേർതിരിക്കണം എന്ന് പറയുന്നത്." },
          { term: "307 / 308", plain: "POST method മാറ്റാതെ redirect ചെയ്യുന്ന status codes." },
        ],
        whenToUse:
          "Private ഡാറ്റയ്ക്ക് Cache-Control: private. Static files-ന് public + immutable. Web apps-ന് HTTP/2 അല്ലെങ്കിൽ HTTP/3.",
        complexityOrCost: "ETag 304: ചെറിയ header · Cache hit: 0 origin calls",
        commonTrap: "Vary header മറക്കുന്നതും 401/403 മാറി ഉപയോഗിക്കുന്നതും.",
        edgeCases: [
          "401 (login ചെയ്യാത്തത്) vs 403 (login ചെയ്തു പക്ഷേ അനുവാദമില്ല).",
          "307/308 POST method നിലനിർത്തുന്നു; പഴയ 301/302 POST-നെ GET ആക്കിയേക്കാം.",
          "502 (bad upstream reply) vs 503 (overloaded/unavailable) vs 504 (upstream timeout).",
          "Vary header വിട്ടുപോയാൽ ഒരു origin-ന്റെ CORS അല്ലെങ്കിൽ gzip copy മറ്റൊരു client-ന് ചോരും.",
          "HTTP/2 ഒരു TCP connection പങ്കിടുന്നതിനാൽ packet loss വന്നാൽ എല്ലാ streams-ഉം നിൽക്കും — HTTP/3 QUIC ഇത് പരിഹരിക്കുന്നു.",
        ],
        interview: {
          howItIsAsked: [
            "HTTP/1.1, 2, 3 താരതമ്യം ചെയ്യുക.",
            "401 vs 403, 502/503/504?",
            "Cache-Control, ETag, Vary എങ്ങനെ പ്രവർത്തിക്കും?",
          ],
          qa: [
            {
              question: "HTTP/2 ഉണ്ടായിട്ടും HTTP/3 എന്തിനാണ് വന്നത്?",
              sampleAnswer:
                "HTTP/2 ഒരു TCP കണക്ഷൻ പങ്കിടുന്നതിനാൽ ഒരു packet നഷ്ടപ്പെട്ടാൽ എല്ലാ streams-ഉം നിൽക്കും. HTTP/3 QUIC/UDP ഉപയോഗിച്ച് അത് പരിഹരിക്കുന്നു.",
            },
            {
              question: "Cache-Control, ETag, Vary എന്നിവ എങ്ങനെ ഒരുമിച്ച് പ്രവർത്തിക്കുന്നു?",
              sampleAnswer:
                "Cache-Control എത്ര നേരം store ചെയ്യാമെന്നും shared CDN ഉപയോഗിക്കാമോ എന്നും പറയുന്നു. ETag മാറ്റമില്ലെങ്കിൽ 304 നൽകുന്നു. Vary ഏത് headers അനുസരിച്ച് വേറെ copy സൂക്ഷിക്കണമെന്ന് പറയുന്നു.",
            },
          ],
        },
        fadedCode: {
          title: "Private ഡാറ്റ സംരക്ഷിക്കുക — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "ഒരു user-ന്റെ billing data CDN cache ചെയ്യാതിരിക്കാൻ ഏത് header വേണം?",
          codeBefore: `res.setHeader("Content-Type", "application/json");
`,
          codeAfter: `
res.json(currentUserBilling);`,
          options: [
            {
              label: `res.setHeader("Cache-Control", "public, max-age=3600");`,
              isCorrect: false,
              feedback: "public നൽകിയാൽ CDN ഈ data 1 മണിക്കൂർ cache ചെയ്ത് മറ്റുള്ളവർക്ക് കാണിച്ചു കൊടുക്കും.",
            },
            {
              label: `res.status(304);`,
              isCorrect: false,
              feedback: "If-None-Match വഴി cache ശരിയാണെന്ന് ഉറപ്പിക്കുമ്പോൾ മാത്രമേ 304 ഉപയോഗിക്കൂ.",
            },
            {
              label: `res.setHeader("Cache-Control", "private, no-store");`,
              isCorrect: true,
              feedback:
                "private, no-store പങ്കിട്ട CDN-കളെ ഒരു user-ന്റെ billing data സൂക്ഷിക്കുന്നതിൽ നിന്ന് വിലക്കുന്നു.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Login ചെയ്ത viewer അഡ്മിൻ delete endpoint വിളിച്ചു.",
            choices: ["401 Unauthorized", "403 Forbidden", "502 Bad Gateway"],
            answer: "403 Forbidden",
            why: "ആരാണെന്ന് അറിയാം, അനുവാദമില്ല — 403.",
          },
          {
            scenario: "Upstream payment server 30 സെക്കന്റ് കഴിഞ്ഞിട്ടും മറുപടി തന്നില്ല.",
            choices: ["307 Temporary Redirect", "429 Too Many Requests", "504 Gateway Timeout"],
            answer: "504 Gateway Timeout",
            why: "Upstream server സമയത്തിന് മറുപടി തരാത്തതാണ് 504.",
          },
          {
            scenario:
              "ദുർബലമായ mobile 4G-ൽ ഒരു packet നഷ്ടപ്പെട്ടപ്പോൾ HTTP/2-ൽ 6 image streams-ഉം ഒരുമിച്ച് നിന്നു.",
            choices: [
              "TCP head-of-line blocking (HTTP/3 fixes)",
              "Missing ETag revalidation",
              "Missing HTTP keep-alive",
            ],
            answer: "TCP head-of-line blocking (HTTP/3 fixes)",
            why: "QUIC/UDP ഓരോ stream-ഉം വേർതിരിക്കുന്നതിനാൽ ഒരു നഷ്ടം മറ്റുള്ളവയെ തടയില്ല.",
          },
        ],
        quiz: {
          question: "POST request മാറ്റാതെ തന്നെ redirect ചെയ്യുന്നത് ഏത് status code ആണ്?",
          options: [
            {
              label: "301 / 302",
              isCorrect: false,
              feedback: "പഴയ browsers 301/302-ൽ POST request-നെ GET ആക്കി മാറ്റാറുണ്ട്.",
            },
            {
              label: "304",
              isCorrect: false,
              feedback: "304 Not Modified എന്നത് cache മാറ്റമില്ലെന്ന് അറിയിക്കുന്നതാണ്, redirect അല്ല.",
            },
            {
              label: "307 / 308",
              isCorrect: true,
              feedback:
                "307 (temporary) ഉം 308 (permanent) ഉം HTTP method-ഉം request body-ഉം മാറ്റാതെ തന്നെ redirect ചെയ്യുന്നു.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "1 lost packet on 4 parallel streams",
    goal: "Compare HTTP/2 (over TCP) vs HTTP/3 (over QUIC/UDP) when packet #2 drops.",
    leftLabel: "HTTP/2 (TCP)",
    rightLabel: "HTTP/3 (QUIC / UDP)",
    steps: [
      {
        badge: "1 · Start",
        caption: "Browser requests 4 assets together (Streams A, B, C, D) over one connection.",
        left: {
          title: "4 streams share 1 TCP pipe",
          detail: "All packets strictly ordered",
          metric: "25% received on all 4",
          progress: 25,
          tone: "primary",
        },
        right: {
          title: "4 independent QUIC streams",
          detail: "Ordered only inside each stream",
          metric: "25% received on all 4",
          progress: 25,
          tone: "primary",
        },
      },
      {
        badge: "2 · Packet lost",
        caption: "Packet #2 of Stream B drops on weak Wi-Fi. Notice which sibling streams stall.",
        left: {
          title: "All 4 streams freeze",
          detail: "TCP holds A, C, D in buffer",
          metric: "Head-of-line stall!",
          progress: 35,
          tone: "bad",
        },
        right: {
          title: "Only Stream B pauses",
          detail: "A, C, D keep delivering",
          metric: "3 of 4 streams at 85%",
          progress: 78,
          tone: "ok",
        },
        predict: {
          prompt:
            "While Stream B waits for its lost packet to retransmit, what happens to Stream A on HTTP/3?",
          options: [
            {
              label: "Stream A freezes until B recovers",
              isCorrect: false,
              feedback: "That happens on HTTP/2 over TCP, not HTTP/3.",
            },
            {
              label: "Stream A finishes immediately",
              isCorrect: true,
              feedback:
                "Yes! QUIC decouples stream ordering so one loss never blocks sibling streams.",
            },
          ],
        },
      },
      {
        badge: "3 · Recovered",
        caption: "HTTP/3 already painted 3 of 4 items while HTTP/2 waited for the single retry.",
        left: {
          title: "Resumes all after retry",
          detail: "Extra stall across every stream",
          metric: "Higher tail latency",
          progress: 100,
          tone: "warn",
        },
        right: {
          title: "Stream B catches up cleanly",
          detail: "Zero ripple to A, C, or D",
          metric: "Faster page load on 4G",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const REALTIME_PROTOCOLS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "websockets-vs-server-sent-events-vs-long-polling",
  title: "WebSockets vs SSE vs long polling",
  category: "Type: Real-time push patterns (live updates)",
  oneLiner:
    "Pick the simplest live update tool: long polling for rare checks, Server-Sent Events (SSE) for one-way server streams (AI tokens, notifications), and WebSockets only for rapid two-way chat or games.",
  analogy:
    "Long polling is asking 'ready yet?' and waiting until the kitchen answers. SSE is a live news ticker flowing straight from the TV station to your screen. WebSockets is a two-way walkie-talkie where both sides talk anytime.",
  whenToUse:
    "USE SSE for one-way feeds (LLM token streaming, live scores, notifications). USE WebSockets for low-latency two-way interactions (multiplayer games, collaborative editing, chat). DO NOT pick WebSockets when simple HTTP + SSE works — SSE reconnects automatically and rides plain HTTP.",
  complexityOrCost: "WebSocket: stateful sticky/Redis scaling · SSE: plain HTTP stream",
  commonTrap:
    "Deploying WebSockets without exponential backoff + jitter on reconnect — one server restart triggers a thundering herd that immediately crashes it again.",
  guide: {
    whatIsIt:
      "Standard HTTP is client-asks, server-answers. Real-time features flip this so the server can push updates. Long polling holds an HTTP request open until news arrives. SSE keeps one HTTP response open for server->client text events. WebSockets upgrade HTTP to a full-duplex TCP pipe.",
    whyItMatters:
      "WebSockets sound cool but complicate auth, proxies, load balancers, and horizontal scaling (you need Redis pub/sub fan-out). Picking SSE or polling when two-way frames are not needed saves weeks of ops pain.",
    thinkFirst: [
      {
        question:
          "Does the client need to send frequent low-latency messages back over the SAME pipe?",
        ifYes: "Use WebSockets (full-duplex bidirectional frames).",
        ifNo: "Use SSE (one-way server push over standard HTTP with auto-reconnect).",
      },
      {
        question: "Will you run more than one backend server instance?",
        ifYes:
          "Add Redis Pub/Sub (or sticky sessions) so server A can push to a user connected to server B.",
        ifNo: "In-memory sockets work for a single prototype node.",
      },
    ],
    howItWorks: [
      "Long polling: client sends GET; server holds it until data arrives or timeout, returns JSON, client reconnects.",
      "SSE: server responds with Content-Type: text/event-stream and writes data: lines forever.",
      "WebSockets: client sends Upgrade: websocket handshake -> 101 Switching Protocols -> two-way frames flow.",
      "Across all three, proxies drop idle pipes, so send periodic heartbeats (ping/pong or comment lines).",
    ],
    wordsToKnow: [
      { term: "Full-duplex", plain: "Both client and server talk at the exact same moment." },
      { term: "SSE (EventSource)", plain: "Standard HTTP one-way stream from server to browser." },
      {
        term: "Pub/Sub fan-out",
        plain:
          "Redis broadcast letting every API node forward messages to its own connected users.",
      },
      {
        term: "Reconnect storm",
        plain: "All disconnected clients hammering your server at the exact same second.",
      },
    ],
    realWorldUse:
      "AI token streaming (ChatGPT/Claude use SSE), collaborative docs and Slack chat (WebSockets), and simple job-status pages (polling/SSE).",
    edgeCases: [
      "Reconnect storms after deploys — always add exponential backoff + random jitter.",
      "WebSocket auth: browsers cannot set custom Authorization headers on the upgrade request — use HttpOnly cookies or short-lived one-time tickets.",
      "Idle timeouts at load balancers/proxies — send periodic heartbeats.",
      "Scaling across multiple servers requires Redis Pub/Sub or a managed fan-out service.",
      "SSE hits HTTP/1.1's ~6 connections-per-origin browser limit (fine over HTTP/2).",
    ],
    codeExample: {
      language: "js",
      title: "Streaming live tokens over plain HTTP with Server-Sent Events",
      code: `app.get("/api/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.flushHeaders();

  const timer = setInterval(() => {
    res.write(\`data: \${JSON.stringify({ token: "hello" })}\\n\\n\`);
  }, 500);

  req.on("close", () => clearInterval(timer));
});`,
    },
    fadedCode: {
      title: "Prevent SSE memory leaks on disconnect — fill the missing line",
      prompt: "Which listener stops the interval when the user closes their browser tab?",
      codeBefore: `const timer = setInterval(() => {
  res.write("data: ping\\n\\n");
}, 5000);
`,
      codeAfter: `
// Ensures interval stops cleanly when client disconnects`,
      options: [
        {
          label: `req.on("close", () => clearInterval(timer));`,
          isCorrect: true,
          feedback: "Cleaning up timers on socket close prevents silent server memory leaks.",
        },
        {
          label: `res.setHeader("X-Keep", "true");`,
          isCorrect: false,
          feedback: "Headers do not stop running JavaScript intervals.",
        },
        {
          label: `setTimeout(() => {}, 1000);`,
          isCorrect: false,
          feedback: "That does nothing to stop the repeating timer.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Streaming AI chat tokens from server to browser as they generate (user types once, reads stream).",
        choices: ["Long polling", "Server-Sent Events (SSE)", "WebSockets"],
        answer: "Server-Sent Events (SSE)",
        why: "AI responses are strictly one-way server->client streams; SSE is simpler and works cleanly over HTTP.",
      },
      {
        scenario:
          "Multiplayer drawing canvas where 10 users drag cursors simultaneously at 30 updates/sec.",
        choices: ["Short polling", "SSE", "WebSockets"],
        answer: "WebSockets",
        why: "Frequent two-way real-time updates need full-duplex WebSockets.",
      },
    ],
    interview: {
      howItIsAsked: [
        "WebSockets vs SSE vs long polling — how do you choose?",
        "How do you scale WebSockets across 10 backend servers?",
        "How do you authenticate a WebSocket connection in the browser?",
      ],
      qa: [
        {
          question:
            "How do you authenticate a browser WebSocket if JS cannot attach custom headers?",
          sampleAnswer:
            "Use HttpOnly session cookies (sent automatically during the same-origin/CORS upgrade) OR mint a short-lived single-use ticket via a normal POST request and pass it in the WebSocket query string.",
        },
        {
          question: "How do you scale WebSockets when 50,000 users spread across 10 API servers?",
          sampleAnswer:
            "Put a shared Redis Pub/Sub (or NATS/Kafka fan-out layer) behind the servers. When User A on Server 2 messages User B on Server 7, Server 2 publishes to User B's channel and Server 7 pushes it down B's open socket.",
        },
      ],
    },
    quiz: {
      question:
        "Why should clients wait with exponential backoff + jitter before reconnecting after a WebSocket drop?",
      options: [
        {
          label: "To avoid a thundering-herd reconnect storm crashing a freshly restarted server",
          isCorrect: true,
          feedback: "Spreading reconnects over random intervals lets the server recover calmly.",
        },
        {
          label: "To make HTTP/1.1 switch to UDP",
          isCorrect: false,
          feedback: "Backoff only schedules retry timing — it does not change transport protocols.",
        },
        {
          label: "To bypass browser Same-Origin Policy checks",
          isCorrect: false,
          feedback: "CORS/Origin rules run on the upgrade handshake regardless of retry delay.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Real-time push patterns (live updates)",
        oneLiner:
          "ഏറ്റവും ലളിതമായ ഉപകരണം തിരഞ്ഞെടുക്കുക: rare checks-ന് polling, server→client stream-ന് SSE (AI tokens), two-way chat/games-ന് മാത്രം WebSockets.",
        whatIsIt:
          "സാധാരണ HTTP-ൽ client ചോദിച്ചാലേ server മറുപടി തരൂ. Long polling കാത്തിരുന്നു JSON നൽകും, SSE ഒരു വഴിയായി events അയക്കും, WebSocket ഇരുവശത്തേക്കും ഒരേ സമയം സംസാരിക്കും.",
        whyItMatters:
          "ആവശ്യമില്ലാതെ WebSockets ഉപയോഗിച്ചാൽ auth, load balancer, Redis scaling എല്ലാം സങ്കീർണ്ണമാകും.",
        analogy:
          "Long polling: 'റെഡിയായോ?' എന്ന് കാത്തിരിക്കുന്നത്. SSE: TV news ticker. WebSocket: രണ്ടു വശത്തുനിന്നും സംസാരിക്കാവുന്ന walkie-talkie.",
        realWorldUse:
          "AI token streaming-ന് (ChatGPT/Claude) SSE, collaborative docs-നും Slack chat-നും WebSockets, ലളിതമായ job status-ന് polling/SSE എന്നിവയാണ് യഥാർത്ഥ apps ഉപയോഗിക്കുന്നത്.",
        thinkFirst: [
          {
            question: "Client തുടർച്ചയായി server-ലേക്ക് messages തിരിച്ചു അയക്കണോ?",
            ifYes: "WebSockets ഉപയോഗിക്കുക.",
            ifNo: "SSE മതി — auto-reconnect ഉം ലളിതമായ HTTP-ഉം കിട്ടും.",
          },
          {
            question: "ഒന്നിലധികം backend servers ഓടുന്നുണ്ടോ?",
            ifYes: "Redis Pub/Sub അല്ലെങ്കിൽ sticky sessions ചേർക്കുക.",
            ifNo: "ഒറ്റ node-ൽ in-memory sockets മതി.",
          },
        ],
        howItWorks: [
          "Long polling: ഡാറ്റ എത്തും വരെ HTTP തുറന്ന് പിടിക്കും.",
          "SSE: text/event-stream വഴി server data: lines ഒഴുക്കുന്നു.",
          "WebSocket: 101 Switching Protocols വഴി two-way pipe തുറക്കുന്നു.",
          "Proxies idle pipe മുറിക്കാതിരിക്കാൻ heartbeats അയക്കുക.",
        ],
        wordsToKnow: [
          { term: "Full-duplex", plain: "ഇരുവശവും ഒരേ സമയം സംസാരിക്കാനുള്ള കഴിവ്." },
          { term: "SSE", plain: "Server-ൽ നിന്ന് browser-ലേക്ക് ഒരു വഴിക്കുള്ള HTTP stream." },
          { term: "Pub/Sub fan-out", plain: "പല servers-ലുള്ള users-ന് Redis വഴി message എത്തിക്കൽ." },
          {
            term: "Reconnect storm",
            plain: "എല്ലാ clients-ഉം ഒരേ സമയം reconnect ചെയ്ത് server തകർക്കുന്നത്.",
          },
        ],
        whenToUse: "One-way stream-ന് SSE. Two-way live app-ന് WebSocket. ആവശ്യമില്ലെങ്കിൽ polling മതി.",
        complexityOrCost: "WebSocket: stateful scaling · SSE: ലളിതമായ HTTP stream",
        commonTrap: "Backoff + jitter ഇല്ലാതെ reconnect ചെയ്ത് restart ആയ server വീണ്ടും തകർക്കുന്നത്.",
        edgeCases: [
          "Deploy കഴിഞ്ഞുള്ള reconnect storm തടയാൻ exponential backoff + jitter നിർബന്ധമായും ചേർക്കുക.",
          "Browser WS upgrade request-ൽ custom Authorization header വെക്കാൻ പറ്റില്ല — HttpOnly cookie അല്ലെങ്കിൽ ticket ഉപയോഗിക്കുക.",
          "Load balancer/proxy idle connections മുറിക്കാതിരിക്കാൻ heartbeats (ping/pong) അയക്കുക.",
          "പല servers-ൽ scale ചെയ്യാൻ Redis Pub/Sub പോലുള്ള fan-out layer വേണം.",
          "HTTP/1.1-ൽ browser ഒരു origin-ന് ~6 SSE connections ആയി പരിമിതപ്പെടുത്തും (HTTP/2-ൽ ഈ പ്രശ്നമില്ല).",
        ],
        interview: {
          howItIsAsked: [
            "WebSockets vs SSE vs long polling?",
            "10 servers-ൽ WebSockets എങ്ങനെ scale ചെയ്യും?",
            "Browser WS auth എങ്ങനെ?",
          ],
          qa: [
            {
              question: "Browser WebSocket-ൽ custom Authorization header ഇല്ലാതെ auth എങ്ങനെ ചെയ്യും?",
              sampleAnswer:
                "HttpOnly cookies അല്ലെങ്കിൽ POST വഴി എടുത്ത short-lived single-use ticket ഉപയോഗിക്കുക.",
            },
            {
              question: "10 API servers-ൽ 50,000 WebSocket users-നെ എങ്ങനെ scale ചെയ്യും?",
              sampleAnswer:
                "Redis Pub/Sub പോലുള്ള shared fan-out layer ഉപയോഗിക്കുക — Server 2-ലെ സന്ദേശം Server 7-ലുള്ള user-ന്റെ open socket-ലേക്ക് അതുവഴി എത്തിക്കാം.",
            },
          ],
        },
        fadedCode: {
          title: "SSE timer leak തടയുക — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "Tab അടയ്ക്കുമ്പോൾ interval നിർത്താൻ ഏത് ലൈൻ വേണം?",
          codeBefore: `const timer = setInterval(() => {
  res.write("data: ping\\n\\n");
}, 5000);
`,
          codeAfter: `
// Ensures interval stops cleanly when client disconnects`,
          options: [
            {
              label: `setTimeout(() => {}, 1000);`,
              isCorrect: false,
              feedback: "ഒരു ശൂന്യമായ timeout repeating interval-നെ നിർത്തുകയില്ല.",
            },
            {
              label: `req.on("close", () => clearInterval(timer));`,
              isCorrect: true,
              feedback:
                "User tab അടയ്ക്കുമ്പോൾ close event നടന്ന് interval നിർത്തും; അതുവഴി server memory leak തടയാം.",
            },
            {
              label: `res.setHeader("X-Keep", "true");`,
              isCorrect: false,
              feedback: "Response header മാറ്റിയതുകൊണ്ട് ഓടിക്കൊണ്ടിരിക്കുന്ന JS timer നിൽക്കില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "AI chat tokens server-ൽ നിന്ന് browser-ലേക്ക് ഒഴുക്കുക.",
            choices: ["Server-Sent Events (SSE)", "WebSockets", "Long polling"],
            answer: "Server-Sent Events (SSE)",
            why: "One-way stream-ന് SSE ആണ് ഏറ്റവും നല്ലത്.",
          },
          {
            scenario: "10 പേർ ഒരുമിച്ച് വരയ്ക്കുന്ന live multiplayer canvas.",
            choices: ["SSE", "WebSockets", "Short polling"],
            answer: "WebSockets",
            why: "Two-way rapid updates-ന് WebSocket വേണം.",
          },
        ],
        quiz: {
          question: "WebSocket drop ആയാൽ backoff + jitter എന്തിന് ഉപയോഗിക്കുന്നു?",
          options: [
            {
              label: "Browser Same-Origin Policy മറികടക്കാൻ",
              isCorrect: false,
              feedback: "Origin/CORS നിയമങ്ങൾ എത്ര വൈകി reconnect ചെയ്താലും ബാധകമാണ്.",
            },
            {
              label: "എല്ലാ clients-ഉം ഒരുമിച്ച് ഇടിച്ചു കയറി server വീണ്ടും തകരാതിരിക്കാൻ",
              isCorrect: true,
              feedback:
                "Random delay (jitter) നൽകിയാൽ reconnect requests സമയം പരത്തി വരും — server സുഖമായി recover ചെയ്യും.",
            },
            {
              label: "HTTP/1.1 നെ UDP ആക്കാൻ",
              isCorrect: false,
              feedback: "Retry delay transport protocol മാറ്റുകയില്ല — TCP തന്നെ തുടരും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "AI token stream: Polling vs SSE",
    goal: "See why SSE stays lightweight and instant for one-way live updates.",
    leftLabel: "Short polling (every 500ms)",
    rightLabel: "SSE (one HTTP stream)",
    steps: [
      {
        badge: "1 · Idle",
        caption: "Polling fires repeated empty requests and headers. SSE opens 1 quiet stream.",
        left: {
          title: "Many empty GETs",
          detail: "Overhead & auth repeated",
          metric: "20 reqs / 10 sec",
          progress: 65,
          tone: "warn",
        },
        right: {
          title: "1 open stream",
          detail: "Waiting for next token",
          metric: "1 req total",
          progress: 20,
          tone: "ok",
        },
        predict: {
          prompt:
            "If the server also needs the user to send 30 cursor positions per second back, which protocol fits better?",
          options: [
            {
              label: "WebSockets",
              isCorrect: true,
              feedback: "Yes! Two-way high-frequency messages belong on WebSockets.",
            },
            {
              label: "SSE alone",
              isCorrect: false,
              feedback: "SSE is strictly one-way (server -> client).",
            },
          ],
        },
      },
      {
        badge: "2 · Stream",
        caption:
          "When tokens generate, SSE pushes them instantaneously without waiting for the next poll tick.",
        left: {
          title: "Delayed by poll interval",
          detail: "Extra latency + wasted CPU",
          metric: "Up to 500ms lag",
          progress: 85,
          tone: "bad",
        },
        right: {
          title: "Instant push",
          detail: "Single HTTP/2 stream",
          metric: "Near 0ms push lag",
          progress: 72,
          tone: "ok",
        },
      },
      {
        badge: "3 · Disconnect",
        caption:
          "If Wi-Fi drops briefly, SSE auto-reconnects with Last-Event-ID while WebSockets need custom backoff.",
        left: {
          title: "Manual retry loop",
          detail: "Easy to trigger poll storms",
          metric: "High wasted traffic",
          progress: 100,
          tone: "warn",
        },
        right: {
          title: "Built-in auto-reconnect",
          detail: "Resumes cleanly via EventSource",
          metric: "Simple & reliable",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const CORS_COOKIES_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "cors-cookies-same-origin-policy",
  title: "CORS, cookies & same-origin",
  category: "Type: Browser security rules (origins & sessions)",
  oneLiner:
    "Same-Origin Policy stops random websites from reading your private API data inside a user's browser. CORS headers let trusted origins opt in safely, and cookie flags block XSS/CSRF.",
  analogy:
    "Your browser is a loyal security guard holding your house keys (cookies). If a stranger's flyer (evil.com) asks to read your bank mail (bank.com), the guard says NO unless bank.com explicitly puts evil.com on the approved guest list (CORS).",
  whenToUse:
    "USE CORS when a frontend origin (app.example.com) must call a different API origin (api.example.com). DO NOT ever treat CORS as server-side security — curl, scripts, and attackers ignore CORS completely.",
  complexityOrCost: "Non-simple requests trigger 1 extra OPTIONS preflight RTT",
  commonTrap:
    "Setting Access-Control-Allow-Origin: * alongside Allow-Credentials: true (browsers reject it!), or forgetting Vary: Origin when echoing dynamic origins.",
  guide: {
    whatIsIt:
      "An origin is the exact triple: protocol + host + port (https://app.example.com:443). Even a different subdomain (api.example.com) is cross-origin. CORS headers tell the browser which cross-origin scripts may read responses, while HttpOnly and SameSite protect cookies.",
    whyItMatters:
      "Misconfigured CORS either breaks your frontend mysteriously or leaks private data across sites. Missing HttpOnly/SameSite exposes users to XSS token theft and CSRF attacks.",
    thinkFirst: [
      {
        question: "Are you trying to block hackers or scrapers from calling your backend API?",
        ifYes:
          "CORS will NOT help — enforce authentication, authorization, and rate limits on the server.",
        ifNo: "CORS only protects browser users from malicious cross-origin scripts.",
      },
      {
        question: "Does your app send session cookies across origins?",
        ifYes:
          "Return an exact allowlisted Origin (never *), set Allow-Credentials: true, add Vary: Origin, and use SameSite + Secure + HttpOnly.",
        ifNo: "Stateless public reads can use * safely.",
      },
    ],
    howItWorks: [
      "Browser compares page origin (scheme + host + port) against target API URL.",
      "For non-simple requests (PUT, DELETE, JSON content-type, custom headers), browser sends an OPTIONS preflight first.",
      "Server responds with Access-Control-Allow-Origin, Methods, Headers (and Credentials if needed).",
      "Only if allowed does the browser send the real request and expose the response to JS.",
      "Cookie flags add defense-in-depth: HttpOnly hides from JS (XSS), Secure requires HTTPS, SameSite limits cross-site sends (CSRF).",
    ],
    wordsToKnow: [
      {
        term: "Origin",
        plain: "Exact protocol + domain + port combo (subdomains count as different!).",
      },
      {
        term: "Preflight OPTIONS",
        plain: "Browser permission check sent before JSON, PUT, DELETE, or custom headers.",
      },
      {
        term: "HttpOnly",
        plain: "Cookie flag stopping JavaScript from reading session tokens (blocks XSS theft).",
      },
      {
        term: "SameSite=Lax/Strict",
        plain: "Cookie flag controlling whether cookies ride on cross-site requests (CSRF).",
      },
      {
        term: "Vary: Origin",
        plain: "Tells CDNs not to share one origin's CORS reply with a different origin.",
      },
    ],
    realWorldUse:
      "Securing React SPAs talking to separate Fastify/Express API subdomains, and protecting cookie sessions in apps like SkillForge.",
    edgeCases: [
      "api.example.com and app.example.com are DIFFERENT origins.",
      "Wildcard * is strictly rejected when Access-Control-Allow-Credentials: true.",
      "Dynamic origin reflection without Vary: Origin causes CDNs to poison cached headers.",
      "SameSite=None requires Secure (HTTPS) — otherwise modern browsers drop the cookie.",
      "CSRF attacks hit cookie-based APIs that skip SameSite=Lax/Strict or CSRF tokens.",
    ],
    codeExample: {
      language: "js",
      title: "Safe CORS allowlist + HttpOnly cookie flags",
      code: `const ALLOWED = new Set(["https://app.example.com"]);

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }
}

// Session cookie: hidden from JS, HTTPS only, CSRF-resistant
res.setHeader("Set-Cookie", "sid=abc; HttpOnly; Secure; SameSite=Lax; Path=/");`,
    },
    fadedCode: {
      title: "Allow credentialed cookies safely — fill the missing line",
      prompt:
        "When echoing an allowlisted origin with credentials, which header prevents CDN cache leaks?",
      codeBefore: `res.setHeader("Access-Control-Allow-Origin", origin);
res.setHeader("Access-Control-Allow-Credentials", "true");
`,
      codeAfter: `
// Keeps shared CDN caches separated by request Origin`,
      options: [
        {
          label: `res.setHeader("Access-Control-Allow-Origin", "*");`,
          isCorrect: false,
          feedback: "Wildcard * is illegal with Allow-Credentials: true.",
        },
        {
          label: `res.setHeader("Cache-Control", "public");`,
          isCorrect: false,
          feedback: "Public caching without Vary makes cache poisoning worse.",
        },
        {
          label: `res.setHeader("Vary", "Origin");`,
          isCorrect: true,
          feedback:
            "Vary: Origin stops shared caches from returning one origin's CORS header to another site.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "An API fails with a CORS error in Chrome, yet curl from your terminal returns 200 OK.",
        choices: [
          "TLS certificate pinning failed",
          "HTTP/2 header compression mismatch",
          "CORS is browser-enforced only",
        ],
        answer: "CORS is browser-enforced only",
        why: "curl ignores Same-Origin Policy completely — always enforce auth on the server.",
      },
      {
        scenario:
          "A malicious script injected via XSS tries to read document.cookie to steal a user's login session.",
        choices: ["HttpOnly cookie flag", "CORS wildcard *", "SameSite=None header"],
        answer: "HttpOnly cookie flag",
        why: "HttpOnly hides the cookie from JavaScript completely.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain CORS and why preflight OPTIONS happens.",
        "Is CORS a security feature that protects my backend API?",
        "How do HttpOnly, Secure, and SameSite cookies protect sessions?",
      ],
      qa: [
        {
          question: "Does CORS protect my server from unauthorized API callers?",
          sampleAnswer:
            "No. CORS is enforced solely by web browsers to stop malicious websites from reading another origin's response using the victim's cookies. Attackers using curl or Python bypass CORS completely — real protection requires server-side authentication and authorization.",
        },
        {
          question: "How do HttpOnly, Secure, and SameSite work together on session cookies?",
          sampleAnswer:
            "HttpOnly blocks JavaScript from reading the token (stopping XSS theft). Secure guarantees the cookie only rides over HTTPS. SameSite=Lax or Strict stops browsers from automatically attaching the cookie to malicious cross-site POST forms (mitigating CSRF).",
        },
      ],
    },
    quiz: {
      question: "Are https://app.example.com and https://api.example.com the SAME origin?",
      options: [
        {
          label: "Yes — they share example.com",
          isCorrect: false,
          feedback: "That describes same-site (for cookies), not same-origin (for CORS).",
        },
        {
          label: "Only if both use HTTP/2 over port 443",
          isCorrect: false,
          feedback:
            "HTTP version does not change the origin check — different subdomains are still cross-origin.",
        },
        {
          label: "No — different subdomains count as cross-origin",
          isCorrect: true,
          feedback: "Origin requires exact match of scheme, host (including subdomain), AND port.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Browser security rules (origins & sessions)",
        oneLiner:
          "Same-Origin Policy മറ്റു websites നിങ്ങളുടെ private API ഡാറ്റ browser-ൽ വായിക്കുന്നത് തടയുന്നു. CORS വിശ്വസ്ത origins-ന് അനുമതി നൽകുന്നു; cookie flags XSS/CSRF തടയുന്നു.",
        whatIsIt:
          "Protocol + domain + port മൂന്നും ചേർന്നതാണ് origin. api.example.com ഉം app.example.com ഉം വ്യത്യസ്ത origins ആണ്. Cookie സുരക്ഷയ്ക്ക് HttpOnly, Secure, SameSite എന്നിവ ഉപയോഗിക്കുന്നു.",
        whyItMatters:
          "തെറ്റായ CORS app തകർക്കുകയോ ഡാറ്റ ചോർത്തുകയോ ചെയ്യും. HttpOnly/SameSite ഇല്ലെങ്കിൽ session tokens മോഷ്ടിക്കപ്പെടാം.",
        analogy:
          "Browser നിങ്ങളുടെ cookie സൂക്ഷിക്കുന്ന കാവൽക്കാരനാണ്. മറ്റൊരു site ചോദിച്ചാൽ, bank.com സമ്മതം (CORS) തന്നാലേ കാവൽക്കാരൻ ഡാറ്റ കൊടുക്കൂ.",
        realWorldUse:
          "വേറെ subdomain-ൽ ഉള്ള Fastify/Express API-യുമായി React SPA സുരക്ഷിതമായി സംസാരിക്കാനും SkillForge പോലുള്ള apps-ൽ cookie session സംരക്ഷിക്കാനും ഇത് ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Hackers-നെ API വിളിക്കുന്നതിൽ നിന്ന് തടയാനാണോ CORS?",
            ifYes: "CORS സഹായിക്കില്ല! Server-ൽ authentication ഉം authorization-ഉം വേണം.",
            ifNo: "Browser-ലെ cross-origin scripts തടയാനാണ് CORS.",
          },
          {
            question: "Cross-origin cookies അയക്കണോ?",
            ifYes:
              "കൃത്യമായ origin allowlist (* അല്ല), Allow-Credentials: true, Vary: Origin, SameSite/Secure/HttpOnly.",
            ifNo: "Public read API-ൽ * മതി.",
          },
        ],
        howItWorks: [
          "Browser page origin-ഉം API origin-ഉം താരതമ്യം ചെയ്യുന്നു.",
          "PUT, DELETE, JSON പോലുള്ള requests-ന് മുൻപ് OPTIONS preflight അയക്കും.",
          "Server അനുവദിക്കുന്ന CORS headers തിരികെ നൽകുന്നു.",
          "സമ്മതമുണ്ടെങ്കിൽ മാത്രമേ യഥാർത്ഥ request JS-ന് കാണിക്കൂ.",
          "HttpOnly, Secure, SameSite cookies സുരക്ഷ വർധിപ്പിക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "Origin", plain: "Protocol + host + port (subdomain മാറിയാൽ വേറെ origin)." },
          { term: "Preflight OPTIONS", plain: "Request അയക്കും മുൻപ് browser നടത്തുന്ന അനുമതി പരിശോധന." },
          { term: "HttpOnly", plain: "JS-ന് cookie വായിക്കാൻ കഴിയാത്തതാക്കുന്ന flag (XSS തടയും)." },
          {
            term: "SameSite",
            plain: "Cross-site requests-ൽ cookie പോകുന്നത് നിയന്ത്രിക്കുന്ന flag (CSRF).",
          },
          { term: "Vary: Origin", plain: "CDN തെറ്റായ CORS header മറ്റൊരാൾക്ക് കൊടുക്കാതിരിക്കാൻ." },
        ],
        whenToUse:
          "Frontend-ഉം API-ഉം വേറെ origins ആകുമ്പോൾ CORS ഉപയോഗിക്കുക. ഒരിക്കലും backend security ആയി CORS-നെ കാണരുത്.",
        complexityOrCost: "Preflight-ന് 1 അധിക OPTIONS RTT",
        commonTrap: "Allow-Credentials: true ഉള്ളപ്പോൾ * കൊടുക്കുന്നതും Vary: Origin മറക്കുന്നതും.",
        edgeCases: [
          "api.example.com ഉം app.example.com ഉം വ്യത്യസ്ത origins ആണ്.",
          "Access-Control-Allow-Credentials: true ഉള്ളപ്പോൾ wildcard * browser തള്ളും.",
          "Dynamic origin തിരികെ നൽകുമ്പോൾ Vary: Origin മറന്നാൽ CDN cache leak ഉണ്ടാകും.",
          "SameSite=None ഉപയോഗിക്കാൻ Secure (HTTPS) നിർബന്ധമാണ് — അല്ലെങ്കിൽ browser cookie തള്ളും.",
          "SameSite=Lax/Strict അല്ലെങ്കിൽ CSRF token ഇല്ലാത്ത cookie APIs CSRF ആക്രമണത്തിന് ഇരയാകാം.",
        ],
        interview: {
          howItIsAsked: [
            "CORS-ഉം preflight OPTIONS-ഉം വിശദീകരിക്കുക.",
            "CORS server security ആണോ?",
            "HttpOnly, Secure, SameSite എന്ത് ചെയ്യുന്നു?",
          ],
          qa: [
            {
              question: "CORS എന്റെ server-നെ hackers-ൽ നിന്ന് രക്ഷിക്കുമോ?",
              sampleAnswer:
                "ഇല്ല. Browser മാത്രമാണ് CORS പാലിക്കുന്നത്. curl/Python അത് അവഗണിക്കും. യഥാർത്ഥ സുരക്ഷ server auth ആണ്.",
            },
            {
              question: "HttpOnly, Secure, SameSite എങ്ങനെ session cookie സംരക്ഷിക്കുന്നു?",
              sampleAnswer:
                "HttpOnly JS-ൽ നിന്ന് token ഒളിപ്പിച്ച് XSS തടയുന്നു. Secure HTTPS-ൽ മാത്രം അയക്കുന്നു. SameSite=Lax/Strict cross-site form വഴിയുള്ള CSRF കുറയ്ക്കുന്നു.",
            },
          ],
        },
        fadedCode: {
          title: "Safe credentialed CORS — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "CDN cache leak തടയാൻ ഏത് header വേണം?",
          codeBefore: `res.setHeader("Access-Control-Allow-Origin", origin);
res.setHeader("Access-Control-Allow-Credentials", "true");
`,
          codeAfter: `
// Keeps shared CDN caches separated by request Origin`,
          options: [
            {
              label: `res.setHeader("Vary", "Origin");`,
              isCorrect: true,
              feedback:
                "Vary: Origin നൽകിയാൽ CDN ഓരോ origin-നും വേറെ cache സൂക്ഷിക്കുകയും headers ചോരുന്നത് തടയുകയും ചെയ്യും.",
            },
            {
              label: `res.setHeader("Access-Control-Allow-Origin", "*");`,
              isCorrect: false,
              feedback: "Credentials (cookies) അനുവദിക്കുമ്പോൾ wildcard * browser സുരക്ഷയ്ക്കായി തള്ളും.",
            },
            {
              label: `res.setHeader("Cache-Control", "public");`,
              isCorrect: false,
              feedback: "Vary ഇല്ലാതെ public cache ചെയ്താൽ ഒരു site-ന്റെ header മറ്റൊരു site-ന് ചോരും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Chrome-ൽ CORS error, പക്ഷേ curl-ൽ 200 OK.",
            choices: [
              "HTTP/2 header compression mismatch",
              "CORS is browser-enforced only",
              "TLS certificate pinning failed",
            ],
            answer: "CORS is browser-enforced only",
            why: "Browser മാത്രമേ CORS തടയൂ.",
          },
          {
            scenario: "XSS script document.cookie വായിക്കാൻ നോക്കുന്നു.",
            choices: ["CORS wildcard *", "SameSite=None header", "HttpOnly cookie flag"],
            answer: "HttpOnly cookie flag",
            why: "HttpOnly JS-ൽ നിന്ന് cookie ഒളിപ്പിക്കും.",
          },
        ],
        quiz: {
          question: "https://app.example.com-ഉം https://api.example.com-ഉം ഒരേ origin ആണോ?",
          options: [
            {
              label: "അല്ല — subdomain മാറിയാൽ cross-origin ആണ്",
              isCorrect: true,
              feedback:
                "Origin എന്നാൽ scheme + host (subdomain ഉൾപ്പെടെ) + port മൂന്നും കൃത്യമായി ഒരുപോലെയായിരിക്കണം.",
            },
            {
              label: "അതെ — രണ്ടും example.com ആണ്",
              isCorrect: false,
              feedback: "അത് cookies-നുള്ള same-site ആണ്; CORS-ൽ subdomain മാറിയാൽ cross-origin ആണ്.",
            },
            {
              label: "രണ്ടും HTTP/2 port 443 ആണെങ്കിൽ മാത്രം",
              isCorrect: false,
              feedback: "HTTP version മാറിയാലും subdomain വ്യത്യസ്തമായതിനാൽ cross-origin തന്നെ.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "Cross-origin JSON POST with preflight OPTIONS",
    goal: "See how browsers ask permission before sending cookies or JSON across origins.",
    nodes: [
      { id: "spa", label: "app.ex.com", sublabel: "Browser JS", col: 0, row: 0 },
      { id: "api", label: "api.ex.com", sublabel: "Cross-origin", col: 2, row: 0 },
    ],
    edges: [
      { id: "opt", from: "spa", to: "api", label: "1. OPTIONS preflight" },
      { id: "allow", from: "api", to: "spa", label: "2. Allow-Origin + Vary" },
      { id: "post", from: "spa", to: "api", label: "3. Real POST + cookie" },
    ],
    steps: [
      {
        badge: "1 · Preflight",
        caption:
          "Because Content-Type: application/json is not a simple request, browser sends OPTIONS first.",
        activeNodeIds: ["spa", "api"],
        activeEdgeIds: ["opt"],
        packet: { edgeId: "opt", label: "OPTIONS", tone: "warn" },
        nodeStates: [],
        metrics: [],
      },
      {
        badge: "2 · Permission",
        caption: "API returns exact Origin, Allow-Credentials: true, and Vary: Origin.",
        activeNodeIds: ["api", "spa"],
        activeEdgeIds: ["allow"],
        packet: { edgeId: "allow", label: "204 Allow", tone: "primary" },
        predict: {
          prompt:
            "What happens if the API returns Access-Control-Allow-Origin: * together with Allow-Credentials: true?",
          options: [
            {
              label: "Browser shares cookies with every website",
              isCorrect: false,
              feedback: "Browsers explicitly reject that header combination.",
            },
            {
              label: "Browser blocks the response for safety",
              isCorrect: true,
              feedback: "Yes! Wildcard * is forbidden whenever cookies/credentials are enabled.",
            },
          ],
        },
        nodeStates: [],
        metrics: [],
      },
      {
        badge: "3 · Real Request",
        caption: "Now the browser sends the real POST and exposes the reply to JavaScript.",
        activeNodeIds: ["spa", "api"],
        activeEdgeIds: ["post"],
        packet: { edgeId: "post", label: "POST JSON", tone: "ok" },
        nodeStates: [{ id: "api", tone: "ok", tag: "allowed" }],
        metrics: [],
      },
    ],
  },
};

// Moved & upgraded from apps/web/src/content/visual-lessons.ts (pilot lesson)
const URL_ENTER_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "what-happens-when-you-type-a-url-and-press-enter-end-to-end",
  title: "What happens when you type a URL",
  category: "Type: Networking flow (how a web page loads)",
  oneLiner:
    "This is the full journey a web page takes after you press Enter: find the server's number (DNS), open a locked pipe (TCP + TLS), ask for the page (HTTP), and draw it (DOM).",
  analogy:
    "It is like ordering a parcel to a friend's house: look up their street address in a phonebook (DNS), knock and verify it's really them (TCP + TLS), ask for the package (HTTP GET), and unbox it on your table (browser render).",
  whenToUse:
    "USE this end-to-end map to answer the classic systems interview question or debug slow page loads in DevTools. DO NOT jump straight to 'browser sends HTTP' and skip caches, DNS, TCP, or TLS.",
  complexityOrCost: "Typical cold load: 3–5 network round trips before HTML arrives",
  commonTrap:
    "Jumping straight to 'browser sends HTTP request' and skipping DNS cache, TCP handshake, or TLS encryption.",
  guide: {
    whatIsIt:
      "Every website lives on a computer identified by a number called an IP address (like 93.184.216.34). Humans type friendly names (example.com). This flow explains every single handoff between pressing Enter and seeing pixels.",
    whyItMatters:
      "Once you understand these 6 stops, slow websites stop being magic — you instantly know whether lag comes from DNS lookup, TLS handshake, slow backend API, or heavy JavaScript rendering.",
    thinkFirst: [
      {
        question: "Is this a repeat visit with browser/DNS cache warm?",
        ifYes:
          "Some hops (DNS, static assets, or 304 checks) are skipped so the page loads much faster.",
        ifNo: "Expect the full cold path: DNS lookup -> TCP/TLS handshake -> HTTP GET -> HTML -> render.",
      },
      {
        question: "Is the URL served over HTTPS (or HSTS enforced)?",
        ifYes: "TLS handshake runs right after TCP and before sending cookies/headers.",
        ifNo: "Traffic travels in plain text — browsers warn users and anyone on the Wi-Fi can read it.",
      },
      {
        question: "Is the page slow before ANY HTML arrives (high TTFB)?",
        ifYes: "Debug DNS, TLS, CDN cache miss, or your slow backend API / database query.",
        ifNo: "HTML arrived fast — inspect render-blocking CSS or heavy JS inside DevTools.",
      },
    ],
    howItWorks: [
      "Parse & check cache: Browser reads the URL and checks if it already saved the page or IP locally.",
      "DNS lookup: Turns the human domain name into the server's real IP address.",
      "TCP + TLS handshake: Opens a reliable connection and locks it with HTTPS encryption.",
      "HTTP request: Sends GET / with your headers and cookies inside the encrypted pipe.",
      "HTTP response: Server (or CDN) sends back status 200 OK plus HTML (and links to CSS/JS).",
      "Render: Browser reads HTML/CSS into trees (DOM + CSSOM), runs JS, and paints pixels.",
    ],
    wordsToKnow: [
      {
        term: "IP address",
        plain: "A server's real street number on the internet, like 93.184.216.34.",
      },
      {
        term: "DNS",
        plain: "The internet's phonebook that turns example.com into its IP address.",
      },
      {
        term: "TCP handshake (SYN/ACK)",
        plain: "A quick 3-step 'hello, can you hear me?' before sending data safely.",
      },
      {
        term: "TLS 1.3 (1-RTT)",
        plain: "The lock that encrypts HTTPS traffic in 1 back-and-forth trip (round trip).",
      },
      {
        term: "CDN",
        plain: "A closer copy of a website stored near your city so pages load faster.",
      },
      {
        term: "HSTS",
        plain: "A browser rule saying 'always use safe HTTPS for this site, never plain HTTP'.",
      },
      {
        term: "DOM + CSSOM",
        plain: "The browser's internal map of page structure (HTML) and styling (CSS).",
      },
    ],
    realWorldUse:
      "Debugging slow page loads in Chrome DevTools, configuring CDNs and HTTPS certificates, and understanding why API caching headers matter.",
    edgeCases: [
      "Cached DNS / HTTP response: repeat visits often skip network calls or validate with ETag / 304 Not Modified.",
      "HTTP redirects (301/302) or HSTS upgrade (http -> https): adds an extra jump before the real page HTML loads.",
      "Render-blocking CSS or heavy synchronous JS: delays first paint even after HTML finishes downloading.",
      "CDN edge hit vs origin miss: static assets and cached HTML return fast from a nearby CDN server without reaching your main backend.",
    ],
    codeExample: {
      language: "http",
      title: "What actually travels inside the encrypted HTTPS pipe",
      code: `GET / HTTP/1.1
Host: example.com
Accept: text/html

--- server responds ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
<!doctype html><html>...</html>`,
    },
    fadedCode: {
      title: "Order of network layers — fill the missing step",
      prompt:
        "Right after DNS returns the server IP address, what must finish BEFORE private cookies travel?",
      codeBefore: `1. Parse URL & check local cache
2. DNS lookup -> 93.184.216.34
3. `,
      codeAfter: `
4. Send encrypted HTTP GET /`,
      options: [
        {
          label: "Run SQL SELECT * FROM users",
          isCorrect: false,
          feedback: "The backend cannot query Postgres until the browser sends the HTTP request.",
        },
        {
          label: "TCP 3-way handshake + TLS handshake",
          isCorrect: true,
          feedback:
            "First open a reliable TCP pipe, then lock it with TLS so cookies stay encrypted.",
        },
        {
          label: "Build DOM and paint pixels",
          isCorrect: false,
          feedback: "Rendering happens last, after HTML comes back from the server.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Chrome DevTools shows TTFB is 3.8 seconds while DNS + TLS took only 40 ms.",
        choices: ["Slow backend / DB query", "DNS misconfiguration", "Render-blocking CSS"],
        answer: "Slow backend / DB query",
        why: "Connection was fast; waiting for the first byte points straight to origin compute or database latency.",
      },
      {
        scenario: "TTFB is 60 ms, yet the user sees a blank white screen for 2 seconds.",
        choices: ["TCP SYN flood", "Render-blocking CSS / heavy JS", "Missing TLS certificate"],
        answer: "Render-blocking CSS / heavy JS",
        why: "HTML already arrived — the browser is stalled parsing or executing assets before painting.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What happens when you type a URL and press Enter?",
        "How would you debug a website that feels slow to load?",
        "Why does HTTPS need TLS before HTTP?",
      ],
      qa: [
        {
          question: "How do you answer 'What happens when you type a URL' clearly in 60 seconds?",
          sampleAnswer:
            "I walk through 6 hops in order: (1) browser parses URL and checks caches, (2) DNS resolves domain to IP, (3) TCP + TLS handshake opens an encrypted pipe, (4) browser sends HTTP GET, (5) CDN or origin returns HTML (200 OK), and (6) browser builds DOM/CSSOM, runs JS, and paints pixels.",
        },
        {
          question:
            "If a page takes 4 seconds before anything appears, which hop do you check first?",
          sampleAnswer:
            "Open the browser Network tab waterfall: high DNS/TLS time points to network or missing keep-alive/CDN; high TTFB (Time To First Byte) points to a slow backend query; slow paint after HTML arrives points to large CSS/JS blocking render.",
        },
      ],
    },
    quiz: {
      question:
        "Why does the browser finish the TLS handshake BEFORE sending your HTTP GET request and cookies?",
      options: [
        {
          label: "To make the screen larger",
          isCorrect: false,
          feedback: "TLS is strictly for security and encryption, not layout.",
        },
        {
          label: "To keep login cookies and tokens hidden from anyone sniffing the Wi-Fi",
          isCorrect: true,
          feedback:
            "Locking the pipe first makes sure private cookies and headers travel encrypted.",
        },
        {
          label: "Because DNS requires TLS to read HTML",
          isCorrect: false,
          feedback:
            "DNS happens earlier to find the server IP — TLS encrypts the connection to that server.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Networking flow (web page എങ്ങനെ load ആകുന്നു)",
        oneLiner:
          "Enter അമർത്തിയ ശേഷമുള്ള മുഴുവൻ യാത്രയാണിത്: IP കണ്ടെത്തുക (DNS), സുരക്ഷിത pipe തുറക്കുക (TCP + TLS), page ചോദിക്കുക (HTTP), screen-ൽ വരയ്ക്കുക (DOM).",
        whatIsIt:
          "ഓരോ website-ഉം ഒരു IP address-ലാണ് ഉള്ളത്. example.com ടൈപ്പ് ചെയ്യുമ്പോൾ pixels കാണുന്നത് വരെയുള്ള ഓരോ ഘട്ടവുമാണിത്.",
        whyItMatters:
          "ഈ 6 ഘട്ടങ്ങൾ മനസ്സിലാക്കിയാൽ slow website കണ്ടുപിടിക്കാൻ എളുപ്പമാണ് — DNS ആണോ, TLS ആണോ, backend ആണോ, heavy JS ആണോ എന്ന് ഉടൻ അറിയാം.",
        analogy:
          "ഒരു parcel ഓർഡർ ചെയ്യുന്നതുപോലെയാണ്: phonebook-ൽ address നോക്കുക (DNS), വാതിലിൽ മുട്ടി ഉറപ്പാക്കുക (TCP + TLS), സാധനം ചോദിക്കുക (HTTP), മേശയിൽ തുറന്നു വെക്കുക (render).",
        realWorldUse:
          "Chrome DevTools-ൽ slow page debug ചെയ്യാനും, CDNs ഉം HTTPS certificates-ഉം configure ചെയ്യാനും, API caching headers പ്രാധാന്യം മനസ്സിലാക്കാനും ഇത് ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Browser/DNS cache warm ആയ repeat visit ആണോ?",
            ifYes: "DNS, static files, 304 checks വഴി വേഗം കൂടും.",
            ifNo: "Cold path മുഴുവൻ നടക്കും: DNS -> TCP/TLS -> HTTP -> Render.",
          },
          {
            question: "HTTPS ആണോ?",
            ifYes: "Cookies അയക്കും മുൻപ് TLS handshake നടക്കും.",
            ifNo: "Plain text ആണ് — സുരക്ഷിതമല്ല.",
          },
          {
            question: "HTML വരും മുൻപ് തന്നെയാണോ (high TTFB) slow?",
            ifYes: "DNS, TLS, CDN miss അല്ലെങ്കിൽ slow backend/DB പരിശോധിക്കുക.",
            ifNo: "HTML വേഗം വന്നു — render-blocking CSS/JS നോക്കുക.",
          },
        ],
        howItWorks: [
          "URL parse ചെയ്ത് local cache നോക്കുന്നു.",
          "DNS വഴി domain IP ആക്കി മാറ്റുന്നു.",
          "TCP + TLS handshake വഴി encrypted pipe തുറക്കുന്നു.",
          "GET / HTTP request അയക്കുന്നു.",
          "Server/CDN 200 OK + HTML നൽകുന്നു.",
          "Browser DOM + CSSOM ഉണ്ടാക്കി, JS ഓടിച്ച്, pixels paint ചെയ്യുന്നു.",
        ],
        wordsToKnow: [
          { term: "IP address", plain: "ഇന്റർനെറ്റിൽ സെർവറിന്റെ യഥാർത്ഥ നമ്പർ." },
          { term: "DNS", plain: "Domain-നെ IP ആക്കി മാറ്റുന്ന ഫോൺബുക്ക്." },
          { term: "TCP handshake", plain: "ഡാറ്റ അയക്കും മുൻപുള്ള 3-step ഉറപ്പിക്കൽ." },
          { term: "TLS 1.3", plain: "1 RTT-ൽ HTTPS സുരക്ഷിതമാക്കുന്ന പൂട്ട്." },
          { term: "CDN", plain: "നിങ്ങളുടെ അടുത്തായി സൂക്ഷിച്ച website copy." },
          { term: "HSTS", plain: "എപ്പോഴും HTTPS മാത്രം ഉപയോഗിക്കാനുള്ള നിയമം." },
          { term: "DOM + CSSOM", plain: "HTML/CSS-ന്റെ browser internal map." },
        ],
        whenToUse: "Classic interview ചോദ്യത്തിന് മറുപടി പറയാനും DevTools-ൽ slow page debug ചെയ്യാനും.",
        complexityOrCost: "Cold load: 3–5 round trips",
        commonTrap: "DNS, TCP, TLS വിട്ടു നേരെ HTTP request എന്ന് പറയുന്നത്.",
        edgeCases: [
          "Cache hit / 304.",
          "301/302 redirect അല്ലെങ്കിൽ HSTS upgrade.",
          "Render-blocking CSS/JS.",
          "CDN hit vs origin miss.",
        ],
        interview: {
          howItIsAsked: [
            "URL ടൈപ്പ് ചെയ്ത് Enter അമർത്തുമ്പോൾ എന്ത് സംഭവിക്കും?",
            "Slow website എങ്ങനെ debug ചെയ്യും?",
            "HTTP-ക്ക് മുൻപ് TLS എന്തിന്?",
          ],
          qa: [
            {
              question: "60 സെക്കന്റിൽ എങ്ങനെ വ്യക്തമായി പറയും?",
              sampleAnswer:
                "6 ഘട്ടങ്ങൾ: cache check -> DNS -> TCP+TLS -> HTTP GET -> 200 HTML -> DOM/CSSOM paint.",
            },
            {
              question: "Page വരാൻ 4 സെക്കന്റ് എടുക്കുകയാണെങ്കിൽ ആദ്യം ഏത് ഘട്ടം പരിശോധിക്കും?",
              sampleAnswer:
                "Browser Network tab waterfall തുറക്കുക: DNS/TLS ഉയർന്നതാണെങ്കിൽ network/CDN; TTFB ഉയർന്നതാണെങ്കിൽ backend/DB query; HTML വന്ന ശേഷം slow ആണെങ്കിൽ render-blocking CSS/JS.",
            },
          ],
        },
        fadedCode: {
          title: "Network layers ക്രമം — വിട്ട ഘട്ടം തിരഞ്ഞെടുക്കുക",
          prompt: "DNS IP തന്ന ശേഷം private cookies അയക്കും മുൻപ് എന്ത് പൂർത്തിയാകണം?",
          codeBefore: `1. Parse URL & check local cache
2. DNS lookup -> 93.184.216.34
3. `,
          codeAfter: `
4. Send encrypted HTTP GET /`,
          options: [
            {
              label: "Build DOM and paint pixels",
              isCorrect: false,
              feedback: "HTML മറുപടി എത്തിയ ശേഷമേ browser DOM ഉണ്ടാക്കാനും render ചെയ്യാനും തുടങ്ങൂ.",
            },
            {
              label: "Run SQL SELECT * FROM users",
              isCorrect: false,
              feedback: "HTTP request എത്തിയ ശേഷമേ backend server DB query ഓടിക്കൂ.",
            },
            {
              label: "TCP 3-way handshake + TLS handshake",
              isCorrect: true,
              feedback:
                "ആദ്യം TCP വിശ്വസനീയ pipe തുറന്ന് TLS വഴി lock ചെയ്താലേ login cookies സുരക്ഷിതമായി അയക്കാൻ കഴിയൂ.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "DNS+TLS 40 ms മാത്രം, പക്ഷേ TTFB 3.8 സെക്കന്റ്.",
            choices: ["DNS misconfiguration", "Render-blocking CSS", "Slow backend / DB query"],
            answer: "Slow backend / DB query",
            why: "Origin അല്ലെങ്കിൽ DB query ആണ് slow.",
          },
          {
            scenario: "TTFB 60 ms, പക്ഷേ 2 സെക്കന്റ് വെളുത്ത screen.",
            choices: ["Render-blocking CSS / heavy JS", "Missing TLS certificate", "TCP SYN flood"],
            answer: "Render-blocking CSS / heavy JS",
            why: "HTML എത്തിക്കഴിഞ്ഞു — CSS/JS paint തടയുകയാണ്.",
          },
        ],
        quiz: {
          question: "HTTP GET അയക്കും മുൻപ് TLS handshake തീർക്കുന്നത് എന്തുകൊണ്ട്?",
          options: [
            {
              label: "DNS-ന് HTML വായിക്കാൻ TLS വേണ്ടത് കൊണ്ട്",
              isCorrect: false,
              feedback: "DNS നേരത്തെയാണ് IP കണ്ടെത്താൻ നടക്കുന്നത്; TLS connection സുരക്ഷിതമാക്കാനാണ്.",
            },
            {
              label: "Screen വലുതാക്കാൻ",
              isCorrect: false,
              feedback: "TLS സുരക്ഷയ്ക്കും encryption-നും വേണ്ടിയുള്ളതാണ്, layout-നല്ല.",
            },
            {
              label: "Login cookies-ഉം tokens-ഉം മറ്റുള്ളവർ കാണാതിരിക്കാൻ",
              isCorrect: true,
              feedback:
                "Pipe ആദ്യം encrypt ചെയ്താൽ private cookies-ഉം headers-ഉം Wi-Fi-യിലുള്ളവർക്ക് വായിക്കാൻ കഴിയില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "From Enter key to painted pixels",
    goal: "Follow each hop from browser cache through DNS, TCP/TLS, server response, and DOM render.",
    nodes: [
      { id: "browser", label: "Browser", sublabel: "Cache & DOM", col: 0, row: 0 },
      { id: "dns", label: "DNS", sublabel: "Domain -> IP", col: 1, row: 0 },
      { id: "tcp", label: "TCP + TLS", sublabel: "Handshake", col: 2, row: 0 },
      { id: "server", label: "Origin / CDN", sublabel: "HTTP handler", col: 3, row: 0 },
      { id: "render", label: "Paint", sublabel: "HTML/CSS/JS", col: 2, row: 1 },
    ],
    edges: [
      { id: "e-dns", from: "browser", to: "dns", label: "lookup" },
      { id: "e-tcp", from: "dns", to: "tcp", label: "IP" },
      { id: "e-http", from: "tcp", to: "server", label: "HTTPS GET" },
      { id: "e-resp", from: "server", to: "render", label: "200 HTML" },
      { id: "e-paint", from: "render", to: "browser", label: "pixels" },
    ],
    steps: [
      {
        badge: "1 · Parse",
        caption:
          "Browser parses the URL, checks HSTS and local caches, and sees it needs the server's IP address.",
        activeNodeIds: ["browser"],
        activeEdgeIds: [],
        nodeStates: [{ id: "browser", tone: "primary", tag: "parse URL" }],
        metrics: [{ label: "Step", value: "Local cache check", tone: "neutral" }],
      },
      {
        badge: "2 · DNS",
        caption:
          "DNS resolver walks cache -> root -> TLD -> authoritative server to turn the hostname into an IP.",
        activeNodeIds: ["browser", "dns"],
        activeEdgeIds: ["e-dns"],
        packet: { edgeId: "e-dns", label: "query", tone: "primary" },
        nodeStates: [{ id: "dns", tone: "primary", tag: "resolve IP" }],
        metrics: [{ label: "Output", value: "93.184.216.34", tone: "primary" }],
        predict: {
          prompt:
            "Once DNS gives back 93.184.216.34, which step happens NEXT before GET / is sent?",
          options: [
            {
              label: "TCP + TLS handshake",
              isCorrect: true,
              feedback:
                "Yes! Open TCP and lock it with TLS before sending HTTP headers and cookies.",
            },
            {
              label: "Paint HTML pixels",
              isCorrect: false,
              feedback: "We do not even have the HTML yet — handshake comes first.",
            },
          ],
        },
      },
      {
        badge: "3 · Handshake",
        caption:
          "Browser opens a TCP connection (SYN/SYN-ACK/ACK) and verifies the TLS certificate to encrypt traffic.",
        activeNodeIds: ["dns", "tcp"],
        activeEdgeIds: ["e-tcp"],
        packet: { edgeId: "e-tcp", label: "SYN/TLS", tone: "warn" },
        nodeStates: [{ id: "tcp", tone: "warn", tag: "encrypted" }],
        metrics: [{ label: "Security", value: "TLS 1.3 · 1-RTT", tone: "ok" }],
      },
      {
        badge: "4 · Request",
        caption:
          "Over the encrypted tunnel, the browser sends GET / with headers and cookies to the CDN or origin.",
        activeNodeIds: ["tcp", "server"],
        activeEdgeIds: ["e-http"],
        packet: { edgeId: "e-http", label: "GET /", tone: "primary" },
        nodeStates: [{ id: "server", tone: "primary", tag: "handle" }],
        metrics: [{ label: "Method", value: "HTTPS GET", tone: "primary" }],
      },
      {
        badge: "5 · Response",
        caption:
          "Server streams back 200 OK with HTML, caching headers, and links to CSS/JS assets.",
        activeNodeIds: ["server", "render"],
        activeEdgeIds: ["e-resp"],
        packet: { edgeId: "e-resp", label: "HTML", tone: "ok" },
        nodeStates: [{ id: "render", tone: "ok", tag: "parse DOM" }],
        metrics: [{ label: "Status", value: "200 OK", tone: "ok" }],
        predict: {
          prompt:
            "HTML arrived in 60 ms, yet the user still stares at a blank screen for 2 seconds. What is the likeliest culprit?",
          options: [
            {
              label: "Slow DNS resolution",
              isCorrect: false,
              feedback: "DNS finished long before HTML ever reached the browser.",
            },
            {
              label: "Render-blocking CSS or heavy synchronous JS",
              isCorrect: true,
              feedback:
                "Yes! HTML is already here — parsing or running heavy assets is delaying First Paint.",
            },
          ],
        },
      },
      {
        badge: "6 · Render",
        caption:
          "Browser builds DOM + CSSOM, runs JS, lays out elements, and paints the page on screen.",
        activeNodeIds: ["render", "browser"],
        activeEdgeIds: ["e-paint"],
        packet: { edgeId: "e-paint", label: "frame", tone: "ok" },
        nodeStates: [{ id: "browser", tone: "ok", tag: "visible!" }],
        metrics: [{ label: "Result", value: "First Contentful Paint", tone: "ok" }],
      },
    ],
  },
};

const PROXIES_CDNS_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "proxies-reverse-proxies-cdns-at-the-network-level-tcp-congestion-control-basics",
  title: "Proxies, CDNs & TCP congestion",
  category: "Type: Advanced networking (edge & congestion)",
  oneLiner:
    "A forward proxy acts on behalf of clients (privacy/corp firewall). A reverse proxy sits in front of servers for TLS, routing, and caching. Anycast CDNs route users to the nearest edge, while TCP slow-start ramps speed cautiously on cold links.",
  analogy:
    "A forward proxy is your assistant picking up mail for you. A reverse proxy is a building lobby receptionist routing visitors to the right backend floor. TCP slow-start is easing onto a highway before hitting full speed.",
  whenToUse:
    "USE reverse proxies and Anycast CDNs for edge TLS termination, caching, origin shielding, and routing traffic to healthy servers. DO NOT confuse forward proxies (outbound client helpers) with reverse proxies (inbound server shields), and DO NOT drop warm pooled connections to origins unnecessarily.",
  complexityOrCost: "Warm pooled socket: avoids slow-start RTT ramp-up",
  commonTrap:
    "Mixing up forward proxy (protects/hides clients) with reverse proxy (protects/scales servers).",
  guide: {
    whatIsIt:
      "Reverse proxies (Nginx, Envoy, Cloudflare) sit in front of your app servers to handle TLS, compression, rate limits, and load balancing. CDNs use Anycast BGP routing so one IP address routes each user to the geographically closest edge POP.",
    whyItMatters:
      "TCP slow-start starts every new connection with a tiny congestion window (often ~10 packets) and doubles per RTT — making cold connections over distant links visibly slower than reused warm ones.",
    thinkFirst: [
      {
        question:
          "Does the proxy stand in front of users (outbound) or in front of servers (inbound)?",
        ifYes: "Outbound client helper = forward proxy; inbound server shield = reverse proxy.",
        ifNo: "Check L4 vs L7 load balancer behavior.",
      },
      {
        question: "Are cache misses flooding your origin database across 100 edge POPs?",
        ifYes:
          "Add an origin shield tier (one regional cache) and request coalescing so only 1 miss hits origin.",
        ifNo: "Standard CDN edge caching keeps origin load low.",
      },
    ],
    howItWorks: [
      "User hits nearest CDN edge via Anycast routing.",
      "Edge terminates TLS and checks cache; on miss it fetches from origin over a warm pooled link.",
      "TCP slow-start doubles the congestion window each RTT until packet loss signals saturation.",
    ],
    wordsToKnow: [
      {
        term: "Reverse proxy",
        plain: "Front door standing in front of servers (TLS, routing, caching).",
      },
      {
        term: "Anycast",
        plain: "Sharing one IP across global cities so BGP sends users to the nearest POP.",
      },
      {
        term: "TCP slow-start",
        plain: "Sending few packets first and ramping speed up cautiously per RTT.",
      },
    ],
    realWorldUse:
      "Cloudflare CDN, Nginx/Envoy ingress controllers, and corporate outbound forward proxies.",
    edgeCases: [
      "Cold TCP slow-start penalizing large initial HTML payloads.",
      "Origin shield protecting DBs during CDN cache purges or thundering-herd misses.",
      "BGP Anycast flapping if a healthy POP temporarily shifts route mid-TCP session (QUIC connection IDs handle IP/path shifts better).",
    ],
    codeExample: {
      language: "nginx",
      title: "Reverse proxy with TLS termination & warm upstream keep-alive",
      code: `upstream api_backend {
  server 10.0.1.10:3001;
  keepalive 32; # keep warm TCP sockets to avoid slow-start + handshake
}

server {
  listen 443 ssl http2;
  location /api/ {
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_pass http://api_backend;
  }
}`,
    },
    fadedCode: {
      title: "Keep upstream TCP sockets warm — fill the missing directive",
      prompt:
        "Which Nginx upstream setting reuses warm TCP connections instead of hitting slow-start on every request?",
      codeBefore: `upstream api_backend {
  server 10.0.1.10:3001;
  `,
      codeAfter: `
}`,
      options: [
        {
          label: "keepalive 32;",
          isCorrect: true,
          feedback:
            "Reusing 32 idle sockets avoids repeating TCP handshakes and slow-start ramp-up.",
        },
        {
          label: "worker_connections 1;",
          isCorrect: false,
          feedback:
            "Capping worker connections to 1 chokes concurrency instead of pooling origin sockets.",
        },
        {
          label: "proxy_buffering off;",
          isCorrect: false,
          feedback: "Turning off buffering changes response streaming, not TCP connection reuse.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A company laptop routes all employee outbound internet requests through a corporate filter that hides their IPs.",
        choices: ["Origin shield", "Forward proxy", "Reverse proxy"],
        answer: "Forward proxy",
        why: "A forward proxy stands in front of clients managing outbound requests.",
      },
      {
        scenario:
          "After purging a popular homepage across 80 CDN POPs, all 80 miss simultaneously and overwhelm the origin server.",
        choices: [
          "Switch to HTTP/1.1",
          "Raise client DNS TTL",
          "Add CDN origin shield + coalescing",
        ],
        answer: "Add CDN origin shield + coalescing",
        why: "An origin shield funnels regional misses through one tier so origin handles a single fetch.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Forward proxy vs reverse proxy?",
        "How does a CDN send users to the nearest server?",
        "What is TCP slow-start?",
      ],
      qa: [
        {
          question: "How does Anycast help a CDN?",
          sampleAnswer:
            "All global edge POPs announce the same IP address via BGP. Internet routers automatically forward each user's packets to the topologically nearest healthy POP.",
        },
        {
          question: "Why do CDN-to-origin warm connections matter even if origin is fast?",
          sampleAnswer:
            "A fresh TCP connection pays handshake RTT plus TCP slow-start (~10 packets initial window). Warm keep-alive pools skip both, cutting tail latency on dynamic API misses.",
        },
      ],
    },
    quiz: {
      question:
        "Which proxy terminates TLS, routes paths to microservices, and caches responses in front of your backend?",
      options: [
        {
          label: "Reverse proxy",
          isCorrect: true,
          feedback: "Yes! Nginx, Envoy, and Cloudflare act as reverse proxies.",
        },
        {
          label: "Forward proxy",
          isCorrect: false,
          feedback: "Forward proxies act on behalf of clients making outbound requests.",
        },
        {
          label: "Recursive DNS resolver",
          isCorrect: false,
          feedback:
            "DNS resolvers only map names to IP addresses — they do not terminate TLS or route HTTP paths.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Advanced networking (edge & congestion)",
        oneLiner:
          "Forward proxy clients-ന് വേണ്ടിയും, reverse proxy servers-ന് വേണ്ടിയും (TLS, routing, caching) നിൽക്കുന്നു. Anycast CDN അടുത്തുള്ള POP-ലേക്ക് traffic എത്തിക്കുന്നു.",
        whatIsIt:
          "Nginx/Cloudflare പോലുള്ള reverse proxies TLS ഉം caching-ഉം കൈകാര്യം ചെയ്യുന്നു. പുതിയ TCP കണക്ഷൻ കുറഞ്ഞ വേഗതയിൽ തുടങ്ങി കൂട്ടുന്നതാണ് TCP slow-start.",
        whyItMatters: "Warm connection reuse ചെയ്താൽ slow-start കാരണമുള്ള കാലതാമസം ഒഴിവാക്കാം.",
        analogy:
          "Forward proxy നിങ്ങൾക്കായി സാധനം വാങ്ങാൻ പോകുന്ന സഹായി. Reverse proxy കെട്ടിടത്തിന്റെ lobby receptionist.",
        realWorldUse:
          "Cloudflare CDN edge caching, Nginx/Envoy ingress controllers, കമ്പനികളുടെ outbound forward proxies എന്നിവയിൽ ഇത് ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Proxy users-ന് മുന്നിലാണോ (outbound) അതോ servers-ന് മുന്നിലാണോ (inbound)?",
            ifYes: "Client സഹായി = forward proxy; server സംരക്ഷണം = reverse proxy.",
            ifNo: "L4 vs L7 load balancer പ്രവർത്തി പരിശോധിക്കുക.",
          },
          {
            question: "100 CDN POPs-ലെ cache misses origin DB-യെ നിറയ്ക്കുന്നുണ്ടോ?",
            ifYes: "Origin shield tier ഉം request coalescing-ഉം ചേർക്കുക.",
            ifNo: "സാധാരണ CDN edge caching മതിയാകും.",
          },
        ],
        howItWorks: [
          "Anycast അടുത്തുള്ള CDN edge-ലേക്ക് എത്തിക്കുന്നു.",
          "Reverse proxy TLS അവസാനിപ്പിച്ച് cache നോക്കുന്നു.",
          "TCP slow-start ഓരോ RTT-ലും വേഗത കൂട്ടുന്നു.",
        ],
        wordsToKnow: [
          { term: "Reverse proxy", plain: "Servers-ന് മുന്നിൽ നിൽക്കുന്ന TLS/routing/cache കവാടം." },
          { term: "Anycast", plain: "ഒരേ IP വഴി അടുത്തുള്ള നഗരത്തിലെ server-ലേക്ക് routing ചെയ്യുന്നത്." },
          { term: "TCP slow-start", plain: "കുറഞ്ഞ packets അയച്ച് തുടങ്ങി വേഗം കൂട്ടുന്ന രീതി." },
        ],
        whenToUse:
          "Edge TLS, caching, origin shielding, healthy routing എന്നിവയ്ക്ക് reverse proxy/CDN ഉപയോഗിക്കുക. Forward proxy-ഉം reverse proxy-ഉം മാറിപ്പോകരുത്; warm pooled connections വെറുതെ കളയരുത്.",
        complexityOrCost: "Warm socket slow-start ഒഴിവാക്കുന്നു",
        commonTrap: "Forward proxy-ഉം reverse proxy-ഉം മാറിപ്പോകുന്നത്.",
        edgeCases: [
          "വലിയ ആദ്യ HTML-ൽ cold TCP slow-start വേഗത കുറയ്ക്കും.",
          "CDN cache purge സമയത്ത് origin shield DB-യെ രക്ഷിക്കുന്നു.",
          "BGP Anycast route മാറിയാൽ TCP connection മുറിയാം (QUIC ഇതിൽ മികച്ചതാണ്).",
        ],
        interview: {
          howItIsAsked: [
            "Forward proxy vs reverse proxy?",
            "CDN അടുത്തുള്ള server-ലേക്ക് user-നെ എങ്ങനെ എത്തിക്കും?",
            "TCP slow-start എന്നാൽ എന്താണ്?",
          ],
          qa: [
            {
              question: "Anycast എങ്ങനെ CDN-നെ സഹായിക്കുന്നു?",
              sampleAnswer:
                "ലോകമെമ്പാടുമുള്ള POPs ഒരേ IP BGP വഴി പ്രഖ്യാപിക്കും; അതിനാൽ routers user-നെ ഏറ്റവും അടുത്തുള്ള POP-ലേക്ക് അയക്കും.",
            },
            {
              question: "CDN-to-origin warm connections പ്രധാനമാകുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "പുതിയ TCP connection handshake RTT ഉം slow-start-ഉം എടുക്കും; warm keep-alive pool ഇതു രണ്ടും ഒഴിവാക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "Upstream TCP sockets warm ആക്കുക — വിട്ട directive തിരഞ്ഞെടുക്കുക",
          prompt: "Slow-start ഒഴിവാക്കാൻ warm TCP connections സൂക്ഷിക്കുന്ന Nginx setting ഏത്?",
          codeBefore: `upstream api_backend {
  server 10.0.1.10:3001;
  `,
          codeAfter: `
}`,
          options: [
            {
              label: "proxy_buffering off;",
              isCorrect: false,
              feedback: "ഇത് streaming മാത്രം മാറ്റും; TCP connection reuse ചെയ്യുകയില്ല.",
            },
            {
              label: "keepalive 32;",
              isCorrect: true,
              feedback:
                "32 idle sockets വീണ്ടും ഉപയോഗിക്കുന്നതിനാൽ പുതിയ handshake ഉം slow-start-ഉം ഒഴിവാകും.",
            },
            {
              label: "worker_connections 1;",
              isCorrect: false,
              feedback: "ഇത് concurrency 1 ആയി ചുരുക്കി server തടയും — sockets pool ചെയ്യില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "കമ്പനി laptop-കളിലെ എല്ലാ outbound internet requests-ഉം ഒരു filter proxy വഴി IP മറച്ചു പോകുന്നു.",
            choices: ["Forward proxy", "Reverse proxy", "Origin shield"],
            answer: "Forward proxy",
            why: "Clients-ന് വേണ്ടി outbound traffic കൈകാര്യം ചെയ്യുന്നത് forward proxy ആണ്.",
          },
          {
            scenario:
              "Homepage purge ചെയ്ത ഉടൻ 80 CDN POPs ഒരേ സമയം origin-ലേക്ക് miss അയച്ച് overload ആകുന്നു.",
            choices: [
              "Raise client DNS TTL",
              "Add CDN origin shield + coalescing",
              "Switch to HTTP/1.1",
            ],
            answer: "Add CDN origin shield + coalescing",
            why: "Origin shield ഒരു tier വഴി misses ഒരുമിപ്പിച്ച് origin-നെ രക്ഷിക്കുന്നു.",
          },
        ],
        quiz: {
          question: "Backend servers-ന് മുന്നിൽ നിന്ന് TLS-ഉം routing-ഉം നടത്തുന്നത് ഏതാണ്?",
          options: [
            {
              label: "Recursive DNS resolver",
              isCorrect: false,
              feedback: "DNS resolver പേരുകളെ IP ആക്കുക മാത്രമേ ചെയ്യൂ — HTTP/TLS route ചെയ്യില്ല.",
            },
            {
              label: "Reverse proxy",
              isCorrect: true,
              feedback:
                "Nginx, Envoy, Cloudflare പോലുള്ളവ servers-ന് മുന്നിൽ നിന്ന് TLS ഉം caching-ഉം കൈകാര്യം ചെയ്യുന്നു.",
            },
            {
              label: "Forward proxy",
              isCorrect: false,
              feedback: "Forward proxy clients-ന് വേണ്ടി outbound requests നടത്താനാണ് ഉപയോഗിക്കുന്നത്.",
            },
          ],
        },
      },
    },
  },
};

// ── 1.3 Database Internals ───────────────────────────────────────────────────

const SQL_FLUENCY_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "sql-fluency-joins-group-by-subqueries-window-functions-ctes-learn-postgresql-properly-not-just-mongodb",
  title: "SQL fluency: joins, CTEs & windows",
  category: "Type: Relational querying (PostgreSQL fundamentals)",
  oneLiner:
    "SQL lets you describe WHAT data you want while Postgres picks the fastest way to fetch it. Master JOINs, WHERE vs HAVING, CTEs, and window functions to replace messy app loops.",
  analogy:
    "GROUP BY folds rows into one summary slip per group (like monthly totals). Window functions keep every single receipt visible while writing the running total or rank right in the margin.",
  whenToUse:
    "USE WHERE to filter rows BEFORE grouping, HAVING to filter groups AFTER aggregation, and window functions (ROW_NUMBER, LAG, SUM OVER) when you need per-row context without collapsing rows. DO NOT use NOT IN with a subquery that could ever return NULL.",
  complexityOrCost: "One smart SQL query beats N+1 JS loops over network",
  commonTrap:
    "Putting a right-table filter in WHERE after a LEFT JOIN — silently turning it back into an INNER JOIN and dropping rows that had no match.",
  guide: {
    whatIsIt:
      "Coming from MongoDB, SQL shines when data connects across tables. JOINs combine related rows, GROUP BY collapses groups into totals, CTEs (WITH blocks) organize readable steps, and window functions compute rankings or running sums while keeping every row intact.",
    whyItMatters:
      "Real product analytics, leaderboards, 'latest event per user', and billing rollups all fail silently if you miss NULL traps or 1-to-many join duplication — and doing joins in JavaScript loops creates painful N+1 latency.",
    thinkFirst: [
      {
        question:
          "Do you need to keep every individual row while also seeing a rank, previous row, or running total?",
        ifYes: "Use a window function (ROW_NUMBER(), LAG(), SUM() OVER (...)).",
        ifNo: "Use GROUP BY with aggregates (COUNT, SUM, AVG).",
      },
      {
        question: "Are you filtering raw rows or aggregated group results?",
        ifYes:
          "Filter raw rows with WHERE (runs BEFORE grouping); filter totals with HAVING (runs AFTER grouping).",
        ifNo: "Check if a LEFT JOIN filter accidentally landed in WHERE instead of ON.",
      },
      {
        question: "Could a subquery passed to NOT IN ever return a NULL?",
        ifYes: "Use NOT EXISTS instead — one NULL makes NOT IN return zero rows!",
        ifNo: "NOT EXISTS is still safer and often optimizes better in Postgres.",
      },
    ],
    howItWorks: [
      "FROM / JOIN builds the combined row set (watch out for 1-to-many multiplication!).",
      "WHERE throws away individual rows before any grouping.",
      "GROUP BY folds rows into buckets and runs COUNT / SUM / AVG.",
      "HAVING filters out buckets using those aggregate totals.",
      "Window functions run next, adding rank/running values per row.",
      "SELECT, ORDER BY, and LIMIT shape the final output returned to your API.",
    ],
    wordsToKnow: [
      {
        term: "LEFT JOIN",
        plain: "Keeps every left row even when no matching right row exists (fills NULL).",
      },
      {
        term: "WHERE vs HAVING",
        plain: "WHERE filters rows before grouping; HAVING filters groups after.",
      },
      {
        term: "CTE (WITH)",
        plain: "Named mini-query making multi-step SQL read cleanly top to bottom.",
      },
      {
        term: "Window function",
        plain: "Adds rank, lag, or running sum per row without collapsing rows.",
      },
      {
        term: "RANK vs DENSE_RANK",
        plain: "On a tie (1,1), RANK jumps to 3; DENSE_RANK stays at 2.",
      },
    ],
    realWorldUse:
      "Fetching the latest order per customer, computing 7-day rolling revenue dashboards, and SkillForge's Monday-Sunday study analytics.",
    edgeCases: [
      "NULL traps: x != 'a' drops NULL rows; COUNT(*) counts rows while COUNT(col) skips NULLs; NOT IN returns zero rows if ANY subquery row is NULL.",
      "LEFT JOIN + right-table filter in WHERE silently becomes an INNER JOIN — move the condition into the ON clause.",
      "1-to-many joins multiply rows and inflate SUM/COUNT totals — pre-aggregate in a CTE before joining.",
      "Tie handling: ROW_NUMBER gives unique 1,2,3; RANK gives 1,1,3; DENSE_RANK gives 1,1,2.",
    ],
    codeExample: {
      language: "sql",
      title: "Latest order per user using a window function (no collapsing)",
      code: `WITH ranked AS (
  SELECT
    id, user_id, total_cents, created_at,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY created_at DESC
    ) AS rn
  FROM orders
)
SELECT id, user_id, total_cents, created_at
FROM ranked
WHERE rn = 1;`,
    },
    fadedCode: {
      title: "Safe LEFT JOIN filtering — fill the missing clause",
      prompt: "Keep ALL users even if they have zero paid orders. Where must status = 'paid' go?",
      codeBefore: `SELECT u.id, COUNT(o.id) AS paid_orders
FROM users u
LEFT JOIN orders o
  `,
      codeAfter: `
GROUP BY u.id;`,
      options: [
        {
          label: `ON o.user_id = u.id WHERE o.status = 'paid'`,
          isCorrect: false,
          feedback:
            "Filtering o.status in WHERE drops NULL right rows, turning LEFT JOIN into INNER JOIN!",
        },
        {
          label: `HAVING o.status = 'paid'`,
          isCorrect: false,
          feedback: "o.status is not grouped or aggregated, so HAVING rejects this query.",
        },
        {
          label: `ON o.user_id = u.id AND o.status = 'paid'`,
          isCorrect: true,
          feedback: "Filtering inside ON preserves users with 0 paid orders (showing COUNT = 0).",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Show every single study session row alongside the user's running total minutes.",
        choices: ["GROUP BY user_id", "NOT IN subquery", "Window function (SUM OVER)"],
        answer: "Window function (SUM OVER)",
        why: "GROUP BY collapses sessions into one row; a window keeps every session visible.",
      },
      {
        scenario: "Exclude users who appear in a nullable banned_users.email subquery safely.",
        choices: ["NOT EXISTS", "NOT IN", "CROSS JOIN"],
        answer: "NOT EXISTS",
        why: "A single NULL in NOT IN returns zero rows; NOT EXISTS handles NULL cleanly.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain WHERE vs HAVING.",
        "How do you find the top N rows per group in SQL?",
        "What is the difference between RANK(), DENSE_RANK(), and ROW_NUMBER()?",
      ],
      qa: [
        {
          question: "Why does NOT IN silently break with NULLs?",
          sampleAnswer:
            "In SQL three-valued logic, x != NULL evaluates to UNKNOWN, not TRUE. So if any row in the subquery is NULL, every comparison fails and NOT IN returns zero rows. Use NOT EXISTS instead.",
        },
        {
          question: "How do you explain WHERE vs HAVING concisely in an interview?",
          sampleAnswer:
            "WHERE filters individual rows BEFORE GROUP BY folds them into buckets, so it can use indexes cheaply. HAVING runs AFTER aggregation to filter whole groups by aggregate values like HAVING COUNT(*) >= 5.",
        },
      ],
    },
    quiz: {
      question:
        "Two users tie for first place with score 95, and the next user has score 90. What does DENSE_RANK() return?",
      options: [
        {
          label: "1, 1, 3",
          isCorrect: false,
          feedback: "That is RANK(), which skips numbers after a tie.",
        },
        {
          label: "1, 2, 3",
          isCorrect: false,
          feedback: "That is ROW_NUMBER(), which breaks ties arbitrarily.",
        },
        {
          label: "1, 1, 2",
          isCorrect: true,
          feedback:
            "DENSE_RANK leaves no gap after ties. (RANK gives 1, 1, 3; ROW_NUMBER gives 1, 2, 3.)",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Relational querying (PostgreSQL അടിസ്ഥാനങ്ങൾ)",
        oneLiner:
          "SQL-ൽ നിങ്ങൾക്ക് എന്താണ് വേണ്ടതെന്ന് പറഞ്ഞാൽ Postgres ഏറ്റവും വേഗമേറിയ വഴി തിരഞ്ഞെടുക്കും. JOIN, WHERE vs HAVING, CTE, window functions എന്നിവ JS loop-കൾക്ക് പകരം ഉപയോഗിക്കാം.",
        whatIsIt:
          "JOIN rows കൂട്ടിച്ചേർക്കുന്നു, GROUP BY സംഗ്രഹിക്കുന്നു, CTE ചോദ്യത്തെ ലളിതമാക്കുന്നു, window function rows കളയാതെ തന്നെ rank ഉം running total-ഉം ചേർക്കുന്നു.",
        whyItMatters:
          "NULL traps ഉം LEFT JOIN പിഴവുകളും reports തെറ്റിക്കും. App loop-ന് പകരം ഒരൊറ്റ SQL query N+1 latency ഒഴിവാക്കുന്നു.",
        analogy:
          "GROUP BY മാസത്തെ ആകെ തുക മാത്രം എഴുതുന്നതാണ്. Window function എല്ലാ ബില്ലും കാണിച്ചുകൊണ്ട് ഓരോന്നിന്റെയും വശത്ത് running total എഴുതുന്നതാണ്.",
        realWorldUse:
          "ഓരോ ഉപഭോക്താവിന്റെയും ഏറ്റവും പുതിയ order എടുക്കാനും, 7-day rolling revenue dashboard ഉണ്ടാക്കാനും, SkillForge-ന്റെ Monday-Sunday study analytics കണക്കാക്കാനും SQL ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "എല്ലാ row-ഉം കാണിച്ചുകൊണ്ട് rank അല്ലെങ്കിൽ running total വേണോ?",
            ifYes: "Window function ഉപയോഗിക്കുക.",
            ifNo: "GROUP BY ഉപയോഗിക്കുക.",
          },
          {
            question: "Raw rows ആണോ അതോ group totals ആണോ filter ചെയ്യേണ്ടത്?",
            ifYes: "Raw rows: WHERE · Totals: HAVING.",
            ifNo: "LEFT JOIN filter ON-ൽ തന്നെയാണെന്ന് ഉറപ്പാക്കുക.",
          },
          {
            question: "NOT IN subquery-ൽ NULL വരാനിടയുണ്ടോ?",
            ifYes: "NOT EXISTS ഉപയോഗിക്കുക.",
            ifNo: "എന്നാലും NOT EXISTS ആണ് സുരക്ഷിതം.",
          },
        ],
        howItWorks: [
          "FROM/JOIN rows ചേർക്കുന്നു.",
          "WHERE ആദ്യം filter ചെയ്യുന്നു.",
          "GROUP BY സംഗ്രഹിക്കുന്നു.",
          "HAVING group filter ചെയ്യുന്നു.",
          "Window functions rank/sum ചേർക്കുന്നു.",
          "SELECT/ORDER/LIMIT ഫലം നൽകുന്നു.",
        ],
        wordsToKnow: [
          { term: "LEFT JOIN", plain: "Match ഇല്ലെങ്കിലും ഇടത് table-ലെ എല്ലാ row-ഉം നിലനിർത്തും." },
          { term: "WHERE vs HAVING", plain: "WHERE group-ന് മുൻപും HAVING ശേഷവും filter ചെയ്യുന്നു." },
          { term: "CTE (WITH)", plain: "വായിക്കാൻ എളുപ്പമുള്ള പേരിട്ട mini-query." },
          { term: "Window function", plain: "Rows കളയാതെ rank/running sum നൽകുന്നത്." },
          { term: "RANK vs DENSE_RANK", plain: "Tie വന്നാൽ RANK 3-ലേക്ക് ചാടും; DENSE_RANK 2 നൽകും." },
        ],
        whenToUse:
          "ഓരോ row-ഉം കാണിച്ചുകൊണ്ട് rank അല്ലെങ്കിൽ running total വേണ്ടപ്പോൾ window functions ഉപയോഗിക്കുക; grouping-ന് മുൻപ് filter ചെയ്യാൻ WHERE ഉം ശേഷം filter ചെയ്യാൻ HAVING ഉം ഉപയോഗിക്കുക. NULL വരാവുന്ന subquery-ൽ NOT IN ഒരിക്കലും ഉപയോഗിക്കരുത്.",
        complexityOrCost: "ഒരൊറ്റ SQL query N+1 network loops ഒഴിവാക്കുന്നു",
        commonTrap: "LEFT JOIN-ന്റെ വലത് table filter WHERE-ൽ വെക്കുന്നത്.",
        edgeCases: [
          "NULL traps (COUNT(*), NOT IN).",
          "LEFT JOIN becoming INNER JOIN.",
          "1-to-many multiplication.",
          "RANK vs DENSE_RANK.",
        ],
        interview: {
          howItIsAsked: [
            "WHERE vs HAVING?",
            "ഓരോ group-ലെയും top N എങ്ങനെ കണ്ടെത്തും?",
            "RANK vs DENSE_RANK vs ROW_NUMBER?",
          ],
          qa: [
            {
              question: "NULL ഉള്ളപ്പോൾ NOT IN എന്തുകൊണ്ട് പരാജയപ്പെടും?",
              sampleAnswer:
                "x != NULL എന്നത് UNKNOWN ആണ്, അതിനാൽ ഒരു NULL വന്നാൽ പോലും ഫലം 0 rows ആകും. NOT EXISTS ഉപയോഗിക്കുക.",
            },
            {
              question: "WHERE ഉം HAVING ഉം തമ്മിലുള്ള വ്യത്യാസം എന്ത്?",
              sampleAnswer:
                "WHERE grouping-ന് മുൻപ് raw rows filter ചെയ്യുന്നു (indexes ഉപയോഗിക്കാം). HAVING grouping-ന് ശേഷം aggregate totals (COUNT(*) >= 5 പോലെ) filter ചെയ്യുന്നു.",
            },
          ],
        },
        fadedCode: {
          title: "Safe LEFT JOIN — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "0 paid orders ഉള്ള users-നെ കളയാതിരിക്കാൻ status='paid' എവിടെ വെക്കണം?",
          codeBefore: `SELECT u.id, COUNT(o.id) AS paid_orders
FROM users u
LEFT JOIN orders o
  `,
          codeAfter: `
GROUP BY u.id;`,
          options: [
            {
              label: `ON o.user_id = u.id AND o.status = 'paid'`,
              isCorrect: true,
              feedback:
                "ON-നുള്ളിൽ status = 'paid' വെച്ചാൽ 0 paid orders ഉള്ള users-ഉം നഷ്ടപ്പെടാതെ COUNT = 0 ആയി കാണിക്കും.",
            },
            {
              label: `ON o.user_id = u.id WHERE o.status = 'paid'`,
              isCorrect: false,
              feedback:
                "WHERE-ൽ right table filter വെച്ചാൽ NULL rows കളഞ്ഞ് LEFT JOIN തന്നെ INNER JOIN ആക്കി മാറ്റും.",
            },
            {
              label: `HAVING o.status = 'paid'`,
              isCorrect: false,
              feedback:
                "o.status GROUP BY ചെയ്തിട്ടോ aggregate ചെയ്തിട്ടോ ഇല്ലാത്തതിനാൽ HAVING ഈ query നിരസിക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "എല്ലാ session row-ഉം കാണിച്ചുകൊണ്ട് running total minutes നൽകുക.",
            choices: ["NOT IN subquery", "Window function (SUM OVER)", "GROUP BY user_id"],
            answer: "Window function (SUM OVER)",
            why: "Rows നഷ്ടപ്പെടുത്താതെ running total കിട്ടും.",
          },
          {
            scenario: "NULL വരാവുന്ന subquery വെച്ച് users ഒഴിവാക്കുക.",
            choices: ["NOT IN", "CROSS JOIN", "NOT EXISTS"],
            answer: "NOT EXISTS",
            why: "NULL-ൽ NOT IN പൂജ്യം rows നൽകും.",
          },
        ],
        quiz: {
          question: "95, 95, 90 എന്നീ scores-ന് DENSE_RANK() എന്ത് നൽകും?",
          options: [
            {
              label: "1, 1, 2",
              isCorrect: true,
              feedback:
                "DENSE_RANK tie വന്ന ശേഷം നമ്പറുകൾ skip ചെയ്യാതെ തുടരുന്നു (RANK 1, 1, 3 നൽകും; ROW_NUMBER 1, 2, 3 നൽകും).",
            },
            {
              label: "1, 1, 3",
              isCorrect: false,
              feedback: "1, 1, 3 നൽകുന്നത് RANK() ആണ് — tie കഴിഞ്ഞാൽ നമ്പർ ചാടും.",
            },
            {
              label: "1, 2, 3",
              isCorrect: false,
              feedback: "1, 2, 3 നൽകുന്നത് ROW_NUMBER() ആണ് — tie-നെ വേർതിരിക്കും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Summarize 1,000 orders: GROUP BY vs Window Function",
    goal: "See when rows collapse vs when every row keeps its own context.",
    leftLabel: "GROUP BY user_id",
    rightLabel: "SUM() OVER (PARTITION BY user_id)",
    steps: [
      {
        badge: "1 · Input",
        caption: "Table has 1,000 individual orders across 200 users.",
        left: {
          title: "Groups orders by user",
          detail: "Prepares buckets",
          metric: "1,000 -> 200 buckets",
          progress: 33,
          tone: "primary",
        },
        right: {
          title: "Partitions without folding",
          detail: "Keeps every order row",
          metric: "1,000 rows stay 1,000",
          progress: 33,
          tone: "primary",
        },
        predict: {
          prompt:
            "You need to show EACH order row AND that user's lifetime spend next to it. Which SQL tool keeps all 1,000 rows?",
          options: [
            {
              label: "Window function (SUM OVER)",
              isCorrect: true,
              feedback: "Yes! Window functions compute over a partition without collapsing rows.",
            },
            {
              label: "Plain GROUP BY user_id",
              isCorrect: false,
              feedback: "GROUP BY collapses the 1,000 orders down to just 200 summary rows.",
            },
          ],
        },
      },
      {
        badge: "2 · Compute",
        caption: "GROUP BY aggregates each bucket once. Window sums across each user's partition.",
        left: {
          title: "Merges rows per bucket",
          detail: "Individual order_id dropped",
          metric: "Collapsing 5 rows -> 1",
          progress: 70,
          tone: "warn",
        },
        right: {
          title: "Keeps rows + adds total",
          detail: "order_id stays intact",
          metric: "Enriching 5 rows -> 5",
          progress: 70,
          tone: "primary",
        },
      },
      {
        badge: "3 · Output",
        caption:
          "GROUP BY returns 200 summary rows. Window returns all 1,000 orders plus each user's total.",
        left: {
          title: "200 summary rows",
          detail: "Good for monthly reports",
          metric: "One row per user",
          progress: 100,
          tone: "warn",
        },
        right: {
          title: "1,000 enriched rows",
          detail: "Order + running total together",
          metric: "Zero lost rows",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

// Moved & upgraded from apps/web/src/content/visual-lessons.ts (pilot lesson)
const POSTGRES_INDEX_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
  title: "Postgres index vs full scan",
  category: "Type: Database speed-up tool (fast lookup)",
  oneLiner:
    "A B-tree index is a lookup shortcut inside Postgres (like a book's index) so searching a table jumps straight to the right rows instead of reading every single page.",
  analogy:
    "To find the word 'Transaction' in a 600-page textbook, you flip to the alphabetical index at the back (2 seconds) instead of reading every chapter from page 1 (2 hours).",
  whenToUse:
    "USE B-tree indexes on columns frequently searched in WHERE, JOIN, or ORDER BY with high selectivity (following Equality -> Sort -> Range for composite indexes). DO NOT index every column on write-heavy tables or wrap indexed columns in functions like LOWER(email).",
  complexityOrCost: "B-tree O(log n) vs Seq Scan O(n)",
  commonTrap:
    "Wrapping an indexed column in a function like LOWER(email) hides it from a normal index, and putting a range column before a sort column breaks composite index ordering.",
  guide: {
    whatIsIt:
      "Postgres stores table rows in 8 KB disk blocks called 'pages'. A B-tree index is a small, sorted lookup tree that stores each column value alongside the exact page pointer (called ctid) where that full row lives.",
    whyItMatters:
      "Without an index, Postgres has no choice except a Sequential Scan (Seq Scan): read every page from start to finish just in case the row is at the bottom. An index cuts 2,000 disk page reads down to 4.",
    thinkFirst: [
      {
        question: "Does your WHERE filter return a small slice of rows (high selectivity)?",
        ifYes: "Add a B-tree index on the filter column — expect an Index Scan (fast!).",
        ifNo: "If 80–95% of rows match (like status = 'active'), Postgres may skip the index and run a Seq Scan.",
      },
      {
        question: "Building a multi-column composite index?",
        ifYes:
          "Order columns by ESR: Equality columns first, then Sort (ORDER BY), then Range (> / <).",
        ifNo: "A single-column B-tree index matches direct lookups and sorting.",
      },
      {
        question: "Is the query slow because of a function on the column (like LOWER(email))?",
        ifYes:
          "A plain index on email will be skipped — add an expression index on LOWER(email) or store normalized lowercase.",
        ifNo: "A regular index matches the column directly.",
      },
    ],
    howItWorks: [
      "Start at the top (root) page of the sorted B-tree.",
      "Compare your search value ('ada@example.com') to decide which branch to follow.",
      "Follow 1–2 branch pages until you land on the exact leaf page.",
      "Read the row pointer (ctid) stored on that leaf and jump straight to the matching table page.",
      "With INCLUDE covering columns, Postgres can return the answer right from the index (Index-Only Scan).",
    ],
    wordsToKnow: [
      {
        term: "Page (8 KB)",
        plain: "A small chunk of disk where Postgres packs table rows together.",
      },
      {
        term: "B-tree index",
        plain: "A sorted lookup tree (like a book's A–Z index) that jumps straight to a row.",
      },
      { term: "Seq Scan", plain: "Reading every single page in the table from start to finish." },
      { term: "ctid", plain: "Postgres's exact room-and-seat address for one row inside a page." },
      { term: "ESR rule", plain: "Composite order: Equality first, then Sort, then Range." },
      {
        term: "Covering index",
        plain: "Index with INCLUDE columns so Postgres skips the heap lookup.",
      },
    ],
    realWorldUse:
      "Fast login lookups by email, loading a user's newest orders sorted by created_at, and powering search filters inside apps like SkillForge.",
    edgeCases: [
      "Small tables (a few hundred rows): Postgres often picks Seq Scan on purpose because reading 1–2 pages beats loading an index.",
      "Low selectivity (boolean column or 95% status = 'active'): index hops cost more than scanning straight through.",
      "Function wrapping (WHERE LOWER(email) = ...): normal index on email is skipped unless you create an expression index.",
      "Leading wildcard LIKE '%foo%' cannot use a standard B-tree index (use trigram GIN or full-text search).",
      "Implicit type cast mismatch (comparing string '123' to integer id) can hide an index.",
      "Leftmost-prefix rule: a composite index on (a, b, c) accelerates queries on (a), (a, b), or (a, b, c), NOT WHERE b = ? or WHERE c = ? alone.",
      "Write overhead: every INSERT, UPDATE, and DELETE must also update every index on that table.",
    ],
    codeExample: {
      language: "sql",
      title: "Composite ESR index + covering INCLUDE column + EXPLAIN check",
      code: `CREATE INDEX idx_orders_tenant_created
ON orders (tenant_id, status, created_at DESC)
INCLUDE (total_cents);

EXPLAIN (ANALYZE, BUFFERS)
SELECT total_cents FROM orders
WHERE tenant_id = 42 AND status = 'paid'
ORDER BY created_at DESC
LIMIT 20;`,
    },
    fadedCode: {
      title: "Order a composite index (ESR rule) — fill the missing line",
      prompt:
        "Query filters WHERE tenant_id = $1 AND status = $2 ORDER BY created_at DESC. Which index column order is fastest?",
      codeBefore: `CREATE INDEX idx_orders_fast ON orders `,
      codeAfter: `;`,
      options: [
        {
          label: "(status)",
          isCorrect: false,
          feedback: "Low selectivity on status alone still scans huge chunks of the table.",
        },
        {
          label: "(tenant_id, status, created_at DESC)",
          isCorrect: true,
          feedback:
            "Equality columns (tenant_id, status) first, then Sort (created_at DESC) avoids an extra sort step!",
        },
        {
          label: "(created_at DESC, tenant_id, status)",
          isCorrect: false,
          feedback: "Putting created_at first forces scanning unrelated tenants before filtering.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Query runs WHERE LOWER(email) = 'ada@x.com' and ignores your normal index on email.",
        choices: ["Expression index on LOWER(email)", "Add 10 more replicas", "Run VACUUM FULL"],
        answer: "Expression index on LOWER(email)",
        why: "Wrapping an indexed column in a function hides it from a plain B-tree index.",
      },
      {
        scenario: "Users search product names with leading wildcard LIKE '%shoe%'.",
        choices: ["Standard B-tree index", "GIN trigram / full-text index", "UNIQUE constraint"],
        answer: "GIN trigram / full-text index",
        why: "B-tree relies on leftmost prefix sorting, so leading wildcards force a Seq Scan.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Why is my SQL query still doing a Seq Scan even with an index?",
        "How should I order columns in a composite index?",
        "What is a covering index (Index-Only Scan)?",
        "Why not just put an index on every column?",
      ],
      qa: [
        {
          question: "How do you order columns in a composite index (a, b, c)?",
          sampleAnswer:
            "Follow ESR: Equality filters first (WHERE tenant_id = ... AND status = ...), then Sort (ORDER BY created_at), then Range filters (> / <). That keeps matching rows contiguous and pre-sorted.",
        },
        {
          question: "What is the trade-off of adding lots of indexes?",
          sampleAnswer:
            "Reads get much faster, but writes (INSERT/UPDATE/DELETE) get slower and disk/RAM usage grows because Postgres must keep every index in sync on every write.",
        },
      ],
    },
    quiz: {
      question:
        "95% of your users have status = 'active'. Why might Postgres skip your index on status?",
      options: [
        {
          label: "The index is broken",
          isCorrect: false,
          feedback:
            "The index still works — Postgres simply chooses the faster plan automatically.",
        },
        {
          label: "Scanning the table once is faster than jumping around for almost every row",
          isCorrect: true,
          feedback:
            "When nearly all rows match, bouncing between the index and table reads more pages than one straight scan.",
        },
        {
          label: "Postgres never indexes text columns",
          isCorrect: false,
          feedback: "Postgres indexes text columns all the time (like email or username).",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database speed-up tool (വേഗമുള്ള lookup)",
        oneLiner:
          "പുസ്തകത്തിലെ index പോലെ Postgres table-ൽ എല്ലാ page-ഉം വായിക്കാതെ നേരെ ശരിയായ row-ലേക്ക് ചാടാൻ B-tree index സഹായിക്കുന്നു.",
        whatIsIt:
          "Postgres ഡാറ്റ 8 KB pages ആയി സൂക്ഷിക്കുന്നു. B-tree index column value ഉം ആ row കിടക്കുന്ന exact address (ctid) ഉം ക്രമത്തിൽ സൂക്ഷിക്കുന്ന ചെറിയ tree ആണ്.",
        whyItMatters:
          "Index ഇല്ലെങ്കിൽ Seq Scan നടത്തി 2,000 pages വായിക്കണം. Index ഉണ്ടെങ്കിൽ വെറും 4 pages മതി.",
        analogy:
          "600 പേജുള്ള പുസ്തകത്തിൽ 'Transaction' കണ്ടെത്താൻ page 1 മുതൽ വായിക്കാതെ പിന്നിലെ index നോക്കുന്നതുപോലെയാണ്.",
        realWorldUse:
          "Email വഴിയുള്ള വേഗതയുള്ള login lookup, created_at പ്രകാരം പുതിയ orders load ചെയ്യൽ, SkillForge പോലുള്ള apps-ലെ search filters എന്നിവയ്ക്ക് B-tree index ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "WHERE കുറച്ച് rows മാത്രം തിരികെ നൽകുമോ (high selectivity)?",
            ifYes: "B-tree index ചേർക്കുക.",
            ifNo: "90% rows match ആയാൽ Postgres Seq Scan തന്നെ തിരഞ്ഞെടുക്കും.",
          },
          {
            question: "Multi-column composite index ആണോ?",
            ifYes: "ESR ക്രമം പാലിക്കുക: Equality -> Sort -> Range.",
            ifNo: "ഒറ്റ column B-tree മതി.",
          },
          {
            question: "LOWER(email) പോലുള്ള function column-ൽ ഇട്ടിട്ടുണ്ടോ?",
            ifYes: "Expression index വേണം, അല്ലെങ്കിൽ plain index skip ആകും.",
            ifNo: "സാധാരണ index മതി.",
          },
        ],
        howItWorks: [
          "Root page-ൽ തുടങ്ങുന്നു.",
          "Value താരതമ്യം ചെയ്ത് branch തിരഞ്ഞെടുക്കുന്നു.",
          "Leaf page-ൽ എത്തുന്നു.",
          "ctid വഴി നേരെ row വായിക്കുന്നു.",
          "INCLUDE columns ഉണ്ടെങ്കിൽ Index-Only Scan നടക്കും.",
        ],
        wordsToKnow: [
          { term: "Page (8 KB)", plain: "Postgres rows സൂക്ഷിക്കുന്ന disk ഭാഗം." },
          { term: "B-tree index", plain: "വേഗത്തിൽ row കണ്ടെത്തുന്ന sorted tree." },
          { term: "Seq Scan", plain: "തുടക്കം മുതൽ അവസാനം വരെ എല്ലാ pages-ഉം വായിക്കുന്നത്." },
          { term: "ctid", plain: "ഒരു row-ന്റെ exact page വിലാസം." },
          { term: "ESR rule", plain: "Equality -> Sort -> Range എന്ന column ക്രമം." },
          { term: "Covering index", plain: "INCLUDE വഴി table നോക്കാതെ ഉത്തരം നൽകുന്ന index." },
        ],
        whenToUse:
          "WHERE/JOIN/ORDER BY-ൽ കൂടുതൽ തിരയുന്ന high-selectivity columns-ന് B-tree ഉപയോഗിക്കുക. എല്ലാ column-ഉം index ചെയ്യരുത്.",
        complexityOrCost: "B-tree O(log n) vs Seq Scan O(n)",
        commonTrap: "LOWER(email) പോലെ function ഇടുന്നതും ESR ക്രമം തെറ്റിക്കുന്നതും.",
        edgeCases: [
          "ചെറിയ tables-ൽ (ഏതാനും നൂറ് rows) index ലോഡ് ചെയ്യുന്നതിനേക്കാൾ Seq Scan ആണ് Postgres തിരഞ്ഞെടുക്കുക.",
          "Low selectivity (boolean അല്ലെങ്കിൽ 95% status='active'): index-ൽ ചാടുന്നതിനേക്കാൾ straight scan വേഗമാകും.",
          "Function wrapping (WHERE LOWER(email) = ...): expression index ഇല്ലെങ്കിൽ plain index skip ആകും.",
          "Leading wildcard LIKE '%foo%' സാധാരണ B-tree index ഉപയോഗിക്കില്ല (GIN trigram വേണം).",
          "Implicit type cast mismatch (string '123' ഉം integer id-ഉം താരതമ്യം ചെയ്താൽ index മറഞ്ഞേക്കാം).",
          "Leftmost-prefix നിയമം: (a, b, c) എന്ന composite index (a), (a, b), (a, b, c) എന്നിവയ്ക്ക് മാത്രം സഹായിക്കും — WHERE b = ? മാത്രമായി സഹായിക്കില്ല.",
          "Write overhead: ഓരോ INSERT, UPDATE, DELETE-ലും എല്ലാ indexes-ഉം update ചെയ്യേണ്ടി വരും.",
        ],
        interview: {
          howItIsAsked: [
            "Index ഉണ്ടായിട്ടും Seq Scan വരുന്നത് എന്തുകൊണ്ട്?",
            "Composite index ക്രമം?",
            "Covering index എന്നാൽ എന്ത്?",
            "എല്ലാ column-ഉം index ചെയ്യാത്തത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "Composite index columns ഏത് ക്രമത്തിൽ വെക്കും?",
              sampleAnswer: "ESR: Equality ആദ്യം, പിന്നെ Sort, പിന്നെ Range.",
            },
            {
              question: "ഒരുപാട് indexes ചേർത്താലുള്ള trade-off എന്താണ്?",
              sampleAnswer:
                "Reads വളരെ വേഗമാകും, പക്ഷേ ഓരോ INSERT/UPDATE/DELETE സമയത്തും Postgres എല്ലാ indexes-ഉം sync ചെയ്യേണ്ടതിനാൽ writes slow ആകുകയും disk ഉപയോഗം കൂടുകയും ചെയ്യും.",
            },
          ],
        },
        fadedCode: {
          title: "Composite ESR index — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "WHERE tenant_id = $1 AND status = $2 ORDER BY created_at DESC-ന് ഏതാണ് വേഗം?",
          codeBefore: `CREATE INDEX idx_orders_fast ON orders `,
          codeAfter: `;`,
          options: [
            {
              label: "(created_at DESC, tenant_id, status)",
              isCorrect: false,
              feedback: "created_at ആദ്യം വെച്ചാൽ മറ്റു tenant rows കൂടി scan ചെയ്യേണ്ടി വരും.",
            },
            {
              label: "(status)",
              isCorrect: false,
              feedback:
                "status-ൽ കുറച്ച് values മാത്രമേയുള്ളൂ (low selectivity) — വലിയ ഭാഗം scan ചെയ്യേണ്ടി വരും.",
            },
            {
              label: "(tenant_id, status, created_at DESC)",
              isCorrect: true,
              feedback:
                "ESR നിയമം പോലെ Equality columns (tenant_id, status) ആദ്യം വെച്ച് Sort (created_at DESC) പിന്നീട് വെച്ചാൽ അധിക sort ഒഴിവാക്കാം.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "WHERE LOWER(email) കാരണം email index skip ആകുന്നു.",
            choices: [
              "Add 10 more replicas",
              "Run VACUUM FULL",
              "Expression index on LOWER(email)",
            ],
            answer: "Expression index on LOWER(email)",
            why: "Function wrap ചെയ്താൽ expression index വേണം.",
          },
          {
            scenario: "LIKE '%shoe%' search.",
            choices: [
              "GIN trigram / full-text index",
              "UNIQUE constraint",
              "Standard B-tree index",
            ],
            answer: "GIN trigram / full-text index",
            why: "Leading wildcard B-tree ഉപയോഗിക്കില്ല.",
          },
        ],
        quiz: {
          question: "95% users-ഉം status='active' ആണെങ്കിൽ Postgres index skip ചെയ്യുന്നത് എന്തുകൊണ്ട്?",
          options: [
            {
              label: "Postgres text index ചെയ്യില്ല",
              isCorrect: false,
              feedback: "Postgres text index ചെയ്യും.",
            },
            {
              label: "Index കേടായതുകൊണ്ട്",
              isCorrect: false,
              feedback:
                "Index പൂർണമായും പ്രവർത്തിക്കുന്നുണ്ട് — മിക്ക rows-ഉം match ആയതിനാൽ Postgres സ്വയം വേഗമുള്ള Seq Scan തിരഞ്ഞെടുക്കുകയാണ്.",
            },
            {
              label: "ഒരു straight scan ചെയ്യുന്നത് index-ൽ ചാടുന്നതിനേക്കാൾ വേഗമായതുകൊണ്ട്",
              isCorrect: true,
              feedback:
                "ഏതാണ്ട് എല്ലാ rows-ഉം match ആകുമ്പോൾ index-ഉം table-ഉം തമ്മിൽ ചാടുന്നത് straight scan-നേക്കാൾ കൂടുതൽ pages വായിക്കും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Find user by email in 100,000 rows",
    goal: "Compare pages touched when querying without vs with a B-tree index.",
    leftLabel: "Sequential scan",
    rightLabel: "B-tree index",
    steps: [
      {
        badge: "Start",
        caption: "Query runs: SELECT * FROM users WHERE email = 'ada@example.com'.",
        left: {
          title: "Open heap page 0",
          detail: "Must inspect rows one by one",
          metric: "1 / 2,000 pages",
          progress: 6,
          tone: "warn",
        },
        right: {
          title: "Read root page",
          detail: "Follow branch matching 'a..m'",
          metric: "1 / 4 pages",
          progress: 25,
          tone: "primary",
        },
        predict: {
          prompt:
            "On 100,000 rows (~2,000 disk pages), roughly how many pages does a B-tree index read?",
          options: [
            {
              label: "About 1,000 pages",
              isCorrect: false,
              feedback:
                "That would be scanning half the table — a B-tree narrows fast through sorted branches.",
            },
            {
              label: "About 3–4 pages",
              isCorrect: true,
              feedback: "Yes! O(log n) shrinks 2,000 reads down to just 4 jumps.",
            },
          ],
        },
      },
      {
        badge: "Midway",
        caption:
          "The index narrows 100,000 rows down to one leaf page in 2 hops. The scan is still reading.",
        left: {
          title: "Reading middle pages",
          detail: "No ordering shortcut available",
          metric: "1,100 / 2,000 pages",
          progress: 55,
          tone: "warn",
        },
        right: {
          title: "Read leaf page",
          detail: "Locate exact row pointer (ctid)",
          metric: "3 / 4 pages",
          progress: 75,
          tone: "primary",
        },
      },
      {
        badge: "Result",
        caption:
          "Index finishes after 4 page reads (~0.1 ms). Seq scan read the entire table (~25 ms).",
        left: {
          title: "Finished full scan",
          detail: "Read every page to be sure",
          metric: "2,000 pages · ~25 ms",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Fetched matching row",
          detail: "Jumped directly to heap page",
          metric: "4 pages · ~0.1 ms",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const TRANSACTIONS_ACID_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
  title: "Transactions, ACID & isolation",
  category: "Type: Database correctness guarantees",
  oneLiner:
    "Transactions bundle SQL statements so all succeed or all roll back (ACID). Isolation levels control what one running transaction can see from others — Postgres defaults to READ COMMITTED.",
  analogy:
    "Moving money from Savings to Checking is one sealed envelope: either BOTH accounts update together, or NEITHER changes. Isolation is whether a clerk reading account totals sees half-finished edits.",
  whenToUse:
    "USE transactions whenever two or more writes must stay consistent together. DO NOT assume Postgres's default READ COMMITTED stops read-check-write races — add atomic UPDATE, FOR UPDATE, or SERIALIZABLE + retry.",
  complexityOrCost: "Stricter isolation (SERIALIZABLE) adds retries (40001) under contention",
  commonTrap:
    "Assuming REPEATABLE READ stops write skew (two on-call doctors both seeing 2 on duty and both clocking out!) — in Postgres, only SERIALIZABLE or explicit locks prevent write skew.",
  guide: {
    whatIsIt:
      "ACID stands for Atomicity (all or nothing), Consistency (constraints stay valid), Isolation (concurrent transactions behave safely), and Durability (committed data survives crashes). Higher isolation prevents subtle anomalies: dirty reads, non-repeatable reads, phantom reads, and write skew.",
    whyItMatters:
      "Most real-world Postgres surprises happen because engineers assume BEGIN ... COMMIT freezes the world. Understanding READ COMMITTED vs REPEATABLE READ vs SERIALIZABLE prevents silent billing and scheduling bugs.",
    thinkFirst: [
      {
        question: "Are you reading a row, checking a rule in JS, and writing back?",
        ifYes:
          "Default READ COMMITTED is NOT safe alone — use an atomic UPDATE ... WHERE, FOR UPDATE lock, or SERIALIZABLE with retry.",
        ifNo: "Single atomic writes are safe under READ COMMITTED.",
      },
      {
        question: "Using SERIALIZABLE (or REPEATABLE READ updates)?",
        ifYes:
          "Always wrap in retry logic catching Postgres error code 40001 (serialization failure).",
        ifNo: "Still handle deadlock retries (40P01) on multi-row locks.",
      },
    ],
    howItWorks: [
      "READ UNCOMMITTED: Postgres actually treats this as READ COMMITTED (dirty reads never occur in Postgres).",
      "READ COMMITTED (default): each SQL statement sees data committed right before that statement started.",
      "REPEATABLE READ: entire transaction sees one frozen snapshot (prevents non-repeatable & phantom reads in Postgres, but STILL allows write skew).",
      "SERIALIZABLE: behaves as if transactions ran one by one — detects write skew and aborts one side with error 40001 so you retry.",
    ],
    wordsToKnow: [
      { term: "Atomicity", plain: "All SQL steps succeed together, or every step undoes cleanly." },
      {
        term: "Dirty read",
        plain: "Seeing another transaction's uncommitted changes (never happens in Postgres).",
      },
      {
        term: "Non-repeatable read",
        plain: "Running the same SELECT twice inside one transaction returns different values.",
      },
      {
        term: "Write skew",
        plain:
          "Two transactions read the same snapshot and write different rows, breaking a shared rule.",
      },
      {
        term: "Error 40001",
        plain: "Postgres code telling your app: safe retry needed (serialization conflict).",
      },
    ],
    realWorldUse:
      "Double-entry bank ledgers, enforcing 'at least 1 admin stays active' rules, and atomic multi-table order creation.",
    edgeCases: [
      "Postgres READ UNCOMMITTED behaves like READ COMMITTED (no dirty reads).",
      "Postgres REPEATABLE READ already stops phantom reads via MVCC snapshots, yet STILL allows write skew.",
      "Serialization failures (SQLSTATE 40001) are expected under SERIALIZABLE — your app MUST retry safely.",
      "Non-repeatable reads happen inside a single READ COMMITTED transaction when another writer commits between your two SELECTs.",
    ],
    codeExample: {
      language: "sql",
      title: "Strongest isolation with SERIALIZABLE (pair with retry on 40001)",
      code: `BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;

-- Rule: at least 1 on-call engineer must remain active
SELECT COUNT(*) FROM on_call WHERE active = true;
UPDATE on_call SET active = false WHERE engineer_id = $1;

COMMIT; -- throws 40001 if a concurrent tx breaks serializability`,
    },
    fadedCode: {
      title: "Handle Postgres serialization conflict — fill the missing code",
      prompt:
        "Which SQLSTATE error code should your retry helper catch for SERIALIZABLE conflicts in Postgres?",
      codeBefore: `try {
  await runSerializableTx();
} catch (err) {
  if (err.code === `,
      codeAfter: `) {
    return retry();
  }
  throw err;
}`,
      options: [
        {
          label: `"40001"`,
          isCorrect: true,
          feedback:
            "40001 is serialization_failure — Postgres guarantees retrying on a fresh snapshot is safe.",
        },
        {
          label: `"23505"`,
          isCorrect: false,
          feedback: "23505 is unique_violation — retrying the exact same insert will keep failing.",
        },
        {
          label: `"404"`,
          isCorrect: false,
          feedback: "404 is an HTTP status, not a Postgres SQLSTATE.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Two on-call engineers click 'Leave shift' together; under REPEATABLE READ both see count = 2 and both succeed, leaving 0 on duty.",
        choices: ["Missing B-tree index", "Write skew (use SERIALIZABLE or lock)", "Dirty read"],
        answer: "Write skew (use SERIALIZABLE or lock)",
        why: "Both updated different rows based on the same snapshot — REPEATABLE READ does not stop write skew.",
      },
      {
        scenario:
          "Inside one READ COMMITTED transaction, two identical SELECTs return different totals because someone else committed between them.",
        choices: ["Dirty read", "Deadlock", "Non-repeatable read"],
        answer: "Non-repeatable read",
        why: "READ COMMITTED takes a fresh snapshot for each statement, not the whole transaction.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain ACID and the SQL isolation levels.",
        "What is Postgres's default isolation level and what anomaly can it hit?",
        "What is write skew and how do you fix it?",
      ],
      qa: [
        {
          question: "How is Postgres's REPEATABLE READ different from textbook SQL?",
          sampleAnswer:
            "Thanks to MVCC snapshots, Postgres READ UNCOMMITTED never allows dirty reads, and REPEATABLE READ already prevents phantom reads. However, REPEATABLE READ still allows write skew — you need SERIALIZABLE (plus retry on 40001) or explicit locking to stop write skew.",
        },
        {
          question: "What should your app do when Postgres throws serialization error 40001?",
          sampleAnswer:
            "Wrap the whole transaction in a small bounded retry loop (with brief backoff/jitter). Because 40001 rolled back cleanly before committing, retrying on a fresh snapshot is completely safe.",
        },
      ],
    },
    quiz: {
      question: "What is Postgres's default transaction isolation level?",
      options: [
        {
          label: "READ COMMITTED",
          isCorrect: true,
          feedback: "Each SQL statement sees commits made right before it started.",
        },
        {
          label: "SERIALIZABLE",
          isCorrect: false,
          feedback: "You must explicitly request SERIALIZABLE (and add retry logic for 40001).",
        },
        {
          label: "READ UNCOMMITTED",
          isCorrect: false,
          feedback: "Even if requested, Postgres treats it as READ COMMITTED.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database correctness guarantees",
        oneLiner:
          "Transactions എല്ലാ SQL steps-ഉം ഒന്നിച്ചു വിജയിക്കുകയോ ഒന്നിച്ചു cancel ചെയ്യുകയോ ചെയ്യുന്നു (ACID). Postgres-ന്റെ default isolation READ COMMITTED ആണ്.",
        whatIsIt:
          "ACID: Atomicity (എല്ലാം അല്ലെങ്കിൽ ഒന്നുമില്ല), Consistency, Isolation, Durability. Isolation levels dirty read, non-repeatable read, phantom read, write skew എന്നിവ തടയുന്നു.",
        whyItMatters:
          "BEGIN ... COMMIT മാത്രം മതി എന്ന് കരുതിയാൽ billing/scheduling bugs വരും. Write skew തടയാൻ REPEATABLE READ പോരാ.",
        analogy:
          "Savings-ൽ നിന്ന് Checking-ലേക്ക് പണം മാറ്റുന്നത് ഒരൊറ്റ കവർ പോലെയാണ്: രണ്ടും മാറണം, അല്ലെങ്കിൽ ഒന്നും മാറരുത്.",
        realWorldUse:
          "Double-entry bank ledgers, കുറഞ്ഞത് ഒരു admin എങ്കിലും active ആണെന്ന നിയമം ഉറപ്പാക്കൽ, multi-table orders atomically സൃഷ്ടിക്കൽ എന്നിവയ്ക്ക് transactions ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Row വായിച്ച്, JS-ൽ check ചെയ്ത്, തിരികെ എഴുതുകയാണോ?",
            ifYes:
              "READ COMMITTED പോരാ — atomic UPDATE, FOR UPDATE, അല്ലെങ്കിൽ SERIALIZABLE + retry വേണം.",
            ifNo: "ഒറ്റ atomic write READ COMMITTED-ൽ സുരക്ഷിതമാണ്.",
          },
          {
            question: "SERIALIZABLE ഉപയോഗിക്കുന്നുണ്ടോ?",
            ifYes: "Error code 40001 വന്നാൽ retry ചെയ്യാനുള്ള logic ചേർക്കുക.",
            ifNo: "Multi-row locks-ൽ deadlock (40P01) retry ശ്രദ്ധിക്കുക.",
          },
        ],
        howItWorks: [
          "READ UNCOMMITTED Postgres-ൽ READ COMMITTED പോലെ പ്രവർത്തിക്കുന്നു.",
          "READ COMMITTED: ഓരോ statement-നും പുതിയ snapshot.",
          "REPEATABLE READ: മുഴുവൻ transaction-നും ഒറ്റ snapshot (write skew സംഭവിക്കാം).",
          "SERIALIZABLE: write skew തടയും; conflict വന്നാൽ 40001 നൽകും.",
        ],
        wordsToKnow: [
          { term: "Atomicity", plain: "എല്ലാ steps-ഉം ഒരുമിച്ച് വിജയിക്കും അല്ലെങ്കിൽ എല്ലാം റദ്ദാകും." },
          { term: "Dirty read", plain: "Commit ആകാത്ത മാറ്റം കാണുന്നത് (Postgres-ൽ ഉണ്ടാകില്ല)." },
          { term: "Non-repeatable read", plain: "ഒരു transaction-നുള്ളിലെ രണ്ട് SELECT-ന് വ്യത്യസ്ത ഫലം." },
          { term: "Write skew", plain: "രണ്ട് പേർ വ്യത്യസ്ത rows മാറ്റി പൊതുനിയമം തകർക്കുന്നത്." },
          { term: "Error 40001", plain: "സുരക്ഷിതമായി retry ചെയ്യാൻ Postgres നൽകുന്ന code." },
        ],
        whenToUse:
          "ഒന്നിച്ചെഴുതുന്ന എല്ലാ queries-നും transaction ഉപയോഗിക്കുക. High-stakes invariants-ന് SERIALIZABLE അല്ലെങ്കിൽ locks.",
        complexityOrCost: "SERIALIZABLE കൂടുതൽ retries (40001) കൊണ്ടുവരും",
        commonTrap: "REPEATABLE READ write skew തടയും എന്ന് കരുതുന്നത്.",
        edgeCases: [
          "Postgres READ UNCOMMITTED ശരിക്കും READ COMMITTED പോലെ പ്രവർത്തിക്കും (dirty reads ഉണ്ടാകില്ല).",
          "Postgres REPEATABLE READ MVCC snapshots വഴി phantom reads തടയും, പക്ഷേ write skew ഇപ്പോഴും സംഭവിക്കാം.",
          "SERIALIZABLE-ൽ error 40001 (serialization failure) സ്വാഭാവികമാണ് — app സുരക്ഷിതമായി retry ചെയ്യണം.",
          "ഒറ്റ READ COMMITTED transaction-നുള്ളിൽ രണ്ട് SELECT-കൾക്കിടയിൽ മറ്റൊരാൾ commit ചെയ്താൽ non-repeatable read ഉണ്ടാകാം.",
        ],
        interview: {
          howItIsAsked: [
            "ACID-ഉം isolation levels-ഉം?",
            "Postgres default ഏതാണ്?",
            "Write skew എങ്ങനെ തടയും?",
          ],
          qa: [
            {
              question: "Postgres REPEATABLE READ-ൽ write skew തടയാമോ?",
              sampleAnswer: "ഇല്ല. അതിന് SERIALIZABLE + 40001 retry അല്ലെങ്കിൽ explicit locks വേണം.",
            },
            {
              question: "Postgres 40001 error തന്നാൽ app എന്ത് ചെയ്യണം?",
              sampleAnswer:
                "ചെറിയ bounded retry loop-ൽ (backoff + jitter) മുഴുവൻ transaction-ഉം വീണ്ടും ഓടിക്കുക — rollback കഴിഞ്ഞതിനാൽ retry സുരക്ഷിതമാണ്.",
            },
          ],
        },
        fadedCode: {
          title: "40001 retry — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "Postgres SERIALIZABLE conflict-ന് ഏത് error code catch ചെയ്യണം?",
          codeBefore: `try {
  await runSerializableTx();
} catch (err) {
  if (err.code === `,
          codeAfter: `) {
    return retry();
  }
  throw err;
}`,
          options: [
            {
              label: `"404"`,
              isCorrect: false,
              feedback: "404 എന്നത് HTTP status code ആണ്, Postgres SQLSTATE error code അല്ല.",
            },
            {
              label: `"40001"`,
              isCorrect: true,
              feedback:
                "40001 എന്നാൽ serialization_failure — പുതിയ snapshot-ൽ transaction സുരക്ഷിതമായി retry ചെയ്യാമെന്ന് Postgres ഉറപ്പാക്കുന്നു.",
            },
            {
              label: `"23505"`,
              isCorrect: false,
              feedback:
                "23505 എന്നാൽ unique_violation — അതേ insert വീണ്ടും ഓടിച്ചാലും വീണ്ടും പരാജയപ്പെടും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "രണ്ട് on-call ഡോക്ടർമാർ ഒരുമിച്ച് leave എടുത്ത് duty 0 ആകുന്നു (REPEATABLE READ).",
            choices: [
              "Write skew (use SERIALIZABLE or lock)",
              "Dirty read",
              "Missing B-tree index",
            ],
            answer: "Write skew (use SERIALIZABLE or lock)",
            why: "വ്യത്യസ്ത rows മാറ്റിയത് കൊണ്ട് REPEATABLE READ പിടിച്ചില്ല.",
          },
          {
            scenario: "ഒരു READ COMMITTED transaction-ൽ രണ്ട് SELECT-ന് വ്യത്യസ്ത തുക.",
            choices: ["Deadlock", "Non-repeatable read", "Dirty read"],
            answer: "Non-repeatable read",
            why: "ഓരോ statement-നും പുതിയ snapshot എടുക്കുന്നതാണ് കാരണം.",
          },
        ],
        quiz: {
          question: "Postgres-ന്റെ default isolation level ഏതാണ്?",
          options: [
            {
              label: "READ UNCOMMITTED",
              isCorrect: false,
              feedback: "Postgres ഇത് READ COMMITTED പോലെയേ നടത്തൂ.",
            },
            {
              label: "READ COMMITTED",
              isCorrect: true,
              feedback:
                "READ COMMITTED-ൽ ഓരോ SQL statement-ഉം അത് തുടങ്ങുന്നതിന് തൊട്ടുമുൻപ് commit ആയ ഡാറ്റ കാണുന്നു — ഇതാണ് Postgres default.",
            },
            { label: "SERIALIZABLE", isCorrect: false, feedback: "SERIALIZABLE പ്രത്യേകം നൽകണം." },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Two doctors leave on-call (min 1 required)",
    goal: "Watch write skew sneak past REPEATABLE READ while SERIALIZABLE catches it.",
    leftLabel: "REPEATABLE READ",
    rightLabel: "SERIALIZABLE",
    steps: [
      {
        badge: "1 · Snapshot",
        caption: "Both doctors read count(active) = 2 from the exact same snapshot.",
        left: {
          title: "Both see 2 active",
          detail: "Checks pass independently",
          metric: "A & B plan to clock out",
          progress: 33,
          tone: "warn",
        },
        right: {
          title: "Tracks read/write conflicts",
          detail: "Monitors shared invariant",
          metric: "A & B read set recorded",
          progress: 33,
          tone: "primary",
        },
        predict: {
          prompt:
            "Doctor A updates row A and Doctor B updates row B. Which level prevents BOTH from committing?",
          options: [
            {
              label: "SERIALIZABLE",
              isCorrect: true,
              feedback:
                "Yes! SERIALIZABLE aborts one doctor with error 40001 so at least 1 stays on duty.",
            },
            {
              label: "REPEATABLE READ",
              isCorrect: false,
              feedback:
                "Because they touched different rows, REPEATABLE READ lets both commit (write skew!).",
            },
          ],
        },
      },
      {
        badge: "2 · Update rows",
        caption: "Doctor A sets row A inactive; Doctor B sets row B inactive (disjoint rows).",
        left: {
          title: "Zero row-level conflict",
          detail: "Both touched different IDs",
          metric: "Both allowed to proceed",
          progress: 72,
          tone: "warn",
        },
        right: {
          title: "Conflict graph detects cycle",
          detail: "Disjoint rows still violate rule",
          metric: "Marks B to abort (40001)",
          progress: 72,
          tone: "primary",
        },
      },
      {
        badge: "3 · Commit",
        caption:
          "REPEATABLE READ leaves 0 doctors on duty. SERIALIZABLE rejects the second commit (40001).",
        left: {
          title: "0 doctors on duty!",
          detail: "Silent write skew bug",
          metric: "Invariant broken",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "1 doctor stays on duty",
          detail: "B gets 40001 & retries cleanly",
          metric: "Invariant preserved",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const NORMALIZATION_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "normalization-vs-denormalization",
  title: "Normalization vs denormalization",
  category: "Type: Database schema design trade-off",
  oneLiner:
    "Normalization stores each fact in exactly one table so updates never drift out of sync. Denormalization copies selected hot data to speed up heavy reads — at the cost of keeping copies synced.",
  analogy:
    "Normalized data is keeping your phone number in one contact card so updating it updates every group chat. Denormalized data is printing it on 50 flyers — instant to glance at, annoying to update later.",
  whenToUse:
    "USE normalization by default (single source of truth, clean writes, smaller tables). USE targeted denormalization ONLY for measured hot read paths OR intentional historical snapshots (like saving order unit_price at purchase time). DO NOT cram relational entities into unbounded JSON arrays.",
  complexityOrCost: "Normalized: safe writes, JOINs on reads · Denormalized: fast reads, sync risk",
  commonTrap:
    "Denormalizing prematurely before measuring a single slow query — or copying mutable fields without a plan to update stale copies.",
  guide: {
    whatIsIt:
      "Normalization splits tables so you never repeat the same mutable fact (like a user's email inside 10,000 orders). Denormalization intentionally duplicates fields (or caches aggregates like likes_count) to skip expensive JOINs or COUNTs on hot reads.",
    whyItMatters:
      "Bad normalization creates update anomalies where one screen shows a user's new name and another shows the old one. Bad over-normalization slows high-QPS feeds if every page runs 8 heavy JOINs.",
    thinkFirst: [
      {
        question: "Is this an immutable historical fact (like price paid on an invoice)?",
        ifYes:
          "Copy it intentionally into order_items — future product price changes MUST NOT rewrite past invoices!",
        ifNo: "Keep one source of truth (normalized foreign key) until real read latency proves a need.",
      },
      {
        question: "Did EXPLAIN show a hot read bottleneck from joining/counting millions of rows?",
        ifYes:
          "Add a targeted denormalized column/counter or materialized view with a clear sync rule.",
        ifNo: "Stay normalized — Postgres JOINs on indexed IDs are very fast.",
      },
    ],
    howItWorks: [
      "Start in 3NF: one table per entity, foreign keys connect them, zero repeated mutable columns.",
      "Preserve historical snapshots explicitly (unit_price, shipping_address on completed orders).",
      "Measure real slow queries before duplicating any mutable field.",
      "When denormalizing, update copies atomically in the same transaction (or via async worker/CDC).",
    ],
    wordsToKnow: [
      {
        term: "Update anomaly",
        plain: "Bug where changing a fact in one place leaves stale copies elsewhere.",
      },
      {
        term: "3NF (Third Normal Form)",
        plain: "Practical sweet spot: every column depends solely on the row's key.",
      },
      {
        term: "Snapshot column",
        plain: "Intentional copy freezing past truth (e.g., price paid on purchase day).",
      },
      {
        term: "Materialized view",
        plain: "Saved precomputed query result you refresh periodically.",
      },
    ],
    realWorldUse:
      "Saving unit_price_cents on order_items, storing cached like_count on posts, and keeping user profile fields normalized in users.",
    edgeCases: [
      "Forgetting to snapshot historical invoice prices causes past receipts to change when catalog prices rise.",
      "Update anomalies when denormalized copies drift out of sync after partial failures.",
      "Cramming unbounded relational lists into JSON/array columns breaks indexing, foreign keys, and atomic updates.",
    ],
    codeExample: {
      language: "sql",
      title: "Normalized foreign key + intentional price snapshot on order_items",
      code: `CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  product_id BIGINT NOT NULL REFERENCES products(id),
  qty INT NOT NULL,
  -- Intentional snapshot: catalog edits must NOT change past receipts
  unit_price_cents INT NOT NULL
);`,
    },
    fadedCode: {
      title: "Historical receipt safety — fill the missing column",
      prompt:
        "When a product's price doubles next month, past orders must still show what the buyer paid. Which column belongs on order_items?",
      codeBefore: `CREATE TABLE order_items (
  order_id BIGINT REFERENCES orders(id),
  product_id BIGINT REFERENCES products(id),
  `,
      codeAfter: `
);`,
      options: [
        {
          label: "current_catalog_url TEXT",
          isCorrect: false,
          feedback: "A link does not freeze the exact dollar amount charged.",
        },
        {
          label: "all_reviews JSONB",
          isCorrect: false,
          feedback:
            "Unbounded reviews belong in their own normalized table, not copied onto order_items.",
        },
        {
          label: "unit_price_cents INT NOT NULL",
          isCorrect: true,
          feedback: "Freezing unit_price_cents at checkout protects historical accuracy.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A user changes their company name; one invoice page updates and another still shows the old name.",
        choices: ["Lock timeout", "Stack overflow", "Update anomaly (stale denormalized copy)"],
        answer: "Update anomaly (stale denormalized copy)",
        why: "The same mutable field lived in multiple tables without staying synced.",
      },
      {
        scenario: "Saving the buyer's shipping address on an order placed 2 years ago.",
        choices: ["Intentional historical snapshot", "Accidental bug", "Must use JOIN only"],
        answer: "Intentional historical snapshot",
        why: "Past shipped orders should never rewrite themselves when a user moves house.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Normalization vs denormalization — when do you pick each?",
        "What is an update anomaly?",
      ],
      qa: [
        {
          question: "Should a new Postgres schema start normalized or denormalized?",
          sampleAnswer:
            "Start normalized (usually 3NF) for one clean source of truth and safe writes. Only denormalize measured hot read paths — plus intentional historical snapshots like order unit price.",
        },
        {
          question:
            "If you do denormalize a counter like likes_count, how do you keep it accurate?",
          sampleAnswer:
            "Update it atomically inside the same DB transaction as the insert/delete (or use an idempotent async worker / CDC consumer), and schedule a lightweight reconciliation job to catch any drift.",
        },
      ],
    },
    quiz: {
      question: "When is copying a field into a second table genuinely good design from Day 1?",
      options: [
        {
          label: "Copying every column everywhere just in case",
          isCorrect: false,
          feedback: "That guarantees stale data bugs and bloated storage.",
        },
        {
          label: "Embedding unbounded child tables inside a single JSON array column",
          isCorrect: false,
          feedback: "Unbounded JSON arrays break foreign keys, indexes, and atomic row updates.",
        },
        {
          label: "Historical snapshots (like unit_price paid at checkout)",
          isCorrect: true,
          feedback: "Yes! Future catalog changes must never rewrite past invoices.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database schema design trade-off",
        oneLiner:
          "Normalization ഓരോ വിവരവും ഒരിടത്ത് മാത്രം സൂക്ഷിച്ച് ഡാറ്റ തെറ്റാതെ നോക്കുന്നു. Denormalization വായന വേഗമാക്കാൻ ആവശ്യമായവ മാത്രം പകർത്തുന്നു.",
        whatIsIt:
          "ഒരേ mutable data പല tables-ൽ എഴുതാതിരിക്കുന്നതാണ് normalization. Hot reads-ന് JOIN കുറയ്ക്കാൻ തിരഞ്ഞെടുത്ത data copy ചെയ്യുന്നതാണ് denormalization.",
        whyItMatters:
          "അനാവശ്യ copy കാരണം ഒരിടത്ത് പുതിയ പേരും മറ്റൊരിടത്ത് പഴയ പേരും കാണാം (update anomaly).",
        analogy:
          "Normalization ഒരു contact card-ൽ നമ്പർ മാറ്റുന്നതാണ്. Denormalization 50 നോട്ടീസിൽ അച്ചടിച്ച് വെക്കുന്നതാണ്.",
        realWorldUse:
          "order_items-ൽ വാങ്ങിയ ദിവസത്തെ unit_price_cents സൂക്ഷിക്കാനും, posts-ൽ cached like_count വെക്കാനും, user profile വിവരങ്ങൾ users table-ൽ normalized ആയി നിർത്താനും ഇത് ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "ഇത് പഴയ ചരിത്ര വിവരമാണോ (invoice-ലെ വില പോലെ)?",
            ifYes: "order_items-ൽ copy ആയി സൂക്ഷിക്കുക.",
            ifNo: "ആദ്യം normalized ആയി വെക്കുക.",
          },
          {
            question: "EXPLAIN-ൽ JOIN slow ആണെന്ന് തെളിഞ്ഞോ?",
            ifYes: "Sync rule സഹിതം denormalize ചെയ്യുക.",
            ifNo: "Indexed JOIN Postgres-ൽ വളരെ വേഗതയുള്ളതാണ്.",
          },
        ],
        howItWorks: [
          "3NF-ൽ തുടങ്ങുക.",
          "Historical snapshots പ്രത്യേകം സൂക്ഷിക്കുക.",
          "Slow queries അളക്കുക.",
          "Denormalize ചെയ്താൽ sync rule വെക്കുക.",
        ],
        wordsToKnow: [
          { term: "Update anomaly", plain: "ഒരിടത്ത് മാറ്റിയപ്പോൾ മറ്റൊരിടത്ത് പഴയ ഡാറ്റ കിടക്കുന്നത്." },
          { term: "3NF", plain: "ഓരോ വിവരവും ഒരിടത്ത് മാത്രം വെക്കുന്ന നല്ല schema രീതി." },
          { term: "Snapshot column", plain: "വാങ്ങിയ ദിവസത്തെ വില പോലുള്ള മാറ്റാത്ത copy." },
          { term: "Materialized view", plain: "മുൻകൂട്ടി കണക്കാക്കി സൂക്ഷിച്ച query ഫലം." },
        ],
        whenToUse:
          "Default ആയി normalization (ഒരൊറ്റ സത്യസന്ധമായ source) ഉപയോഗിക്കുക. അളന്ന hot reads-നും historical snapshots-നും മാത്രം denormalization ഉപയോഗിക്കുക — അളക്കാതെ എല്ലാം പലയിടത്ത് copy ചെയ്യരുത്.",
        complexityOrCost: "Normalized: സുരക്ഷിത writes · Denormalized: വേഗമുള്ള reads",
        commonTrap: "അളക്കാതെ മുൻകൂട്ടി denormalize ചെയ്യുന്നത്.",
        edgeCases: ["Invoice price snapshot മറക്കുന്നത്.", "Stale copies.", "Unbounded JSON arrays."],
        interview: {
          howItIsAsked: ["Normalization vs denormalization?", "Update anomaly എന്നാൽ എന്ത്?"],
          qa: [
            {
              question: "പുതിയ schema എങ്ങനെ തുടങ്ങും?",
              sampleAnswer: "3NF normalized ആയി തുടങ്ങുക; അളന്ന slow reads-ന് മാത്രം denormalize ചെയ്യുക.",
            },
            {
              question: "likes_count പോലൊരു denormalized counter എങ്ങനെ കൃത്യമായി സൂക്ഷിക്കും?",
              sampleAnswer:
                "Insert/delete നടക്കുന്ന അതേ DB transaction-നുള്ളിൽ തന്നെ counter update ചെയ്യുക (അല്ലെങ്കിൽ idempotent async worker + periodic reconciliation job).",
            },
          ],
        },
        fadedCode: {
          title: "Historical receipt — വിട്ട column തിരഞ്ഞെടുക്കുക",
          prompt: "പഴയ order വില മാറാതിരിക്കാൻ ഏത് column വേണം?",
          codeBefore: `CREATE TABLE order_items (
  order_id BIGINT REFERENCES orders(id),
  product_id BIGINT REFERENCES products(id),
  `,
          codeAfter: `
);`,
          options: [
            {
              label: "unit_price_cents INT NOT NULL",
              isCorrect: true,
              feedback:
                "വാങ്ങുന്ന സമയത്തെ വില unit_price_cents ആയി copy ചെയ്താൽ ഭാവിയിൽ catalog വില മാറിയാലും പഴയ രസീത് സുരക്ഷിതമായിരിക്കും.",
            },
            {
              label: "current_catalog_url TEXT",
              isCorrect: false,
              feedback: "ഒരു URL link മാത്രം വെച്ചാൽ വാങ്ങിയ സമയത്തെ കൃത്യമായ തുക സൂക്ഷിക്കാൻ കഴിയില്ല.",
            },
            {
              label: "all_reviews JSONB",
              isCorrect: false,
              feedback: "പരിധിയില്ലാത്ത reviews JSON-ൽ കുത്തിനിറയ്ക്കാതെ സ്വന്തം table-ൽ വെക്കുന്നതാണ് നല്ലത്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "കമ്പനി പേര് മാറ്റിയപ്പോൾ ഒരു page-ൽ പുതിയതും മറ്റൊന്നിൽ പഴയതും.",
            choices: ["Stack overflow", "Update anomaly (stale denormalized copy)", "Lock timeout"],
            answer: "Update anomaly (stale denormalized copy)",
            why: "ഒരേ data പലയിടത്ത് sync ഇല്ലാതെ കിടന്നു.",
          },
          {
            scenario: "2 വർഷം മുൻപത്തെ order-ന്റെ shipping address.",
            choices: ["Accidental bug", "Must use JOIN only", "Intentional historical snapshot"],
            answer: "Intentional historical snapshot",
            why: "പഴയ order മാറരുത്.",
          },
        ],
        quiz: {
          question: "ആദ്യ ദിവസം തന്നെ copy ചെയ്യുന്നത് നല്ലതാകുന്നത് എപ്പോൾ?",
          options: [
            {
              label: "വാങ്ങിയ ദിവസത്തെ വില പോലുള്ള historical snapshots",
              isCorrect: true,
              feedback:
                "ഭാവിയിലെ catalog മാറ്റങ്ങൾ പഴയ invoices മാറ്റാതിരിക്കാൻ historical snapshot ആദ്യമേ copy ചെയ്യുന്നത് മികച്ച design ആണ്.",
            },
            {
              label: "എല്ലാ columns-ഉം എല്ലായിടത്തും copy ചെയ്യൽ",
              isCorrect: false,
              feedback: "അത് update anomalies ഉണ്ടാക്കുകയും storage പാഴാക്കുകയും ചെയ്യും.",
            },
            {
              label: "പരിധിയില്ലാത്ത child rows ഒരു JSON array-ൽ ഇടൽ",
              isCorrect: false,
              feedback:
                "Unbounded JSON arrays indexing, foreign keys, atomic updates എന്നിവ തകർക്കും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "User updates email across 10,000 orders",
    goal: "Compare clean normalized updates vs duplicated denormalized copies.",
    leftLabel: "Normalized (FK)",
    rightLabel: "Denormalized (copied)",
    steps: [
      {
        badge: "1 · Write",
        caption: "Changing the user's email updates 1 row vs 10,000 order rows.",
        left: {
          title: "Update 1 row in users",
          detail: "Zero drift possible",
          metric: "1 write · consistent",
          progress: 25,
          tone: "ok",
        },
        right: {
          title: "Update 10,000 rows",
          detail: "Risk partial stale copy",
          metric: "Heavy write + sync logic",
          progress: 70,
          tone: "warn",
        },
        predict: {
          prompt:
            "Which schema makes reading 100 feed posts with author names faster with zero JOIN?",
          options: [
            {
              label: "Normalized FK",
              isCorrect: false,
              feedback: "Normalized requires joining users (still fast with indexes, though).",
            },
            {
              label: "Denormalized copy",
              isCorrect: true,
              feedback: "Yes! Denormalization trades write sync work for zero-join read speed.",
            },
          ],
        },
      },
      {
        badge: "2 · Partial failure",
        caption: "If the background sync stops halfway, copied names disagree across pages.",
        left: {
          title: "Single source of truth",
          detail: "No stale copies exist",
          metric: "Always accurate",
          progress: 65,
          tone: "ok",
        },
        right: {
          title: "Update anomaly risk",
          detail: "Old name lingers on 4,000 rows",
          metric: "Needs repair/backfill",
          progress: 88,
          tone: "bad",
        },
      },
      {
        badge: "3 · Read",
        caption:
          "Denormalized skips the join; normalized joins on indexed PK (usually fast enough!).",
        left: {
          title: "Indexed PK join",
          detail: "Safe starting default",
          metric: "Start here (3NF)",
          progress: 100,
          tone: "primary",
        },
        right: {
          title: "Single table read",
          detail: "Measure before copying",
          metric: "Hot read optimization",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

// Moved & upgraded from apps/web/src/content/visual-lessons.ts (pilot lesson)
const ROW_LOCKING_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "row-locking-deadlocks-and-concurrency-control-select-for-update-optimistic-vs-pessimistic-locking",
  title: "Row locking (SELECT ... FOR UPDATE)",
  category: "Type: Database safety tool (prevents double writes)",
  oneLiner:
    "Row locking is a safety lock inside Postgres that makes two simultaneous requests take turns on the same row so they never overwrite or oversell data.",
  analogy:
    "Two cashiers updating the last item on a paper sheet: handing over one pen means the first cashier finishes crossing out '1 -> 0' before the second cashier even reads it.",
  whenToUse:
    "USE pessimistic locking (SELECT ... FOR UPDATE) or conditional UPDATE ... WHERE stock > 0 under high contention (flash sales, wallets, coupons). USE optimistic locking (version column) when conflicts are rare. DO NOT hold a row lock while calling slow external payment/email APIs.",
  complexityOrCost: "Brief wait on hot rows · guarantees accurate data",
  commonTrap:
    "Transaction A locks row 1 then row 2 while Transaction B locks row 2 then row 1 — they wait on each other forever (a deadlock). Always lock rows in ascending ID order.",
  guide: {
    whatIsIt:
      "A 'race condition' happens when two requests read the same old value at the same millisecond and both save an update based on stale data. SELECT ... FOR UPDATE tells Postgres: lock this row for my transaction until I commit or roll back.",
    whyItMatters:
      "Wrapping queries inside BEGIN ... COMMIT alone does NOT stop two requests from both reading stock = 1 at the same time. Without a lock, two customers can buy the last 1 shoe.",
    thinkFirst: [
      {
        question: "Do conflicts happen often on this row (flash sale on 1 item, busy wallet)?",
        ifYes:
          "Use pessimistic locking (SELECT ... FOR UPDATE) or an atomic UPDATE ... WHERE stock > 0.",
        ifNo: "Use optimistic locking (version column + check 0 rows affected) so readers never block.",
      },
      {
        question: "Are you locking more than one row inside the same transaction?",
        ifYes: "Always lock rows in one fixed order (such as ascending id) to prevent deadlocks.",
        ifNo: "Locking a single row cannot deadlock with itself — still keep the transaction short.",
      },
      {
        question: "Are workers pulling background jobs from a Postgres queue table?",
        ifYes:
          "Use FOR UPDATE SKIP LOCKED so workers claim distinct jobs without blocking each other.",
        ifNo: "Normal FOR UPDATE waits for the holder to commit.",
      },
    ],
    howItWorks: [
      "Request A starts a transaction and runs SELECT ... FOR UPDATE on the item row.",
      "Postgres puts a temporary lock on that row owned by Request A.",
      "Request B arrives at the same moment and tries the same SELECT ... FOR UPDATE — Postgres pauses B cleanly.",
      "Request A checks stock (1), subtracts 1, updates stock = 0, and COMMITs — releasing the lock.",
      "Request B now wakes up, reads the fresh stock = 0, and safely returns 'Out of stock'.",
    ],
    wordsToKnow: [
      {
        term: "Transaction",
        plain: "A group of SQL steps that all succeed together or all undo together.",
      },
      {
        term: "Race condition",
        plain: "Two requests run at the same moment and accidentally overwrite each other.",
      },
      {
        term: "Pessimistic lock",
        plain: "Lock the row first (FOR UPDATE) assuming conflict is likely.",
      },
      { term: "Optimistic lock", plain: "Update WHERE version = old; retry if 0 rows updated." },
      {
        term: "SKIP LOCKED",
        plain: "Queue trick: skip busy rows and grab the next free job immediately.",
      },
      {
        term: "Deadlock",
        plain: "Two requests each hold a lock the other wants, so both wait forever.",
      },
    ],
    realWorldUse:
      "Ticket booking seats, flash-sale inventory checkout, wallet balance transfers, Postgres job queues (SKIP LOCKED), and enforcing one active study timer per user.",
    edgeCases: [
      "Deadlock from opposite lock order — always lock rows in ascending ID order.",
      "Never call slow external HTTP APIs (Stripe/email) while holding a DB row lock.",
      "FOR UPDATE cannot lock a row that does not exist yet — use a UNIQUE constraint for concurrent inserts.",
      "Optimistic locking requires checking rowCount === 0 to detect a lost race.",
    ],
    codeExample: {
      language: "sql",
      title: "Safe last-item checkout (plus atomic alternative)",
      code: `BEGIN;
SELECT stock FROM products WHERE id = $1 FOR UPDATE;
UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0;
COMMIT;

-- Often even cleaner (single round trip):
UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock;`,
    },
    fadedCode: {
      title: "Optimistic concurrency check — fill the missing WHERE clause",
      prompt: "Prevent silently overwriting another editor's update without holding a row lock:",
      codeBefore: `UPDATE docs
SET content = $1, version = version + 1
WHERE id = $2 `,
      codeAfter: `;
-- Check rowCount === 0 -> return 409 Conflict`,
      options: [
        {
          label: "LIMIT 1",
          isCorrect: false,
          feedback: "Postgres UPDATE does not even support LIMIT 1 and does not check staleness.",
        },
        {
          label: "AND version = $3",
          isCorrect: true,
          feedback:
            "If someone else already bumped version, 0 rows update so you cleanly detect the conflict.",
        },
        {
          label: "OR version > 0",
          isCorrect: false,
          feedback: "OR matches every version, silently overwriting the other user's changes!",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "10 background workers claim pending jobs from one Postgres table without stepping on each other.",
        choices: ["FOR UPDATE SKIP LOCKED", "Plain SELECT", "Table lock"],
        answer: "FOR UPDATE SKIP LOCKED",
        why: "SKIP LOCKED lets each worker skip claimed rows and grab the next free job instantly.",
      },
      {
        scenario:
          "Two users edit the same blog post rarely; you want zero read blocking and a 409 conflict warning if both save.",
        choices: [
          "Table-level SHARE lock on reads",
          "Optimistic locking (version column)",
          "Pessimistic FOR UPDATE lock held while editing",
        ],
        answer: "Optimistic locking (version column)",
        why: "Low contention favors optimistic version checks without holding locks while humans type.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How do you prevent overselling the last item in stock?",
        "Pessimistic locking (FOR UPDATE) vs optimistic locking (version column)?",
        "What causes a database deadlock and how do you stop it?",
      ],
      qa: [
        {
          question: "When would you pick pessimistic locking vs optimistic locking?",
          sampleAnswer:
            "Pessimistic locking (SELECT ... FOR UPDATE) is best when conflicts happen often (like a flash sale on 1 item). Optimistic locking (UPDATE ... WHERE version = $old) is better when conflicts are rare and you want zero blocking during reads.",
        },
        {
          question: "How do you prevent deadlocks in production?",
          sampleAnswer:
            "Acquire locks on multiple rows in a consistent order (sorted by primary key id), keep transactions short without external API calls, and add safe retry logic for Postgres deadlock error 40P01.",
        },
      ],
    },
    quiz: {
      question:
        "Two buyers click 'Buy' at the exact same moment for the last 1 shoe. Request A uses BEGIN + plain SELECT (no FOR UPDATE). What can happen?",
      options: [
        {
          label: "Request A is deleted",
          isCorrect: false,
          feedback:
            "Nothing gets deleted — the bug is that both updates succeed and you charge two people for 1 shoe.",
        },
        {
          label: "Both see stock = 1 and both orders succeed (oversold!)",
          isCorrect: true,
          feedback:
            "Normal reads never block each other in Postgres. You need FOR UPDATE (or an atomic WHERE stock > 0 update).",
        },
        {
          label: "Postgres automatically stops Request B because of BEGIN",
          isCorrect: false,
          feedback:
            "BEGIN groups queries, but a plain SELECT does not lock the row against another reader.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database safety tool (ഇരട്ട writes തടയുന്നു)",
        oneLiner:
          "രണ്ട് requests ഒരേ സമയം ഒരേ row മാറ്റാതിരിക്കാൻ Postgres നൽകുന്ന സുരക്ഷാ പൂട്ടാണ് row locking.",
        whatIsIt:
          "BEGIN ... COMMIT മാത്രം വെച്ചാൽ രണ്ട് പേർക്കും ഒരേ സമയം stock = 1 എന്ന് കാണാം. SELECT ... FOR UPDATE commit തീരും വരെ ആ row പൂട്ടി വെക്കും.",
        whyItMatters: "Lock ഇല്ലെങ്കിൽ അവസാനത്തെ 1 ഷൂ രണ്ടു പേർക്ക് വിറ്റ് പോകും.",
        analogy:
          "രണ്ട് cashier-മാർ ഒരു പേപ്പറിലെ അവസാന ഇനം മാറ്റുമ്പോൾ ഒറ്റ പേന കൈമാറി ഊഴമനുസരിച്ച് എഴുതുന്നതുപോലെയാണ്.",
        realWorldUse:
          "Ticket booking seats, flash-sale inventory checkout, wallet balance transfers, Postgres job queues (SKIP LOCKED), SkillForge-ലെ active study timer പോലുള്ളവയിൽ row locking ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "ഈ row-ൽ conflicts ഇടയ്ക്കിടെ ഉണ്ടാകുമോ (flash sale / wallet)?",
            ifYes: "Pessimistic locking (FOR UPDATE) അല്ലെങ്കിൽ atomic UPDATE ... WHERE stock > 0.",
            ifNo: "Optimistic locking (version column).",
          },
          {
            question: "ഒന്നിലധികം rows lock ചെയ്യുന്നുണ്ടോ?",
            ifYes: "Deadlock തടയാൻ എപ്പോഴും ascending ID ക്രമത്തിൽ lock എടുക്കുക.",
            ifNo: "ചെറിയ transaction ആക്കി സൂക്ഷിക്കുക.",
          },
          {
            question: "Job queue workers jobs എടുക്കുകയാണോ?",
            ifYes: "FOR UPDATE SKIP LOCKED ഉപയോഗിക്കുക.",
            ifNo: "സാധാരണ FOR UPDATE മതി.",
          },
        ],
        howItWorks: [
          "Request A transaction തുടങ്ങി item row-ൽ SELECT ... FOR UPDATE ഓടിക്കുന്നു.",
          "Postgres ആ row-ൽ Request A-യ്ക്ക് സ്വന്തമായി താൽക്കാലിക lock ഇടുന്നു.",
          "അതേ സമയം Request B എത്തുമ്പോൾ Postgres B-നെ സുരക്ഷിതമായി നിർത്തി കാത്തുനിർത്തുന്നു.",
          "A stock (1) പരിശോധിച്ച് 0 ആക്കി COMMIT ചെയ്യുന്നതോടെ lock തുറക്കുന്നു.",
          "B ഉണർന്ന് പുതിയ stock = 0 കണ്ട് സുരക്ഷിതമായി Out of stock നൽകുന്നു.",
        ],
        wordsToKnow: [
          { term: "Transaction", plain: "ഒന്നിച്ചു വിജയിക്കുന്ന അല്ലെങ്കിൽ റദ്ദാകുന്ന SQL കൂട്ടം." },
          { term: "Race condition", plain: "ഒരേ സമയം ഓടി പരസ്പരം ഡാറ്റ തെറ്റിക്കുന്നത്." },
          { term: "Pessimistic lock", plain: "ആദ്യം തന്നെ FOR UPDATE വെച്ച് lock ചെയ്യുന്നത്." },
          { term: "Optimistic lock", plain: "version column വെച്ച് update ചെയ്യുന്നത്." },
          { term: "SKIP LOCKED", plain: "Lock ചെയ്ത job skip ചെയ്ത് അടുത്തത് എടുക്കുന്ന രീതി." },
          { term: "Deadlock", plain: "രണ്ട് പേർ പരസ്പരം lock കാത്തുനിൽക്കുന്ന കുരുക്ക്." },
        ],
        whenToUse:
          "Flash sales, wallets, inventory എന്നിവയ്ക്ക് FOR UPDATE. അപൂർവ്വം conflicts-ന് optimistic locking.",
        complexityOrCost: "ചെറിയ wait · കൃത്യമായ ഡാറ്റ ഉറപ്പ്",
        commonTrap: "വിപരീത ക്രമത്തിൽ locks എടുത്ത് deadlock ഉണ്ടാക്കുന്നത്.",
        edgeCases: [
          "വിപരീത ക്രമത്തിൽ locks എടുത്താൽ deadlock — എപ്പോഴും ascending ID ക്രമത്തിൽ lock ചെയ്യുക.",
          "Row lock പിടിച്ചു കൊണ്ട് slow external HTTP API (Stripe/email) ഒരിക്കലും വിളിക്കരുത്.",
          "ഇല്ലാത്ത row FOR UPDATE വെച്ച് lock ചെയ്യാൻ പറ്റില്ല — concurrent inserts-ന് UNIQUE constraint വേണം.",
          "Optimistic locking-ൽ race നഷ്ടപ്പെട്ടോ എന്ന് അറിയാൻ rowCount === 0 പരിശോധിക്കണം.",
        ],
        interview: {
          howItIsAsked: [
            "Overselling എങ്ങനെ തടയും?",
            "Pessimistic vs optimistic locking?",
            "Deadlock എങ്ങനെ തടയും?",
          ],
          qa: [
            {
              question: "Pessimistic vs optimistic എപ്പോൾ?",
              sampleAnswer: "Conflicts കൂടുതലെങ്കിൽ FOR UPDATE; കുറവാണെങ്കിൽ version column.",
            },
            {
              question: "Production-ൽ deadlocks എങ്ങനെ തടയാം?",
              sampleAnswer:
                "എല്ലാ transaction-ലും rows ഒരേ ക്രമത്തിൽ (ascending primary key id) lock ചെയ്യുക, external API calls transaction-ന് പുറത്തു വെക്കുക, 40P01 deadlock error-ന് safe retry ചേർക്കുക.",
            },
          ],
        },
        fadedCode: {
          title: "Optimistic locking — വിട്ട WHERE ചേർക്കുക",
          prompt: "മറ്റൊരാളുടെ update മായാതിരിക്കാൻ ഏത് condition വേണം?",
          codeBefore: `UPDATE docs
SET content = $1, version = version + 1
WHERE id = $2 `,
          codeAfter: `;
-- Check rowCount === 0 -> return 409 Conflict`,
          options: [
            {
              label: "OR version > 0",
              isCorrect: false,
              feedback: "OR എല്ലാ versions-ഉം match ആക്കും — മറ്റൊരാളുടെ മാറ്റം അറിയാതെ മായ്ക്കും.",
            },
            {
              label: "LIMIT 1",
              isCorrect: false,
              feedback: "Postgres UPDATE-ൽ LIMIT 1 പറ്റില്ല; അത് version staleness പരിശോധിക്കുകയുമില്ല.",
            },
            {
              label: "AND version = $3",
              isCorrect: true,
              feedback:
                "മറ്റൊരാൾ ഇതിനകം version കൂട്ടിയിട്ടുണ്ടെങ്കിൽ 0 rows update ആകും; അതുവഴി 409 conflict സുരക്ഷിതമായി തിരിച്ചറിയാം.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "10 workers ഒരു Postgres queue table-ൽ നിന്ന് jobs എടുക്കുന്നു.",
            choices: ["Plain SELECT", "Table lock", "FOR UPDATE SKIP LOCKED"],
            answer: "FOR UPDATE SKIP LOCKED",
            why: "പരസ്പരം തടയാതെ വേറെ job എടുക്കാൻ SKIP LOCKED സഹായിക്കും.",
          },
          {
            scenario: "അപൂർവ്വമായി മാത്രം രണ്ടുപേർ ഒരേ blog post edit ചെയ്യുന്നു.",
            choices: [
              "Optimistic locking (version column)",
              "Pessimistic FOR UPDATE lock held while editing",
              "Table-level SHARE lock on reads",
            ],
            answer: "Optimistic locking (version column)",
            why: "Low contention-ന് lock ഇല്ലാതെ version check മതി.",
          },
        ],
        quiz: {
          question: "BEGIN + plain SELECT മാത്രം ഉപയോഗിച്ചാൽ അവസാനത്തെ 1 ഷൂവിന് എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "BEGIN തനിയെ B-നെ നിർത്തും",
              isCorrect: false,
              feedback: "Plain SELECT lock ചെയ്യില്ല.",
            },
            {
              label: "Request A delete ആകും",
              isCorrect: false,
              feedback: "Delete ആകില്ല, രണ്ടുതവണ വിൽക്കും.",
            },
            {
              label: "രണ്ടുപേർക്കും stock = 1 കണ്ട് oversold ആകും",
              isCorrect: true,
              feedback:
                "Postgres-ൽ സാധാരണ SELECT reads പരസ്പരം തടയില്ല — അതിനാൽ FOR UPDATE അല്ലെങ്കിൽ atomic WHERE stock > 0 വേണം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Two checkouts for the last 1 item",
    goal: "Watch what happens with no lock vs SELECT ... FOR UPDATE inside a transaction.",
    leftLabel: "No lock (race)",
    rightLabel: "FOR UPDATE lock",
    steps: [
      {
        badge: "Read",
        caption: "Both requests arrive at the same millisecond and read stock = 1.",
        left: {
          title: "A & B read stock = 1",
          detail: "Nothing stops both proceeding",
          metric: "2 readers in parallel",
          progress: 35,
          tone: "warn",
        },
        right: {
          title: "A locks row; B waits",
          detail: "Row lock blocks B until commit",
          metric: "1 active writer",
          progress: 35,
          tone: "primary",
        },
        predict: {
          prompt:
            "With NO lock, both requests check stock === 1 and run UPDATE stock = stock - 1. What happens?",
          options: [
            {
              label: "Both orders succeed (oversold!)",
              isCorrect: true,
              feedback: "Yes! Plain SELECT inside BEGIN does not block another concurrent reader.",
            },
            {
              label: "Postgres automatically rejects Request B",
              isCorrect: false,
              feedback: "Not without FOR UPDATE, SERIALIZABLE, or an atomic WHERE stock > 0 check.",
            },
          ],
        },
      },
      {
        badge: "Write",
        caption:
          "Without a lock, both decrement stock. With FOR UPDATE, A commits first and releases the lock.",
        left: {
          title: "Both write stock = 0",
          detail: "B overwrites A's update",
          metric: "2 orders placed!",
          progress: 75,
          tone: "bad",
        },
        right: {
          title: "A commits stock = 0",
          detail: "Lock released; B reads fresh 0",
          metric: "1 order committed",
          progress: 75,
          tone: "ok",
        },
      },
      {
        badge: "Outcome",
        caption:
          "A regular transaction alone does not block concurrent reads — FOR UPDATE enforces the turn-taking.",
        left: {
          title: "Oversold inventory",
          detail: "Double sale bug in prod",
          metric: "stock = 0 · 2 charged",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Consistent state",
          detail: "B cleanly returns Out of Stock",
          metric: "stock = 0 · 1 charged",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const ZERO_DOWNTIME_MIGRATIONS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "zero-downtime-database-migrations-expand-and-contract-pattern-safe-indexes-backfills",
  title: "Zero-downtime DB migrations",
  category: "Type: Production DB operations (safe deploys)",
  oneLiner:
    "During a rolling deploy, old and new app code hit the database at the same time. Use expand-and-contract (add nullable -> backfill -> switch reads -> drop old later) so live traffic never breaks or locks.",
  analogy:
    "Like rebuilding a highway bridge without closing traffic: build the new lane beside the old one (expand), move cars over once ready (switch), and only tear down the old lane afterward (contract).",
  whenToUse:
    "USE expand-and-contract for renaming columns, changing types, adding NOT NULL, or building indexes on busy production tables. DO NOT run plain ALTER TABLE ... RENAME or CREATE INDEX without CONCURRENTLY on hot tables.",
  complexityOrCost: "Takes 2–3 small deploys · zero downtime & instant rollback",
  commonTrap:
    "Running ALTER TABLE without lock_timeout — waiting behind one slow read blocks every single query queued behind it, causing an instant outage.",
  guide: {
    whatIsIt:
      "Schema migrations run against live production traffic. Naive changes either acquire exclusive locks (freezing writes) or break the old containers still running mid-deploy. Expand-and-contract breaks any risky change into backward-compatible steps.",
    whyItMatters:
      "A 2-second migration lock on a busy users table can cascade into thousands of 504 timeouts. Knowing CONCURRENTLY, lock_timeout, and NOT VALID checks saves you from midnight outages.",
    thinkFirst: [
      {
        question: "Will old and new app versions both query this table during deploy?",
        ifYes:
          "Never rename or drop a column in one deploy — expand first, deploy app, contract in a later release.",
        ifNo: "Even on quiet apps, setting lock_timeout is smart hygiene.",
      },
      {
        question: "Adding an index to a big production table?",
        ifYes:
          "Use CREATE INDEX CONCURRENTLY (outside a transaction block) and drop any INVALID index if it fails.",
        ifNo: "Plain CREATE INDEX blocks writes while building.",
      },
      {
        question: "Adding NOT NULL to an existing big table?",
        ifYes:
          "Add CHECK (col IS NOT NULL) NOT VALID -> backfill in batches -> VALIDATE CONSTRAINT (non-blocking!).",
        ifNo: "Direct NOT NULL scans the whole table under a heavy lock on older versions.",
      },
    ],
    howItWorks: [
      "Expand: add the new column as nullable (instant metadata change in Postgres).",
      "Dual-write: deploy code that writes BOTH old and new columns.",
      "Backfill: copy historical rows in small idempotent, resumable batches (with brief sleeps).",
      "Switch reads: deploy code reading the new column (safe to roll back!).",
      "Validate constraints: add NOT VALID check, validate it, then promote to NOT NULL.",
      "Contract: in a later release, stop writing old column and drop it cleanly.",
    ],
    wordsToKnow: [
      {
        term: "Expand-and-contract",
        plain: "Add new alongside old, migrate safely, remove old later.",
      },
      {
        term: "CREATE INDEX CONCURRENTLY",
        plain: "Builds index without blocking writes (must run outside BEGIN).",
      },
      {
        term: "lock_timeout",
        plain: "Abort migration quickly instead of queueing behind slow queries.",
      },
      {
        term: "NOT VALID constraint",
        plain: "Enforces rule on new writes immediately without locking old rows.",
      },
    ],
    realWorldUse:
      "Renaming columns in live SaaS apps, migrating IDs from INT to BIGINT, and safely indexing multi-million-row Postgres tables.",
    edgeCases: [
      "CREATE INDEX CONCURRENTLY fails inside a transaction block — and leaves behind an INVALID index you must clean up.",
      "Missing lock_timeout causes lock-queue pileups even for fast ALTER TABLE metadata edits.",
      "Huge single UPDATE backfill bloats WAL and dead tuples — always batch by ID range.",
    ],
    codeExample: {
      language: "sql",
      title: "Safe production index + lock_timeout + NOT VALID check",
      code: `SET lock_timeout = '2s';

-- Run OUTSIDE a transaction block!
CREATE INDEX CONCURRENTLY idx_events_user ON events (user_id);

-- Enforce NOT NULL safely without locking whole table scan
ALTER TABLE events ADD CONSTRAINT events_email_nn
  CHECK (email IS NOT NULL) NOT VALID;
-- After batched backfill finishes:
ALTER TABLE events VALIDATE CONSTRAINT events_email_nn;`,
    },
    fadedCode: {
      title: "Build a live index safely — fill the missing keyword",
      prompt:
        "Which keyword lets Postgres build an index on a busy table without blocking INSERT/UPDATE?",
      codeBefore: `CREATE INDEX `,
      codeAfter: ` idx_users_phone ON users (phone);`,
      options: [
        {
          label: "CONCURRENTLY",
          isCorrect: true,
          feedback:
            "CONCURRENTLY avoids holding a write-blocking lock (just run it outside a transaction!).",
        },
        {
          label: "ATOMICALLY",
          isCorrect: false,
          feedback:
            "Not valid Postgres syntax — and wrapping in a transaction actually breaks concurrent index builds.",
        },
        {
          label: "CASCADE",
          isCorrect: false,
          feedback: "CASCADE is for dropping dependent objects, not building indexes.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "You need to rename users.full_name to users.display_name with zero downtime.",
        choices: [
          "Drop & recreate table",
          "Expand-and-contract (add, dual-write, backfill, drop later)",
          "Single ALTER TABLE RENAME",
        ],
        answer: "Expand-and-contract (add, dual-write, backfill, drop later)",
        why: "Old app pods crash immediately if full_name disappears mid-deploy.",
      },
      {
        scenario:
          "A 1-millisecond ALTER TABLE froze production traffic for 60 seconds behind a long reporting query.",
        choices: ["Use REPEATABLE READ isolation", "Run VACUUM ANALYZE", "Set lock_timeout"],
        answer: "Set lock_timeout",
        why: "Failing fast beats blocking every incoming query behind the ALTER lock queue.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How do you rename a column or change its type with zero downtime?",
        "How do you safely add an index or NOT NULL constraint to a 100M-row table?",
      ],
      qa: [
        {
          question: "Why can CREATE INDEX CONCURRENTLY fail, and what must you check after?",
          sampleAnswer:
            "It cannot run inside a transaction block, and if a unique conflict or cancellation interrupts it, Postgres leaves an INVALID index behind that slows writes without helping reads — drop and recreate it cleanly.",
        },
        {
          question: "How do you rename a column without breaking running old app pods?",
          sampleAnswer:
            "Use expand-and-contract across deploys: add the new nullable column, deploy code dual-writing both, backfill old rows in small idempotent batches, switch reads over, then drop the old column in a later release.",
        },
      ],
    },
    quiz: {
      question: "Why should every production migration start with SET lock_timeout = '2s'?",
      options: [
        {
          label: "So a blocked ALTER fails fast instead of piling up live traffic behind it",
          isCorrect: true,
          feedback:
            "In Postgres, a waiting ALTER blocks subsequent reads and writes from starting!",
        },
        {
          label: "To skip checking foreign keys permanently",
          isCorrect: false,
          feedback: "lock_timeout only limits how long the migration waits for a lock.",
        },
        {
          label: "To allow CREATE INDEX CONCURRENTLY inside a transaction block",
          isCorrect: false,
          feedback:
            "CONCURRENTLY can never run inside BEGIN ... COMMIT regardless of lock_timeout.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Production DB operations (സുരക്ഷിത deploys)",
        oneLiner:
          "Rolling deploy സമയത്ത് പഴയതും പുതിയതുമായ code ഒരുമിച്ച് DB വിളിക്കും. Expand-and-contract (ചേർക്കുക -> backfill -> മാറുക -> പഴയത് കളയുക) വഴി downtime ഒഴിവാക്കാം.",
        whatIsIt:
          "നേരിട്ട് column rename ചെയ്താലോ plain index ഇട്ടാലോ live traffic നിശ്ചലമാകും. Backward-compatible steps ആക്കി മാറ്റുന്ന രീതിയാണ് expand-and-contract.",
        whyItMatters: "2 സെക്കന്റ് lock queue പോലും ആയിരക്കണക്കിന് 504 errors ഉണ്ടാക്കും.",
        analogy: "ട്രാഫിക് നിർത്താതെ പുതിയ പാലം പണിത് വണ്ടികൾ മാറ്റി, പിന്നെ മാത്രം പഴയത് പൊളിക്കുന്നതുപോലെയാണ്.",
        realWorldUse:
          "Live SaaS apps-ൽ column rename ചെയ്യാനും, IDs INT-ൽ നിന്ന് BIGINT ആക്കാനും, വലിയ multi-million-row Postgres tables-ൽ സുരക്ഷിതമായി index ഇടാനും ഇത് ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Deploy സമയത്ത് പഴയതും പുതിയതുമായ code ഒരുമിച്ച് ഓടുമോ?",
            ifYes: "ഒറ്റ deploy-ൽ rename/drop ചെയ്യരുത് — expand-and-contract ഉപയോഗിക്കുക.",
            ifNo: "എന്നാലും lock_timeout നല്ലതാണ്.",
          },
          {
            question: "വലിയ table-ൽ index ചേർക്കുകയാണോ?",
            ifYes: "Transaction പുറത്ത് CREATE INDEX CONCURRENTLY.",
            ifNo: "Plain CREATE INDEX writes തടയും.",
          },
          {
            question: "NOT NULL ചേർക്കുകയാണോ?",
            ifYes: "CHECK ... NOT VALID -> backfill -> VALIDATE CONSTRAINT.",
            ifNo: "Direct NOT NULL table lock ചെയ്യാം.",
          },
        ],
        howItWorks: [
          "Expand: nullable column ചേർക്കുക.",
          "Dual-write ചെയ്യുക.",
          "Batched backfill നടത്തുക.",
          "Reads പുതിയതിലേക്ക് മാറ്റുക.",
          "NOT VALID constraint validate ചെയ്യുക.",
          "അടുത്ത release-ൽ പഴയത് കളയുക.",
        ],
        wordsToKnow: [
          { term: "Expand-and-contract", plain: "പുതിയത് ചേർത്ത് മാറിയ ശേഷം മാത്രം പഴയത് കളയുന്നത്." },
          { term: "CONCURRENTLY", plain: "Writes തടയാതെ index ഉണ്ടാക്കുന്ന keyword." },
          { term: "lock_timeout", plain: "Traffic തടയാതെ migration വേഗം cancel ചെയ്യാനുള്ള പരിധി." },
          { term: "NOT VALID", plain: "പഴയ rows lock ചെയ്യാതെ പുതിയ writes-ൽ നിയമം വെക്കുന്നത്." },
        ],
        whenToUse: "Production-ലെ rename, type change, index, NOT NULL എന്നിവയ്ക്ക്.",
        complexityOrCost: "2–3 ചെറിയ deploys · zero downtime",
        commonTrap: "lock_timeout ഇല്ലാതെ ALTER TABLE ഓടിക്കുന്നത്.",
        edgeCases: [
          "CONCURRENTLY transaction-ൽ ഓടില്ല.",
          "INVALID index clean ചെയ്യണം.",
          "Batched backfill.",
        ],
        interview: {
          howItIsAsked: [
            "Zero downtime-ൽ column rename എങ്ങനെ?",
            "100M row table-ൽ index/NOT NULL എങ്ങനെ?",
          ],
          qa: [
            {
              question: "CONCURRENTLY പരാജയപ്പെട്ടാൽ എന്ത് ശ്രദ്ധിക്കണം?",
              sampleAnswer: "INVALID index ബാക്കിയാകും — അത് drop ചെയ്ത് വീണ്ടും ഉണ്ടാക്കണം.",
            },
            {
              question: "പഴയ app pods തകർക്കാതെ column എങ്ങനെ rename ചെയ്യും?",
              sampleAnswer:
                "Expand-and-contract ഉപയോഗിക്കുക: പുതിയ nullable column ചേർക്കുക, രണ്ടിലും dual-write ചെയ്യുക, batch backfill നടത്തുക, reads മാറ്റുക, പിന്നീട് മാത്രം പഴയത് drop ചെയ്യുക.",
            },
          ],
        },
        fadedCode: {
          title: "Live index — വിട്ട keyword തിരഞ്ഞെടുക്കുക",
          prompt: "Writes തടയാതെ index ഉണ്ടാക്കാൻ ഏത് keyword വേണം?",
          codeBefore: `CREATE INDEX `,
          codeAfter: ` idx_users_phone ON users (phone);`,
          options: [
            {
              label: "CASCADE",
              isCorrect: false,
              feedback: "CASCADE ആശ്രിത objects ഒരുമിച്ച് drop ചെയ്യാനാണ്, index ഉണ്ടാക്കാനല്ല.",
            },
            {
              label: "CONCURRENTLY",
              isCorrect: true,
              feedback:
                "CONCURRENTLY നൽകിയാൽ write-blocking lock പിടിക്കാതെ index നിർമിക്കാം (transaction-ന് പുറത്താണ് ഓടിക്കേണ്ടത്).",
            },
            {
              label: "ATOMICALLY",
              isCorrect: false,
              feedback:
                "ATOMICALLY ശരിയായ Postgres syntax അല്ല — കൂടാതെ transaction block-ൽ concurrent index ഓടിക്കാനാകില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Downtime ഇല്ലാതെ full_name rename ചെയ്യണം.",
            choices: [
              "Expand-and-contract (add, dual-write, backfill, drop later)",
              "Single ALTER TABLE RENAME",
              "Drop & recreate table",
            ],
            answer: "Expand-and-contract (add, dual-write, backfill, drop later)",
            why: "പഴയ pods crash ആകാതെ നോക്കും.",
          },
          {
            scenario: "1 ms ALTER TABLE traffic 60s നിർത്തി.",
            choices: ["Run VACUUM ANALYZE", "Set lock_timeout", "Use REPEATABLE READ isolation"],
            answer: "Set lock_timeout",
            why: "Lock queue pileup ഒഴിവാക്കും.",
          },
        ],
        quiz: {
          question: "SET lock_timeout = '2s' എന്തിനാണ്?",
          options: [
            {
              label: "BEGIN-നുള്ളിൽ CONCURRENTLY ഓടിക്കാൻ",
              isCorrect: false,
              feedback:
                "lock_timeout വെച്ചാലും transaction-നുള്ളിൽ CREATE INDEX CONCURRENTLY അനുവദിക്കില്ല.",
            },
            {
              label: "ALTER കാത്തുനിൽക്കുമ്പോൾ live traffic കുടുങ്ങാതിരിക്കാൻ",
              isCorrect: true,
              feedback:
                "Postgres-ൽ lock കാത്തുനിൽക്കുന്ന ALTER പിന്നാലെ വരുന്ന reads/writes എല്ലാം തടയും — lock_timeout വേഗം fail ചെയ്ത് രക്ഷിക്കും.",
            },
            {
              label: "Foreign key ഒഴിവാക്കാൻ",
              isCorrect: false,
              feedback: "lock_timeout lock കാത്തിരിപ്പ് സമയം മാത്രമേ നിയന്ത്രിക്കൂ; constraints മാറ്റില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "Expand-and-contract safe column rename",
    goal: "Follow how old and new code run happily together through every deploy step.",
    nodes: [
      { id: "expand", label: "1. Expand", sublabel: "Add nullable col", col: 0, row: 0 },
      { id: "dual", label: "2. Dual-write", sublabel: "Backfill batches", col: 1, row: 0 },
      { id: "switch", label: "3. Read swap", sublabel: "Rollback safe", col: 2, row: 0 },
      { id: "contract", label: "4. Contract", sublabel: "Drop old col", col: 3, row: 0 },
    ],
    edges: [
      { id: "m1", from: "expand", to: "dual", label: "deploy v2" },
      { id: "m2", from: "dual", to: "switch", label: "100% filled" },
      { id: "m3", from: "switch", to: "contract", label: "next release" },
    ],
    steps: [
      {
        badge: "1 · Expand",
        caption:
          "Add display_name as NULLABLE. Old app code still reads and writes full_name untouched.",
        activeNodeIds: ["expand"],
        activeEdgeIds: [],
        nodeStates: [{ id: "expand", tone: "primary", tag: "safe" }],
        metrics: [],
      },
      {
        badge: "2 · Dual-write",
        caption:
          "Deploy v2 writing both columns, then backfill historical rows in small safe batches.",
        activeNodeIds: ["expand", "dual"],
        activeEdgeIds: ["m1"],
        packet: { edgeId: "m1", label: "sync", tone: "warn" },
        nodeStates: [{ id: "dual", tone: "warn", tag: "backfill" }],
        predict: {
          prompt: "When is it finally safe to run ALTER TABLE DROP COLUMN full_name?",
          options: [
            {
              label: "Right after Step 1 Expand",
              isCorrect: false,
              feedback: "Old code and historical rows still depend on full_name!",
            },
            {
              label: "Only after no running app code reads or writes full_name",
              isCorrect: true,
              feedback: "Yes! Dropping early breaks older pods mid-rollout.",
            },
          ],
        },
        metrics: [],
      },
      {
        badge: "3 · Contract",
        caption: "After switching reads and confirming zero errors, remove the old column cleanly.",
        activeNodeIds: ["switch", "contract"],
        activeEdgeIds: ["m2", "m3"],
        packet: { edgeId: "m3", label: "drop old", tone: "ok" },
        nodeStates: [{ id: "contract", tone: "ok", tag: "done!" }],
        metrics: [],
      },
    ],
  },
};

const BTREE_LSM_MVCC_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "b-trees-vs-lsm-trees-write-ahead-logs-mvcc-vs-locking",
  title: "B-trees vs LSM, WAL & MVCC",
  category: "Type: Advanced DB storage engines",
  oneLiner:
    "B-trees update pages in place (great predictable reads; Postgres/MySQL). LSM trees append sequentially to memory and flush sorted files (blazing heavy writes; Cassandra/RocksDB). WAL keeps commits durable; MVCC lets readers never block writers.",
  analogy:
    "B-tree is editing lines cleanly inside a binder. LSM tree is scribbling fast notes on a fresh pad and organizing them into folders later (compaction).",
  whenToUse:
    "USE B-tree engines (Postgres/MySQL) for general OLTP with balanced reads, range scans, and ACID joins. USE LSM engines (Cassandra/RocksDB) for heavy sustained writes like metrics, logs, and event streams. DO NOT leave long-running idle transactions open on Postgres MVCC tables — they block VACUUM and cause severe bloat.",
  complexityOrCost:
    "B-tree: fast reads, random writes · LSM: fast sequential writes, read/compaction cost",
  commonTrap:
    "Forgetting that Postgres MVCC creates dead row versions on every UPDATE — requiring autovacuum to prevent table bloat.",
  guide: {
    whatIsIt:
      "Storage engines balance read amplification vs write amplification. WAL logs changes sequentially before modifying data pages so crashes replay cleanly. MVCC stores multiple row versions so snapshots never block writers.",
    whyItMatters:
      "Explains why Cassandra dominates write-heavy logs/metrics while Postgres dominates transactional queries — and why long-running transactions bloat Postgres tables.",
    thinkFirst: [
      {
        question: "Mostly write-heavy time-series/events?",
        ifYes: "LSM trees (append-only MemTable + SSTables) shine.",
        ifNo: "B-trees give fast, predictable point and range reads.",
      },
      {
        question: "Running an MVCC database like Postgres under heavy UPDATE churn?",
        ifYes:
          "Monitor autovacuum lag, dead tuples, and long-running idle-in-transaction sessions.",
        ifNo: "Append-only tables rarely suffer MVCC update bloat.",
      },
    ],
    howItWorks: [
      "WAL appends commit record + fsync() first.",
      "B-tree edits sorted pages; LSM writes MemTable then compacts SSTables.",
      "MVCC stamps xmin/xmax versions on Postgres rows; VACUUM reclaims dead versions.",
    ],
    wordsToKnow: [
      { term: "WAL", plain: "Append-only crash-recovery log written before data pages." },
      { term: "LSM tree", plain: "Write-fast log-structured tree merged later via compaction." },
      { term: "MVCC", plain: "Row versioning so readers and writers never block each other." },
      {
        term: "VACUUM",
        plain: "Postgres cleanup removing dead row versions from updates/deletes.",
      },
    ],
    realWorldUse: "Postgres (B-tree + WAL + MVCC), RocksDB/Cassandra (LSM).",
    edgeCases: [
      "LSM compaction spikes hurting tail latency and temporarily doubling disk usage.",
      "Postgres MVCC bloat if autovacuum lags or an old transaction pins snapshots open.",
      "Write amplification: updating 1 indexed column on a Postgres row writes a new heap tuple plus updates every index.",
    ],
    codeExample: {
      language: "sql",
      title: "Inspect MVCC dead tuples & autovacuum health in Postgres",
      code: `SELECT
  relname AS table_name,
  n_live_tup,
  n_dead_tup,
  last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;`,
    },
    fadedCode: {
      title: "Check Postgres MVCC bloat — fill the missing column",
      prompt:
        "Which pg_stat_user_tables column counts obsolete MVCC row versions waiting for VACUUM?",
      codeBefore: `SELECT relname, n_live_tup, `,
      codeAfter: `
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;`,
      options: [
        {
          label: "seq_scan",
          isCorrect: false,
          feedback: "seq_scan counts full table scans, not obsolete MVCC row versions.",
        },
        {
          label: "idx_tup_fetch",
          isCorrect: false,
          feedback: "idx_tup_fetch counts rows read via indexes, not dead tuple bloat.",
        },
        {
          label: "n_dead_tup",
          isCorrect: true,
          feedback:
            "n_dead_tup tracks dead row versions left behind by UPDATE/DELETE until VACUUM reclaims space.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Ingesting 200,000 IoT sensor metrics per second with mostly time-range scans afterward.",
        choices: [
          "In-place B-tree with 10 indexes",
          "JSON array inside 1 Postgres row",
          "LSM-tree engine (Cassandra/RocksDB)",
        ],
        answer: "LSM-tree engine (Cassandra/RocksDB)",
        why: "Sequential appends in MemTable + SSTables absorb massive write rates with minimal random disk seeks.",
      },
      {
        scenario:
          "A Postgres orders table doubles in disk size after heavy UPDATE churn even though row count stayed flat.",
        choices: [
          "MVCC dead tuple bloat (tune autovacuum)",
          "DNS negative caching",
          "TCP TIME_WAIT exhaustion",
        ],
        answer: "MVCC dead tuple bloat (tune autovacuum)",
        why: "Every UPDATE writes a new row version under MVCC; stale versions linger until VACUUM runs.",
      },
    ],
    interview: {
      howItIsAsked: [
        "B-tree vs LSM tree?",
        "How does WAL guarantee durability?",
        "Why does Postgres need VACUUM?",
      ],
      qa: [
        {
          question: "Why do readers not block writers in Postgres?",
          sampleAnswer:
            "MVCC keeps old row versions visible to existing transaction snapshots while new writes create a fresh tuple version.",
        },
        {
          question: "What is the main trade-off of LSM trees compared to B-trees?",
          sampleAnswer:
            "LSM trees excel at heavy sequential writes because they append to an in-memory MemTable first. The trade-off is read amplification (checking MemTable + multiple SSTables, helped by Bloom filters) and background compaction CPU/I/O spikes.",
        },
      ],
    },
    quiz: {
      question: "Which storage structure excels at very high sustained write throughput?",
      options: [
        {
          label: "Unindexed flat CSV file",
          isCorrect: false,
          feedback: "Flat CSVs cannot support fast keyed lookups or concurrent updates.",
        },
        {
          label: "B-tree with 12 secondary composite indexes",
          isCorrect: false,
          feedback: "Every extra B-tree index amplifies random write I/O on every insert/update.",
        },
        {
          label: "LSM tree (sequential appends + compaction)",
          isCorrect: true,
          feedback: "Sequential appends beat random in-place B-tree page updates.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Advanced DB storage engines",
        oneLiner:
          "B-tree വായനയ്ക്ക് മികച്ചത് (Postgres). LSM tree heavy writes-ന് വേഗമേറിയത് (Cassandra/RocksDB). WAL durability-ഉം MVCC non-blocking reads-ഉം നൽകുന്നു.",
        whatIsIt:
          "B-tree sorted pages അപ്ഡേറ്റ് ചെയ്യുന്നു. LSM ആദ്യം memory-ൽ ചേർത്ത് പിന്നീട് compact ചെയ്യുന്നു. MVCC പല row versions സൂക്ഷിക്കുന്നു.",
        whyItMatters: "Postgres vs Cassandra വ്യത്യാസവും VACUUM ആവശ്യവും മനസ്സിലാക്കാൻ.",
        analogy:
          "B-tree ഒരു binder-ൽ തിരുത്തി എഴുതുന്നത് പോലെ. LSM വേഗത്തിൽ notepad-ൽ എഴുതി പിന്നീട് അടുക്കുന്നതുപോലെ.",
        realWorldUse:
          "Postgres (B-tree + WAL + MVCC) transactional apps-ലും, RocksDB/Cassandra (LSM) heavy write logs/metrics-ലും ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "പ്രധാനമായും write-heavy time-series അല്ലെങ്കിൽ events ആണോ?",
            ifYes: "Append-only MemTable + SSTables ഉള്ള LSM trees മികച്ചതാണ്.",
            ifNo: "Predictable point/range reads-ന് B-trees ആണ് നല്ലത്.",
          },
          {
            question: "Postgres പോലുള്ള MVCC DB-ൽ വലിയ UPDATE churn ഉണ്ടോ?",
            ifYes: "autovacuum lag, dead tuples, പഴയ open transactions എന്നിവ നിരീക്ഷിക്കുക.",
            ifNo: "Append-only tables-ൽ MVCC bloat കുറവായിരിക്കും.",
          },
        ],
        howItWorks: [
          "WAL ആദ്യം fsync ചെയ്യുന്നു.",
          "B-tree page തിരുത്തുന്നു; LSM MemTable compact ചെയ്യുന്നു.",
          "MVCC dead versions VACUUM വഴി വൃത്തിയാക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "WAL", plain: "Crash recovery-ക്കുള്ള append-only log." },
          { term: "LSM", plain: "Write-fast compaction storage." },
          { term: "MVCC", plain: "Readers-ഉം writers-ഉം തടയാതിരിക്കാൻ row versioning." },
          {
            term: "VACUUM",
            plain: "Update/delete വഴി വന്ന dead row versions നീക്കുന്ന Postgres cleanup.",
          },
        ],
        whenToUse:
          "Balanced OLTP reads/joins-ന് B-tree (Postgres). Heavy sustained writes-ന് LSM (Cassandra/RocksDB). Postgres-ൽ long idle transactions തുറന്നു വെക്കരുത്.",
        complexityOrCost: "B-tree: fast reads · LSM: fast writes",
        commonTrap: "Postgres MVCC bloat ഉം VACUUM-ഉം മറക്കുന്നത്.",
        edgeCases: [
          "LSM compaction spikes tail latency കൂട്ടുകയും താൽക്കാലികമായി disk ഇരട്ടിയാക്കുകയും ചെയ്യും.",
          "autovacuum വൈകുകയോ പഴയ transaction open ആയി കിടക്കുകയോ ചെയ്താൽ MVCC bloat ഉണ്ടാകും.",
          "Postgres-ൽ 1 column update ചെയ്താൽ പോലും പുതിയ tuple ഉം എല്ലാ indexes-ഉം update ചെയ്യേണ്ടി വരും.",
        ],
        interview: {
          howItIsAsked: [
            "B-tree vs LSM tree?",
            "WAL എങ്ങനെ durability നൽകുന്നു?",
            "Postgres-ന് VACUUM എന്തിന് വേണം?",
          ],
          qa: [
            {
              question: "Postgres-ൽ readers writers-നെ തടയാത്തത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "MVCC പഴയ row versions നിലനിർത്തുകയും പുതിയ write പുതിയ tuple version ഉണ്ടാക്കുകയും ചെയ്യുന്നതുകൊണ്ടാണ്.",
            },
            {
              question: "B-tree-യുമായി താരതമ്യം ചെയ്യുമ്പോൾ LSM tree-ന്റെ trade-off എന്താണ്?",
              sampleAnswer:
                "LSM sequential writes-ൽ വളരെ വേഗമാണ്, പക്ഷേ വായനയിൽ MemTable + SSTables നോക്കേണ്ടി വരും (read amplification), കൂടാതെ compaction CPU/I/O spikes ഉണ്ടാക്കാം.",
            },
          ],
        },
        fadedCode: {
          title: "MVCC bloat പരിശോധിക്കുക — വിട്ട column തിരഞ്ഞെടുക്കുക",
          prompt: "VACUUM കാത്തുനിൽക്കുന്ന dead MVCC rows എണ്ണുന്ന column ഏതാണ്?",
          codeBefore: `SELECT relname, n_live_tup, `,
          codeAfter: `
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;`,
          options: [
            {
              label: "n_dead_tup",
              isCorrect: true,
              feedback:
                "UPDATE/DELETE കഴിഞ്ഞ ശേഷം VACUUM നീക്കം ചെയ്യാനുള്ള dead row versions n_dead_tup കാണിക്കുന്നു.",
            },
            {
              label: "seq_scan",
              isCorrect: false,
              feedback: "seq_scan full table scans എണ്ണുന്നതാണ്, dead tuples അല്ല.",
            },
            {
              label: "idx_tup_fetch",
              isCorrect: false,
              feedback: "idx_tup_fetch index വഴി വായിച്ച rows കാണിക്കുന്നതാണ്, bloat അല്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "സെക്കന്റിൽ 200,000 IoT sensor metrics എഴുതേണ്ട സിസ്റ്റം.",
            choices: [
              "JSON array inside 1 Postgres row",
              "LSM-tree engine (Cassandra/RocksDB)",
              "In-place B-tree with 10 indexes",
            ],
            answer: "LSM-tree engine (Cassandra/RocksDB)",
            why: "Sequential appends random disk seeks ഒഴിവാക്കി heavy writes താങ്ങും.",
          },
          {
            scenario: "Row count മാറിയിട്ടും heavy UPDATE കാരണം Postgres table disk size ഇരട്ടിയായി.",
            choices: [
              "DNS negative caching",
              "TCP TIME_WAIT exhaustion",
              "MVCC dead tuple bloat (tune autovacuum)",
            ],
            answer: "MVCC dead tuple bloat (tune autovacuum)",
            why: "MVCC-ൽ പഴയ row versions VACUUM ചെയ്യും വരെ disk-ൽ കിടക്കും.",
          },
        ],
        quiz: {
          question: "ഏറ്റവും ഉയർന്ന sustained write throughput ഏത് storage ഘടനയ്ക്കാണ്?",
          options: [
            {
              label: "LSM tree (sequential appends + compaction)",
              isCorrect: true,
              feedback: "Sequential appends random B-tree page updates-നേക്കാൾ വളരെ വേഗതയുള്ളതാണ്.",
            },
            {
              label: "Unindexed flat CSV file",
              isCorrect: false,
              feedback: "Flat CSV-ൽ വേഗത്തിലുള്ള key lookup-ഉം concurrent updates-ഉം സാധ്യമല്ല.",
            },
            {
              label: "12 secondary indexes ഉള്ള B-tree",
              isCorrect: false,
              feedback: "ഓരോ അധിക B-tree index-ഉം write I/O വർധിപ്പിച്ച് വേഗത കുറയ്ക്കും.",
            },
          ],
        },
      },
    },
  },
};

const QUERY_PLANNERS_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "query-planners-and-reading-explain-output",
  title: "Query planners & EXPLAIN output",
  category: "Type: Advanced DB tuning (reading plans)",
  oneLiner:
    "EXPLAIN (ANALYZE, BUFFERS) reveals exactly how Postgres ran your query — letting you spot stale row estimates, accidental Seq Scans, disk-spilling sorts, and the join algorithm chosen.",
  analogy:
    "EXPLAIN is the GPS route replay showing whether Postgres took the expressway (Index Scan) or got stuck in every side street (Seq Scan).",
  whenToUse:
    "USE EXPLAIN (ANALYZE, BUFFERS) before adding indexes or tuning slow queries so you diagnose real bottlenecks. DO NOT run EXPLAIN ANALYZE on INSERT/UPDATE/DELETE in production without wrapping it in BEGIN ... ROLLBACK — it genuinely executes the write!",
  complexityOrCost: "Note: EXPLAIN ANALYZE actually EXECUTES the query (wrap writes in ROLLBACK!)",
  commonTrap:
    "Running EXPLAIN ANALYZE on a DELETE/UPDATE in production without wrapping it in BEGIN ... ROLLBACK — it really mutates data!",
  guide: {
    whatIsIt:
      "The query planner estimates row counts using table statistics and chooses between Seq Scan vs Index Scan and Nested Loop vs Hash Join vs Merge Join. BUFFERS shows real RAM hits vs disk reads.",
    whyItMatters:
      "Big gaps between estimated rows and actual rows tell you statistics are stale (run ANALYZE). Sort Method: external merge Disk means work_mem is too small.",
    thinkFirst: [
      {
        question: "Are estimated rows wildly different from actual rows?",
        ifYes: "Run ANALYZE on the table so the planner picks a smarter join.",
        ifNo: "Check buffer reads and expensive Seq Scans / disk sorts.",
      },
      {
        question: "Are you inspecting a write query (UPDATE/DELETE) on a real database?",
        ifYes: "Wrap it in BEGIN; EXPLAIN ANALYZE ...; ROLLBACK; or use plain EXPLAIN.",
        ifNo: "Read-only EXPLAIN (ANALYZE, BUFFERS) is safe to inspect.",
      },
    ],
    howItWorks: [
      "Run EXPLAIN (ANALYZE, BUFFERS) inside BEGIN/ROLLBACK for writes.",
      "Read bottom-up (innermost node executes first).",
      "Compare rows=est vs actual rows, spot Seq Scan or Sort spilling to disk.",
    ],
    wordsToKnow: [
      { term: "Nested Loop", plain: "Great for tiny outer set + indexed inner lookup." },
      { term: "Hash Join", plain: "Fast for medium/large unsorted equality joins." },
      { term: "Merge Join", plain: "Zips two already-sorted inputs fast." },
    ],
    realWorldUse: "Tuning slow dashboards, checking index adoption after migrations.",
    edgeCases: [
      "EXPLAIN ANALYZE genuinely executes writes unless wrapped in BEGIN ... ROLLBACK.",
      "Stale statistics causing Postgres to pick a catastrophic Nested Loop over 1M rows.",
      "Sort Method: external merge Disk revealing work_mem is too small for the query.",
    ],
    codeExample: {
      language: "sql",
      title: "Safe EXPLAIN ANALYZE on a write query using ROLLBACK",
      code: `BEGIN;

EXPLAIN (ANALYZE, BUFFERS)
DELETE FROM expired_sessions
WHERE expires_at < NOW();

ROLLBACK; -- undo write after measuring real execution plan!`,
    },
    fadedCode: {
      title: "Measure a DELETE plan safely — fill the missing line",
      prompt: "Which final line prevents EXPLAIN ANALYZE from permanently deleting rows?",
      codeBefore: `BEGIN;
EXPLAIN (ANALYZE, BUFFERS)
DELETE FROM expired_sessions WHERE expires_at < NOW();
`,
      codeAfter: `
-- Leaves production data completely untouched`,
      options: [
        {
          label: "ANALYZE;",
          isCorrect: false,
          feedback:
            "ANALYZE only updates planner statistics and leaves the transaction uncommitted.",
        },
        {
          label: "ROLLBACK;",
          isCorrect: true,
          feedback:
            "ROLLBACK cleanly undoes the executed DELETE while still printing the real plan.",
        },
        {
          label: "COMMIT;",
          isCorrect: false,
          feedback: "COMMIT permanently saves the deletion against live data!",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "EXPLAIN shows estimated rows=5 while actual rows=420,000, causing a terrible Nested Loop plan.",
        choices: ["Run ANALYZE to refresh table stats", "Enable TLS 1.3 0-RTT", "Raise ulimit -n"],
        answer: "Run ANALYZE to refresh table stats",
        why: "Stale planner statistics trick Postgres into picking the wrong join algorithm.",
      },
      {
        scenario: "EXPLAIN (ANALYZE, BUFFERS) prints 'Sort Method: external merge Disk: 82400kB'.",
        choices: [
          "Switch to UDP",
          "Add matching index ORDER BY or raise work_mem",
          "Add Read Replica lag cookie",
        ],
        answer: "Add matching index ORDER BY or raise work_mem",
        why: "External merge Disk means the sort spilled out of RAM onto slow disk.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How do you debug a slow Postgres query?",
        "Nested loop vs hash join vs merge join?",
      ],
      qa: [
        {
          question: "What do you look for first in EXPLAIN (ANALYZE, BUFFERS)?",
          sampleAnswer:
            "Estimated vs actual rows mismatch, Seq Scan on huge tables, high shared read (disk I/O), and Sort spilling to disk.",
        },
        {
          question: "When does Postgres prefer Hash Join vs Merge Join vs Nested Loop?",
          sampleAnswer:
            "Nested Loop wins for a tiny outer set joined to an indexed inner lookup. Hash Join wins for larger unsorted equality joins that fit in work_mem. Merge Join excels when both sides are already sorted (for example by index scans).",
        },
      ],
    },
    quiz: {
      question: "What happens when you run EXPLAIN ANALYZE on a DELETE query?",
      options: [
        {
          label: "Postgres rejects EXPLAIN ANALYZE on all write statements",
          isCorrect: false,
          feedback:
            "Postgres allows it and runs the statement — which is why wrapping in ROLLBACK is essential.",
        },
        {
          label: "It actually deletes the rows unless wrapped in BEGIN ... ROLLBACK",
          isCorrect: true,
          feedback: "ANALYZE executes the query to measure real timing and row counts!",
        },
        {
          label: "It only simulates without touching data",
          isCorrect: false,
          feedback: "Only plain EXPLAIN (without ANALYZE) skips execution.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Advanced DB tuning (EXPLAIN)",
        oneLiner:
          "EXPLAIN (ANALYZE, BUFFERS) Postgres query എങ്ങനെ ഓടി എന്ന് കാണിച്ചുതരുന്നു — stale stats, Seq Scan, disk sort എന്നിവ കണ്ടെത്താം.",
        whatIsIt: "Query planner statistics നോക്കി ഏറ്റവും വേഗമുള്ള scan/join തിരഞ്ഞെടുക്കുന്നു.",
        whyItMatters: "Estimated vs actual row വ്യത്യാസം കണ്ടാൽ ANALYZE ഓടിക്കണം.",
        analogy: "Query സഞ്ചരിച്ച വഴി കാണിക്കുന്ന GPS replay പോലെയാണ്.",
        realWorldUse:
          "Slow dashboards tune ചെയ്യാനും migrations കഴിഞ്ഞ ശേഷം index ശരിക്കും ഉപയോഗിക്കുന്നുണ്ടോ എന്ന് ഉറപ്പാക്കാനും EXPLAIN സഹായിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Estimated rows ഉം actual rows ഉം തമ്മിൽ വലിയ വ്യത്യാസമുണ്ടോ?",
            ifYes: "Table stats പുതുക്കാൻ ANALYZE ഓടിക്കുക — planner നല്ല join തിരഞ്ഞെടുക്കും.",
            ifNo: "Buffer reads, Seq Scans, disk sorts എന്നിവ പരിശോധിക്കുക.",
          },
          {
            question: "UPDATE അല്ലെങ്കിൽ DELETE പോലുള്ള write query ആണോ പരിശോധിക്കുന്നത്?",
            ifYes: "BEGIN; EXPLAIN ANALYZE ...; ROLLBACK; ഉപയോഗിക്കുക അല്ലെങ്കിൽ plain EXPLAIN മതി.",
            ifNo: "Read-only EXPLAIN (ANALYZE, BUFFERS) സുരക്ഷിതമാണ്.",
          },
        ],
        howItWorks: [
          "EXPLAIN (ANALYZE, BUFFERS) ഓടിക്കുക.",
          "താഴെ നിന്ന് മുകളിലേക്ക് വായിക്കുക.",
          "Seq Scan, disk sort, row mismatch നോക്കുക.",
        ],
        wordsToKnow: [
          { term: "Nested Loop", plain: "ചെറിയ set + index lookup-ന് മികച്ചത്." },
          { term: "Hash Join", plain: "വലിയ unsorted join-ന് വേഗം." },
          { term: "Merge Join", plain: "Sorted inputs വേഗം ചേർക്കുന്നു." },
        ],
        whenToUse:
          "Blind ആയി index ചേർക്കാതെ slow SQL query debug ചെയ്യാൻ EXPLAIN (ANALYZE, BUFFERS) ഉപയോഗിക്കുക. ROLLBACK ഇല്ലാതെ DELETE/UPDATE-ൽ EXPLAIN ANALYZE ഓടിക്കരുത്.",
        complexityOrCost: "EXPLAIN ANALYZE query യഥാർത്ഥത്തിൽ ഓടിക്കും!",
        commonTrap: "ROLLBACK ഇല്ലാതെ DELETE-ൽ EXPLAIN ANALYZE ഓടിക്കുന്നത്.",
        edgeCases: [
          "BEGIN ... ROLLBACK ഇല്ലെങ്കിൽ EXPLAIN ANALYZE writes യഥാർത്ഥത്തിൽ നടത്തും.",
          "Stale statistics കാരണം 1M rows-ൽ Nested Loop തിരഞ്ഞെടുത്ത് slow ആകാം.",
          "Sort Method: external merge Disk വന്നാൽ work_mem കുറവാണെന്ന് അർത്ഥം.",
        ],
        interview: {
          howItIsAsked: [
            "Slow Postgres query എങ്ങനെ debug ചെയ്യും?",
            "Nested loop vs hash join vs merge join?",
          ],
          qa: [
            {
              question: "EXPLAIN (ANALYZE, BUFFERS)-ൽ ആദ്യം എന്ത് നോക്കും?",
              sampleAnswer:
                "Estimated vs actual row mismatch, വലിയ table-ലെ Seq Scan, shared read (disk I/O), disk sort എന്നിവ.",
            },
            {
              question: "Hash Join, Merge Join, Nested Loop എപ്പോൾ?",
              sampleAnswer:
                "ചെറിയ outer set + indexed inner-ന് Nested Loop; വലിയ unsorted equality join-ന് Hash Join; രണ്ടും sorted ആണെങ്കിൽ Merge Join.",
            },
          ],
        },
        fadedCode: {
          title: "DELETE plan സുരക്ഷിതമായി നോക്കുക — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "EXPLAIN ANALYZE rows permanently delete ചെയ്യാതിരിക്കാൻ ഏത് ലൈൻ വേണം?",
          codeBefore: `BEGIN;
EXPLAIN (ANALYZE, BUFFERS)
DELETE FROM expired_sessions WHERE expires_at < NOW();
`,
          codeAfter: `
-- Leaves production data completely untouched`,
          options: [
            {
              label: "COMMIT;",
              isCorrect: false,
              feedback: "COMMIT നൽകിയാൽ live rows ശാശ്വതമായി delete ആകും!",
            },
            {
              label: "ANALYZE;",
              isCorrect: false,
              feedback: "ANALYZE stats മാത്രമേ പുതുക്കൂ; transaction undo ചെയ്യില്ല.",
            },
            {
              label: "ROLLBACK;",
              isCorrect: true,
              feedback:
                "ROLLBACK നൽകിയാൽ യഥാർത്ഥ plan കണ്ട ശേഷം executed DELETE സുരക്ഷിതമായി undo ആകും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "EXPLAIN-ൽ estimated rows=5, actual rows=420,000 — മോശം Nested Loop.",
            choices: [
              "Enable TLS 1.3 0-RTT",
              "Raise ulimit -n",
              "Run ANALYZE to refresh table stats",
            ],
            answer: "Run ANALYZE to refresh table stats",
            why: "Stale statistics കാരണം planner തെറ്റായ join തിരഞ്ഞെടുത്തു.",
          },
          {
            scenario: "EXPLAIN-ൽ 'Sort Method: external merge Disk: 82400kB' കാണുന്നു.",
            choices: [
              "Add matching index ORDER BY or raise work_mem",
              "Add Read Replica lag cookie",
              "Switch to UDP",
            ],
            answer: "Add matching index ORDER BY or raise work_mem",
            why: "RAM തികയാതെ sort disk-ലേക്ക് spill ചെയ്തതാണ് കാരണം.",
          },
        ],
        quiz: {
          question: "DELETE query-ൽ EXPLAIN ANALYZE ഓടിച്ചാൽ എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "Simulate മാത്രമേ ചെയ്യൂ",
              isCorrect: false,
              feedback: "Plain EXPLAIN (ANALYZE ഇല്ലാതെ) മാത്രമാണ് execute ചെയ്യാതെ plan കാണിക്കുന്നത്.",
            },
            {
              label: "Write statements-ൽ EXPLAIN ANALYZE Postgres നിരസിക്കും",
              isCorrect: false,
              feedback: "Postgres അത് അനുവദിക്കുകയും execute ചെയ്യുകയും ചെയ്യും — അതാണ് അപകടം.",
            },
            {
              label: "ROLLBACK ഇല്ലെങ്കിൽ rows യഥാർത്ഥത്തിൽ delete ആകും",
              isCorrect: true,
              feedback:
                "ANALYZE യഥാർത്ഥ സമയം അളക്കാൻ query execute ചെയ്യും — അതിനാൽ BEGIN ... ROLLBACK നിർബന്ധമാണ്.",
            },
          ],
        },
      },
    },
  },
};

// ── 1.4 Distributed Systems Basics ───────────────────────────────────────────

const CAP_PACELC_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "cap-theorem-and-pacelc-consistency-models-strong-eventual-read-your-writes",
  title: "CAP theorem, PACELC & consistency",
  category: "Type: Distributed trade-off framework",
  oneLiner:
    "When a network link splits two servers (Partition), a system must choose Consistency (refuse stale requests) or Availability (reply with possibly stale data). Even when healthy (PACELC), you still trade Latency vs Consistency.",
  analogy:
    "Two branches of a bank lose their phone line. If a customer asks to withdraw cash: Branch A refuses until the line returns (CP — safe balance), or Branch B pays out risking double withdrawal (AP — always open).",
  whenToUse:
    "USE CP (strong consistency) for bank balances, ticket locks, and auth permissions. USE AP (eventual consistency) for likes, feeds, analytics, and DNS. DO NOT say 'I pick CA and skip P' — real networks always drop packets.",
  complexityOrCost: "Strong consistency costs cross-node RTT · Eventual stays fast",
  commonTrap:
    "Saying 'pick any 2 of C, A, P' as if you can opt out of network partitions — P happens whether you like it or not, so during P the real choice is CP vs AP.",
  guide: {
    whatIsIt:
      "CAP states that during a network partition (P), a distributed data store can guarantee either every read returns the latest write (C) or every non-failing node responds (A), not both. PACELC adds: Else (when the network is healthy), trade Latency vs Consistency.",
    whyItMatters:
      "A classic UX bug is eventual consistency right after a user edits their own profile — they refresh and see their old name! Fixing that with read-your-writes (primary pin or version token) gives fast reads without confusing users.",
    thinkFirst: [
      {
        question:
          "Would serving stale data during a network outage break money, inventory, or security?",
        ifYes: "Pick CP (refuse or fail the unavailable side rather than lie or diverge).",
        ifNo: "Pick AP (stay available and merge/converge later).",
      },
      {
        question: "Does a user expect to immediately see their OWN write after refreshing?",
        ifYes:
          "Add read-your-writes consistency (route that user's reads to the primary for a few seconds).",
        ifNo: "Serving from a nearby read replica cuts latency cheaply.",
      },
    ],
    howItWorks: [
      "Normal operation (E): replicate synchronously for consistency (higher Latency) or asynchronously for speed (lower Latency).",
      "Network split (P): node A cannot reach node B to confirm writes.",
      "CP choice: minority side rejects requests so conflicting balances never happen.",
      "AP choice: both sides accept requests and reconcile later (watch out for split-brain!).",
    ],
    wordsToKnow: [
      {
        term: "Partition (P)",
        plain: "Network cable/switch drop splitting servers that cannot talk.",
      },
      {
        term: "Linearizability (strong)",
        plain: "System behaves like a single copy — every read sees the latest write.",
      },
      {
        term: "Eventual consistency",
        plain: "Replicas may lag briefly, then converge once updates arrive.",
      },
      {
        term: "Read-your-writes",
        plain: "Guarantee that after YOU edit something, YOU immediately see your edit.",
      },
      {
        term: "Split-brain",
        plain: "Two cut-off nodes both think they are leader and accept conflicting writes.",
      },
    ],
    realWorldUse:
      "Banking ledgers & Raft/etcd (CP), shopping carts/DNS/social feeds (AP), and pinning a user to Postgres primary right after profile save (read-your-writes).",
    edgeCases: [
      "Replication lag right after profile update — fix with read-your-writes (primary pin or cookie version token).",
      "Split-brain where two sides both act as leader (prevent with quorum/fencing tokens).",
      "Linearizability vs sequential consistency: linearizability requires every read to respect real-time wall order (sees the latest write globally); sequential consistency only requires all nodes to agree on one logical order, even if slightly lagging behind real time.",
      "PACELC applies even when there is ZERO outage (sync replication adds RTT every write).",
    ],
    codeExample: {
      language: "js",
      title: "Simple read-your-writes hint: pin a user to primary right after a write",
      code: `async function updateProfile(userId, patch, res) {
  await primaryDb.query("UPDATE users SET name = $1 WHERE id = $2", [patch.name, userId]);
  // Next 5 seconds of reads from this user go to primaryDb, not stale replica
  res.setHeader("Set-Cookie", "read_primary_until=" + (Date.now() + 5000));
}

function pickDb(req) {
  const pinUntil = Number(req.cookies.read_primary_until || 0);
  return Date.now() < pinUntil ? primaryDb : readReplicaDb;
}`,
    },
    fadedCode: {
      title: "Route fresh writers to primary — fill the missing line",
      prompt: "Avoid showing a user stale data from a lagging replica right after they saved:",
      codeBefore: `function pickDb(req) {
  const pinUntil = Number(req.cookies.read_primary_until || 0);
  `,
      codeAfter: `
}`,
      options: [
        {
          label: "return Date.now() < pinUntil ? primaryDb : readReplicaDb;",
          isCorrect: true,
          feedback:
            "Fresh writers read their own update from primary; everyone else scales cleanly on replicas.",
        },
        {
          label: "return readReplicaDb;",
          isCorrect: false,
          feedback: "Always reading the replica lets users refresh and see their old profile name!",
        },
        {
          label: "return null;",
          isCorrect: false,
          feedback: "Returning null crashes every request.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A seat-booking service refuses bookings during a datacenter split instead of double-selling seat 12A.",
        choices: [
          "Read-your-writes replica pin",
          "CP (consistency over availability)",
          "AP (availability over consistency)",
        ],
        answer: "CP (consistency over availability)",
        why: "Double-selling a seat is worse than returning temporary unavailable.",
      },
      {
        scenario:
          "A global video platform shows slightly stale view counts (10,412 vs 10,415) so pages stay fast worldwide.",
        choices: [
          "CP + strict quorum lock",
          "Linearizable single-leader reads",
          "AP + eventual consistency",
        ],
        answer: "AP + eventual consistency",
        why: "Exact real-time view counts are unnecessary — fast availability wins.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain CAP theorem and why PACELC matters in real life.",
        "Difference between strong, eventual, and read-your-writes consistency?",
        "How do you stop users from seeing stale data right after editing their profile?",
      ],
      qa: [
        {
          question: "Why is 'pick any 2 of C, A, P' misleading?",
          sampleAnswer:
            "Network partitions are inevitable in distributed systems — you cannot choose to skip P. So during a partition you choose CP or AP. PACELC completes the picture by noting that even when there is no partition, you still trade latency vs consistency.",
        },
        {
          question: "How is linearizability different from sequential consistency?",
          sampleAnswer:
            "Linearizability enforces real-time ordering — once a write completes, every later read anywhere sees it. Sequential consistency only guarantees every node sees writes in the same logical order, even if one replica lags behind real time.",
        },
      ],
    },
    quiz: {
      question:
        "A user saves a new bio, refreshes immediately, and still sees the old bio for 2 seconds because of replica lag. What pattern fixes this cleanly?",
      options: [
        {
          label: "Read-your-writes consistency (pin that user to primary briefly)",
          isCorrect: true,
          feedback:
            "It fixes the user's experience while keeping replica scaling for everyone else.",
        },
        {
          label: "Drop all read replicas forever",
          isCorrect: false,
          feedback: "Too expensive — you only need primary routing right after a user's own write.",
        },
        {
          label: "Increase DNS TTL to 24 hours",
          isCorrect: false,
          feedback: "DNS caching controls IP lookups, not database replication lag.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Distributed trade-off framework",
        oneLiner:
          "Network partition (P) വരുമ്പോൾ Consistency (CP) അല്ലെങ്കിൽ Availability (AP) തിരഞ്ഞെടുക്കണം. സാധാരണ സമയത്ത് (PACELC) Latency vs Consistency ആണ് trade-off.",
        whatIsIt:
          "CAP: network മുറിഞ്ഞാൽ ഏറ്റവും പുതിയ ഡാറ്റ (C) അല്ലെങ്കിൽ എല്ലാവർക്കും മറുപടി (A) — രണ്ടും ഒരുമിച്ച് പറ്റില്ല. PACELC: network ശരിയായിരിക്കുമ്പോഴും വേഗത vs കൃത്യത തീരുമാനിക്കണം.",
        whyItMatters:
          "Profile save ചെയ്ത ഉടനെ refresh ചെയ്യുമ്പോൾ പഴയ പേര് കാണുന്ന lag bug പരിഹരിക്കാൻ read-your-writes ഉപയോഗിക്കാം.",
        analogy:
          "രണ്ട് ബാങ്ക് ശാഖകൾ തമ്മിലുള്ള ഫോൺ ലൈൻ മുറിഞ്ഞു: പണം കൊടുക്കാതെ കാത്തിരിക്കൽ (CP), അല്ലെങ്കിൽ കൊടുത്ത് പിന്നീട് കണക്ക് ശരിയാക്കൽ (AP).",
        realWorldUse:
          "Banking ledgers, Raft/etcd എന്നിവയ്ക്ക് CP; shopping carts, DNS, social feeds എന്നിവയ്ക്ക് AP; profile edit ചെയ്ത ഉടൻ Postgres primary-ലേക്ക് pin ചെയ്യാൻ read-your-writes എന്നിവ ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "പഴയ ഡാറ്റ കാണിച്ചാൽ പണം/security തെറ്റുമോ?",
            ifYes: "CP തിരഞ്ഞെടുക്കുക.",
            ifNo: "AP തിരഞ്ഞെടുക്കുക.",
          },
          {
            question: "User താൻ മാറ്റിയ ഡാറ്റ ഉടനെ കാണണോ?",
            ifYes: "Read-your-writes (primary pin).",
            ifNo: "Replica-ൽ നിന്ന് വേഗം വായിക്കുക.",
          },
        ],
        howItWorks: [
          "സാധാരണ സമയം (E): sync vs async replication.",
          "Partition (P): nodes സംസാരിക്കാൻ പറ്റില്ല.",
          "CP: conflict ഒഴിവാക്കാൻ നിരസിക്കുന്നു.",
          "AP: രണ്ടും സ്വീകരിച്ച് പിന്നീട് sync ചെയ്യുന്നു.",
        ],
        wordsToKnow: [
          { term: "Partition (P)", plain: "Servers തമ്മിലുള്ള network ബന്ധം മുറിയുന്നത്." },
          { term: "Linearizability", plain: "എപ്പോഴും ഏറ്റവും പുതിയ ഡാറ്റ കാണുന്ന strong consistency." },
          { term: "Eventual consistency", plain: "കുറച്ച് സമയത്തിനുള്ളിൽ എല്ലാം ഒരുപോലെയാകുന്ന രീതി." },
          { term: "Read-your-writes", plain: "നാം മാറ്റിയത് നമുക്ക് ഉടൻ തന്നെ കാണാൻ കഴിയുന്നത്." },
          { term: "Split-brain", plain: "രണ്ട് nodes-ഉം തങ്ങളാണ് leader എന്ന് കരുതുന്നത്." },
        ],
        whenToUse: "Banks/bookings-ന് CP. Feeds/views-ന് AP. 'CA' മാത്രം തിരഞ്ഞെടുക്കുമെന്ന് പറയരുത്.",
        complexityOrCost: "Strong: അധിക RTT · Eventual: വേഗതയുള്ളത്",
        commonTrap: "Network partition ഒഴിവാക്കാൻ കഴിയുമെന്ന് കരുതുന്നത്.",
        edgeCases: [
          "Profile update കഴിഞ്ഞ ഉടൻ replica lag വരാം — read-your-writes (primary pin അല്ലെങ്കിൽ version token) വഴി പരിഹരിക്കുക.",
          "രണ്ട് nodes ഒരേ സമയം leader ആകുന്ന split-brain (quorum/fencing tokens വഴി തടയുക).",
          "Linearizability vs sequential consistency: linearizability യഥാർത്ഥ സമയ ക്രമം (real-time order) പാലിച്ച് ഏറ്റവും പുതിയ write ഉറപ്പാക്കുന്നു; sequential consistency എല്ലാ nodes-ഉം ഒരേ logical order കാണുമെന്ന് മാത്രമേ ഉറപ്പാക്കൂ.",
          "Outage ഇല്ലാത്ത സാധാരണ സമയത്തും PACELC ബാധകമാണ് (sync replication ഓരോ write-ലും RTT കൂട്ടും).",
        ],
        interview: {
          howItIsAsked: [
            "CAP-ഉം PACELC-ഉം വിശദീകരിക്കുക.",
            "Strong vs eventual vs read-your-writes?",
            "Profile edit lag എങ്ങനെ പരിഹരിക്കും?",
          ],
          qa: [
            {
              question: "'Pick any 2' എന്തുകൊണ്ട് തെറ്റാണ്?",
              sampleAnswer: "Partition ഒഴിവാക്കാൻ പറ്റില്ല. അതിനാൽ യഥാർത്ഥ തിരഞ്ഞെടുപ്പ് CP vs AP ആണ്.",
            },
            {
              question: "Linearizability-ഉം sequential consistency-ഉം തമ്മിൽ എന്താണ് വ്യത്യാസം?",
              sampleAnswer:
                "Linearizability real-time order പാലിച്ച് എവിടെ നിന്ന് വായിച്ചാലും ഏറ്റവും പുതിയ write ഉറപ്പാക്കുന്നു. Sequential consistency എല്ലാ nodes-ഉം ഒരേ logical order-ൽ writes കാണണമെന്ന് മാത്രമേ നിർബന്ധിക്കൂ.",
            },
          ],
        },
        fadedCode: {
          title: "Read-your-writes — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "Save ചെയ്ത ഉടൻ primary-ൽ നിന്ന് വായിക്കാൻ ഏത് ലൈൻ വേണം?",
          codeBefore: `function pickDb(req) {
  const pinUntil = Number(req.cookies.read_primary_until || 0);
  `,
          codeAfter: `
}`,
          options: [
            {
              label: "return null;",
              isCorrect: false,
              feedback:
                "null തിരികെ നൽകിയാൽ database connection ഇല്ലാതെ എല്ലാ requests-ഉം crash ആകും.",
            },
            {
              label: "return Date.now() < pinUntil ? primaryDb : readReplicaDb;",
              isCorrect: true,
              feedback:
                "Write ചെയ്ത ഉടനെയുള്ള കുറച്ച് സെക്കന്റുകളിൽ ആ user-നെ primaryDb-ലേക്ക് അയച്ചാൽ stale replica bug ഒഴിവാകും; മറ്റുള്ളവർ replicas ഉപയോഗിച്ചോളും.",
            },
            {
              label: "return readReplicaDb;",
              isCorrect: false,
              feedback: "എപ്പോഴും replica മാത്രം വായിച്ചാൽ refresh ചെയ്യുമ്പോൾ പഴയ പേര് തന്നെ കാണിക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Network split വന്നാൽ സീറ്റ് double-sell ചെയ്യാതിരിക്കാൻ booking നിരസിക്കുന്നു.",
            choices: [
              "CP (consistency over availability)",
              "AP (availability over consistency)",
              "Read-your-writes replica pin",
            ],
            answer: "CP (consistency over availability)",
            why: "Double-sell ഒഴിവാക്കാൻ CP ആണ് നല്ലത്.",
          },
          {
            scenario: "Video view count 10,412 vs 10,415 വ്യത്യാസത്തിൽ വേഗം നൽകുന്നു.",
            choices: [
              "Linearizable single-leader reads",
              "AP + eventual consistency",
              "CP + strict quorum lock",
            ],
            answer: "AP + eventual consistency",
            why: "വേഗതയാണ് ഇവിടെ പ്രധാനം.",
          },
        ],
        quiz: {
          question: "Bio save ചെയ്ത ഉടനെ പഴയത് കാണിക്കുന്നത് എങ്ങനെ പരിഹരിക്കാം?",
          options: [
            {
              label: "DNS TTL 24 മണിക്കൂർ ആക്കുക",
              isCorrect: false,
              feedback:
                "DNS caching IP lookup മാത്രമാണ് നിയന്ത്രിക്കുന്നത്; DB replication lag പരിഹരിക്കില്ല.",
            },
            {
              label: "Read-your-writes (ആ user-നെ തൽക്കാലം primary-ൽ pin ചെയ്യുക)",
              isCorrect: true,
              feedback:
                "Edit ചെയ്ത user-നെ മാത്രം കുറച്ച് സെക്കന്റ് primary-ൽ pin ചെയ്താൽ മറ്റുള്ളവർക്ക് replica scaling നിലനിർത്തുകയും bug മാറുകയും ചെയ്യും.",
            },
            {
              label: "എല്ലാ read replicas-ഉം കളയുക",
              isCorrect: false,
              feedback: "മുഴുവൻ replicas കളയുന്നത് വൻ ചെലവാണ് — ആ user-ന്റെ reads മാത്രം pin ചെയ്താൽ മതി.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "Network link cuts between Node A & Node B",
    goal: "Compare CP (refuse conflicting writes) vs AP (keep accepting, reconcile later).",
    leftLabel: "CP (Consistency first)",
    rightLabel: "AP (Availability first)",
    steps: [
      {
        badge: "1 · Split",
        caption: "A switch drops — Node A and Node B cannot reach each other.",
        left: {
          title: "Minority side refuses writes",
          detail: "Prevents diverging balances",
          metric: "503 Unavailable on B",
          progress: 33,
          tone: "warn",
        },
        right: {
          title: "Both sides accept writes",
          detail: "Users stay online",
          metric: "200 OK on A & B",
          progress: 33,
          tone: "primary",
        },
        predict: {
          prompt:
            "For a wallet balance ledger, which behavior avoids silent double-spending during the split?",
          options: [
            {
              label: "CP (refuse minority writes)",
              isCorrect: true,
              feedback: "Yes! Refusing briefly beats letting the same money be spent twice.",
            },
            {
              label: "AP (accept on both sides)",
              isCorrect: false,
              feedback: "AP allows both sides to spend the same balance offline!",
            },
          ],
        },
      },
      {
        badge: "2 · During outage",
        caption: "CP stays consistent at the cost of availability. AP accepts conflicting spends.",
        left: {
          title: "Majority A serves safely",
          detail: "B waits for quorum",
          metric: "Zero divergent writes",
          progress: 70,
          tone: "ok",
        },
        right: {
          title: "A & B both spend $50",
          detail: "Neither sees the other",
          metric: "Two conflicting writes!",
          progress: 70,
          tone: "bad",
        },
      },
      {
        badge: "3 · Healed",
        caption: "Link returns. CP has zero conflicts. AP must merge or resolve conflicting edits.",
        left: {
          title: "Single clean truth",
          detail: "Zero reconciliation bugs",
          metric: "Consistent ledger",
          progress: 100,
          tone: "ok",
        },
        right: {
          title: "Needs conflict resolution",
          detail: "CRDT / last-write-wins",
          metric: "Always online trade-off",
          progress: 100,
          tone: "warn",
        },
      },
    ],
  },
};

const REPLICATION_PARTITIONING_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "replication-and-partitioning-concepts",
  title: "Replication & partitioning (sharding)",
  category: "Type: Database scaling primitives",
  oneLiner:
    "Replication copies the SAME data onto multiple nodes for read scale and failover. Partitioning (sharding) splits DIFFERENT slices of data across nodes so one machine never hits storage or write limits.",
  analogy:
    "Replication is printing 3 copies of the same cookbook so 3 chefs read at once. Sharding is splitting a giant encyclopedia into A–G, H–P, and Q–Z shelves.",
  whenToUse:
    "USE replication first (simple read scaling + high availability). USE sharding ONLY when a single primary's writes or disk genuinely outgrow vertical scaling. DO NOT shard early — cross-shard joins and transactions hurt badly.",
  complexityOrCost: "Consistent hashing moves only ~1/N keys when adding a shard",
  commonTrap:
    "Sharding naively with hash(key) % N — adding one server remaps almost every single key! Use consistent hashing instead. And watch hot 'celebrity' keys.",
  guide: {
    whatIsIt:
      "Most apps start with one primary Postgres + async read replicas (replication). When write QPS or multi-TB storage exceeds one primary, you shard rows by a key (tenant_id, user_id) across independent databases.",
    whyItMatters:
      "Sharding too early triples complexity (scatter-gather queries, cross-shard transactions). Understanding replication lag, quorum (R + W > N), and consistent hashing keeps distributed storage boring and reliable.",
    thinkFirst: [
      {
        question: "Is your bottleneck read traffic or surviving a dead server?",
        ifYes: "Add read replicas (replication) — much simpler than sharding.",
        ifNo: "Only shard when single-primary writes or storage max out.",
      },
      {
        question: "If sharding, can one celebrity user/tenant overwhelm a single shard?",
        ifYes: "Avoid pure tenant_id hotspots — add key salting or dedicate/split hot tenants.",
        ifNo: "Hash by evenly distributed high-cardinality key with consistent hashing.",
      },
    ],
    howItWorks: [
      "Replication: primary accepts writes, streams WAL/events to replicas (sync or async).",
      "Async lag risk: sudden primary crash can lose the latest un-replicated writes.",
      "Quorum systems (N replicas): pick R + W > N so every read overlaps at least one latest write.",
      "Sharding: router hashes shard key onto a consistent hash ring to pick the owning shard.",
      "When adding a shard on a consistent hash ring, only neighboring key ranges move (~1/N).",
    ],
    wordsToKnow: [
      { term: "Replication", plain: "Copying the same data to extra nodes for reads & backups." },
      {
        term: "Sharding (partitioning)",
        plain: "Splitting different rows across nodes to scale writes & disk.",
      },
      {
        term: "Quorum (R + W > N)",
        plain: "Overlapping read/write votes guaranteeing you see fresh data.",
      },
      {
        term: "Hot shard / celebrity key",
        plain: "One mega-user putting 80% of traffic on a single shard.",
      },
      {
        term: "Consistent hashing",
        plain: "Hash ring trick so adding a server moves minimal data.",
      },
    ],
    realWorldUse:
      "Postgres streaming read replicas, Redis Cluster, DynamoDB/Cassandra hash partitions.",
    edgeCases: [
      "Async replication lag losing recent writes on sudden leader failover.",
      "GC pauses mistaken for dead nodes (partial-failure detection via heartbeats/timeouts).",
      "Cross-shard transactions and scatter-gather queries hurting tail latency.",
      "Hot partition overload (celebrity account posting viral content).",
    ],
    codeExample: {
      language: "js",
      title: "Why naive modulo sharding breaks vs consistent hashing concept",
      code: `// FRAGILE: adding 1 shard changes N (3 -> 4), remapping ~75% of keys!
function naiveShard(userId, shardCount) {
  return hash(userId) % shardCount;
}

// BETTER: assign shards + virtual nodes on a sorted ring (0..2^32-1)
// Find the first ring point >= hash(userId) using binary search`,
    },
    fadedCode: {
      title: "Quorum consistency rule — fill the missing condition",
      prompt:
        "With N = 3 replicas, which overlap rule guarantees a read sees at least one node with the latest write?",
      codeBefore: `const N = 3, W = 2, R = 2;
const strongOverlap = `,
      codeAfter: `; // true (2 + 2 > 3)`,
      options: [
        {
          label: "R + W < N",
          isCorrect: false,
          feedback: "Then a read could hit only stale replicas that missed the latest write.",
        },
        {
          label: "R === W",
          isCorrect: false,
          feedback: "For example R=1, W=1 on N=3 still misses fresh writes.",
        },
        {
          label: "R + W > N",
          isCorrect: true,
          feedback:
            "Pigeonhole principle: if W writes and R reads sum above N, at least 1 replica overlaps!",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "Your app is 95% reads and 5% writes; DB CPU is pegged serving SELECTs.",
        choices: [
          "Cross-region sharding",
          "Switch to write-ahead compaction",
          "Read replicas (replication)",
        ],
        answer: "Read replicas (replication)",
        why: "Replicating reads avoids the huge complexity of sharding.",
      },
      {
        scenario:
          "One celebrity user generates 50% of all comments, melting shard #2 while shards #1/#3 sit idle.",
        choices: [
          "Hot partition (salt/split key)",
          "Add more read replicas only",
          "Raise connection pool size",
        ],
        answer: "Hot partition (salt/split key)",
        why: "Uneven key distribution breaks hash sharding.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Replication vs sharding?",
        "What is consistent hashing?",
        "How does quorum R + W > N work?",
      ],
      qa: [
        {
          question: "Why not just shard on Day 1?",
          sampleAnswer:
            "Sharding kills easy joins, foreign keys, and single-node transactions, and introduces hot keys and scatter-gather latency. Scale vertically and add read replicas first.",
        },
        {
          question: "How does R + W > N work in a quorum-replicated store?",
          sampleAnswer:
            "With N total replicas, if every write confirms on W nodes and every read queries R nodes where R + W > N, the read set is mathematically guaranteed to overlap at least one node holding the newest write.",
        },
      ],
    },
    quiz: {
      question:
        "When you add a 4th shard to a 3-shard system, why does consistent hashing beat hash(key) % N?",
      options: [
        {
          label: "It removes the need for backups",
          isCorrect: false,
          feedback: "Sharding splits data; you still need replication/backups.",
        },
        {
          label: "It eliminates cross-shard JOIN latency completely",
          isCorrect: false,
          feedback: "Consistent hashing minimizes rebalancing movement, not cross-shard queries.",
        },
        {
          label: "It moves only ~1/4 of keys instead of remapping almost everything",
          isCorrect: true,
          feedback: "Virtual nodes on a ring keep rebalancing fast and minimal.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database scaling primitives",
        oneLiner:
          "Replication ഒരേ ഡാറ്റ പല nodes-ൽ പകർത്തി reads/failover നൽകുന്നു. Sharding വ്യത്യസ്ത ഡാറ്റ പങ്കിട്ട് writes/disk scale ചെയ്യുന്നു.",
        whatIsIt:
          "ആദ്യം read replicas ഉപയോഗിക്കുക. Writes ഒരു primary-ക്ക് താങ്ങാൻ പറ്റാതാകുമ്പോൾ മാത്രം sharding ഉപയോഗിക്കുക.",
        whyItMatters:
          "നേരത്തെ sharding ചെയ്താൽ joins ഉം transactions ഉം ബുദ്ധിമുട്ടാകും. Consistent hashing rebalancing എളുപ്പമാക്കുന്നു.",
        analogy:
          "Replication: ഒരേ പുസ്തകത്തിന്റെ 3 copy. Sharding: വലിയ encyclopedia A–G, H–P, Q–Z ആയി പങ്കിടുന്നത്.",
        realWorldUse:
          "Postgres streaming read replicas, Redis Cluster, DynamoDB/Cassandra hash partitions എന്നിവയെല്ലാം വലിയ traffic താങ്ങാൻ replication-ഉം sharding-ഉം ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "പ്രശ്നം reads അല്ലെങ്കിൽ failover ആണോ?",
            ifYes: "Read replicas ചേർക്കുക.",
            ifNo: "Writes/disk തികയാതെ വന്നാൽ മാത്രം shard ചെയ്യുക.",
          },
          {
            question: "ഒരു celebrity key ഒറ്റ shard നിറയ്ക്കുമോ?",
            ifYes: "Key salting അല്ലെങ്കിൽ split ചെയ്യുക.",
            ifNo: "Consistent hashing ഉപയോഗിക്കുക.",
          },
        ],
        howItWorks: [
          "Replication: primary writes സ്വീകരിച്ച് WAL/events replicas-ലേക്ക് അയക്കുന്നു.",
          "Async lag ഉണ്ടായാൽ leader പെട്ടെന്ന് വീഴുമ്പോൾ പുതിയ writes നഷ്ടപ്പെടാം.",
          "Quorum (N replicas): ഏറ്റവും പുതിയ write കാണാൻ R + W > N തിരഞ്ഞെടുക്കുക.",
          "Sharding: router shard key hash ചെയ്ത് consistent hash ring വഴി shard കണ്ടെത്തുന്നു.",
          "Consistent hash ring-ൽ പുതിയ shard ചേർത്താൽ അടുത്തുള്ള ~1/N keys മാത്രം മാറ്റിയാൽ മതി.",
        ],
        wordsToKnow: [
          { term: "Replication", plain: "ഒരേ ഡാറ്റ പല nodes-ൽ സൂക്ഷിക്കുന്നത്." },
          { term: "Sharding", plain: "വ്യത്യസ്ത rows പല servers-ൽ പങ്കിടുന്നത്." },
          { term: "Quorum (R + W > N)", plain: "പുതിയ ഡാറ്റ ഉറപ്പാക്കുന്ന vote നിയമം." },
          { term: "Hot shard", plain: "ഒരു വലിയ user ഒറ്റ shard നിറയ്ക്കുന്നത്." },
          { term: "Consistent hashing", plain: "Server ചേർത്താൽ കുറഞ്ഞ ഡാറ്റ മാത്രം മാറ്റുന്ന രീതി." },
        ],
        whenToUse: "ആദ്യം replication. Writes നിറയുമ്പോൾ മാത്രം sharding.",
        complexityOrCost: "Consistent hashing ~1/N keys മാത്രം മാറ്റുന്നു",
        commonTrap: "hash(key) % N ഉപയോഗിക്കുന്നത് — shard കൂട്ടുമ്പോൾ മിക്ക ഡാറ്റയും മാറും.",
        edgeCases: [
          "Async replication lag.",
          "GC pause mistaken for dead node.",
          "Scatter-gather latency.",
          "Hot keys.",
        ],
        interview: {
          howItIsAsked: ["Replication vs sharding?", "Consistent hashing?", "Quorum R + W > N?"],
          qa: [
            {
              question: "ആദ്യ ദിവസം തന്നെ shard ചെയ്യാത്തത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "Joins, transactions, hot keys എല്ലാം സങ്കീർണ്ണമാകും. ആദ്യം vertical scale + replicas.",
            },
            {
              question: "Quorum (R + W > N) എങ്ങനെ പ്രവർത്തിക്കുന്നു?",
              sampleAnswer:
                "N replicas-ൽ W nodes-ൽ write ഉറപ്പാക്കുകയും R nodes-ൽ read ചെയ്യുകയും ചെയ്യുമ്പോൾ R + W > N ആണെങ്കിൽ കുറഞ്ഞത് 1 node-ലെങ്കിലും ഏറ്റവും പുതിയ write ഉണ്ടെന്ന് ഉറപ്പാണ്.",
            },
          ],
        },
        fadedCode: {
          title: "Quorum rule — വിട്ട ഭാഗം തിരഞ്ഞെടുക്കുക",
          prompt: "N = 3-ൽ പുതിയ write ഉറപ്പാക്കുന്ന rule ഏത്?",
          codeBefore: `const N = 3, W = 2, R = 2;
const strongOverlap = `,
          codeAfter: `; // true (2 + 2 > 3)`,
          options: [
            {
              label: "R + W > N",
              isCorrect: true,
              feedback:
                "W writes ഉം R reads ഉം കൂട്ടുമ്പോൾ N-നേക്കാൾ കൂടുതലായാൽ കുറഞ്ഞത് 1 replica-യിലെങ്കിലും ഏറ്റവും പുതിയ write ഉറപ്പായും ഉണ്ടാകും.",
            },
            {
              label: "R + W < N",
              isCorrect: false,
              feedback: "R + W < N ആയാൽ read കേവലം പഴയ replicas-ൽ മാത്രം തട്ടി stale ഡാറ്റ വരാം.",
            },
            {
              label: "R === W",
              isCorrect: false,
              feedback: "N = 3-ൽ R=1, W=1 ആണെങ്കിൽ തുല്യമാണെങ്കിലും പുതിയ write നഷ്ടപ്പെടാൻ സാധ്യതയുണ്ട്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "95% reads ആണ്, SELECT കാരണം DB CPU 100%.",
            choices: [
              "Switch to write-ahead compaction",
              "Read replicas (replication)",
              "Cross-region sharding",
            ],
            answer: "Read replicas (replication)",
            why: "ഏറ്റവും ലളിതമായ പരിഹാരം.",
          },
          {
            scenario: "ഒരു celebrity user shard #2 നിറയ്ക്കുന്നു.",
            choices: [
              "Add more read replicas only",
              "Raise connection pool size",
              "Hot partition (salt/split key)",
            ],
            answer: "Hot partition (salt/split key)",
            why: "Uneven distribution ആണ് കാരണം.",
          },
        ],
        quiz: {
          question: "4-ാമത്തെ shard ചേർക്കുമ്പോൾ consistent hashing മികച്ചതാകുന്നത് എന്തുകൊണ്ട്?",
          options: [
            {
              label: "എല്ലാ keys-ഉം മാറ്റാതെ ~1/4 മാത്രം മാറ്റുന്നത് കൊണ്ട്",
              isCorrect: true,
              feedback:
                "Hash ring-ലെ virtual nodes കാരണം server ചേർത്താൽ അടുത്തുള്ള ചെറിയ ഭാഗം ഡാറ്റ മാത്രമേ മാറ്റേണ്ടി വരൂ.",
            },
            {
              label: "Backup വേണ്ടാത്തതുകൊണ്ട്",
              isCorrect: false,
              feedback:
                "Sharding ഡാറ്റ പങ്കിടുക മാത്രമേ ചെയ്യൂ — സുരക്ഷയ്ക്ക് replication/backups എപ്പോഴും വേണം.",
            },
            {
              label: "Cross-shard JOIN latency ഇല്ലാതാകുന്നത് കൊണ്ട്",
              isCorrect: false,
              feedback:
                "Consistent hashing rebalancing മാത്രമേ എളുപ്പമാക്കൂ; cross-shard JOIN ചെലവ് കുറയ്ക്കില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "flow",
    title: "Write to primary, replicate, and scale reads",
    goal: "Follow how writes hit one owning shard leader and replicate for read scale.",
    nodes: [
      { id: "router", label: "Router", sublabel: "Consistent hash", col: 0, row: 0 },
      { id: "primary", label: "Shard Leader", sublabel: "Writes + WAL", col: 1, row: 0 },
      { id: "rep1", label: "Replica A1", sublabel: "Read scale", col: 2, row: 0 },
      { id: "rep2", label: "Replica A2", sublabel: "Failover", col: 2, row: 1 },
    ],
    edges: [
      { id: "w", from: "router", to: "primary", label: "POST write" },
      { id: "r1", from: "primary", to: "rep1", label: "WAL stream" },
      { id: "r2", from: "primary", to: "rep2", label: "WAL stream" },
    ],
    steps: [
      {
        badge: "1 · Route",
        caption:
          "Router hashes the shard key onto the consistent hash ring to find Shard A's leader.",
        activeNodeIds: ["router", "primary"],
        activeEdgeIds: ["w"],
        packet: { edgeId: "w", label: "write", tone: "primary" },
        nodeStates: [],
        metrics: [],
      },
      {
        badge: "2 · Replicate",
        caption: "Leader commits locally and streams WAL updates to Replicas A1 and A2.",
        activeNodeIds: ["primary", "rep1", "rep2"],
        activeEdgeIds: ["r1", "r2"],
        packet: { edgeId: "r1", label: "WAL", tone: "warn" },
        predict: {
          prompt:
            "With async replication, if Shard A Leader dies 5 ms after replying OK (before WAL reaches A1/A2), what happens?",
          options: [
            {
              label: "Replicas magically recover it anyway",
              isCorrect: false,
              feedback: "If the bytes never left the dead leader, replicas do not have them.",
            },
            {
              label: "That newest write can be lost on failover",
              isCorrect: true,
              feedback:
                "Yes! Sync replication avoids data loss at the cost of extra write latency.",
            },
          ],
        },
        nodeStates: [],
        metrics: [],
      },
      {
        badge: "3 · Scale Reads",
        caption:
          "Read replicas absorb 95% of SELECT load cleanly while Leader stays focused on writes.",
        activeNodeIds: ["rep1", "rep2"],
        activeEdgeIds: [],
        nodeStates: [
          { id: "rep1", tone: "ok", tag: "read OK" },
          { id: "rep2", tone: "ok", tag: "standby" },
        ],
        metrics: [],
      },
    ],
  },
};

const IDEMPOTENCY_RETRIES_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "idempotency-retries-and-why-exactly-once-delivery-is-hard",
  title: "Idempotency, retries & duplicates",
  category: "Type: Reliability pattern (safe retries)",
  oneLiner:
    "Because a client timeout can happen AFTER the server already saved a payment, true exactly-once delivery over a network is impossible. Combine at-least-once retries with an Idempotency-Key so retries stay 100% safe.",
  analogy:
    "Writing a unique check number on a payment request: if you mail it twice because the receipt got lost, the bank sees check #9482 already cleared and hands back the original receipt instead of charging you twice.",
  whenToUse:
    "USE Idempotency-Key + atomic DB record for payments, order creation, webhooks, and queue workers. USE bounded retries + exponential backoff + full jitter. DO NOT blindly retry non-idempotent POSTs or run infinite retries during an outage.",
  complexityOrCost: "1 extra key column/unique index · eliminates double charges",
  commonTrap:
    "Retry storms — every failing client retries immediately at the same interval, multiplying outage load 10x and preventing the server from ever recovering.",
  guide: {
    whatIsIt:
      "Networks drop packets, delay ACKs, and reorder messages. When a POST /charge times out after 5s, the client CANNOT tell if the server failed or succeeded and only the reply dropped. An Idempotency-Key saved in the same DB transaction turns repeated calls into 'return the first saved result'.",
    whyItMatters:
      "Without idempotency, one flaky mobile signal charges a customer's card twice or sends 4 duplicate emails. Without jittered backoff, retries turn tiny glitches into full cascading outages.",
    thinkFirst: [
      {
        question:
          "Can retrying this request cause a side effect (charge money, create order, send email)?",
        ifYes:
          "Require an Idempotency-Key with a UNIQUE constraint saved atomically in the same DB transaction.",
        ifNo: "GET/PUT/DELETE are naturally idempotent when designed carefully.",
      },
      {
        question: "What if a client reuses the same Idempotency-Key with a DIFFERENT payload?",
        ifYes:
          "Compare payload hash and reject with 409 or 422 — never silently return the wrong receipt!",
        ifNo: "Return the cached original response safely.",
      },
    ],
    howItWorks: [
      "Client generates a UUID Idempotency-Key before the first attempt and sends it on every retry.",
      "Server checks DB for that key inside a transaction (unique constraint stops concurrent races).",
      "If key is NEW: reserve/process atomically, save status + response JSON + payload hash, return 200.",
      "If key EXISTS with same hash: return the saved original response without re-charging.",
      "If key EXISTS with different hash: reject with 409/422.",
      "If key is still IN FLIGHT: return 409 Conflict so the duplicate waits briefly.",
    ],
    wordsToKnow: [
      {
        term: "Idempotent",
        plain: "Running the same request 1 time or 5 times produces the exact same end state.",
      },
      {
        term: "At-least-once delivery",
        plain: "System retries until acknowledged — so duplicates WILL happen.",
      },
      {
        term: "Idempotency-Key",
        plain: "Unique client request ID preventing duplicate side effects.",
      },
      {
        term: "Exponential backoff + jitter",
        plain: "Wait 1s, 2s, 4s + random ms so clients do not retry in lockstep.",
      },
      {
        term: "Retry storm",
        plain: "Unbounded retries multiplying traffic on an already struggling service.",
      },
    ],
    realWorldUse: "Stripe API Idempotency-Key headers, webhook receivers, BullMQ/SQS consumers.",
    edgeCases: [
      "Client timeout after server commit — impossible to tell without an Idempotency-Key.",
      "Reusing same key with a different request body (reject with 409/422).",
      "Two identical retries arriving simultaneously in parallel (unique DB constraint blocks the double run).",
      "Out-of-order webhooks/events — guard state transitions with a version or timestamp.",
    ],
    codeExample: {
      language: "js",
      title: "Bounded exponential backoff with full jitter (no retry storm)",
      code: `async function fetchWithRetry(fn, maxAttempts = 4) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxAttempts - 1) throw err;
      const capMs = Math.min(10_000, 300 * 2 ** attempt);
      const waitMs = Math.random() * capMs; // full jitter spreads callers
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
}`,
    },
    fadedCode: {
      title: "Prevent lockstep retry storms — fill the missing line",
      prompt: "Which delay line spreads thousands of failing clients randomly across time?",
      codeBefore: `const capMs = Math.min(10_000, 300 * 2 ** attempt);
`,
      codeAfter: `
await new Promise((r) => setTimeout(r, waitMs));`,
      options: [
        {
          label: "const waitMs = 300;",
          isCorrect: false,
          feedback: "Constant retry keeps pounding the server without backing off.",
        },
        {
          label: "const waitMs = Math.random() * capMs;",
          isCorrect: true,
          feedback:
            "Full jitter breaks synchronization so clients stop hammering the server on the exact same millisecond.",
        },
        {
          label: "const waitMs = 0;",
          isCorrect: false,
          feedback:
            "Zero wait triggers an instant retry storm that crashes the recovering service!",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A mobile app POST /payments timed out; did the bank charge the card or did the response drop?",
        choices: [
          "Retry with same Idempotency-Key",
          "Generate brand new key & retry",
          "Switch to fire-and-forget UDP",
        ],
        answer: "Retry with same Idempotency-Key",
        why: "Reusing the same key guarantees effectively-once charging.",
      },
      {
        scenario:
          "Every microservice retries immediately 10 times when Postgres hiccups, keeping CPU at 100%.",
        choices: [
          "Disable transaction isolation",
          "Retry storm (add cap + backoff + jitter)",
          "Increase client timeout to 10 min",
        ],
        answer: "Retry storm (add cap + backoff + jitter)",
        why: "Capping retries and jittering waits lets the overloaded DB recover.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Why is exactly-once delivery hard over a network?",
        "How do you design an idempotent payment endpoint?",
        "How do you prevent retry storms?",
      ],
      qa: [
        {
          question: "How do you achieve effectively-once payments?",
          sampleAnswer:
            "Accept at-least-once delivery and make handlers idempotent: store a unique Idempotency-Key + payload hash + saved response atomically in the same DB transaction as the ledger write.",
        },
        {
          question: "Why add random jitter on top of exponential backoff?",
          sampleAnswer:
            "Without jitter, every failed client retries at the exact same 1s, 2s, 4s marks, creating synchronized traffic waves that knock the recovering server back down. Full jitter spreads retries smoothly over time.",
        },
      ],
    },
    quiz: {
      question:
        "A client retries a POST with the SAME Idempotency-Key, but changes amount from $10 to $500. What should the server do?",
      options: [
        {
          label: "Silently return the old $10 receipt as if $500 succeeded",
          isCorrect: false,
          feedback:
            "Returning a mismatched receipt hides a serious caller bug — always check payload hash.",
        },
        {
          label: "Reject with 409/422 (payload mismatch)",
          isCorrect: true,
          feedback: "Never silently charge the wrong amount or return a mismatched receipt.",
        },
        {
          label: "Charge $500 too",
          isCorrect: false,
          feedback: "That violates idempotency and causes double billing.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Reliability pattern (സുരക്ഷിത retries)",
        oneLiner:
          "Server commit ചെയ്ത ശേഷവും client-ന് timeout വരാം. അതിനാൽ at-least-once retry + Idempotency-Key ചേർത്താണ് ഇരട്ട payment തടയുന്നത്.",
        whatIsIt:
          "POST /charge timeout ആയാൽ charge നടന്നോ എന്ന് client-ന് അറിയില്ല. ഒരേ Idempotency-Key DB-ൽ unique ആയി സൂക്ഷിച്ചാൽ retry ചെയ്യുമ്പോൾ പഴയ മറുപടി തന്നെ തിരികെ നൽകും.",
        whyItMatters:
          "ഇതില്ലെങ്കിൽ flaky network കാരണം customer-ന് രണ്ടുതവണ charge ആകും. Backoff+jitter ഇല്ലെങ്കിൽ retry storm സർവർ തകർക്കും.",
        analogy:
          "ചെക്ക് നമ്പർ എഴുതി കൊടുക്കുന്നതുപോലെയാണ് — രസീത് നഷ്ടപ്പെട്ട് വീണ്ടും അയച്ചാലും ബാങ്ക് രണ്ടുതവണ പണം എടുക്കില്ല.",
        realWorldUse:
          "Stripe API Idempotency-Key headers, payment/webhook receivers, SQS അല്ലെങ്കിൽ BullMQ queue workers എന്നിവയിലെല്ലാം സുരക്ഷിത retries-നായി ഇത് ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Retry ചെയ്താൽ double charge/email നടക്കുമോ?",
            ifYes: "Unique Idempotency-Key same transaction-ൽ സൂക്ഷിക്കുക.",
            ifNo: "GET/PUT/DELETE സാധാരണ idempotent ആണ്.",
          },
          {
            question: "ഒരേ key-ൽ വ്യത്യസ്ത payload വന്നാൽ?",
            ifYes: "409/422 തള്ളുക.",
            ifNo: "Saved response തിരികെ നൽകുക.",
          },
        ],
        howItWorks: [
          "Client UUID key ഉണ്ടാക്കുന്നു.",
          "DB unique constraint നോക്കുന്നു.",
          "പുതിയതാണെങ്കിൽ save ചെയ്യുന്നു.",
          "പഴയതാണെങ്കിൽ saved response നൽകുന്നു.",
          "Payload മാറിയാൽ 409/422.",
          "In-flight ആണെങ്കിൽ 409.",
        ],
        wordsToKnow: [
          { term: "Idempotent", plain: "1 തവണ ഓടിയാലും 5 തവണ ഓടിയാലും ഒരേ ഫലം." },
          { term: "At-least-once", plain: "ACK കിട്ടും വരെ retry ചെയ്യുന്നത് (duplicates വരും)." },
          { term: "Idempotency-Key", plain: "Duplicate തടയുന്ന unique request ID." },
          { term: "Backoff + jitter", plain: "ക്രമമായി സമയം കൂട്ടി random delay ചേർത്ത് retry ചെയ്യൽ." },
          { term: "Retry storm", plain: "എല്ലാ clients-ഉം ഒരുമിച്ച് retry ചെയ്ത് server തകർക്കുന്നത്." },
        ],
        whenToUse:
          "Payments, orders, webhooks, queue workers എന്നിവയിൽ ഇരട്ട side effects തടയാൻ Idempotency-Key ഉപയോഗിക്കുക. Outage സമയത്ത് infinite retries അല്ലെങ്കിൽ backoff ഇല്ലാത്ത retries ഒരിക്കലും ചെയ്യരുത്.",
        complexityOrCost: "1 unique key column · double charge ഇല്ല",
        commonTrap: "Jitter ഇല്ലാതെ ഉടൻ retry ചെയ്ത് outage വലുതാക്കുന്നത്.",
        edgeCases: [
          "Timeout after commit.",
          "Key reuse with different body.",
          "Concurrent duplicate retries.",
          "Out-of-order webhooks.",
        ],
        interview: {
          howItIsAsked: [
            "Exactly-once എന്തുകൊണ്ട് പ്രയാസം?",
            "Idempotent payment API എങ്ങനെ നിർമ്മിക്കും?",
            "Retry storm എങ്ങനെ തടയും?",
          ],
          qa: [
            {
              question: "Effectively-once എങ്ങനെ നേടും?",
              sampleAnswer:
                "At-least-once retry + DB transaction-ൽ unique Idempotency-Key സൂക്ഷിക്കുക.",
            },
            {
              question: "Exponential backoff-ന് പുറമെ random jitter എന്തിന്?",
              sampleAnswer:
                "Jitter ഇല്ലെങ്കിൽ എല്ലാ clients-ഉം കൃത്യം 1s, 2s, 4s-ൽ ഒരുമിച്ച് retry ചെയ്ത് recover ചെയ്യുന്ന server വീണ്ടും വീഴ്ത്തും. Full jitter load ചിതറിക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "Full jitter backoff — വിട്ട ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "Clients ഒരേ സമയം retry ചെയ്യാതിരിക്കാൻ ഏത് ലൈൻ വേണം?",
          codeBefore: `const capMs = Math.min(10_000, 300 * 2 ** attempt);
`,
          codeAfter: `
await new Promise((r) => setTimeout(r, waitMs));`,
          options: [
            {
              label: "const waitMs = 0;",
              isCorrect: false,
              feedback: "Wait പൂജ്യമാക്കിയാൽ പരാജയപ്പെട്ട server-നെ വീണ്ടും തകർക്കുന്ന retry storm ഉണ്ടാകും.",
            },
            {
              label: "const waitMs = 300;",
              isCorrect: false,
              feedback:
                "Constant 300ms backoff ഇല്ലാത്തതിനാൽ overloaded server-നെ വീണ്ടും ശല്യപ്പെടുത്തിക്കൊണ്ടേയിരിക്കും.",
            },
            {
              label: "const waitMs = Math.random() * capMs;",
              isCorrect: true,
              feedback:
                "Full jitter (random wait) clients ഒരുമിച്ച് ഒരേ millisecond-ൽ ഇടിച്ചു കയറുന്നത് തടഞ്ഞ് retry storm ഒഴിവാക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "POST /payments timeout ആയി — charge നടന്നോ എന്ന് അറിയില്ല.",
            choices: [
              "Generate brand new key & retry",
              "Switch to fire-and-forget UDP",
              "Retry with same Idempotency-Key",
            ],
            answer: "Retry with same Idempotency-Key",
            why: "ഒരേ key double charge തടയും.",
          },
          {
            scenario: "എല്ലാ services-ഉം ഉടൻ 10 തവണ retry ചെയ്ത് DB 100% CPU-ൽ കുടുങ്ങി.",
            choices: [
              "Retry storm (add cap + backoff + jitter)",
              "Increase client timeout to 10 min",
              "Disable transaction isolation",
            ],
            answer: "Retry storm (add cap + backoff + jitter)",
            why: "Backoff + jitter വേണം.",
          },
        ],
        quiz: {
          question: "ഒരേ key-ൽ തുക $10 മാറ്റി $500 ആക്കി വന്നാൽ എന്ത് ചെയ്യണം?",
          options: [
            {
              label: "$500 കൂടി charge ചെയ്യുക",
              isCorrect: false,
              feedback: "അത് idempotency തകർത്ത് customer-ന് ഇരട്ട ബിൽ ഉണ്ടാക്കും.",
            },
            {
              label: "പഴയ $10 receipt നിശബ്ദമായി തിരികെ നൽകുക",
              isCorrect: false,
              feedback:
                "വ്യത്യസ്ത payload മറയ്ക്കുന്നത് വലിയ caller bug ഒളിപ്പിക്കും — payload hash പരിശോധിക്കണം.",
            },
            {
              label: "409/422 payload mismatch ആയി തള്ളുക",
              isCorrect: true,
              feedback:
                "ഒരേ Idempotency-Key വ്യത്യസ്ത തുകയുമായി വന്നാൽ തെറ്റായ charge അല്ലെങ്കിൽ തെറ്റായ receipt ഒഴിവാക്കാൻ 409/422 നൽകി തള്ളണം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "compare",
    title: "POST /charge times out after server commits",
    goal: "Watch what happens on retry without vs with an Idempotency-Key.",
    leftLabel: "No Idempotency-Key",
    rightLabel: "With Idempotency-Key",
    steps: [
      {
        badge: "1 · Commit",
        caption: "Attempt #1 charges $50 and saves the receipt atomically in Postgres.",
        left: {
          title: "Charges $50 (no key saved)",
          detail: "No dedup record stored",
          metric: "Ledger: -$50",
          progress: 33,
          tone: "warn",
        },
        right: {
          title: "Charges $50 + saves key #k9",
          detail: "Same DB transaction",
          metric: "Ledger: -$50 + #k9",
          progress: 33,
          tone: "primary",
        },
      },
      {
        badge: "2 · Reply lost",
        caption: "The HTTP response drops on flaky mobile Wi-Fi. Both clients retry.",
        left: {
          title: "Phone assumes failure",
          detail: "Retries blind POST /charge",
          metric: "No key to recognize retry",
          progress: 70,
          tone: "bad",
        },
        right: {
          title: "Phone retries with key #k9",
          detail: "DB hits UNIQUE #k9",
          metric: "Saved receipt found",
          progress: 70,
          tone: "primary",
        },
        predict: {
          prompt:
            "On attempt #2, what does the server do when Idempotency-Key #k9 already exists with the same payload?",
          options: [
            {
              label: "Return the original $50 receipt (no second charge)",
              isCorrect: true,
              feedback: "Yes! Effectively-once behavior without impossible network guarantees.",
            },
            {
              label: "Charge another $50",
              isCorrect: false,
              feedback: "That only happens when there is no Idempotency-Key.",
            },
          ],
        },
      },
      {
        badge: "3 · Retry result",
        caption:
          "Without a key, the customer is charged $100. With the key, they are charged $50 cleanly.",
        left: {
          title: "Charged TWICE ($100)!",
          detail: "Support ticket + refund bug",
          metric: "2 ledger rows",
          progress: 100,
          tone: "bad",
        },
        right: {
          title: "Charged ONCE ($50)",
          detail: "Original receipt replayed",
          metric: "1 ledger row (safe!)",
          progress: 100,
          tone: "ok",
        },
      },
    ],
  },
};

const CONSENSUS_RAFT_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "consensus-raft-at-a-conceptual-level-clocks-and-ordering-leader-election",
  title: "Consensus (Raft), clocks & leaders",
  category: "Type: Advanced distributed coordination",
  oneLiner:
    "Raft keeps a small cluster agreeing on one ordered log using a majority quorum (2f + 1 nodes tolerate f failures). Never trust Date.now() across machines — use logical clocks, sequence numbers, or fencing tokens.",
  analogy:
    "A committee of 5 elects one chair (needs 3 votes). If 2 chairs ever disagree after a pause, the numbered term/gavel (fencing token) proves which order is newest.",
  whenToUse:
    "USE Raft-backed stores (etcd, Consul, CockroachDB) for small critical coordination metadata, leader election, and distributed config. DO NOT put huge high-throughput bulk traffic through one Raft consensus group, and DO NOT trust server wall clocks (Date.now()) to order distributed writes.",
  complexityOrCost: "Odd cluster sizes: 3 tolerates 1 down · 5 tolerates 2 down",
  commonTrap:
    "Using server wall clocks (Date.now()) to order distributed events — NTP jumps forward and backward!",
  guide: {
    whatIsIt:
      "Raft uses monotonically increasing terms, leader heartbeats, and majority quorums so only one leader appends to the replicated log. Logical clocks/fencing tokens establish safe order without synced wall clocks.",
    whyItMatters:
      "Prevents split-brain writes when a paused leader wakes up thinking it still owns a lock.",
    thinkFirst: [
      {
        question: "Need to survive 2 dead nodes with Raft?",
        ifYes: "Deploy 5 nodes (2f + 1 = 5), not 4 — 4 nodes only tolerate 1 dead node.",
        ifNo: "3 nodes handle 1 failure.",
      },
      {
        question: "Ordering writes or lock leases across multiple machines?",
        ifYes: "Use monotonic fencing tokens / logical clocks (Lamport/HLC), NOT Date.now().",
        ifNo: "Wall clocks are only fine for human-facing display timestamps.",
      },
    ],
    howItWorks: [
      "Followers wait for heartbeats; randomized timeout triggers election.",
      "Candidate wins with majority votes (f+1).",
      "Leader replicates log entries; committed once majority ACKs.",
    ],
    wordsToKnow: [
      {
        term: "Quorum (2f + 1)",
        plain: "Majority group ensuring only one leader can ever commit.",
      },
      {
        term: "Fencing token",
        plain: "Ever-increasing number rejecting stale paused-leader writes.",
      },
      {
        term: "Split vote",
        plain: "Two candidates tie — randomized election timeout breaks the tie.",
      },
    ],
    realWorldUse: "etcd (Kubernetes state), Consul, CockroachDB, TiKV.",
    edgeCases: [
      "Wall-clock drift/NTP jumps causing out-of-order last-write-wins overwrites.",
      "Stale leader waking after a long GC pause (storage server must reject older fencing tokens).",
      "Even-numbered clusters (4 nodes) cost more without raising fault tolerance beyond 3 nodes.",
    ],
    codeExample: {
      language: "sql",
      title: "Reject stale paused-leader writes using a monotonic fencing token",
      code: `-- Storage server tracks the highest fencing token seen for this resource
UPDATE lock_target
SET value = $1, last_token = $2
WHERE id = $3 AND last_token < $2;
-- If 0 rows updated, caller holds a stale expired lease!`,
    },
    fadedCode: {
      title: "Enforce fencing token monotonicity — fill the missing guard",
      prompt: "Which condition makes the storage server reject writes from an older paused leader?",
      codeBefore: `UPDATE lock_target
SET value = $1, last_token = $2
WHERE id = $3 `,
      codeAfter: `;`,
      options: [
        {
          label: "AND last_token < $2",
          isCorrect: true,
          feedback:
            "Only strictly newer fencing tokens may overwrite the state — stale leaders are rejected safely.",
        },
        {
          label: "AND created_at < NOW()",
          isCorrect: false,
          feedback:
            "Wall-clock timestamps drift across machines and fail to catch stale GC-paused leaders.",
        },
        {
          label: "OR last_token > 0",
          isCorrect: false,
          feedback: "OR lets any stale leader with token > 0 overwrite newer state!",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A distributed lock holder pauses for 20 seconds during GC; its lease expires and Worker B acquires the lock before Worker A resumes writing.",
        choices: [
          "Switch to HTTP/1.1",
          "Monotonic fencing token check",
          "Increase NTP polling interval",
        ],
        answer: "Monotonic fencing token check",
        why: "The storage server compares token numbers and rejects Worker A's stale token.",
      },
      {
        scenario: "Your team plans to deploy 4 etcd nodes thinking it tolerates 2 dead machines.",
        choices: [
          "Use 2 nodes for faster quorum",
          "Use async replication only",
          "Use 5 nodes (2f+1 for f=2)",
        ],
        answer: "Use 5 nodes (2f+1 for f=2)",
        why: "4 nodes require 3 for a majority, so losing 2 still halts the cluster — 5 is needed for f=2.",
      },
    ],
    interview: {
      howItIsAsked: [
        "How does Raft elect a leader?",
        "Why shouldn't you use Date.now() for ordering across servers?",
      ],
      qa: [
        {
          question: "Why use 3 or 5 Raft nodes instead of 4?",
          sampleAnswer:
            "Quorum needs floor(N/2)+1. Both 3 and 4 tolerate only 1 failure — 4 just adds cost without extra fault tolerance.",
        },
        {
          question: "Why do distributed locks still fail without fencing tokens?",
          sampleAnswer:
            "A lock holder can pause (GC, network stall) after its TTL expires while another worker takes the lock. Without an ever-increasing fencing token checked by the database/storage, the waking worker overwrites the new holder's data.",
        },
      ],
    },
    quiz: {
      question: "How many nodes can fail in a 5-node Raft cluster while writes still succeed?",
      options: [
        {
          label: "2 nodes (3 of 5 still form a majority)",
          isCorrect: true,
          feedback: "2f + 1 = 5 gives f = 2 tolerated failures.",
        },
        {
          label: "4 nodes",
          isCorrect: false,
          feedback: "1 lone node cannot form a majority quorum.",
        },
        {
          label: "3 nodes (2 of 5 can keep committing)",
          isCorrect: false,
          feedback: "2 is a minority — allowing commits there risks split-brain.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Advanced distributed coordination",
        oneLiner:
          "Raft majority quorum (2f + 1) വെച്ച് ഒരേ log order നിലനിർത്തുന്നു. Distributed order-ന് Date.now() ഒരിക്കലും വിശ്വസിക്കരുത് — sequence numbers/fencing tokens ഉപയോഗിക്കുക.",
        whatIsIt:
          "Followers heartbeats കാത്തിരിക്കുന്നു; leader വീണാൽ ഭൂരിപക്ഷ വോട്ട് നേടി പുതിയ leader വരുന്നു.",
        whyItMatters: "Wall clocks തെറ്റുന്നത് കൊണ്ട് split-brain ഒഴിവാക്കാൻ fencing tokens വേണം.",
        analogy:
          "5 പേരുടെ കമ്മിറ്റിയിൽ 3 വോട്ട് കിട്ടിയാൽ ചെയർമാൻ. പഴയ ആൾ തിരിച്ചെത്തിയാൽ term നമ്പർ പുതിയതാണെന്ന് തെളിയിക്കും.",
        realWorldUse:
          "Kubernetes state സൂക്ഷിക്കുന്ന etcd, Consul, CockroachDB, TiKV എന്നിവയെല്ലാം Raft ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Raft-ൽ 2 nodes വീണാലും സിസ്റ്റം ഓടണോ?",
            ifYes: "4 അല്ല, 5 nodes (2f + 1 = 5) ഇടുക — 4-ൽ 1 failure മാത്രമേ താങ്ങൂ.",
            ifNo: "1 failure താങ്ങാൻ 3 nodes മതി.",
          },
          {
            question: "പല machines-ൽ writes അല്ലെങ്കിൽ locks ക്രമപ്പെടുത്തുകയാണോ?",
            ifYes: "Date.now() അല്ല, monotonic fencing tokens / logical clocks ഉപയോഗിക്കുക.",
            ifNo: "Human display timestamp-ന് മാത്രം wall clock മതി.",
          },
        ],
        howItWorks: [
          "Randomized timeout election തുടങ്ങുന്നു.",
          "ഭൂരിപക്ഷം (f+1) കിട്ടിയാൽ leader.",
          "ഭൂരിപക്ഷ ACK വന്നാൽ commit.",
        ],
        wordsToKnow: [
          { term: "Quorum (2f+1)", plain: "ഭൂരിപക്ഷ ഗ്രൂപ്പ്." },
          { term: "Fencing token", plain: "പഴയ leader-ന്റെ writes തടയുന്ന നമ്പർ." },
          { term: "Split vote", plain: "സമനില — random timeout പരിഹരിക്കും." },
        ],
        whenToUse:
          "Leader election, distributed config/metadata (etcd, Consul) എന്നിവയ്ക്ക് Raft ഉപയോഗിക്കുക. വലിയ bulk traffic ഒരൊറ്റ Raft group-ലൂടെ വിടരുത്; Date.now() order-ന് വിശ്വസിക്കരുത്.",
        complexityOrCost: "3 nodes -> 1 fail · 5 nodes -> 2 fail",
        commonTrap: "Date.now() വെച്ച് servers തമ്മിൽ സമയം താരതമ്യം ചെയ്യുന്നത്.",
        edgeCases: [
          "Wall-clock drift/NTP jumps കാരണം തെറ്റായ last-write-wins overwrite വരാം.",
          "GC pause കഴിഞ്ഞ് ഉണരുന്ന പഴയ leader-നെ fencing token വഴി തടയണം.",
          "4 nodes പോലുള്ള even clusters അധിക ചെലവ് മാത്രമാണ് — 3 പോലെ 1 failure മാത്രമേ താങ്ങൂ.",
        ],
        interview: {
          howItIsAsked: [
            "Raft എങ്ങനെ leader തിരഞ്ഞെടുക്കുന്നു?",
            "Servers തമ്മിൽ Date.now() ഉപയോഗിക്കാത്തത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "4-ന് പകരം 3 അല്ലെങ്കിൽ 5 Raft nodes എന്തിന്?",
              sampleAnswer:
                "Quorum-ന് ഭൂരിപക്ഷം (floor(N/2)+1) വേണം. 3-ഉം 4-ഉം 1 failure മാത്രമേ താങ്ങൂ — 4 വെറും അധിക ചെലവാണ്.",
            },
            {
              question: "Fencing tokens ഇല്ലെങ്കിൽ distributed lock പരാജയപ്പെടുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "GC pause കാരണം lease expire ആയിട്ടും പഴയ worker എഴുതിക്കൊണ്ടിരിക്കും; ഉയരുന്ന fencing token storage പരിശോധിച്ചാലേ അത് തടയാനാകൂ.",
            },
          ],
        },
        fadedCode: {
          title: "Fencing token പരിശോധന — വിട്ട guard തിരഞ്ഞെടുക്കുക",
          prompt: "പഴയ paused leader-ന്റെ write തടയുന്ന condition ഏത്?",
          codeBefore: `UPDATE lock_target
SET value = $1, last_token = $2
WHERE id = $3 `,
          codeAfter: `;`,
          options: [
            {
              label: "OR last_token > 0",
              isCorrect: false,
              feedback: "OR വെച്ചാൽ പഴയ ഏത് token-ഉം പുതിയ ഡാറ്റ overwrite ചെയ്യും.",
            },
            {
              label: "AND last_token < $2",
              isCorrect: true,
              feedback:
                "വലിയ പുതിയ fencing token ഉള്ള write മാത്രമേ accept ചെയ്യൂ — പഴയ leader സുരക്ഷിതമായി തടയപ്പെടും.",
            },
            {
              label: "AND created_at < NOW()",
              isCorrect: false,
              feedback: "Server wall clocks തെറ്റുന്നത് കൊണ്ട് GC-paused leader-നെ ഇതു തടയില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Worker A 20s GC pause-ൽ പോയപ്പോൾ lease B-ക്ക് കിട്ടി, പിന്നെ A ഉണർന്ന് എഴുതുന്നു.",
            choices: [
              "Monotonic fencing token check",
              "Increase NTP polling interval",
              "Switch to HTTP/1.1",
            ],
            answer: "Monotonic fencing token check",
            why: "Storage server token നമ്പർ നോക്കി പഴയ Worker A-യെ തടയും.",
          },
          {
            scenario: "2 nodes വീണാലും താങ്ങുമെന്ന് കരുതി team 4 etcd nodes ഇടാൻ പ്ലാൻ ചെയ്യുന്നു.",
            choices: [
              "Use async replication only",
              "Use 5 nodes (2f+1 for f=2)",
              "Use 2 nodes for faster quorum",
            ],
            answer: "Use 5 nodes (2f+1 for f=2)",
            why: "4 nodes-ൽ 3 quorum വേണം; അതിനാൽ 2 വീണാൽ cluster നിൽക്കും.",
          },
        ],
        quiz: {
          question: "5-node Raft cluster-ൽ എത്ര nodes വീണാലും പ്രവർത്തിക്കും?",
          options: [
            {
              label: "3 nodes (2 nodes മതി)",
              isCorrect: false,
              feedback: "2 എന്നത് ഭൂരിപക്ഷമല്ല — അവിടെ commit അനുവദിച്ചാൽ split-brain ഉണ്ടാകും.",
            },
            {
              label: "2 nodes (ബാക്കി 3 ഭൂരിപക്ഷമാണ്)",
              isCorrect: true,
              feedback: "2f + 1 = 5 ആയതിനാൽ 2 nodes വീണാലും ബാക്കി 3 ഭൂരിപക്ഷം നൽകി commits തുടരും.",
            },
            {
              label: "4 nodes",
              isCorrect: false,
              feedback: "ഒരൊറ്റ node-ന് ഭൂരിപക്ഷ quorum ഉണ്ടാക്കാൻ കഴിയില്ല.",
            },
          ],
        },
      },
    },
  },
};

// ── 1.5 Computer Architecture (light) ────────────────────────────────────────

const LATENCY_NUMBERS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "latency-numbers-every-programmer-should-know",
  title: "Latency numbers every dev should know",
  category: "Type: Performance intuition (orders of magnitude)",
  oneLiner:
    "Memorize rough orders of magnitude, not exact decimals: CPU cache (~1 ns), RAM (~100 ns), SSD (~100 µs), same-region network (~1 ms), cross-continent (~100 ms). Removing 1 network round trip beats micro-optimizing JS loops.",
  analogy:
    "If a CPU L1 cache read takes 1 second (grabbing a pen off your desk), reading RAM takes ~1.5 minutes, reading an SSD takes ~1 day, and calling across the ocean takes ~3 years!",
  whenToUse:
    "USE this instinct during system design and performance reviews to multiply latency × round trips immediately. DO NOT spend hours shaving 0.2 ms of CPU while your page fires 40 sequential DB queries.",
  complexityOrCost: "Rule of thumb: 1x network hop ≈ 10,000x RAM read",
  commonTrap:
    "Celebrating a great p50 (median) latency while p99 tail latency spikes to 2 seconds from GC pauses, cold cache misses, disk flushes, or retries.",
  guide: {
    whatIsIt:
      "Every engineering bottleneck becomes obvious once you know how far apart hardware layers sit in time: L1/L2 cache (nanoseconds) -> RAM (100 ns) -> SSD (100 µs) -> same-region network (0.5–1 ms) -> HDD seek (~10 ms) -> cross-continent fiber (~100–150 ms).",
    whyItMatters:
      "Latency × round trips explains why N+1 SQL queries destroy APIs, why Redis in the same VPC feels instant (~0.5 ms), and why edge CDNs matter for global users.",
    thinkFirst: [
      {
        question: "Is your endpoint running N+1 sequential DB/API calls inside a loop?",
        ifYes:
          "Batch into 1 SQL JOIN/IN query or parallelize with Promise.all (bounded by the slowest call).",
        ifNo: "Check for cold cache misses or unnecessary cross-region hops.",
      },
      {
        question: "Does p50 look fine (40 ms) while users still complain of freezes?",
        ifYes:
          "Inspect p99 / p99.9 tail latency (GC pauses, lock waits, retries, slow disk flushes).",
        ifNo: "Check payload size and total RTT count.",
      },
    ],
    howItWorks: [
      "1. L1 / L2 CPU cache: ~1–10 ns (right beside the core).",
      "2. Main memory (RAM): ~100 ns (100× slower than L1).",
      "3. NVMe / SSD random read: ~100 µs (1,000× slower than RAM).",
      "4. Same-datacenter network RTT: ~0.5–1 ms (Redis / Postgres query).",
      "5. HDD random seek: ~10 ms (spinning metal head movement).",
      "6. Cross-continent internet RTT: ~100–150 ms (speed of light in fiber!).",
    ],
    wordsToKnow: [
      { term: "ns / µs / ms", plain: "1 ms = 1,000 µs = 1,000,000 ns." },
      {
        term: "N+1 query",
        plain: "1 query for a list, then N separate round trips inside a loop.",
      },
      {
        term: "p50 vs p99",
        plain: "p50 is the typical request; p99 shows the slowest 1% of users.",
      },
      {
        term: "Fan-out (Promise.all)",
        plain: "Running calls in parallel — total wait equals the slowest single call.",
      },
    ],
    realWorldUse:
      "Back-of-the-envelope estimates in system design interviews, fixing N+1 ORM queries, placing Redis/DB in the same availability zone.",
    edgeCases: [
      "N+1 sequential calls (100 × 1 ms = 100 ms) vs 1 batched query (~2 ms).",
      "Promise.all still waits for the slowest single call (tail amplification across many fan-out calls!).",
      "Cold cache miss vs warm cache hit.",
      "p50 hiding ugly p99 spikes from GC pauses, fsync flushes, or retries.",
    ],
    codeExample: {
      language: "js",
      title: "Fixing N+1 sequential awaits (100 ms -> ~2 ms)",
      code: `// SLOW (N+1): 100 sequential DB hops ≈ 100 × 1 ms = 100 ms
for (const id of userIds) {
  profiles.push(await db.getUser(id));
}

// FAST: 1 batched round trip ≈ 2 ms
const profiles = await db.query(
  "SELECT id, name FROM users WHERE id = ANY($1)",
  [userIds]
);`,
    },
    fadedCode: {
      title: "Eliminate N+1 round trips — fill the missing line",
      prompt: "Replace 100 sequential network round trips with 1 batched SQL query:",
      codeBefore: `const profiles = await db.query(
  `,
      codeAfter: `,
  [userIds]
);`,
      options: [
        {
          label: `"SELECT id, name FROM users WHERE id = $1"`,
          isCorrect: false,
          feedback: "Only fetches a single user ID, forcing a loop of N round trips.",
        },
        {
          label: `"SELECT * FROM users"`,
          isCorrect: false,
          feedback: "Fetches the entire table instead of just the requested IDs!",
        },
        {
          label: `"SELECT id, name FROM users WHERE id = ANY($1)"`,
          isCorrect: true,
          feedback:
            "One round trip fetches all 100 rows cleanly instead of paying 100× network latency.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A backend developer saves 0.5 ms tuning a JS sort while firing 80 sequential SQL queries per page load.",
        choices: [
          "Optimize in-memory array sorting",
          "Enable TLS 1.3 session resumption",
          "Fix N+1 round trips first",
        ],
        answer: "Fix N+1 round trips first",
        why: "80 network hops drown 0.5 ms of CPU savings by 100×.",
      },
      {
        scenario: "API p50 is 30 ms, yet 1% of checkouts hang for 3.5 seconds.",
        choices: [
          "Investigate p99 tail latency (GC/locks/retries)",
          "Raise connection pool timeout",
          "Switch DNS TTL to 60s",
        ],
        answer: "Investigate p99 tail latency (GC/locks/retries)",
        why: "p50 hides painful tail spikes affecting your busiest users.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Walk me through latency numbers every programmer should know.",
        "How do you estimate API latency in system design?",
      ],
      qa: [
        {
          question: "Why does Promise.all across 20 microservices still hurt p99?",
          sampleAnswer:
            "Parallelizing removes the sum of latencies, yet the user still waits for the slowest of the 20 calls — so if each service has a 1% chance of a 500 ms spike, the combined request has ~18% chance of hitting that spike!",
        },
        {
          question: "Which rough numbers should you memorize for system design interviews?",
          sampleAnswer:
            "Think in powers of ten: L1/L2 cache ~1–10 ns, RAM ~100 ns, NVMe SSD ~100 µs, same-datacenter network ~0.5–1 ms, HDD seek ~10 ms, and cross-continent fiber ~100 ms. That lets you spot N+1 or cross-region traps instantly.",
        },
      ],
    },
    quiz: {
      question:
        "Roughly how much slower is a same-region network call (~1 ms) than a main-memory RAM read (~100 ns)?",
      options: [
        {
          label: "About 2× slower",
          isCorrect: false,
          feedback: "Network hops are orders of magnitude slower than RAM.",
        },
        {
          label: "Same speed",
          isCorrect: false,
          feedback: "Signals travel over switches, TCP stacks, and physical cables.",
        },
        {
          label: "About 10,000× slower",
          isCorrect: true,
          feedback:
            "1 ms = 1,000,000 ns; 1,000,000 / 100 = 10,000×. That is why cutting round trips matters so much!",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Performance intuition (orders of magnitude)",
        oneLiner:
          "കൃത്യമായ സംഖ്യയല്ല, order of magnitude ഓർക്കുക: CPU cache (~1 ns), RAM (~100 ns), SSD (~100 µs), network (~1 ms), cross-continent (~100 ms). 1 network hop കുറയ്ക്കുന്നത് micro-optimization-നേക്കാൾ വലുതാണ്.",
        whatIsIt:
          "L1 cache മുതൽ cross-continent fiber വരെയുള്ള വേഗത വ്യത്യാസം അറിയുന്നത് system design-ൽ വലിയ സഹായമാണ്.",
        whyItMatters: "Latency × round trips ആണ് യഥാർത്ഥ വേഗത — N+1 queries API തകർക്കുന്നത് ഇതുവഴിയാണ്.",
        analogy: "L1 cache 1 സെക്കന്റ് ആണെങ്കിൽ, RAM ~1.5 മിനിറ്റ്, SSD ~1 ദിവസം, വേറെ ഭൂഖണ്ഡം ~3 വർഷം!",
        realWorldUse:
          "System design interviews-ൽ back-of-the-envelope കണക്കാക്കാനും, ORM-ലെ N+1 queries തിരുത്താനും, Redis/DB ഒരേ availability zone-ൽ വെക്കാനും ഈ അളവുകൾ സഹായിക്കുന്നു.",
        thinkFirst: [
          {
            question: "Loop-നുള്ളിൽ N+1 DB calls ഓടുന്നുണ്ടോ?",
            ifYes: "1 batched query അല്ലെങ്കിൽ Promise.all ഉപയോഗിക്കുക.",
            ifNo: "Cold cache miss അല്ലെങ്കിൽ cross-region hop നോക്കുക.",
          },
          {
            question: "p50 40ms ആയിട്ടും users slow എന്ന് പറയുന്നുണ്ടോ?",
            ifYes: "p99 tail latency നോക്കുക (GC, locks, retries).",
            ifNo: "Payload size നോക്കുക.",
          },
        ],
        howItWorks: [
          "L1 cache: ~1–10 ns.",
          "RAM: ~100 ns.",
          "SSD: ~100 µs.",
          "Same-region network: ~0.5–1 ms.",
          "HDD seek: ~10 ms.",
          "Cross-continent: ~100–150 ms.",
        ],
        wordsToKnow: [
          { term: "ns / µs / ms", plain: "1 ms = 1,000 µs = 1,000,000 ns." },
          { term: "N+1 query", plain: "Loop-നുള്ളിൽ N തവണ വേറെ DB call ചെയ്യുന്നത്." },
          { term: "p50 vs p99", plain: "p50 സാധാരണ വേഗത; p99 ഏറ്റവും slow ആയ 1%." },
          { term: "Promise.all", plain: "ഒരുമിച്ച് ഓടിച്ചാലും ഏറ്റവും slow call വരെ കാക്കണം." },
        ],
        whenToUse: "System design estimation-നും N+1 ഒഴിവാക്കാനും.",
        complexityOrCost: "1 network hop ≈ 10,000× RAM read",
        commonTrap: "p50 മാത്രം കണ്ട് p99 spikes അവഗണിക്കുന്നത്.",
        edgeCases: [
          "N+1 vs batch.",
          "Promise.all tail amplification.",
          "Cold vs warm cache.",
          "p99 GC/fsync spikes.",
        ],
        interview: {
          howItIsAsked: [
            "Latency numbers വിശദീകരിക്കുക.",
            "System design-ൽ API latency എങ്ങനെ കണക്കാക്കും?",
          ],
          qa: [
            {
              question: "20 calls Promise.all ചെയ്താലും p99 കൂടുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer: "ഏറ്റവും slow ആയ ഒരൊറ്റ call മതി മുഴുവൻ response വൈകിക്കാൻ.",
            },
            {
              question: "System design interview-ൽ ഏതൊക്കെ rough latency numbers ഓർക്കണം?",
              sampleAnswer:
                "L1 cache ~1–10 ns, RAM ~100 ns, SSD ~100 µs, same-region network ~0.5–1 ms, HDD seek ~10 ms, cross-continent fiber ~100 ms.",
            },
          ],
        },
        fadedCode: {
          title: "N+1 മാറ്റുക — വിട്ട SQL ലൈൻ തിരഞ്ഞെടുക്കുക",
          prompt: "100 DB trips ഒഴിവാക്കി 1 batch query ആക്കാൻ ഏത് വേണം?",
          codeBefore: `const profiles = await db.query(
  `,
          codeAfter: `,
  [userIds]
);`,
          options: [
            {
              label: `"SELECT id, name FROM users WHERE id = ANY($1)"`,
              isCorrect: true,
              feedback:
                "ANY($1) ഉപയോഗിച്ചാൽ 100 IDs-ഉം ഒരൊറ്റ network round trip-ൽ കിട്ടും — N+1 overhead മുഴുവൻ ഒഴിവാകും.",
            },
            {
              label: `"SELECT id, name FROM users WHERE id = $1"`,
              isCorrect: false,
              feedback: "ഇത് ഒരു user മാത്രമേ എടുക്കൂ — അതിനാൽ loop-ൽ N network hops വേണ്ടി വരും.",
            },
            {
              label: `"SELECT * FROM users"`,
              isCorrect: false,
              feedback: "ആവശ്യമുള്ള IDs മാത്രം എടുക്കുന്നതിന് പകരം table മുഴുവൻ വായിച്ച് bandwidth പാഴാക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "80 sequential SQL queries കിടക്കുമ്പോൾ JS sort 0.5 ms ലാഭിക്കാൻ നോക്കുന്നു.",
            choices: [
              "Enable TLS 1.3 session resumption",
              "Fix N+1 round trips first",
              "Optimize in-memory array sorting",
            ],
            answer: "Fix N+1 round trips first",
            why: "Network hops ആണ് യഥാർത്ഥ bottleneck.",
          },
          {
            scenario: "p50 30 ms, പക്ഷേ 1% checkout 3.5 സെക്കന്റ്.",
            choices: [
              "Raise connection pool timeout",
              "Switch DNS TTL to 60s",
              "Investigate p99 tail latency (GC/locks/retries)",
            ],
            answer: "Investigate p99 tail latency (GC/locks/retries)",
            why: "p99 tail spike പരിശോധിക്കണം.",
          },
        ],
        quiz: {
          question: "Same-region network (~1 ms) RAM (~100 ns)-നേക്കാൾ എത്ര മടങ്ങ് slow ആണ്?",
          options: [
            {
              label: "ഏകദേശം 10,000×",
              isCorrect: true,
              feedback:
                "1 ms = 1,000,000 ns; 1,000,000 / 100 = 10,000× — അതിനാലാണ് network round trips കുറയ്ക്കുന്നത് ഇത്ര പ്രധാനമാകുന്നത്.",
            },
            {
              label: "ഏകദേശം 2×",
              isCorrect: false,
              feedback:
                "RAM വായിക്കുന്നത് nanoseconds-ലാണ്; network switches വഴി പോകുന്നതിനാൽ ആയിരക്കണക്കിന് മടങ്ങ് slow ആണ്.",
            },
            {
              label: "ഒരേ വേഗത",
              isCorrect: false,
              feedback:
                "TCP stack, switch, physical cable എന്നിവ കാരണം network RAM-നേക്കാൾ വളരെ slow ആണ്.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "array",
    title: "Hardware latency ladder (rough order of magnitude)",
    goal: "Walk up the storage & network ladder from CPU L1 cache to cross-continent fiber.",
    values: ["L1 1ns", "RAM 100ns", "SSD 100µs", "AZ 1ms", "HDD 10ms", "Globe 100ms"],
    steps: [
      {
        badge: "1 · Silicon",
        caption:
          "CPU L1 cache (~1 ns) and RAM (~100 ns) are blazingly fast — right on the motherboard.",
        highlights: [
          { index: 0, tone: "ok", tag: "1×" },
          { index: 1, tone: "ok", tag: "100×" },
        ],
        pointers: [{ index: 0, label: "CPU", tone: "ok" }],
        metrics: [{ label: "RAM vs L1", value: "~100× slower", tone: "ok" }],
        predict: {
          prompt:
            "Jumping from RAM (~100 ns) to a same-region network hop (~1 ms) multiplies latency by roughly how much?",
          options: [
            {
              label: "~10× slower",
              isCorrect: false,
              feedback: "A full millisecond is 1,000,000 nanoseconds — much larger than 10×!",
            },
            {
              label: "~10,000× slower",
              isCorrect: true,
              feedback:
                "Yes! That is why removing extra network round trips beats tiny CPU tweaks.",
            },
          ],
        },
      },
      {
        badge: "2 · Local I/O",
        caption:
          "SSD random reads (~100 µs) and same-AZ network calls (~1 ms) dominate typical API queries.",
        window: { start: 2, end: 3, label: "API sweet spot", tone: "primary" },
        highlights: [
          { index: 2, tone: "primary", tag: "SSD" },
          { index: 3, tone: "primary", tag: "DB/Redis" },
        ],
        pointers: [{ index: 3, label: "1 hop", tone: "primary" }],
        metrics: [{ label: "100 N+1 hops", value: "~100 ms!", tone: "warn" }],
      },
      {
        badge: "3 · Far edges",
        caption:
          "HDD seeks (~10 ms) and cross-continent fiber (~100 ms) are physically constrained — cache near users!",
        highlights: [
          { index: 4, tone: "warn", tag: "seek" },
          { index: 5, tone: "bad", tag: "fiber" },
        ],
        pointers: [{ index: 5, label: "CDN fix", tone: "bad" }],
        metrics: [{ label: "Light limit", value: "~100 ms RTT", tone: "bad" }],
      },
    ],
  },
};

const CPU_CACHES_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "cpu-caches-and-memory-locality-and-why-they-affect-performance",
  title: "CPU caches & memory locality",
  category: "Type: Advanced architecture (hardware speed)",
  oneLiner:
    "CPUs load RAM in ~64-byte chunks called cache lines and prefetch neighbors automatically. That is why contiguous arrays crush pointer-chasing linked lists in real hardware.",
  analogy:
    "Reading an array is grabbing a whole tray of sequential books off one shelf in one trip. Reading a linked list is driving across town to a different address for every single chapter.",
  whenToUse:
    "USE flat contiguous arrays and cache-friendly layouts for hot loops, numeric processing, and analytics engines. DO NOT scatter tightly looped data across random heap pointers or let two threads repeatedly write adjacent fields on the same 64-byte cache line (false sharing).",
  complexityOrCost: "Cache hit: ~1 ns · Cache miss (RAM): ~100 ns",
  commonTrap:
    "Writing two threads to adjacent struct fields sharing the same 64-byte cache line (false sharing) — invalidating CPU caches constantly.",
  guide: {
    whatIsIt:
      "Spatial locality means accessing adjacent bytes hits the same 64-byte cache line already fetched. Temporal locality means reusing the same variable keeps it hot in L1/L2.",
    whyItMatters:
      "Big-O says traversing an array and a linked list are both O(n), yet in real hardware arrays run 5–20× faster due to cache lines and hardware prefetching.",
    thinkFirst: [
      {
        question: "Are two threads constantly writing adjacent counters in the same object/array?",
        ifYes: "Pad them onto separate 64-byte cache lines to avoid false sharing.",
        ifNo: "Prefer flat contiguous arrays over scattered heap pointers.",
      },
      {
        question: "Iterating over a huge 2D matrix or struct-of-arrays in a hot loop?",
        ifYes:
          "Walk memory sequentially (row-major in C/JS typed arrays) so hardware prefetching stays effective.",
        ifNo: "Column-major random strides trigger cache misses on almost every access.",
      },
    ],
    howItWorks: [
      "CPU requests 1 byte; RAM sends the full 64-byte cache line.",
      "Hardware prefetcher loads the next contiguous line before you ask.",
      "In linked lists, next pointers jump randomly — defeating prefetching.",
    ],
    wordsToKnow: [
      { term: "Cache line (64B)", plain: "Minimum block CPU pulls from RAM in one fetch." },
      {
        term: "Spatial locality",
        plain: "Reading neighbors sitting right next to each other in RAM.",
      },
      {
        term: "False sharing",
        plain: "Two threads bouncing the same 64B cache line writing unrelated nearby fields.",
      },
    ],
    realWorldUse:
      "High-frequency systems, game engines, columnar analytics databases (DuckDB/ClickHouse).",
    edgeCases: [
      "False sharing slowing parallel loops dramatically when threads write adjacent struct fields.",
      "Row-major vs column-major matrix traversal multiplying L1/L2 cache misses.",
      "Large working sets exceeding L3 cache capacity causing sudden throughput cliffs.",
    ],
    codeExample: {
      language: "js",
      title: "Row-major traversal hits contiguous cache lines (fast vs strided)",
      code: `// FAST (spatial locality): walks consecutive bytes in memory
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    sum += grid[r * cols + c];
  }
}

// SLOW (cache misses): jumps by stride = cols on every inner step
for (let c = 0; c < cols; c++) {
  for (let r = 0; r < rows; r++) {
    sum += grid[r * cols + c];
  }
}`,
    },
    fadedCode: {
      title: "Walk contiguous memory — fill the inner index",
      prompt: "Which inner-loop order maximizes CPU cache-line reuse on a row-major flat array?",
      codeBefore: `for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    sum += grid[`,
      codeAfter: `];
  }
}`,
      options: [
        {
          label: "(r * c) % grid.length",
          isCorrect: false,
          feedback:
            "Non-linear jumps visit elements out of order and miss duplicates/cells completely.",
        },
        {
          label: "r * cols + c",
          isCorrect: true,
          feedback:
            "Consecutive iterations read adjacent slots inside the exact same 64-byte cache line.",
        },
        {
          label: "c * rows + r",
          isCorrect: false,
          feedback:
            "Jumping by rows on each inner step causes constant cache misses and defeats prefetching.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Two worker threads increment two independent counters placed side by side in the same struct, yet running on 2 cores is SLOWER than 1 core.",
        choices: ["False sharing (pad to 64B line)", "Stack overflow", "TCP TIME_WAIT"],
        answer: "False sharing (pad to 64B line)",
        why: "Both counters share one 64-byte cache line, so each write invalidates the other core's cache.",
      },
      {
        scenario:
          "A columnar analytics DB reads 1 million prices fast by storing prices in one flat Float64 array instead of row objects.",
        choices: ["Write-ahead logging", "Spatial cache locality", "Consistent hashing"],
        answer: "Spatial cache locality",
        why: "Packing prices contiguously lets every 64B cache fetch deliver 8 useful numbers at once.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Why is iterating an array faster than a linked list even though both are O(n)?",
        "What is false sharing?",
      ],
      qa: [
        {
          question: "Why do arrays beat linked lists on modern CPUs?",
          sampleAnswer:
            "Arrays sit contiguously in RAM, so one 64-byte cache-line load brings multiple elements plus triggers hardware prefetching. Linked lists chase random pointers, causing repeated 100 ns RAM stalls.",
        },
        {
          question: "What causes false sharing in multi-threaded code and how do you fix it?",
          sampleAnswer:
            "When two threads repeatedly update different fields that happen to sit on the same 64-byte cache line, CPU cache-coherency bounces the whole line back and forth between cores. Fix it with thread-local accumulators or padding fields apart.",
        },
      ],
    },
    quiz: {
      question:
        "Why does summing a flat array outperform summing a linked list of the same length?",
      options: [
        {
          label: "Linked lists force a kernel syscall on every next-pointer hop",
          isCorrect: false,
          feedback:
            "Traversing pointers happens entirely in user space — the penalty comes from RAM cache misses.",
        },
        {
          label: "Cache lines + hardware prefetching make contiguous reads far faster",
          isCorrect: true,
          feedback: "Spatial locality cuts RAM cache misses drastically.",
        },
        {
          label: "Arrays have lower Big-O than O(n)",
          isCorrect: false,
          feedback: "Both are O(n) — the difference is hardware cache behavior.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Advanced architecture (hardware speed)",
        oneLiner:
          "CPU RAM-ൽ നിന്ന് 64-byte cache lines ആയാണ് ഡാറ്റ എടുക്കുന്നത്. അതിനാൽ contiguous arrays pointer-chasing linked lists-നേക്കാൾ വളരെ വേഗതയുള്ളതാണ്.",
        whatIsIt:
          "Spatial locality: അടുത്തുള്ള bytes ഒരൊറ്റ fetch-ൽ വരും. False sharing: രണ്ട് threads ഒരേ 64B line-ൽ വേറെ fields എഴുതി വേഗത കുറയ്ക്കും.",
        whyItMatters: "രണ്ടും O(n) ആണെങ്കിലും യഥാർത്ഥ CPU-ൽ array 5–20× വേഗതയുള്ളതാണ്.",
        analogy:
          "Array ഒരൊറ്റ shelf-ൽ നിന്ന് പുസ്തകങ്ങൾ എടുക്കുന്നത് പോലെ. Linked list ഓരോ അധ്യായത്തിനും വേറെ വീട്ടിൽ പോകുന്നതുപോലെ.",
        realWorldUse:
          "High-frequency systems, game engines, DuckDB/ClickHouse പോലുള്ള columnar analytics databases എന്നിവ cache locality പരമാവധി ഉപയോഗിക്കുന്നു.",
        thinkFirst: [
          {
            question: "രണ്ട് threads ഒരേ object-ൽ അടുത്തടുത്ത counters തുടർച്ചയായി update ചെയ്യുന്നുണ്ടോ?",
            ifYes: "False sharing ഒഴിവാക്കാൻ 64-byte cache lines-ലേക്ക് വേർതിരിച്ച് pad ചെയ്യുക.",
            ifNo: "Heap pointers-നേക്കാൾ flat contiguous arrays തിരഞ്ഞെടുക്കുക.",
          },
          {
            question: "വലിയ 2D matrix അല്ലെങ്കിൽ struct-of-arrays hot loop-ൽ വായിക്കുന്നുണ്ടോ?",
            ifYes: "Hardware prefetching ലഭിക്കാൻ memory ക്രമത്തിൽ (row-major) വായിക്കുക.",
            ifNo: "Column-major random jumps ഓരോ തവണയും cache miss ഉണ്ടാക്കും.",
          },
        ],
        howItWorks: [
          "CPU 64B cache line വായിക്കുന്നു.",
          "Prefetcher അടുത്ത line മുന്നേ എടുക്കുന്നു.",
          "Linked list random jumps prefetch നശിപ്പിക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "Cache line (64B)", plain: "CPU RAM-ൽ നിന്ന് എടുക്കുന്ന ഏറ്റവും ചെറിയ കഷ്ണം." },
          { term: "Spatial locality", plain: "അടുത്തടുത്തുള്ള ഡാറ്റ വായിക്കുന്നത്." },
          { term: "False sharing", plain: "അടുത്തുള്ള വേറെ fields എഴുതുമ്പോൾ cache തമ്മിൽ തട്ടുന്നത്." },
        ],
        whenToUse:
          "Hot loops-ലും analytics-ലും flat contiguous arrays ഉപയോഗിക്കുക. രണ്ട് threads ഒരേ 64-byte cache line-ൽ അടുത്തടുത്ത fields എഴുതുന്നത് ഒഴിവാക്കുക.",
        complexityOrCost: "Cache hit: ~1 ns · RAM miss: ~100 ns",
        commonTrap: "രണ്ട് threads അടുത്തുള്ള fields എഴുതുന്നത് (false sharing).",
        edgeCases: [
          "False sharing parallel loops-നെ ഒരുപാട് slow ആക്കും.",
          "Row-major vs column-major traversal cache misses കൂട്ടും.",
          "Working set L3 cache കവിഞ്ഞാൽ വേഗത പെട്ടെന്ന് കുറയും.",
        ],
        interview: {
          howItIsAsked: [
            "രണ്ടും O(n) ആയിട്ടും array linked list-നേക്കാൾ വേഗമാകുന്നത് എന്തുകൊണ്ട്?",
            "False sharing എന്നാൽ എന്താണ്?",
          ],
          qa: [
            {
              question: "ആധുനിക CPU-കളിൽ array linked list-നെ തോൽപ്പിക്കുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "Array തുടർച്ചയായി കിടക്കുന്നതിനാൽ ഒരു 64B cache-line load പല elements കൊണ്ടുവരികയും prefetcher പ്രവർത്തിക്കുകയും ചെയ്യും.",
            },
            {
              question: "False sharing എന്താണ്, എങ്ങനെ പരിഹരിക്കും?",
              sampleAnswer:
                "രണ്ട് threads ഒരേ 64B line-ലുള്ള വ്യത്യസ്ത fields എഴുതുമ്പോൾ cache bouncing നടക്കും. Thread-local accumulators അല്ലെങ്കിൽ padding വഴി പരിഹരിക്കാം.",
            },
          ],
        },
        fadedCode: {
          title: "Contiguous memory വായന — വിട്ട index തിരഞ്ഞെടുക്കുക",
          prompt: "Row-major array-ൽ CPU cache-line reuse കൂട്ടുന്ന index ഏതാണ്?",
          codeBefore: `for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    sum += grid[`,
          codeAfter: `];
  }
}`,
          options: [
            {
              label: "c * rows + r",
              isCorrect: false,
              feedback: "ഓരോ inner step-ലും rows-ന്റെ അളവ് ചാടുന്നത് കാരണം cache misses കൂടും.",
            },
            {
              label: "(r * c) % grid.length",
              isCorrect: false,
              feedback: "ഇത് തെറ്റായ ക്രമത്തിലും ചില slots ഒഴിവാക്കിയും വായിക്കും.",
            },
            {
              label: "r * cols + c",
              isCorrect: true,
              feedback:
                "അടുത്തടുത്ത iterations ഒരേ 64-byte cache line-ലെ തുടർച്ചയായ slots വായിക്കുന്നു — വളരെ വേഗമാണ്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "ഒരേ struct-ലെ അടുത്തടുത്ത രണ്ട് counters രണ്ട് threads കൂട്ടുമ്പോൾ 2 cores 1-നേക്കാൾ slow ആയി.",
            choices: ["Stack overflow", "TCP TIME_WAIT", "False sharing (pad to 64B line)"],
            answer: "False sharing (pad to 64B line)",
            why: "ഒരേ 64B line share ചെയ്യുന്നതിനാൽ ഓരോ write-ഉം മറ്റേ core-ന്റെ cache invalid ആക്കും.",
          },
          {
            scenario: "Row objects-ന് പകരം flat Float64 array വെച്ചപ്പോൾ 1M prices വായന വളരെ വേഗമായി.",
            choices: ["Spatial cache locality", "Consistent hashing", "Write-ahead logging"],
            answer: "Spatial cache locality",
            why: "തുടർച്ചയായ storage കാരണം ഒരു 64B fetch-ൽ 8 prices ഒരുമിച്ച് കിട്ടും.",
          },
        ],
        quiz: {
          question: "Array-ൽ sum കാണുന്നത് linked list-നേക്കാൾ വേഗമാകുന്നത് എന്തുകൊണ്ട്?",
          options: [
            {
              label: "Array-യുടെ Big-O O(n)-നേക്കാൾ കുറവായതുകൊണ്ട്",
              isCorrect: false,
              feedback: "രണ്ടും O(n) തന്നെയാണ് — വ്യത്യാസം hardware cache സ്വഭാവമാണ്.",
            },
            {
              label: "Linked list ഓരോ step-ലും kernel syscall നടത്തുന്നത് കൊണ്ട്",
              isCorrect: false,
              feedback: "Pointer traversal user space-ലാണ്; വേഗത കുറയാൻ കാരണം RAM cache miss ആണ്.",
            },
            {
              label: "64B cache line + hardware prefetching തുടർച്ചയായ വായന വേഗമാക്കുന്നത് കൊണ്ട്",
              isCorrect: true,
              feedback: "Spatial locality RAM cache misses കുറച്ച് വലിയ വേഗത നൽകുന്നു.",
            },
          ],
        },
      },
    },
  },
};

export const MODULE_1_CARDS: readonly StudyCard[] = [
  // 1.1 Operating Systems (4 Core + 1 Adv)
  PROCESSES_VS_THREADS_CARD,
  MEMORY_STACK_HEAP_CARD,
  CONCURRENCY_CARD,
  NON_BLOCKING_IO_CARD,
  FILE_SYSTEMS_ADV_CARD,

  // 1.2 Networking (7 Core + 1 Adv)
  DNS_RESOLUTION_CARD,
  TCP_UDP_CARD,
  HTTPS_TLS_CARD,
  HTTP_VERSIONS_CARD,
  REALTIME_PROTOCOLS_CARD,
  CORS_COOKIES_CARD,
  URL_ENTER_CARD,
  PROXIES_CDNS_ADV_CARD,

  // 1.3 Database Internals (6 Core + 2 Adv)
  SQL_FLUENCY_CARD,
  POSTGRES_INDEX_CARD,
  TRANSACTIONS_ACID_CARD,
  NORMALIZATION_CARD,
  ROW_LOCKING_CARD,
  ZERO_DOWNTIME_MIGRATIONS_CARD,
  BTREE_LSM_MVCC_ADV_CARD,
  QUERY_PLANNERS_ADV_CARD,

  // 1.4 Distributed Systems Basics (3 Core + 1 Adv)
  CAP_PACELC_CARD,
  REPLICATION_PARTITIONING_CARD,
  IDEMPOTENCY_RETRIES_CARD,
  CONSENSUS_RAFT_ADV_CARD,

  // 1.5 Computer Architecture (1 Core + 1 Adv)
  LATENCY_NUMBERS_CARD,
  CPU_CACHES_ADV_CARD,
];
