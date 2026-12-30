// Shared cross-lesson glossary for foundational CS & SWE terms (EN + ML).
// Any term here gets an automatic subtle dotted underline + tap-to-explain popover
// inside TopicStudyCard across all 3 tabs — so learners never hit an undefined word.

export interface SharedGlossaryEntry {
  term: string;
  /** Additional spellings/forms that trigger the same explanation. */
  aliases?: readonly string[];
  plain: string;
  mlPlain: string;
}

export const SHARED_GLOSSARY: readonly SharedGlossaryEntry[] = [
  {
    term: "CPU core",
    aliases: ["cores", "core"],
    plain:
      "One mini-brain inside your CPU chip that runs 1 thread at a time. A 4-core CPU runs 4 threads truly at once.",
    mlPlain:
      "CPU ചിപ്പിനുള്ളിൽ ഒരു സമയം ഒരു thread ഓടിക്കുന്ന ചെറിയ യൂണിറ്റ്. 4-core CPU-ന് 4 ജോലികൾ ഒരേസമയം ഓടിക്കാം.",
  },
  {
    term: "RAM",
    aliases: ["physical RAM"],
    plain:
      "Fast temporary memory where running apps keep active data (wiped when power turns off).",
    mlPlain: "ആപ്പുകൾ ഓടുമ്പോൾ ഡാറ്റ താൽക്കാലികമായി സൂക്ഷിക്കുന്ന വേഗമുള്ള മെമ്മറി.",
  },
  {
    term: "SSD",
    plain: "The storage inside your computer. It keeps files and apps even when the power is off.",
    mlPlain: "കമ്പ്യൂട്ടറിനുള്ളിലെ സംഭരണ സ്ഥലം. കറന്റ് പോയാലും ഫയലുകളും ആപ്പുകളും ഇവിടെ ഉണ്ടാകും.",
  },
  {
    term: "thread pool",
    aliases: ["bounded pool", "bounded thread pool", "worker pool"],
    plain:
      "A small fixed team of reusable workers picking jobs from a queue, instead of creating 10,000 new threads.",
    mlPlain:
      "ആയിരക്കണക്കിന് പുതിയ threads ഉണ്ടാക്കുന്നതിന് പകരം, ഒരു ക്യൂവിൽ നിന്ന് ജോലി എടുക്കുന്ന ചെറിയ സ്ഥിരമായ worker ടീം.",
  },
  {
    term: "thrashing",
    aliases: ["context-switch thrashing"],
    plain:
      "Wasting most CPU time switching back and forth between too many tasks instead of finishing any work.",
    mlPlain: "കൂടുതൽ ജോലികൾക്കിടയിൽ നിരന്തരം മാറിമാറി ഓടി സമയം നഷ്ടപ്പെടുത്തി ഒന്നും വേഗം തീർക്കാത്ത അവസ്ഥ.",
  },
  {
    term: "CPU cache",
    aliases: ["CPU caches"],
    plain: "Ultra-fast tiny memory right next to the CPU core holding data it just used.",
    mlPlain: "CPU ഇപ്പോൾ ഉപയോഗിച്ച ഡാറ്റ അടുത്ത് തന്നെ വേഗത്തിൽ സൂക്ഷിക്കുന്ന ചെറിയ മെമ്മറി.",
  },
  {
    term: "context switch",
    aliases: ["context switching"],
    plain: "Saving one worker's desk state and loading another's onto a CPU core.",
    mlPlain: "ഒരു worker-നെ നിർത്തി മറ്റൊന്നിനെ CPU-ൽ കയറ്റുന്നത്.",
  },
  {
    term: "fork",
    aliases: ["forks"],
    plain: "An OS action where one running process creates a clone (child process) of itself.",
    mlPlain: "ഒരു process സ്വന്തം പകർപ്പ് (child process) ഉണ്ടാക്കുന്ന OS രീതി.",
  },
  {
    term: "copy-on-write",
    plain:
      "Parent and child share the same memory pages for free until one writes — only that changed page is copied.",
    mlPlain:
      "ആരെങ്കിലും മാറ്റം വരുത്തുന്നത് വരെ parent-ഉം child-ഉം ഒരേ മെമ്മറി പങ്കിടും; മാറ്റിയ ഭാഗം മാത്രം കോപ്പി ചെയ്യും.",
  },
  {
    term: "memory page",
    aliases: ["memory pages"],
    plain: "A fixed-size block of memory (usually 4 KB) the OS tracks and maps for each process.",
    mlPlain: "OS മെമ്മറിയെ കൈകാര്യം ചെയ്യാൻ വിഭജിക്കുന്ന ചെറിയ ബ്ലോക്കുകൾ (സാധാരണ 4 KB).",
  },
  {
    term: "PID",
    aliases: ["PID slot"],
    plain: "Process ID — the unique roll number the OS gives every running process.",
    mlPlain: "ഓരോ റണ്ണിംഗ് process-നും OS നൽകുന്ന തിരിച്ചറിയൽ നമ്പർ (Process ID).",
  },
  {
    term: "PID 1",
    plain:
      "The very first master process started by Linux (like systemd) that adopts and cleans up orphan processes.",
    mlPlain: "Linux തുടങ്ങുമ്പോൾ ആദ്യം വരുന്ന main process — orphan process-കളെ ഇത് ഏറ്റെടുക്കും.",
  },
  {
    term: "wait()",
    plain:
      "A system call a parent process uses to read a finished child's exit result and free its PID.",
    mlPlain: "തീർന്ന child process-ന്റെ ഫലം parent വായിച്ച് PID ഒഴിവാക്കാനുള്ള OS call.",
  },
  {
    term: "zombie process",
    aliases: ["zombie"],
    plain:
      "A finished child process whose tiny receipt (PID slot) is stuck because the parent forgot to read it.",
    mlPlain: "തീർന്നെങ്കിലും parent ഫലം വായിക്കാത്തതിനാൽ PID ടേബിളിൽ കുടുങ്ങിയ process.",
  },
  {
    term: "orphan process",
    aliases: ["orphan"],
    plain: "A still-running child whose parent died first — the OS boss (PID 1) adopts it.",
    mlPlain: "Parent ആദ്യം മരിച്ചുപോയെങ്കിലും ഇപ്പോഴും ഓടുന്ന child process (PID 1 ഏറ്റെടുക്കും).",
  },
  {
    term: "async I/O",
    aliases: ["non-blocking"],
    plain:
      "Start waiting on a slow DB/network call and immediately help other users while it finishes.",
    mlPlain: "DB/network മറുപടിക്കായി കാത്തിരിക്കുമ്പോൾ നിന്നുപോകാതെ മറ്റു ജോലികൾ തുടരുന്ന രീതി.",
  },
  {
    term: "event loop",
    plain:
      "One fast loop that checks finished I/O replies and runs callbacks without extra idle threads.",
    mlPlain: "കൂടുതൽ threads ഇല്ലാതെ I/O മറുപടികൾ പരിശോധിച്ച് ജോലി നടത്തുന്ന ചെറിയ ലൂപ്പ്.",
  },
  {
    term: "heap",
    plain: "Shared flexible memory inside a process where objects, arrays, and app data live.",
    mlPlain: "ഒരു process-ലെ എല്ലാ threads-ഉം പങ്കിടുന്ന വലിയ ഡാറ്റ മെമ്മറി.",
  },
  {
    term: "stack",
    aliases: ["call stack", "stacks"],
    plain:
      "Tiny private notepad per thread tracking which function is currently running and its local variables.",
    mlPlain: "ഓരോ thread-നും സ്വന്തമായുള്ള ചെറിയ ഫംഗ്ഷൻ നോട്ട്പാഡ്.",
  },
  {
    term: "scheduler",
    plain: "The OS traffic cop deciding which ready thread runs next on each CPU core.",
    mlPlain: "അടുത്തതായി ഏത് thread CPU-ൽ ഓടണമെന്ന് തീരുമാനിക്കുന്ന OS സംവിധാനം.",
  },
  {
    term: "TLB",
    plain:
      "A tiny fast lookup table inside the CPU caching recent virtual-to-real memory address translations.",
    mlPlain: "മെമ്മറി അഡ്രസ്സുകൾ വേഗം കണ്ടെത്താൻ CPU സൂക്ഷിക്കുന്ന ചെറിയ ഷോർട്ട്കട്ട് ടേബിൾ.",
  },
  {
    term: "IPC",
    plain:
      "Inter-Process Communication — sending messages between isolated processes via pipes, sockets, or HTTP.",
    mlPlain: "വേർതിരിച്ച process-കൾ തമ്മിൽ pipe/socket വഴി വിവരങ്ങൾ കൈമാറുന്ന രീതി.",
  },
  {
    term: "mutex",
    aliases: ["lock"],
    plain: "A lock that lets only one at a time change shared data. The others wait.",
    mlPlain: "ഒരു സമയം ഒരാൾക്ക് മാത്രം പങ്കിട്ട ഡാറ്റ മാറ്റാൻ കഴിയുന്ന ലോക്ക്. മറ്റുള്ളവർ കാത്തുനിൽക്കും.",
  },
  {
    term: "race condition",
    plain: "Bug where two threads edit the same data at once and one change silently disappears.",
    mlPlain: "രണ്ട് threads ഒരേ ഡാറ്റ ഒരേസമയം മാറ്റി ഒരു ഫലം നഷ്ടപ്പെടുന്ന ബഗ്.",
  },
  {
    term: "Redis",
    plain: "An ultra-fast in-memory data store often used for caching, queues, and session tokens.",
    mlPlain: "Cache, queue പോലുള്ളവയ്ക്കായി ഉപയോഗിക്കുന്ന വളരെ വേഗമുള്ള മെമ്മറി ഡാറ്റാബേസ്.",
  },
  {
    term: "segfault",
    aliases: ["segmentation fault"],
    plain:
      "A hard crash caused when code tries to read or write memory it is not allowed to touch.",
    mlPlain: "അനുവദിക്കാത്ത മെമ്മറി തൊടാൻ ശ്രമിക്കുമ്പോൾ ഉണ്ടാകുന്ന വലിയ ക്രാഷ്.",
  },
  {
    term: "worker_threads",
    plain: "Node.js built-in module for running heavy JavaScript tasks on extra sibling threads.",
    mlPlain: "ഭാരമുള്ള JS ജോലികൾക്കായി Node.js നൽകുന്ന extra worker threads സംവിധാനം.",
  },
  {
    term: "os.cpus().length",
    plain:
      "Node.js way to count the machine's CPU cores. To size a worker pool, os.availableParallelism() is the better choice.",
    mlPlain:
      "കമ്പ്യൂട്ടറിലെ CPU cores എണ്ണാനുള്ള Node.js രീതി. Worker pool-ന്റെ വലുപ്പം തീരുമാനിക്കാൻ os.availableParallelism() ആണ് നല്ലത്.",
  },
  {
    term: "os.availableParallelism()",
    plain:
      "Node.js way to ask how many threads can usefully run at the same moment on this machine.",
    mlPlain: "ഈ കമ്പ്യൂട്ടറിൽ ഒരേ നിമിഷം എത്ര threads നന്നായി ഓടിക്കാമെന്ന് Node.js-നോട് ചോദിക്കാനുള്ള രീതി.",
  },
  {
    term: "page table",
    aliases: ["memory map"],
    plain:
      "The map the OS keeps for each process, from the process's addresses to places in real RAM.",
    mlPlain: "ഒരു process-ന്റെ addresses യഥാർത്ഥ RAM-ൽ എവിടെയാണെന്ന് കാണിക്കുന്ന, OS സൂക്ഷിക്കുന്ന map.",
  },
  {
    term: "program counter",
    plain: "The register that says which instruction comes next. It is a thread's bookmark.",
    mlPlain: "അടുത്തത് ഏത് instruction ആണെന്ന് പറയുന്ന register. Thread എത്തിയ സ്ഥലത്തിന്റെ അടയാളം.",
  },
  {
    term: "main thread",
    plain:
      "The first thread of a process. In Node.js and in a browser tab, it runs your JavaScript.",
    mlPlain:
      "ഒരു process-ലെ ആദ്യത്തെ thread. Node.js-ലും browser ടാബിലും നിങ്ങളുടെ JavaScript ഓടിക്കുന്നത് ഇതാണ്.",
  },
  {
    term: "worker thread",
    aliases: ["worker threads"],
    plain: "An extra thread in a Node.js app that runs JavaScript away from the main thread.",
    mlPlain: "Main thread-ന് പുറത്ത് JavaScript ഓടിക്കാൻ Node.js ആപ്പിൽ ഉണ്ടാക്കുന്ന അധിക thread.",
  },
  {
    term: "SharedArrayBuffer",
    plain:
      "A block of memory that several JavaScript threads can read and change without copying it.",
    mlPlain: "പകർത്താതെ തന്നെ പല JavaScript threads-നും വായിക്കാനും മാറ്റാനും കഴിയുന്ന മെമ്മറി ഭാഗം.",
  },
  {
    term: "compositor thread",
    aliases: ["compositor"],
    plain: "The browser thread that puts the finished parts of a page on the screen as you scroll.",
    mlPlain: "സ്ക്രോൾ ചെയ്യുമ്പോൾ പേജിന്റെ തയ്യാറായ ഭാഗങ്ങൾ സ്ക്രീനിൽ കാണിക്കുന്ന browser thread.",
  },
  {
    term: "load balancer",
    plain: "A program that spreads incoming requests across several copies of your app.",
    mlPlain: "വരുന്ന requests നിങ്ങളുടെ ആപ്പിന്റെ പല പകർപ്പുകൾക്കായി വീതിച്ചുകൊടുക്കുന്ന പ്രോഗ്രാം.",
  },
  {
    term: "cluster module",
    plain: "A built-in part of Node.js that runs several copies of your app on one port.",
    mlPlain: "ഒരേ port-ൽ നിങ്ങളുടെ ആപ്പിന്റെ പല പകർപ്പുകൾ ഓടിക്കുന്ന Node.js-ന്റെ ഭാഗം.",
  },
  {
    term: "container",
    plain:
      "A packaged app that runs separately from others, often with its own CPU and RAM limits.",
    mlPlain: "മറ്റുള്ളവയിൽ നിന്ന് വേർതിരിച്ച് ഓടുന്ന, പാക്ക് ചെയ്ത ആപ്പ്. പലപ്പോഴും സ്വന്തം CPU, RAM പരിധികൾ ഉണ്ടാകും.",
  },
  {
    term: "hardware thread",
    aliases: ["hardware threads", "logical core", "logical cores", "Hyper-Threading"],
    plain:
      "Physical lane built into a CPU chip (like Intel's 8 cores / 16 threads) that runs real work at the exact same instant.",
    mlPlain:
      "CPU ചിപ്പിൽ തന്നെയുള്ള യഥാർത്ഥ ലൈനുകൾ (ഉദാ: Intel 8 cores / 16 threads) — ഇവയ്ക്ക് ഒരേ നിമിഷം ജോലി ചെയ്യാം.",
  },
  {
    term: "software thread",
    aliases: ["software threads", "OS thread", "OS threads"],
    plain:
      "A worker your program asks the OS to create. You can make thousands, and the OS takes fast turns on the chip's hardware threads.",
    mlPlain:
      "നിങ്ങളുടെ കോഡ് OS വഴി ഉണ്ടാക്കുന്ന worker. ഇവ നൂറുകണക്കിന് ഉണ്ടാക്കാം; OS അവയെ CPU-ൽ മാറിമാറി ഓടിക്കും.",
  },
  {
    term: "goroutine",
    aliases: ["goroutines"],
    plain:
      "A super-tiny Go language worker (~2 KB starting stack vs 1–8 MB for an OS thread), letting one app run millions easily.",
    mlPlain: "Go ഭാഷയിലെ വളരെ ചെറിയ worker (~2 KB മാത്രം) — അതിനാൽ ഒരേ ആപ്പിൽ ലക്ഷക്കണക്കിന് ഉണ്ടാക്കാം.",
  },
  {
    term: "OOM",
    aliases: ["ulimit", "pid_max"],
    plain:
      "Out Of Memory crash (OOM), or OS safety caps (ulimit / pid_max) that stop one app from eating all system RAM or process IDs.",
    mlPlain: "മെമ്മറി തീരുമ്പോഴുള്ള ക്രാഷ് (OOM), അല്ലെങ്കിൽ ഒരു ആപ്പിനെ തടയുന്ന OS പരിധികൾ (ulimit / pid_max).",
  },
  {
    term: "virtual address space",
    aliases: ["virtual memory"],
    plain:
      "A neat private map of memory addresses the OS gives each process so apps cannot accidentally touch each other's RAM.",
    mlPlain: "ഓരോ process-നും OS നൽകുന്ന സ്വകാര്യ മെമ്മറി മാപ്പ് — മറ്റ് ആപ്പുകളുടെ RAM തൊടാതിരിക്കാൻ സഹായിക്കുന്നു.",
  },
  {
    term: "file descriptor",
    aliases: ["file descriptors"],
    plain:
      "A small ID number the OS hands a process whenever it opens a file, network socket, or database connection.",
    mlPlain: "ഒരു ഫയലോ network socket-ഓ തുറക്കുമ്പോൾ OS നൽകുന്ന ചെറിയ തിരിച്ചറിയൽ നമ്പർ.",
  },
  {
    term: "CPU registers",
    aliases: ["registers"],
    plain:
      "Tiny ultra-fast scratchpad slots right inside a CPU core holding the exact numbers it is working on right now.",
    mlPlain: "CPU ഇപ്പോൾ കണക്കുകൂട്ടുന്ന നമ്പറുകൾ വയ്ക്കുന്ന വളരെ വേഗമുള്ള ചെറിയ സ്ലോട്ടുകൾ.",
  },
  {
    term: "libuv",
    plain:
      "The C library inside Node.js that runs the event loop and keeps a small hidden 4-thread pool for file, crypto, and DNS lookup work.",
    mlPlain:
      "Node.js-നുള്ളിൽ event loop നടത്തുന്നതും file/crypto/DNS ജോലികൾക്കായി ചെറിയ 4-thread pool സൂക്ഷിക്കുന്നതുമായ ലൈബ്രറി.",
  },
  {
    term: "garbage collector",
    aliases: ["GC"],
    plain:
      "An automatic cleaner in languages like JS/Java that frees heap objects no variable points to anymore.",
    mlPlain: "ആരും ഉപയോഗിക്കാത്ത heap മെമ്മറി JS/Java പോലുള്ള ഭാഷകൾ സ്വയം വൃത്തിയാക്കുന്ന സംവിധാനം.",
  },
  {
    term: "deadlock",
    aliases: ["deadlocks"],
    plain:
      "Two workers each hold a lock that the other one needs, so neither can go on until one gives up.",
    mlPlain:
      "രണ്ട് workers, ഓരോരുത്തരുടെയും കയ്യിൽ മറ്റേയാൾക്ക് വേണ്ട lock. ഒരാൾ വിട്ടുകൊടുക്കുന്നത് വരെ രണ്ടുപേർക്കും മുന്നോട്ട് പോകാൻ പറ്റില്ല.",
  },
  {
    term: "semaphore",
    aliases: ["semaphores"],
    plain:
      "Like a mutex, but allows up to N workers inside at once (e.g., max 10 database connections at a time).",
    mlPlain: "ഒരേ സമയം N പേർക്ക് മാത്രം (ഉദാ: 10 DB കണക്ഷൻ) പ്രവേശനം നൽകുന്ന കൗണ്ടിംഗ് ലോക്ക്.",
  },
  {
    term: "epoll",
    aliases: ["kqueue"],
    plain:
      "OS doorbell system (Linux epoll, macOS kqueue) that pings your app only when a network socket actually has data ready.",
    mlPlain:
      "നെറ്റ്‌വർക്ക് socket-ൽ ഡാറ്റ എത്തുമ്പോൾ മാത്രം ആപ്പിനെ അറിയിക്കുന്ന OS സംവിധാനം (Linux epoll, macOS kqueue).",
  },
  {
    term: "syscall",
    aliases: ["syscalls", "system call", "system calls"],
    plain:
      "A safe request your app makes to ask the OS kernel to read a file, send a packet, or allocate RAM.",
    mlPlain: "ഫയൽ വായിക്കാനോ ഡാറ്റ അയക്കാനോ നിങ്ങളുടെ ആപ്പ് OS-നോട് ചെയ്യുന്ന സുരക്ഷിത അഭ്യർത്ഥന.",
  },
  {
    term: "B-tree",
    aliases: ["B-trees"],
    plain:
      "A balanced sorted tree index (like a book's index) so Postgres finds 1 row in ~3 hops instead of reading millions.",
    mlPlain: "പുസ്തകത്തിന്റെ ഇൻഡക്സ് പോലെ കോടിക്കണക്കിന് വരികളിൽ നിന്ന് 3 ചുവടിൽ ഡാറ്റ കണ്ടെത്തുന്ന ഡാറ്റാബേസ് ഘടന.",
  },
  {
    term: "ACID",
    plain:
      "Four database safety promises: Atomic (all or nothing), Consistent, Isolated, and Durable (saved even after power loss).",
    mlPlain: "ഡാറ്റാബേസ് സുരക്ഷാ നിയമങ്ങൾ: മുഴുവനും നടക്കും അല്ലെങ്കിൽ ഒന്നും നടക്കില്ല, ഡാറ്റ നഷ്ടപ്പെടില്ല.",
  },
  {
    term: "MVCC",
    plain:
      "Multi-Version Concurrency Control — Postgres keeps short snapshots of rows so readers don't block writers and writers don't block readers.",
    mlPlain:
      "വായനക്കാർക്കും എഴുത്തുകാർക്കും പരസ്പരം തടയാതെ പ്രവർത്തിക്കാൻ Postgres വരികളുടെ പഴയ snapshot സൂക്ഷിക്കുന്ന രീതി.",
  },
  {
    term: "WAL",
    aliases: ["write-ahead log"],
    plain:
      "A diary file where a database writes every change FIRST before editing the main table, so crashes never lose saved data.",
    mlPlain: "ഡാറ്റാബേസ് മാറ്റങ്ങൾ ആദ്യം എഴുതിവയ്ക്കുന്ന സുരക്ഷാ ഡയറി — ക്രാഷ് ഉണ്ടായാലും ഡാറ്റ തിരിച്ചുപിടിക്കാം.",
  },
  {
    term: "sharding",
    aliases: ["partitioning"],
    plain:
      "Splitting one giant database table across multiple servers (e.g., Users A–M on Server 1, N–Z on Server 2).",
    mlPlain: "വലിയ ഒരു ഡാറ്റാബേസിനെ പല സെർവറുകളായി വിഭജിച്ച് സൂക്ഷിക്കുന്ന രീതി.",
  },
  {
    term: "idempotency",
    aliases: ["idempotent"],
    plain:
      "Running the exact same request twice produces the exact same result (so a payment retry never charges you twice).",
    mlPlain: "ഒരേ request രണ്ട് തവണ അയച്ചാലും ഫലം ഒന്നുതന്നെയാകുന്ന രീതി (ഇരട്ടി ചാർജ് തടയുന്നു).",
  },
  {
    term: "quorum",
    plain:
      "The number of servers that must agree before something counts, often more than half, for example 2 of 3.",
    mlPlain:
      "ഒരു കാര്യം സാധുവാകാൻ സമ്മതിക്കേണ്ട servers-ന്റെ എണ്ണം. പലപ്പോഴും പകുതിയിലധികം, ഉദാഹരണത്തിന് 3-ൽ 2.",
  },
  {
    term: "TLS",
    aliases: ["HTTPS"],
    plain:
      "Encryption lock that scrambles web traffic between your browser and a server so nobody on Wi-Fi can read it.",
    mlPlain: "ബ്രൗസറും സെർവറും തമ്മിലുള്ള ഡാറ്റ മറ്റുള്ളവർക്ക് വായിക്കാനാകാതെ ലോക്ക് ചെയ്യുന്ന സുരക്ഷാ രീതി.",
  },
  {
    term: "CORS",
    plain:
      "A browser safety rule that stops random websites from reading private data from another site's API unless allowed.",
    mlPlain: "അനുമതിയില്ലാതെ ഒരു വെബ്സൈറ്റ് മറ്റൊരു API-യിലെ സ്വകാര്യ ഡാറ്റ വായിക്കുന്നത് തടയുന്ന ബ്രൗസർ നിയമം.",
  },
  {
    term: "CDN",
    plain:
      "Servers spread across cities worldwide that keep copies of images, videos, and JS files close to users for fast loading.",
    mlPlain: "ഫയലുകളും വീഡിയോകളും യൂസറുടെ അടുത്തുള്ള സെർവറിൽ സൂക്ഷിച്ച് വേഗത്തിൽ നൽകുന്ന നെറ്റ്‌വർക്ക്.",
  },
  {
    term: "CTE",
    plain:
      "Common Table Expression — a clean named temporary query (WITH ... AS (...)) that makes long SQL readable.",
    mlPlain: "നീളമുള്ള SQL query ചെറിയ വൃത്തിയുള്ള ഭാഗങ്ങളായി എഴുതാനുള്ള WITH ... AS രീതി.",
  },
  {
    term: "DNS",
    plain:
      "The internet's phonebook that translates a domain name (like google.com) into an IP address (like 142.250.x.x).",
    mlPlain: "google.com പോലുള്ള പേരുകളെ കമ്പ്യൂട്ടർ മനസ്സിലാക്കുന്ന IP നമ്പറിലേക്ക് മാറ്റുന്ന ഫോൺബുക്ക്.",
  },
  {
    term: "TCP",
    plain:
      "Reliable internet delivery protocol that numbers packets, resends lost ones, and confirms receipt (3-way handshake).",
    mlPlain: "ഡാറ്റ നഷ്ടപ്പെടാതെ കൃത്യമായ ക്രമത്തിൽ എത്തുന്നു എന്ന് ഉറപ്പാക്കുന്ന ഇന്റർനെറ്റ് നിയമം.",
  },
  {
    term: "UDP",
    plain:
      "Fast fire-and-forget internet delivery with no retries — ideal for live video calls and gaming where speed beats perfection.",
    mlPlain: "ചില പാക്കറ്റുകൾ നഷ്ടപ്പെട്ടാലും വേഗതയ്ക്ക് മുൻഗണന നൽകുന്ന രീതി (വീഡിയോ കോളുകൾ, ഗെയിംസ്).",
  },
  {
    term: "TTL",
    plain:
      "Time To Live — how many seconds a cached value or DNS answer stays fresh before it must be checked again.",
    mlPlain: "ഒരു cached ഡാറ്റ എത്ര സെക്കൻഡ് വരെ പഴയതാകാതെ ഉപയോഗിക്കാം എന്ന സമയപരിധി.",
  },
  {
    term: "Raft",
    plain:
      "A simple rulebook servers use to elect one leader and agree on the same ordered log even if one server crashes.",
    mlPlain: "ഒരു സെർവർ തകരാറിലായാലും ബാക്കിയുള്ളവ ഒരുമിച്ച് ഒരു ലീഡറെ തിരഞ്ഞെടുക്കുന്ന നിയമം.",
  },
  {
    term: "p99",
    plain:
      "The speed experienced by the slowest 1% of users (99 out of 100 requests are faster than this number).",
    mlPlain: "100-ൽ 99 request-കളും ഇതിനേക്കാൾ വേഗത്തിലായിരിക്കും — ഏറ്റവും പതുക്കെയുള്ള 1% സമയം.",
  },
  {
    term: "LSM tree",
    plain:
      "Storage structure used by write-heavy DBs (Cassandra/RocksDB) that appends changes fast to logs and merges them later.",
    mlPlain: "ധാരാളം ഡാറ്റ വേഗം എഴുതുന്ന DB-കൾ മാറ്റങ്ങൾ ആദ്യം log-ൽ ചേർത്ത് പിന്നീട് ഒന്നിപ്പിക്കുന്ന രീതി.",
  },
  {
    term: "MMU",
    plain:
      "Memory Management Unit — a tiny helper inside the CPU chip that checks the OS's locked page table on every memory read/write.",
    mlPlain:
      "ഓരോ മെമ്മറി വായനയിലും എഴുത്തിലും OS-ന്റെ സുരക്ഷിത page table പരിശോധിക്കുന്ന CPU ചിപ്പിനുള്ളിലെ ചെറിയ ഭാഗം.",
  },
  {
    term: "stack overflow",
    aliases: ["StackOverflow"],
    plain:
      "A crash when too many nested function calls fill up the tiny fixed call stack (usually from infinite or very deep recursion).",
    mlPlain:
      "അനന്തമായ അല്ലെങ്കിൽ വളരെ ആഴമുള്ള recursion കാരണം ചെറിയ call stack നിറഞ്ഞ് ആപ്പ് crash ആകുന്ന അവസ്ഥ.",
  },
  {
    term: "memory leak",
    aliases: ["heap leak", "memory leaks"],
    plain:
      "Memory your app no longer needs that stays stuck in RAM because something still points to it, so GC can never free it.",
    mlPlain:
      "ആവശ്യമില്ലാത്ത ഡാറ്റ എവിടെയോ reference ബാക്കിയായതിനാൽ GC-ക്ക് കളയാൻ കഴിയാതെ RAM-ൽ തന്നെ കുടുങ്ങിക്കിടക്കുന്നത്.",
  },
  {
    term: "RSS",
    aliases: ["Resident Set Size"],
    plain:
      "The total real physical RAM your process is actually using right now (code + stack + heap + native buffers).",
    mlPlain:
      "ഒരു process ഇപ്പോൾ യഥാർത്ഥത്തിൽ ഉപയോഗിക്കുന്ന മുഴുവൻ physical RAM അളവ് (stack + heap + buffers).",
  },
  {
    term: "heapUsed",
    plain:
      "The slice of Node.js memory holding JavaScript objects and arrays — smaller than total RSS because buffers and code live outside it.",
    mlPlain:
      "Node.js-ൽ JS objects-ഉം arrays-ഉം എടുക്കുന്ന മെമ്മറി — code-ഉം buffers-ഉം പുറത്തായതിനാൽ ഇത് RSS-നേക്കാൾ ചെറുതായിരിക്കും.",
  },
  {
    term: "external buffer",
    aliases: ["external buffers", "native buffers"],
    plain:
      "Raw binary data (like uploaded images or network packets) stored outside the JavaScript heap, yet still counted inside process RSS.",
    mlPlain:
      "JS heap-ന് പുറത്ത് സൂക്ഷിക്കുന്ന image/network bytes — പക്ഷേ ഇവയും process-ന്റെ RSS RAM-ൽ കണക്കാക്കും.",
  },
  {
    term: "GC roots",
    aliases: ["GC root"],
    plain:
      "Starting points the garbage collector trusts are still alive (globals, active call stacks, running timers, event listeners).",
    mlPlain:
      "ഇപ്പോഴും ഉപയോഗത്തിലുണ്ടെന്ന് GC കരുതുന്ന തുടക്ക പോയിന്റുകൾ (globals, call stack, timers, listeners).",
  },
  {
    term: "event listener",
    aliases: ["event listeners"],
    plain:
      "A callback attached to wait for clicks, sockets, or messages — forgetting to remove it keeps referenced objects alive forever.",
    mlPlain:
      "ക്ലിക്ക് അല്ലെങ്കിൽ സന്ദേശം കാത്തിരിക്കുന്ന callback — ഇത് നീക്കാൻ മറന്നാൽ അതിലെ ഡാറ്റ മെമ്മറിയിൽ കുടുങ്ങിക്കിടക്കും.",
  },
  {
    term: "LRU",
    plain:
      "Least Recently Used — a cache rule that drops the oldest untouched item first when the cache hits its size limit.",
    mlPlain: "Cache നിറയുമ്പോൾ ഏറ്റവും കൂടുതൽ കാലമായി ഉപയോഗിക്കാത്ത പഴയ ഡാറ്റ ആദ്യം ഒഴിവാക്കുന്ന രീതി.",
  },
  {
    term: "stop-the-world",
    plain:
      "A brief freeze when the garbage collector pauses your app threads so it can safely scan and clean memory.",
    mlPlain: "മെമ്മറി സുരക്ഷിതമായി വൃത്തിയാക്കാൻ GC നിങ്ങളുടെ ആപ്പിനെ കുറച്ചു നിമിഷം നിർത്തുന്ന അവസ്ഥ.",
  },
  {
    term: "young generation",
    aliases: ["old generation"],
    plain:
      "Two buckets in generational GC: brand-new short-lived objects (cleaned fast) vs survivors moved to long-term memory (cleaned slower).",
    mlPlain:
      "GC മെമ്മറിയെ രണ്ടായി തരംതിരിക്കുന്നത്: പുതിയ ചെറിയ objects (വേഗം വൃത്തിയാക്കും) vs പഴയ objects (കൂടുതൽ സമയമെടുക്കും).",
  },
  {
    term: "cgroup",
    aliases: ["cgroups"],
    plain:
      "A Linux control group that caps how much RAM or CPU a container (like Docker) is allowed to use.",
    mlPlain: "Docker container പോലുള്ളവയ്ക്ക് പരമാവധി RAM അല്ലെങ്കിൽ CPU പരിധി നിശ്ചയിക്കുന്ന Linux സംവിധാനം.",
  },
  {
    term: "SIGKILL",
    aliases: ["exit code 137"],
    plain:
      "An instant unstoppable kill signal from Linux (exit code 137 = 128 + 9), commonly fired when a container exceeds its RAM limit.",
    mlPlain: "Container RAM പരിധി കടക്കുമ്പോൾ Linux ഉടൻ process നിർത്താൻ അയക്കുന്ന സിഗ്നൽ (exit code 137).",
  },
  {
    term: "swap",
    aliases: ["swap storm", "page-fault thrashing", "paging"],
    plain:
      "Moving inactive 4 KB memory chunks from fast RAM to much slower SSD/disk — heavy swapping makes an app feel frozen.",
    mlPlain:
      "RAM തികയാത്തപ്പോൾ 4 KB memory chunks വളരെ പതുക്കെയുള്ള disk-ലേക്ക് മാറ്റുന്ന രീതി — ഇത് ആപ്പിനെ മന്ദഗതിയിലാക്കും.",
  },
  {
    term: "LIFO",
    plain:
      "Last-In, First-Out — the newest item placed on top is always the first one removed (like a stack of plates or sticky notes).",
    mlPlain: "അവസാനം വെച്ചത് ആദ്യം എടുക്കുന്ന രീതി (ഒരു സ്റ്റാക്ക് പ്ലേറ്റുകൾ പോലെ).",
  },
  {
    term: "fragmentation",
    aliases: ["heap fragmentation"],
    plain:
      "Free memory split into tiny scattered gaps so there is no single large chunk left when an app asks for one.",
    mlPlain: "ഒഴിഞ്ഞ മെമ്മറി പല ചെറിയ വിടവുകളായി ചിതറിപ്പോകുന്നത് — വലിയ ഡാറ്റയ്ക്ക് ഒറ്റ സ്ഥലം കിട്ടാതെ വരും.",
  },
  {
    term: "max-old-space-size",
    plain:
      "A Node.js flag (--max-old-space-size) that caps how big V8's old-generation JS heap may grow before hitting GC hard.",
    mlPlain: "Node.js-ന്റെ JS heap പരമാവധി എത്ര MB വരെ വളരാമെന്ന് നിശ്ചയിക്കുന്ന flag.",
  },
  {
    term: "atomic",
    aliases: ["atomic op", "atomic ops", "atomic increment"],
    plain:
      "An all-or-nothing step the CPU or database runs without letting any other worker cut in halfway through.",
    mlPlain: "മറ്റൊരു worker ഇടയിൽ കയറാതെ ഒറ്റയടിക്ക് പൂർത്തിയാകുന്ന (all-or-nothing) പ്രവർത്തനം.",
  },
  {
    term: "critical section",
    plain:
      "The tiny block of code that reads and edits shared data and must be protected so two workers don't collide.",
    mlPlain: "രണ്ട് workers ഒരുമിച്ച് തൊടാൻ പാടില്ലാത്ത, പങ്കിട്ട ഡാറ്റ മാറ്റുന്ന ചെറിയ കോഡ് ഭാഗം.",
  },
  {
    term: "starvation",
    plain:
      "When one unlucky thread keeps getting skipped by faster or higher-priority work and never gets its turn.",
    mlPlain: "മറ്റു ജോലികൾ തുടർച്ചയായി മുന്നിൽ കയറുന്നതുകൊണ്ട് ഒരു thread-ന് മാത്രം ഊഴം കിട്ടാത്ത അവസ്ഥ.",
  },
  {
    term: "priority inversion",
    plain:
      "When an urgent high-priority task gets stuck waiting on a lock held by a slow low-priority task.",
    mlPlain: "വേഗം വേണ്ട ഒരു ജോലി, പതുക്കെയുള്ള ജോലി പിടിച്ചുവെച്ച lock-നായി കുടുങ്ങി കാത്തിരിക്കേണ്ടി വരുന്ന അവസ്ഥ.",
  },
  {
    term: "priority inheritance",
    plain:
      "An OS fix where a low-priority task holding a needed lock temporarily borrows high priority so it finishes and unlocks fast.",
    mlPlain:
      "അടിയന്തര lock പിടിച്ചുവെച്ച ചെറിയ ജോലിക്ക് താൽക്കാലികമായി മുൻഗണന നൽകി വേഗം unlock ചെയ്യിക്കുന്ന OS രീതി.",
  },
  {
    term: "fair lock",
    aliases: ["FIFO"],
    plain:
      "A lock that hands turns strictly in first-in, first-out arrival order so nobody gets skipped forever.",
    mlPlain: "ആദ്യം എത്തിയവർക്ക് ആദ്യം എന്ന ക്രമത്തിൽ lock നൽകുന്ന രീതി — ആരും കാത്തുനിൽക്കാതിരിക്കാൻ.",
  },
  {
    term: "try-lock",
    plain:
      "A lock attempt that returns right away (or times out) instead of waiting forever if another worker already holds it.",
    mlPlain: "മറ്റൊരാൾ lock പിടിച്ചിട്ടുണ്ടെങ്കിൽ എന്നും കാത്തിരിക്കാതെ ഉടൻ തിരികെ വരുന്ന lock ശ്രമം.",
  },
  {
    term: "read-write lock",
    plain:
      "A lock letting many readers read at once, while requiring exclusive access when someone writes.",
    mlPlain: "പലർക്കും ഒരുമിച്ച് വായിക്കാനും, എഴുതുമ്പോൾ മാത്രം ഒരാൾക്ക് ലോക്ക് നൽകാനും ഉള്ള സംവിധാനം.",
  },
  {
    term: "socket",
    aliases: ["sockets"],
    plain:
      "One endpoint of a network connection (like a phone line) your app uses to send and receive bytes with a client or DB.",
    mlPlain: "ഒരു client അല്ലെങ്കിൽ DB-യുമായി ഡാറ്റ കൈമാറാൻ തുറക്കുന്ന നെറ്റ്‌വർക്ക് കണക്ഷൻ പോയിന്റ്.",
  },
  {
    term: "backpressure",
    plain:
      "Slowing down a fast data sender when a slow receiver cannot keep up, so RAM does not fill up buffering extra bytes.",
    mlPlain:
      "Slow ആയ receiver-ന് താങ്ങാൻ പറ്റാത്തപ്പോൾ fast sender-ന്റെ വേഗത കുറയ്ക്കുന്ന രീതി — RAM നിറയാതിരിക്കാൻ.",
  },
  {
    term: "c-ares",
    plain:
      "The async DNS library built into Node.js that resolves names over non-blocking sockets without using libuv's 4-thread pool.",
    mlPlain:
      "libuv 4-thread pool ഉപയോഗിക്കാതെ നേരിട്ട് non-blocking sockets വഴി DNS നോക്കുന്ന Node.js ലൈബ്രറി.",
  },
  {
    term: "UV_THREADPOOL_SIZE",
    plain:
      "An environment variable that sets how many hidden helper threads libuv runs inside Node.js (default is 4).",
    mlPlain: "Node.js-നുള്ളിലെ libuv helper thread pool-ന്റെ എണ്ണം (default: 4) മാറ്റുന്ന env variable.",
  },
  {
    term: "EMFILE",
    plain:
      "OS error meaning 'too many open files' — your app hit the file-descriptor cap because every socket counts as an open file.",
    mlPlain: "കൂടുതൽ ഫയലുകളോ sockets-ഓ തുറന്ന് OS പരിധി (ulimit -n) കടന്നുപോയ എന്ന error.",
  },
  {
    term: "LimitNOFILE",
    aliases: ["ulimit -n"],
    plain:
      "The OS cap on how many open files and network sockets one process can hold at the same time (often 1024 by default).",
    mlPlain:
      "ഒരു process-ന് ഒരേ സമയം തുറക്കാൻ കഴിയുന്ന files/sockets എണ്ണത്തിന്റെ OS പരിധി (default പലപ്പോഴും 1024).",
  },
  {
    term: "select()",
    aliases: ["poll()", "select/poll"],
    plain:
      "Older OS calls that scan every open socket one by one to check for data — O(total), much slower than epoll/kqueue at scale.",
    mlPlain:
      "ഡാറ്റ ഉണ്ടോയെന്നറിയാൻ എല്ലാ sockets-ഉം ഓരോന്നായി പരിശോധിക്കുന്ന പഴയ OS രീതി (epoll-നേക്കാൾ വേഗം കുറവ്).",
  },
  {
    term: "edge-triggered",
    aliases: ["level-triggered"],
    plain:
      "Two epoll alert styles: level-triggered keeps reminding while data remains; edge-triggered rings once per new arrival (faster, stricter).",
    mlPlain:
      "epoll അറിയിപ്പുകൾ: level-triggered ഡാറ്റയുള്ളിടത്തോളം ഓർമ്മിപ്പിക്കും; edge-triggered പുതിയ ഡാറ്റ വരുമ്പോൾ ഒരിക്കൽ മാത്രം.",
  },
  {
    term: "thundering herd",
    plain:
      "Waking up many sleeping workers for one single incoming event, wasting CPU when only one worker can win it.",
    mlPlain: "ഒരൊറ്റ കണക്ഷനുവേണ്ടി എല്ലാ worker processes-ഉം ഒരുമിച്ച് ഉണർന്ന് CPU പാഴാക്കുന്നത്.",
  },
  {
    term: "SO_REUSEPORT",
    aliases: ["EPOLLEXCLUSIVE"],
    plain:
      "Linux kernel flags that spread incoming connections cleanly across worker processes without waking every worker at once.",
    mlPlain: "എല്ലാ workers-ഉം ഉണർത്താതെ കണക്ഷനുകൾ ഓരോന്നിനും കൃത്യമായി വീതിച്ചുനൽകുന്ന Linux സൗകര്യം.",
  },
  {
    term: "page cache",
    aliases: ["buff/cache"],
    plain:
      "Free RAM the OS uses to keep recently read or written 4 KB file blocks, making repeat disk reads feel instant.",
    mlPlain: "അടുത്തിടെ വായിച്ച/എഴുതിയ ഫയൽ ഭാഗങ്ങൾ വേഗത്തിൽ തിരികെ നൽകാൻ OS സൂക്ഷിക്കുന്ന RAM സ്ഥലം.",
  },
  {
    term: "fsync()",
    aliases: ["fsync"],
    plain:
      "A system call forcing the OS to flush buffered dirty RAM pages physically onto durable SSD/HDD before returning OK.",
    mlPlain: "RAM-ൽ കിടക്കുന്ന ഫയൽ മാറ്റങ്ങൾ SSD/HDD-ൽ സ്ഥിരമായി എഴുതി ഉറപ്പാക്കുന്ന OS call.",
  },
  {
    term: "dirty page",
    aliases: ["dirty pages"],
    plain:
      "A file page modified in RAM page cache that has NOT yet been written safely to physical SSD/disk.",
    mlPlain: "RAM page cache-ൽ മാറ്റിയെങ്കിലും ഇതുവരെ disk-ൽ എഴുതി ഉറപ്പാക്കിയിട്ടില്ലാത്ത ഫയൽ ഭാഗം.",
  },
  {
    term: "kernel mode",
    aliases: ["user mode", "user space"],
    plain:
      "Two CPU safety rings: user mode runs your app safely with limited access; kernel mode runs the OS with full hardware control.",
    mlPlain:
      "രണ്ട് CPU സുരക്ഷാ തലങ്ങൾ: user mode-ൽ നിങ്ങളുടെ ആപ്പ് സുരക്ഷിതമായി ഓടും; kernel mode-ലാണ് OS ഹാർഡ്‌വെയർ നിയന്ത്രിക്കുന്നത്.",
  },
  {
    term: "sendfile()",
    aliases: ["sendfile", "zero-copy"],
    plain:
      "A fast Linux syscall that sends file bytes straight from kernel page cache to a network socket without copying them into your app.",
    mlPlain:
      "ആപ്പിലേക്ക് copy ചെയ്യാതെ page cache-ൽ നിന്ന് നേരിട്ട് network-ലേക്ക് ഫയൽ അയക്കുന്ന വേഗമുള്ള Linux call.",
  },
  {
    term: "O_DIRECT",
    plain:
      "A file-open flag letting databases bypass the OS page cache so they don't waste RAM caching the same pages twice.",
    mlPlain:
      "ഒരേ ഡാറ്റ രണ്ടുതവണ cache ചെയ്യാതിരിക്കാൻ OS page cache ഒഴിവാക്കി നേരിട്ട് disk വായിക്കാനുള്ള flag.",
  },
  {
    term: "inode",
    plain:
      "A tiny OS record storing a file's metadata (permissions, size, disk block pointers) — separate from its filename in a directory.",
    mlPlain: "ഒരു ഫയലിന്റെ വലിപ്പം, അനുമതികൾ, disk വിലാസം എന്നിവ സൂക്ഷിക്കുന്ന OS രേഖ.",
  },
  {
    term: "buffer pool",
    plain:
      "A database's own managed RAM cache for table and index pages (like Postgres shared_buffers).",
    mlPlain: "ടേബിളും ഇൻഡക്സ് പേജുകളും വേഗത്തിൽ വായിക്കാൻ ഡാറ്റാബേസ് സ്വയം സൂക്ഷിക്കുന്ന RAM cache.",
  },
  {
    term: "SSE",
    plain:
      "Server-Sent Events — a simple one-way HTTP stream letting a server push live updates (like AI token streams) to a browser.",
    mlPlain:
      "സെർവറിൽ നിന്ന് ബ്രൗസറിലേക്ക് തത്സമയ updates (ഉദാ: AI text streaming) തുടർച്ചയായി അയക്കുന്ന HTTP രീതി.",
  },
  {
    term: "bcrypt",
    aliases: ["zlib"],
    plain:
      "CPU-heavy helpers often run off the JS thread: bcrypt hashes passwords slowly for security, and zlib compresses data.",
    mlPlain:
      "JS thread തടയാതിരിക്കാൻ worker-ൽ ഓടിക്കുന്ന ഭാരമുള്ള സഹായികൾ: password hashing (bcrypt), compression (zlib).",
  },
  {
    term: "ISP",
    aliases: ["ISPs"],
    plain:
      "Internet Service Provider — the company (like Jio, Airtel, or Comcast) giving your home or phone internet access.",
    mlPlain: "നിങ്ങളുടെ വീട്ടിലേക്കോ ഫോണിലേക്കോ ഇന്റർനെറ്റ് എത്തിക്കുന്ന കമ്പനി (ഉദാ: Jio, Airtel, Comcast).",
  },
  {
    term: "IP address",
    aliases: ["IP", "IPv4", "IPv6"],
    plain:
      "The unique numeric street address of a device or server on the internet (like 142.250.193.78).",
    mlPlain: "ഇന്റർനെറ്റിൽ ഒരു സെർവറിന്റെയോ ഉപകരണത്തിന്റെയോ യഥാർത്ഥ നമ്പർ വിലാസം (ഉദാ: 142.250.193.78).",
  },
  {
    term: "A/AAAA record",
    aliases: ["AAAA record"],
    plain:
      "DNS records mapping a domain name to its numeric IPv4 (A) or IPv6 (AAAA) server address.",
    mlPlain: "ഒരു domain പേരിനെ അതിന്റെ IPv4 (A) അല്ലെങ്കിൽ IPv6 (AAAA) നമ്പറുമായി ബന്ധിപ്പിക്കുന്ന DNS രേഖ.",
  },
  {
    term: "CNAME",
    aliases: ["CNAME chain", "CNAME chains"],
    plain: "A DNS alias pointing one domain name (like www.example.com) to another domain name.",
    mlPlain: "ഒരു domain പേരിനെ മറ്റൊരു domain പേരിലേക്ക് ചൂണ്ടുന്ന DNS alias.",
  },
  {
    term: "NXDOMAIN",
    plain:
      "A DNS reply saying this domain name does not exist yet — resolvers cache it briefly too.",
    mlPlain: "ഈ domain പേര് നിലവിലില്ല എന്ന DNS മറുപടി — ഇതും കുറച്ചു നേരം cache ചെയ്യപ്പെടും.",
  },
  {
    term: "DNSSEC",
    plain:
      "Digital signatures on DNS replies proving an attacker did not fake the IP address along the way.",
    mlPlain: "വഴിയിൽ ആരും IP വിലാസം വ്യാജമായി മാറ്റിയിട്ടില്ലെന്ന് ഉറപ്പാക്കുന്ന DNS ഡിജിറ്റൽ ഒപ്പ്.",
  },
  {
    term: "zone apex",
    aliases: ["ALIAS / ANAME flattening"],
    plain:
      "The bare root domain (example.com with no www or api). Standard DNS forbids CNAME there, so ALIAS/ANAME flattens it to IPs.",
    mlPlain:
      "www ഇല്ലാത്ത പ്രധാന domain (example.com). ഇവിടെ സാധാരണ CNAME പറ്റാത്തതിനാൽ ALIAS/ANAME ഉപയോഗിക്കുന്നു.",
  },
  {
    term: "MX record",
    aliases: ["MX email records"],
    plain: "A DNS record telling the internet which mail server handles emails for your domain.",
    mlPlain: "നിങ്ങളുടെ domain-ലേക്കുള്ള ഇമെയിലുകൾ ഏത് സെർവറിലേക്ക് പോകണമെന്ന് പറയുന്ന DNS രേഖ.",
  },
  {
    term: "RTT",
    aliases: ["Round Trip Time", "round trip", "round trips"],
    plain:
      "Time for one small message to travel from your device to a server and come back (like 30 ms nearby or 250 ms across oceans).",
    mlPlain: "ഒരു സന്ദേശം സെർവറിൽ പോയി മറുപടിയായി തിരിച്ചുവരാൻ എടുക്കുന്ന സമയം.",
  },
  {
    term: "keep-alive",
    aliases: ["HTTP keep-alive"],
    plain:
      "Reusing an already-open TCP connection for many requests instead of repeating the handshake every time.",
    mlPlain: "ഓരോ request-നും പുതിയ handshake നടത്താതെ തുറന്ന TCP കണക്ഷൻ വീണ്ടും ഉപയോഗിക്കുന്ന രീതി.",
  },
  {
    term: "TIME_WAIT",
    plain:
      "A brief cooldown (often 30–120s) after closing a TCP connection so late stray packets cannot confuse a new connection on the same port.",
    mlPlain:
      "TCP കണക്ഷൻ അടച്ച ശേഷമുള്ള ചെറിയ കാത്തിരിപ്പ് സമയം — വൈകിയെത്തുന്ന പഴയ പാക്കറ്റുകൾ കുഴപ്പമുണ്ടാക്കാതിരിക്കാൻ.",
  },
  {
    term: "ephemeral port",
    aliases: ["ephemeral ports"],
    plain:
      "A temporary random port number your OS lends to an outgoing connection so multiple calls can run at once.",
    mlPlain: "പുറത്തേക്ക് പോകുന്ന കണക്ഷനുകൾക്ക് OS താൽക്കാലികമായി നൽകുന്ന port നമ്പർ.",
  },
  {
    term: "SYN cookie",
    aliases: ["SYN cookies"],
    plain:
      "A lightweight server trick that skips saving memory during fake SYN floods until the client completes the final ACK.",
    mlPlain: "വ്യാജ SYN ആക്രമണങ്ങളിൽ server memory നിറയാതിരിക്കാൻ ACK വരെ കാത്തിരിക്കുന്ന സുരക്ഷാ രീതി.",
  },
  {
    term: "NAT",
    plain:
      "Network Address Translation — the router trick letting your phone, laptop, and TV share one home public IP address.",
    mlPlain:
      "ഒരു വീട്ടിലെ പല ഉപകരണങ്ങൾക്കും ഒരേ public IP പങ്കിട്ട് ഇന്റർനെറ്റ് ഉപയോഗിക്കാൻ router ചെയ്യുന്ന രീതി.",
  },
  {
    term: "Nagle's algorithm",
    aliases: ["delayed ACK"],
    plain:
      "TCP optimizations that wait briefly to bundle tiny writes or replies — combining both can add ~40 ms pauses to chat or API packets.",
    mlPlain:
      "ചെറിയ TCP സന്ദേശങ്ങൾ ഒരുമിപ്പിച്ചയക്കുന്ന രീതികൾ — ഇവ രണ്ടും ചേർന്നാൽ ചെറിയ API/chat calls-ൽ ~40 ms താമസം വന്നേക്കാം.",
  },
  {
    term: "X.509",
    aliases: [
      "intermediate cert",
      "intermediate certificates",
      "intermediate cert chain",
      "fullchain PEM",
    ],
    plain:
      "The standard digital ID format for HTTPS certificates. Servers send both their own leaf cert and intermediate signer certs (fullchain PEM) so every device trusts it.",
    mlPlain:
      "HTTPS certificate-ന്റെ ഡിജിറ്റൽ ID ഫോർമാറ്റ്. എല്ലാ ഉപകരണങ്ങളും വിശ്വസിക്കാൻ server മുഴുവൻ chain (fullchain PEM) അയക്കണം.",
  },
  {
    term: "clock skew",
    plain:
      "When a phone or server clock is wrong by minutes or days, making a completely valid HTTPS certificate look expired.",
    mlPlain: "ഫോണിന്റെയോ സെർവറിന്റെയോ സമയം തെറ്റിയതുകൊണ്ട് ശരിയായ certificate പോലും expired ആയി തോന്നുന്നത്.",
  },
  {
    term: "mTLS",
    plain:
      "Mutual TLS — both the server AND the client show trusted certificates to each other (common between private backend microservices).",
    mlPlain:
      "സെർവറും ക്ലയന്റും പരസ്പരം certificate കാണിച്ച് തിരിച്ചറിയുന്ന ഇരട്ട സുരക്ഷ (microservices-ൽ പതിവ്).",
  },
  {
    term: "Diffie-Hellman",
    aliases: ["ECDHE"],
    plain:
      "A math trick letting two strangers agree on the exact same secret key over public Wi-Fi without ever sending that key.",
    mlPlain: "പബ്ലിക് Wi-Fi-യിലൂടെ key നേരിട്ട് അയക്കാതെ തന്നെ ഇരുവശവും ഒരേ രഹസ്യ key ഉണ്ടാക്കുന്ന ഗണിത രീതി.",
  },
  {
    term: "cipher suite",
    aliases: ["cipher suites", "AES-GCM", "ChaCha20"],
    plain:
      "The exact encryption recipe (like AES-GCM or ChaCha20) the browser and server agree to use inside TLS.",
    mlPlain:
      "TLS-നുള്ളിൽ ഡാറ്റ പൂട്ടാൻ ബ്രൗസറും സെർവറും തിരഞ്ഞെടുക്കുന്ന encryption രീതി (ഉദാ: AES-GCM, ChaCha20).",
  },
  {
    term: "certificate pinning",
    plain:
      "Hardcoding a server's exact certificate fingerprint inside a mobile app — breaks old app versions if you rotate certs carelessly.",
    mlPlain:
      "Mobile ആപ്പിൽ server certificate വിരലടയാളം സ്ഥിരമായി എഴുതിവയ്ക്കുന്നത് — cert മാറ്റുമ്പോൾ പഴയ ആപ്പുകൾ നിലയ്ക്കാം.",
  },
  {
    term: "replay attack",
    aliases: ["replay risk", "replay attacks"],
    plain:
      "When an attacker captures a valid encrypted packet (like a payment request) and resends it later to trigger the action twice.",
    mlPlain: "നേരത്തെ അയച്ച ശരിയായ encrypted request വീണ്ടും അയച്ച് ഒരു പെയ്മെന്റ് രണ്ടുതവണ നടത്താനുള്ള ആക്രമണം.",
  },
  {
    term: "QUIC",
    plain:
      "A fast modern transport protocol built on UDP that powers HTTP/3 — handles encryption and independent streams so one lost packet never stalls others.",
    mlPlain:
      "HTTP/3 ഓടുന്ന UDP അടിസ്ഥാനമാക്കിയുള്ള പുതിയ വേഗമുള്ള transport — ഒരു packet പോയാൽ മറ്റുള്ള streams നിൽക്കില്ല.",
  },
  {
    term: "Cache-Control",
    plain:
      "The HTTP header telling browsers and CDNs whether they may save a response (public vs private/no-store) and for how many seconds.",
    mlPlain: "ഒരു HTTP മറുപടി എവിടെയൊക്കെ (private vs public), എത്ര നേരം cache ചെയ്യാമെന്ന് പറയുന്ന header.",
  },
  {
    term: "immutable",
    plain:
      "A Cache-Control promise saying a versioned file URL (like app.a8f3.js) will never change, so browsers skip checking the server again.",
    mlPlain:
      "ഈ URL-ലെ ഫയൽ ഒരിക്കലും മാറില്ല എന്ന Cache-Control ഉറപ്പ് — ബ്രൗസർ വീണ്ടും സെർവറിനോട് ചോദിക്കില്ല.",
  },
  {
    term: "Retry-After",
    plain:
      "An HTTP header sent with 429 or 503 telling the client how many seconds to wait before trying again.",
    mlPlain: "429 അല്ലെങ്കിൽ 503 വരുമ്പോൾ എത്ര സെക്കന്റ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കാമെന്ന് പറയുന്ന header.",
  },
  {
    term: "head-of-line blocking",
    plain:
      "One slow request or lost packet stalling every other request waiting behind it in the same queue or TCP pipe.",
    mlPlain: "ഒരു പതുക്കെയുള്ള request അല്ലെങ്കിൽ നഷ്ടപ്പെട്ട packet പിന്നിലുള്ള എല്ലാം തടഞ്ഞുനിർത്തുന്ന അവസ്ഥ.",
  },
  {
    term: "WebSocket",
    aliases: ["WebSockets"],
    plain:
      "A long-lived two-way connection upgraded from HTTP so client and server can both push messages instantly anytime (great for chat and live games).",
    mlPlain: "ഇരുവശത്തുനിന്നും എപ്പോൾ വേണമെങ്കിലും തത്സമയം സന്ദേശം അയക്കാൻ കഴിയുന്ന തുറന്ന കണക്ഷൻ (chat, games).",
  },
  {
    term: "exponential backoff",
    aliases: ["jitter"],
    plain:
      "Waiting longer after each failed retry (1s, 2s, 4s) plus a tiny random delay (jitter) so thousands of clients do not slam a recovering server together.",
    mlPlain:
      "ഓരോ പരാജയത്തിനും ശേഷം കൂടുതൽ സമയം കാത്തിരിക്കുകയും (1s, 2s, 4s) ചെറിയ random delay ചേർക്കുകയും ചെയ്യുന്ന രീതി.",
  },
  {
    term: "sticky sessions",
    aliases: ["sticky session"],
    plain:
      "A load-balancer rule sending the same user back to the exact same backend server every time.",
    mlPlain:
      "ഒരു ഉപയോക്താവിന്റെ എല്ലാ requests-ഉം ഒരേ backend server-ലേക്ക് തന്നെ വിടുന്ന load balancer നിയമം.",
  },
  {
    term: "Pub/Sub",
    aliases: ["Redis Pub/Sub"],
    plain:
      "A message broadcast channel where one server publishes an update and every subscribed server forwards it to its own connected users.",
    mlPlain: "ഒരു സെർവർ അയക്കുന്ന സന്ദേശം മറ്റെല്ലാ സെർവറുകളും തങ്ങളുടെ users-ന് എത്തിക്കുന്ന broadcast സംവിധാനം.",
  },
  {
    term: "XSS",
    plain:
      "Cross-Site Scripting — a bug where an attacker sneaks malicious JavaScript into a web page to steal tokens or act as the user.",
    mlPlain: "വെബ് പേജിൽ അപകടകരമായ JavaScript കടത്തിവിട്ട് user tokens മോഷ്ടിക്കാൻ ശ്രമിക്കുന്ന ആക്രമണം.",
  },
  {
    term: "CSRF",
    plain:
      "Cross-Site Request Forgery — tricking a logged-in user's browser into sending an unwanted action (like a transfer) using their saved cookies.",
    mlPlain:
      "Login ചെയ്ത user അറിയാതെ അവരുടെ cookies ഉപയോഗിച്ച് മറ്റൊരു site വഴി unwanted request അയപ്പിക്കുന്ന ആക്രമണം.",
  },
  {
    term: "Same-Origin Policy",
    plain:
      "A browser's default safety wall preventing JavaScript on one origin from reading private responses belonging to another origin.",
    mlPlain: "ഒരു വെബ്സൈറ്റിലെ JS മറ്റൊരു origin-ലെ സ്വകാര്യ മറുപടി വായിക്കുന്നത് തടയുന്ന ബ്രൗസർ സുരക്ഷാ മതിൽ.",
  },
  {
    term: "TTFB",
    plain:
      "Time To First Byte — the time from the start until the very first byte of the server's reply arrives. It includes DNS, TCP and TLS.",
    mlPlain:
      "തുടക്കം മുതൽ സെർവറിന്റെ ആദ്യ byte മറുപടി എത്തുന്നത് വരെയുള്ള സമയം. DNS, TCP, TLS എന്നിവയും ഇതിൽ പെടും.",
  },
  {
    term: "render-blocking",
    plain:
      "CSS or synchronous JavaScript that forces the browser to pause drawing pixels on screen until it finishes downloading and running.",
    mlPlain: "Download ചെയ്ത് തീരും വരെ ബ്രൗസറിനെ പേജ് വരയ്ക്കുന്നതിൽ നിന്ന് തടയുന്ന CSS അല്ലെങ്കിൽ JS ഫയലുകൾ.",
  },
  {
    term: "HSTS",
    plain:
      "HTTP Strict Transport Security — a browser memory rule saying always upgrade this domain straight to HTTPS, never plain HTTP.",
    mlPlain: "ഈ വെബ്സൈറ്റ് എപ്പോഴും HTTPS-ൽ മാത്രം തുറക്കണമെന്ന് ബ്രൗസർ ഓർത്തുവയ്ക്കുന്ന സുരക്ഷാ നിയമം.",
  },
  {
    term: "BGP",
    plain:
      "Border Gateway Protocol — the global routing map internet networks use to steer packets across countries and providers.",
    mlPlain: "ലോകമെമ്പാടുമുള്ള ഇന്റർനെറ്റ് നെറ്റ്‌വർക്കുകൾക്കിടയിൽ ഡാറ്റയ്ക്ക് വഴി കാണിക്കുന്ന routing നിയമം.",
  },
  {
    term: "edge POP",
    aliases: ["CDN POP", "CDN POPs", "edge POPs"],
    plain:
      "Point of Presence — a local CDN server cluster placed inside a city (like Mumbai or Frankfurt) so users download nearby instead of across oceans.",
    mlPlain: "വിദേശ സെർവറിന് പകരം നഗരത്തിന് അടുത്തുതന്നെ (ഉദാ: Mumbai) വച്ചിരിക്കുന്ന CDN സെർവർ കേന്ദ്രം.",
  },
  {
    term: "origin shield",
    plain:
      "One shared regional cache sitting between global CDN edges and your main server so simultaneous cache misses hit your backend only once.",
    mlPlain: "CDN cache misses എല്ലാം നേരിട്ട് main server-ൽ എത്താതെ തടയുന്ന ഇടനില regional cache.",
  },
  {
    term: "request coalescing",
    plain:
      "Combining many simultaneous cache misses for the exact same URL into 1 single fetch to the origin server.",
    mlPlain: "ഒരേ ഫയലിനായി ഒരേ സമയം വരുന്ന പല cache misses-ഉം ഒരൊറ്റ backend call ആയി ചുരുക്കുന്ന രീതി.",
  },
  {
    term: "congestion window",
    plain:
      "The maximum number of unacknowledged packets TCP dares to send at once before pausing to confirm the network is not jammed.",
    mlPlain: "നെറ്റ്‌വർക്ക് തിരക്കാകാതിരിക്കാൻ TCP ഒരുമിച്ച് അയക്കാൻ ധൈര്യപ്പെടുന്ന packets പരിധി.",
  },
  {
    term: "L4 / L7",
    aliases: ["L4", "L7"],
    plain:
      "Layer 4 load balancers route raw TCP/UDP traffic (IP + port) blindly and fast. Layer 7 understands HTTP paths, headers, and cookies.",
    mlPlain:
      "L4 TCP/UDP packets മാത്രം വേഗം തിരിച്ചുവിടും; L7 HTTP path, headers, cookies വായിച്ച് routing ചെയ്യും.",
  },
  {
    term: "tail latency",
    plain:
      "The slowest tiny slice of requests (like p95 or p99) — even when average speed looks good, slow tail requests make apps feel laggy.",
    mlPlain:
      "ഏറ്റവും വൈകുന്ന ചെറിയ ശതമാനം requests (p95/p99) — ഇവയാണ് ഉപയോക്താവിന് ആപ്പ് slow ആയി തോന്നിപ്പിക്കുന്നത്.",
  },
  {
    term: "connection coalescing",
    plain:
      "HTTP/2 and HTTP/3 reusing one already-open encrypted connection across sibling subdomains that share the same IP and certificate.",
    mlPlain: "ഒരേ IP-ഉം certificate-ഉം ഉള്ള subdomains-ന് തുറന്നിരിക്കുന്ന ഒരേ HTTPS കണക്ഷൻ പങ്കിടുന്ന രീതി.",
  },
  {
    term: "NTP",
    plain:
      "Network Time Protocol — background service keeping server and phone clocks synced to real world time so HTTPS certs and logs agree.",
    mlPlain: "സെർവറുകളിലെയും ഫോണുകളിലെയും സമയം കൃത്യമായി ശരിയാക്കി വയ്ക്കുന്ന ഇന്റർനെറ്റ് സംവിധാനം.",
  },
  {
    term: "TCP_NODELAY",
    plain:
      "A socket setting that disables Nagle's tiny-write delay so small chat or API messages leave immediately.",
    mlPlain: "ചെറിയ chat/API സന്ദേശങ്ങൾ കാത്തുനിർത്താതെ ഉടൻ അയക്കാനുള്ള TCP setting.",
  },
  {
    term: "TLS termination",
    plain:
      "Decrypting HTTPS once at your front door proxy (Nginx or Cloudflare) so backend servers inside the private network stay simpler and faster.",
    mlPlain:
      "മുൻവാതിലിലെ proxy-ൽ (Nginx/Cloudflare) HTTPS ഒരിക്കൽ മാത്രം തുറന്ന് backend server-ന്റെ ഭാരം കുറയ്ക്കുന്ന രീതി.",
  },
  {
    term: "Last-Event-ID",
    plain:
      "An automatic header EventSource sends after an SSE disconnect telling the server which message came last so it resumes without gaps.",
    mlPlain: "SSE മുറിഞ്ഞു വീണ്ടും കണക്ട് ആകുമ്പോൾ അവസാനം കിട്ടിയ സന്ദേശം ഏതെന്ന് സെർവറിനെ അറിയിക്കുന്ന header.",
  },
  {
    term: "preconnect",
    aliases: ["DNS prefetch"],
    plain:
      "HTML link hints letting the browser look up DNS or open TCP/TLS to an API/CDN domain slightly before the page actually needs it.",
    mlPlain: "ആവശ്യമാകും മുൻപേ DNS നോക്കാനോ TCP/TLS കണക്ഷൻ തുറന്നുവയ്ക്കാനോ ബ്രൗസറിനോട് പറയുന്ന HTML hint.",
  },
  {
    term: "N+1",
    aliases: ["N+1 query", "N+1 queries", "N+1 latency", "N+1 JS loops"],
    plain:
      "Slow bug where code runs 1 query to load a list of N items and then 1 extra query per item in a loop instead of fetching everything in 1 JOIN.",
    mlPlain:
      "ഒരു ലിസ്റ്റ് എടുക്കാൻ 1 query-ഉം പിന്നെ ഓരോ item-നും വെവ്വേറെ loop query-ഉം ഓടിച്ച് വേഗം കുറയ്ക്കുന്ന ബഗ്.",
  },
  {
    term: "NULL",
    aliases: ["NULLs"],
    plain:
      "SQL's marker for a missing or unknown value — it is NOT zero and NOT empty text, so normal = and != comparisons return UNKNOWN.",
    mlPlain: "SQL-ൽ വിവരമില്ലാത്ത അല്ലെങ്കിൽ അജ്ഞാതമായ മൂല്യം — ഇത് 0 അല്ല, empty text-ഉം അല്ല.",
  },
  {
    term: "three-valued logic",
    plain:
      "SQL comparisons can return TRUE, FALSE, or UNKNOWN (whenever NULL is involved). WHERE only keeps rows that evaluate to TRUE.",
    mlPlain: "SQL താരതമ്യങ്ങൾക്ക് TRUE, FALSE, അല്ലെങ്കിൽ UNKNOWN (NULL വരുമ്പോൾ) എന്നീ 3 ഫലങ്ങൾ ഉണ്ടാകാം.",
  },
  {
    term: "MATERIALIZED",
    aliases: ["NOT MATERIALIZED", "optimization fence"],
    plain:
      "Postgres CTE hints controlling whether a WITH block runs once as its own step (MATERIALIZED) or merges straight into the outer query (NOT MATERIALIZED).",
    mlPlain:
      "WITH (CTE) ഭാഗം ഒറ്റയ്ക്ക് മുൻകൂട്ടി ഓടിക്കണോ അതോ പ്രധാന query-യിൽ ചേർക്കണോ എന്ന് പറയുന്ന Postgres സൂചന.",
  },
  {
    term: "selectivity",
    aliases: ["high selectivity", "low selectivity"],
    plain:
      "How tiny a slice of rows a filter matches. High selectivity (like 1 email in 1M) loves indexes; low selectivity (95% active) often skips them.",
    mlPlain:
      "ഒരു filter എത്ര കുറച്ച് rows തിരഞ്ഞെടുക്കുന്നു എന്ന അളവ് — കുറച്ച് rows ആണെങ്കിൽ index വളരെ വേഗം നൽകും.",
  },
  {
    term: "expression index",
    plain:
      "An index built on the output of a formula (like LOWER(email)) so Postgres can speed up queries that wrap a column in that exact formula.",
    mlPlain: "LOWER(email) പോലുള്ള formula ഫലത്തിൽ ഉണ്ടാക്കുന്ന index — function ഇട്ട queries വേഗമാക്കാൻ.",
  },
  {
    term: "GIN",
    aliases: ["GIN index", "trigram GIN", "GIN trigram"],
    plain:
      "Generalized Inverted Index — a special Postgres index built for searching inside text (LIKE '%word%'), arrays, and JSONB documents.",
    mlPlain: "Text search (LIKE '%word%'), arrays, JSONB എന്നിവയ്ക്കുള്ള പ്രത്യേക Postgres index.",
  },
  {
    term: "leftmost-prefix",
    aliases: ["leftmost prefix"],
    plain:
      "A composite index on (a, b, c) can speed up searches starting from a — (a), (a, b), or (a, b, c) — do not count on it for b or c by themselves.",
    mlPlain:
      "(a, b, c) എന്ന composite index ആദ്യത്തെ column (a) മുതൽ തുടങ്ങുന്ന തിരയലുകൾക്കാണ് സഹായിക്കുന്നത്; b അല്ലെങ്കിൽ c മാത്രമാണെങ്കിൽ ഇതിനെ ആശ്രയിക്കരുത്.",
  },
  {
    term: "visibility map",
    plain:
      "A tiny Postgres checklist tracking which table pages are visible to every reader so Index-Only Scans can safely skip checking the main table.",
    mlPlain:
      "ഏത് table pages എല്ലാ readers-നും കാണാമെന്ന് സൂക്ഷിക്കുന്ന Postgres ചെക്ക്‌ലിസ്റ്റ് (Index-Only Scan വേഗമാക്കാൻ).",
  },
  {
    term: "SQLSTATE",
    aliases: ["40P01", "23505"],
    plain:
      "Postgres's standard 5-character error code: 40001 = serialization retry, 40P01 = deadlock retry, 23505 = duplicate unique value.",
    mlPlain:
      "Postgres നൽകുന്ന 5-അക്ഷര error code: 40001 (retry conflict), 40P01 (deadlock), 23505 (duplicate value).",
  },
  {
    term: "phantom read",
    aliases: ["phantom reads"],
    plain:
      "When running the same range query twice in one transaction suddenly shows brand-new matching rows inserted by someone else in between.",
    mlPlain:
      "ഒരു transaction-ൽ ഒരേ query വീണ്ടും ഓടിക്കുമ്പോൾ മറ്റൊരാൾ ചേർത്ത പുതിയ rows ഇടയിൽ പ്രത്യക്ഷപ്പെടുന്നത്.",
  },
  {
    term: "snapshot",
    aliases: ["snapshots"],
    plain:
      "A frozen point-in-time picture of committed database rows so a query or transaction sees consistent data while others keep writing.",
    mlPlain: "മറ്റുള്ളവർ എഴുതിക്കൊണ്ടിരിക്കുമ്പോഴും ഒരേസമയത്തെ കൃത്യമായ ഡാറ്റ കാണാൻ DB എടുക്കുന്ന താൽക്കാലിക ചിത്രം.",
  },
  {
    term: "OLTP",
    plain:
      "Online Transaction Processing — everyday app databases (like Postgres/MySQL) handling lots of small, fast user reads and writes.",
    mlPlain:
      "ദൈനംദിന ആപ്പുകളിൽ ചെറിയ, വേഗമുള്ള reads-ഉം writes-ഉം കൈകാര്യം ചെയ്യുന്ന ഡാറ്റാബേസ് രീതി (ഉദാ: Postgres).",
  },
  {
    term: "CDC",
    plain:
      "Change Data Capture — streaming committed database changes (like new orders or likes) safely to caches, analytics, or other services.",
    mlPlain: "DB-യിൽ വരുന്ന മാറ്റങ്ങൾ മറ്റു services-ലേക്കോ caches-ലേക്കോ തുടർച്ചയായി അയക്കുന്ന രീതി.",
  },
  {
    term: "foreign key",
    aliases: ["foreign keys", "FK"],
    plain:
      "A database link enforcing that a row in one table (like order_items.order_id) truly points to a real existing row in another table (orders.id).",
    mlPlain: "ഒരു table-ലെ ID മറ്റൊരു table-ൽ ശരിക്കും നിലവിലുണ്ടെന്ന് ഉറപ്പാക്കുന്ന DB ബന്ധം.",
  },
  {
    term: "JSONB",
    aliases: ["JSON array", "JSON arrays"],
    plain:
      "Postgres's binary JSON column type — flexible for small metadata blobs, but bad for storing huge growing lists that need relations.",
    mlPlain: "ചെറിയ flexible metadata വയ്ക്കാൻ നല്ല Postgres JSON column — വലിയ list-കൾക്ക് യോജിച്ചതല്ല.",
  },
  {
    term: "UNIQUE constraint",
    aliases: ["UNIQUE"],
    plain:
      "A database rule guaranteeing two rows can never share the same value (like duplicate user emails), even under simultaneous inserts.",
    mlPlain: "രണ്ട് rows-ൽ ഒരേ email പോലുള്ള duplicate values വരാതിരിക്കാൻ DB വയ്ക്കുന്ന കർശന നിയമം.",
  },
  {
    term: "advisory lock",
    aliases: ["advisory locks"],
    plain:
      "A custom named padlock inside Postgres for coordinating jobs or rows that might not exist in any table yet.",
    mlPlain:
      "ടേബിളിൽ ഇതുവരെ ഇല്ലാത്ത row പോലും സുരക്ഷിതമായി coordinate ചെയ്യാൻ Postgres നൽകുന്ന ഇഷ്ടാനുസൃത lock.",
  },
  {
    term: "409 Conflict",
    plain:
      "HTTP status code telling the client someone else modified this resource first, so refresh and try saving again.",
    mlPlain: "മറ്റൊരാൾ ഇതിനകം ഡാറ്റ മാറ്റിയതിനാൽ refresh ചെയ്ത് വീണ്ടും ശ്രമിക്കാൻ പറയുന്ന HTTP code.",
  },
  {
    term: "504",
    aliases: ["504 timeout", "504 timeouts"],
    plain:
      "Gateway Timeout — your proxy or load balancer waited too long for a stalled backend/DB and gave up on the request.",
    mlPlain:
      "Backend അല്ലെങ്കിൽ DB മറുപടി നൽകാൻ കൂടുതൽ സമയം എടുത്തപ്പോൾ proxy request നിർത്തുന്ന timeout error.",
  },
  {
    term: "rolling deploy",
    aliases: ["rolling deploys"],
    plain:
      "Replacing old app servers with new ones a few at a time so users see zero downtime — meaning old and new code overlap briefly.",
    mlPlain:
      "ആപ്പ് നിർത്താതെ പഴയ servers മാറ്റി പുതിയവ കുറേശ്ശെയായി കയറ്റുന്ന രീതി (കുറച്ചുനേരം രണ്ടും ഒരുമിച്ച് ഓടും).",
  },
  {
    term: "backfill",
    aliases: ["backfills"],
    plain:
      "Filling a brand-new column on millions of existing historical rows in small safe batches so live traffic never stalls.",
    mlPlain: "പഴയ ലക്ഷക്കണക്കിന് rows-ലേക്ക് പുതിയ column ഡാറ്റ ചെറിയ batches ആയി സുരക്ഷിതമായി നിറയ്ക്കുന്നത്.",
  },
  {
    term: "lock_timeout",
    plain:
      "A Postgres setting: how long a command may wait for a lock before it stops with an error.",
    mlPlain:
      "ഒരു Postgres setting: ഒരു command-ന് lock-നായി എത്ര നേരം കാത്തുനിൽക്കാം. അതു കഴിഞ്ഞാൽ error തന്ന് നിർത്തും.",
  },
  {
    term: "INVALID index",
    plain:
      "A broken half-built index left behind when CREATE INDEX CONCURRENTLY fails — it slows writes without helping reads until dropped.",
    mlPlain:
      "CREATE INDEX CONCURRENTLY പരാജയപ്പെട്ടാൽ ബാക്കിയാകുന്ന കേടായ index — ഇത് drop ചെയ്ത് വീണ്ടും ഉണ്ടാക്കണം.",
  },
  {
    term: "dead tuple",
    aliases: ["dead tuples", "n_dead_tup", "bloat", "table bloat"],
    plain:
      "Old obsolete row copies left behind in Postgres after UPDATE or DELETE until VACUUM sweeps them out; too many cause wasted disk space (bloat).",
    mlPlain:
      "UPDATE/DELETE കഴിഞ്ഞ ശേഷം Postgres-ൽ ബാക്കിയാകുന്ന പഴയ row പകർപ്പുകൾ — VACUUM വൃത്തിയാക്കും വരെ ഇവ disk സ്ഥലം കളയും.",
  },
  {
    term: "autovacuum",
    aliases: ["VACUUM"],
    plain:
      "Postgres's automatic background janitor that cleans up dead MVCC row versions, updates visibility maps, and refreshes stats.",
    mlPlain:
      "പഴയ dead MVCC rows വൃത്തിയാക്കാനും table stats പുതുക്കാനും Postgres പിന്നിൽ ഓടിക്കുന്ന ശുചീകരണ സംവിധാനം.",
  },
  {
    term: "MemTable",
    aliases: ["MemTables"],
    plain:
      "An in-memory sorted scratchpad where LSM databases (like Cassandra/RocksDB) absorb blazing-fast writes before flushing to disk.",
    mlPlain:
      "Cassandra/RocksDB പോലുള്ള LSM DB-കൾ പുതിയ writes വേഗത്തിൽ RAM-ൽ സൂക്ഷിക്കുന്ന താൽക്കാലിക പട്ടിക.",
  },
  {
    term: "SSTable",
    aliases: ["SSTables"],
    plain:
      "Sorted String Table — an immutable sorted file flushed to disk from an LSM MemTable and merged later by background compaction.",
    mlPlain: "MemTable-ൽ നിന്ന് disk-ലേക്ക് മാറ്റാത്തവിധം ക്രമത്തിൽ എഴുതിവയ്ക്കുന്ന LSM ഫയലുകൾ.",
  },
  {
    term: "compaction",
    plain:
      "Background job in LSM databases that merges multiple SSTable files together, removes old overwritten values, and keeps reads fast.",
    mlPlain: "LSM DB-കളിൽ പല SSTable ഫയലുകൾ ഒന്നിപ്പിച്ച് പഴയ ഡാറ്റ കളഞ്ഞ് വായന വേഗമാക്കുന്ന ജോലി.",
  },
  {
    term: "Bloom filter",
    aliases: ["Bloom filters"],
    plain:
      "A tiny fast checklist that tells an LSM database 'this key is definitely NOT in this file' (or 'maybe here'), skipping useless disk reads.",
    mlPlain:
      "ഒരു key ഈ ഫയലിൽ തീർച്ചയായും ഇല്ലെന്ന് വേഗത്തിൽ അറിയിച്ച് അനാവശ്യ disk വായന ഒഴിവാക്കുന്ന ചെറിയ സൂചന.",
  },
  {
    term: "write amplification",
    aliases: ["read amplification"],
    plain:
      "When 1 tiny logical edit forces multiple physical disk writes (indexes, WAL, compaction) — read amplification is checking multiple files for 1 key.",
    mlPlain: "ഒരൊറ്റ മാറ്റം വരുത്താൻ disk-ൽ പലതവണ എഴുതേണ്ടി വരുന്ന അവസ്ഥ (indexes, WAL, compaction കാരണം).",
  },
  {
    term: "HOT update",
    aliases: ["HOT-updates"],
    plain:
      "Heap-Only Tuple update — a Postgres shortcut that skips updating secondary indexes when you edit a column that isn't indexed and fits on the same page.",
    mlPlain:
      "Index ഇല്ലാത്ത column മാറ്റുമ്പോൾ secondary indexes അപ്ഡേറ്റ് ചെയ്യാതെ Postgres വേഗത്തിൽ നടത്തുന്ന update.",
  },
  {
    term: "xmin",
    aliases: ["xmax", "xmin/xmax"],
    plain:
      "Hidden transaction ID stamps Postgres puts on every row version marking when it was created (xmin) and deleted or replaced (xmax).",
    mlPlain:
      "ഓരോ row version എപ്പോൾ ഉണ്ടായി (xmin), എപ്പോൾ പഴയതായി (xmax) എന്ന് Postgres അടയാളപ്പെടുത്തുന്ന നമ്പറുകൾ.",
  },
  {
    term: "idle_in_transaction_session_timeout",
    plain:
      "A Postgres guardrail that closes forgotten open BEGIN transactions after a few seconds/minutes so they cannot block VACUUM or hold locks forever.",
    mlPlain: "മറന്നുപോയ open BEGIN transactions സ്വയം അടച്ച് VACUUM തടയുന്നത് നിർത്തുന്ന Postgres സമയപരിധി.",
  },
  {
    term: "work_mem",
    plain:
      "RAM budget Postgres gives each sort or hash step inside a query. Exceeding it forces the sort to spill onto much slower disk.",
    mlPlain:
      "ഒരു query-യിലെ ഓരോ sort/hash ഘട്ടത്തിനും Postgres നൽകുന്ന RAM പരിധി — ഇത് കഴിഞ്ഞാൽ disk-ലേക്ക് spill ചെയ്യും.",
  },
  {
    term: "stale statistics",
    aliases: ["table statistics"],
    plain:
      "Outdated row-count estimates saved by Postgres — they trick the query planner into picking slow joins until ANALYZE refreshes them.",
    mlPlain:
      "Table-ൽ എത്ര rows ഉണ്ടെന്നുള്ള പഴയ കണക്കുകൾ — ഇവ തെറ്റിയാൽ planner മോശം query plan തിരഞ്ഞെടുക്കും.",
  },
  {
    term: "EXPLAIN",
    aliases: ["EXPLAIN ANALYZE", "EXPLAIN (ANALYZE, BUFFERS)"],
    plain:
      "Postgres command revealing how a query runs. Plain EXPLAIN estimates only; EXPLAIN (ANALYZE, BUFFERS) actually executes it and prints RAM vs disk reads.",
    mlPlain:
      "Query എങ്ങനെ ഓടുമെന്ന് കാണിക്കുന്ന Postgres കമാൻഡ്. ANALYZE ചേർത്താൽ യഥാർത്ഥത്തിൽ ഓടിച്ച് സമയം അളക്കും.",
  },
  {
    term: "shared hit",
    aliases: ["shared read"],
    plain:
      "EXPLAIN BUFFERS counters: shared hit means a page came fast from Postgres RAM; shared read means it had to be fetched from disk/OS cache.",
    mlPlain:
      "EXPLAIN BUFFERS കണക്കുകൾ: shared hit = വേഗമുള്ള RAM-ൽ നിന്ന്, shared read = disk/OS cache-ൽ നിന്ന്.",
  },
  {
    term: "INT overflow",
    aliases: ["integer overflow"],
    plain:
      "When a 32-bit INT ID column hits its max (~2.14 billion) and rejects every new INSERT until migrated to 64-bit BIGINT.",
    mlPlain:
      "32-bit INT ID അതിന്റെ പരമാവധി (~2.14 ബില്യൺ) കടന്നാൽ പുതിയ INSERT പരാജയപ്പെടുന്ന അവസ്ഥ (BIGINT വേണം).",
  },
  {
    term: "PACELC",
    plain:
      "An extension of CAP theorem: if there is a Partition (P), trade Availability vs Consistency (A/C); Else (E, normal day), trade Latency vs Consistency (L/C).",
    mlPlain:
      "CAP നിയമത്തിന്റെ തുടർച്ച: network മുറിഞ്ഞാൽ (P) Availability vs Consistency (A/C); അല്ലെങ്കിൽ സാധാരണ സമയത്ത് (E) വേഗത (Latency) vs കൃത്യത (Consistency).",
  },
  {
    term: "CRDT",
    aliases: ["CRDTs"],
    plain:
      "Conflict-Free Replicated Data Type — a smart data structure (like a shared counter or collaborative doc) that merges offline edits automatically with zero conflicts.",
    mlPlain:
      "Network മുറിഞ്ഞ സമയത്ത് വന്ന മാറ്റങ്ങൾ പോലും പിന്നീട് പ്രശ്നമില്ലാതെ സ്വയം ഒന്നിപ്പിക്കുന്ന smart ഡാറ്റാ ഘടന.",
  },
  {
    term: "read replica",
    aliases: ["read replicas", "replica", "replicas"],
    plain:
      "A read-only copy of the primary database that receives streamed updates and handles SELECT traffic so the primary stays fast for writes.",
    mlPlain:
      "പ്രധാന DB-യുടെ read-only പകർപ്പ് — SELECT തിരക്ക് പങ്കിട്ടെടുത്ത് main DB-യെ writes-നായി സ്വതന്ത്രമാക്കുന്നു.",
  },
  {
    term: "replication lag",
    plain:
      "The tiny delay (milliseconds to seconds) between saving a write on the primary database and seeing it show up on a read replica.",
    mlPlain:
      "Primary DB-യിൽ save ചെയ്ത ഡാറ്റ read replica-യിൽ എത്താൻ എടുക്കുന്ന ചെറിയ താമസം (ms മുതൽ സെക്കൻഡുകൾ വരെ).",
  },
  {
    term: "split-brain",
    plain:
      "A dangerous outage where two cut-off servers both believe they are the leader and accept conflicting writes at the same time.",
    mlPlain:
      "ബന്ധം മുറിഞ്ഞ രണ്ട് സെർവറുകളും താനാണ് leader എന്ന് കരുതി പരസ്പരവിരുദ്ധമായ writes സ്വീകരിക്കുന്ന അപകടകരമായ അവസ്ഥ.",
  },
  {
    term: "leader failover",
    aliases: ["failover", "standby"],
    plain:
      "Promoting a healthy standby replica to become the new leader/primary automatically when the current leader crashes.",
    mlPlain:
      "നിലവിലെ leader തകരാറിലാകുമ്പോൾ ആരോഗ്യമുള്ള standby replica-യെ പുതിയ leader ആയി മാറ്റുന്ന പ്രക്രിയ.",
  },
  {
    term: "consistent hashing",
    plain:
      "Placing servers and keys around a virtual hash ring so adding or removing 1 server moves only ~1/N of keys instead of almost everything.",
    mlPlain:
      "ഒരു hash വളയത്തിൽ servers-ഉം keys-ഉം ക്രമീകരിക്കുന്ന രീതി — ഒരു server കൂട്ടിയാൽ ~1/N keys മാത്രം മാറ്റിയാൽ മതി.",
  },
  {
    term: "virtual node",
    aliases: ["virtual nodes"],
    plain:
      "Giving each physical shard multiple spread-out spots on a consistent hash ring so traffic distributes evenly without hot gaps.",
    mlPlain:
      "ഒരു physical server-ന് hash വളയത്തിൽ പല പോയിന്റുകൾ നൽകി traffic എല്ലാ shard-കളിലും തുല്യമായി വീതിക്കുന്ന രീതി.",
  },
  {
    term: "scatter-gather",
    plain:
      "Sending the same query to every shard in parallel and merging all replies — slow because you always wait on the slowest shard.",
    mlPlain:
      "ഒരേ query എല്ലാ shard-കളിലേക്കും അയച്ച് ഫലങ്ങൾ കൂട്ടിച്ചേർക്കുന്ന രീതി — ഏറ്റവും പതുക്കെയുള്ള shard വരെ കാക്കണം.",
  },
  {
    term: "key salting",
    plain:
      "Adding a small number to a very busy key, so that its rows are spread over several shards.",
    mlPlain: "വളരെ തിരക്കുള്ള ഒരു key-യോട് ചെറിയ നമ്പർ ചേർത്ത് അതിന്റെ rows പല shards-ലായി പരത്തുന്ന രീതി.",
  },
  {
    term: "sequential consistency",
    plain:
      "Every node agrees on the exact same logical order of writes, even if one replica sees them slightly behind real-time clock order.",
    mlPlain:
      "എല്ലാ servers-ഉം writes ഒരേ ക്രമത്തിൽ കാണുന്ന ഉറപ്പ് — ചില replicas യഥാർത്ഥ സമയത്തിൽ നിന്ന് അൽപ്പം പിന്നിലായാലും ക്രമം തെറ്റില്ല.",
  },
  {
    term: "fencing token",
    aliases: ["fencing tokens"],
    plain:
      "An ever-increasing ticket number handed to each new leader/lock holder so storage rejects late writes from an older paused leader.",
    mlPlain:
      "ഓരോ പുതിയ leader-നും നൽകുന്ന കൂടുന്ന ടിക്കറ്റ് നമ്പർ — പഴയ paused leader വൈകി എഴുതാൻ വന്നാൽ storage അതിനെ തടയും.",
  },
  {
    term: "logical clock",
    aliases: ["logical clocks", "Lamport", "HLC"],
    plain:
      "Event counters (like Lamport or Hybrid Logical Clocks) that track what happened before what across servers without trusting drifting wall clocks.",
    mlPlain:
      "തെറ്റാനിടയുള്ള server wall clock വിശ്വസിക്കാതെ ഏത് സംഭവം ആദ്യം നടന്നെന്ന് ട്രാക്ക് ചെയ്യുന്ന കൗണ്ടറുകൾ.",
  },
  {
    term: "heartbeats",
    aliases: ["heartbeat"],
    plain:
      "Tiny periodic ping messages a leader sends to followers saying 'I am still alive' — missing pings trigger a new leader election.",
    mlPlain: "ഞാൻ ഇപ്പോഴും പ്രവർത്തിക്കുന്നുണ്ടെന്ന് leader followers-ന് അയക്കുന്ന ചെറിയ ping സന്ദേശങ്ങൾ.",
  },
  {
    term: "retry storm",
    aliases: ["retry storms"],
    plain:
      "When many failing clients retry immediately at once, multiplying load on an already struggling server and preventing recovery.",
    mlPlain:
      "പരാജയപ്പെട്ട എല്ലാ clients-ഉം ഒരുമിച്ച് ഉടൻ retry ചെയ്ത്, തകരാറിലായ server-നെ വീണ്ടും തളർത്തുന്ന അവസ്ഥ.",
  },
  {
    term: "NVMe",
    plain:
      "Modern solid-state flash storage with zero moving parts — random reads take ~100 microseconds (100× faster than a spinning HDD).",
    mlPlain:
      "കറങ്ങുന്ന ഭാഗങ്ങൾ ഇല്ലാത്ത വേഗമുള്ള flash storage — spinning HDD-യേക്കാൾ ~100 മടങ്ങ് വേഗത (~100 µs).",
  },
  {
    term: "HDD",
    plain:
      "Traditional spinning hard disk drive — moving its physical read arm to a random spot takes ~10 milliseconds.",
    mlPlain:
      "പഴയ spinning hard disk — വായനയ്ക്കുള്ള സൂചി നീക്കാൻ ഏകദേശം 10 milliseconds എടുക്കുന്നതിനാൽ random reads slow ആണ്.",
  },
  {
    term: "availability zone",
    aliases: ["AZ", "same-AZ"],
    plain:
      "An isolated datacenter cluster inside one cloud region — servers inside the same AZ talk over ultra-fast ~0.5–1 ms links.",
    mlPlain:
      "ഒരു cloud region-നുള്ളിലെ വേർതിരിച്ച datacenter കെട്ടിടം — ഒരേ AZ-ലുള്ള servers തമ്മിൽ ~0.5–1 ms വേഗത്തിൽ സംസാരിക്കാം.",
  },
  {
    term: "fan-out",
    plain:
      "One incoming user request calling multiple downstream services or databases in parallel — total wait matches the slowest reply.",
    mlPlain:
      "ഒരു user request പല backend services-നെയും ഒരുമിച്ച് വിളിക്കുന്നത് — ഏറ്റവും പതുക്കെയുള്ള മറുപടി വരെ കാക്കേണ്ടി വരും.",
  },
  {
    term: "cache line",
    aliases: ["cache lines", "64-byte cache line", "64B cache line"],
    plain:
      "The fixed chunk of RAM a CPU always grabs in one trip (64 bytes on most chips, 128 on Apple chips) — even when your code only asked for a single 1-byte variable.",
    mlPlain:
      "നിങ്ങൾ 1 byte മാത്രം ചോദിച്ചാലും CPU RAM-ൽ നിന്ന് ഒറ്റയടിക്ക് എടുക്കുന്ന കഷ്ണം (മിക്ക chips-ലും 64 bytes, Apple chips-ൽ 128).",
  },
  {
    term: "hardware prefetcher",
    aliases: ["prefetching", "prefetcher"],
    plain:
      "A smart circuit inside the CPU that spots sequential memory reads and loads the next cache line before your code asks for it.",
    mlPlain:
      "തുടർച്ചയായ memory വായന തിരിച്ചറിഞ്ഞ് ആവശ്യപ്പെടും മുൻപേ അടുത്ത cache line എടുത്തുവയ്ക്കുന്ന CPU സംവിധാനം.",
  },
  {
    term: "temporal locality",
    plain:
      "Reusing the exact same variable or object again soon so it stays warm right inside the CPU's fast L1/L2 cache.",
    mlPlain: "ഒരേ variable അടുത്തുതന്നെ വീണ്ടും ഉപയോഗിക്കുന്നത് — അപ്പോൾ അത് വേഗമുള്ള L1/L2 cache-ൽ തന്നെയുണ്ടാകും.",
  },
  {
    term: "false sharing",
    plain:
      "When two CPU cores repeatedly edit different variables that sit inside the same cache line, forcing the cores to bounce the line back and forth slowly.",
    mlPlain:
      "രണ്ട് CPU cores ഒരേ cache line-ലുള്ള വ്യത്യസ്ത variables മാറ്റുമ്പോൾ cache തുടർച്ചയായി പരസ്പരം തള്ളിക്കളഞ്ഞ് വേഗം കുറയുന്നത്.",
  },
  {
    term: "cache miss",
    aliases: ["cache misses"],
    plain:
      "When needed data is not inside the fast CPU cache (or Redis), forcing a much slower fetch from RAM or the database.",
    mlPlain:
      "ആവശ്യമുള്ള ഡാറ്റ വേഗമുള്ള cache-ൽ ഇല്ലാത്തതിനാൽ പതുക്കെയുള്ള RAM അല്ലെങ്കിൽ DB-യിൽ നിന്ന് എടുക്കേണ്ടി വരുന്നത്.",
  },
  {
    term: "SYN-ACK",
    aliases: ["SYN", "ACK"],
    plain:
      "The 3-way TCP handshake greetings: client sends SYN (can we talk?), server replies SYN-ACK (yes, ready!), client sends ACK (starting now!).",
    mlPlain:
      "TCP കണക്ഷൻ തുടങ്ങുമ്പോഴുള്ള 3 സന്ദേശങ്ങൾ: SYN (തുടങ്ങാമോ?), SYN-ACK (ശരി, തയ്യാർ!), ACK (തുടങ്ങാം!).",
  },
  {
    term: "If-None-Match",
    plain:
      "A request header carrying the cached file's ETag so the server can reply with a tiny 304 Not Modified if nothing changed.",
    mlPlain:
      "Cache ചെയ്ത ഫയലിന്റെ ETag സെർവറിനെ അറിയിക്കുന്ന header — മാറ്റമില്ലെങ്കിൽ ചെറിയ 304 മറുപടി കിട്ടും.",
  },
  {
    term: "429",
    aliases: ["429 Too Many Requests"],
    plain:
      "HTTP status meaning Too Many Requests — you hit the rate limit. Respect the Retry-After header before calling again.",
    mlPlain:
      "കൂടുതൽ requests അയച്ചതിനാൽ rate limit കഴിഞ്ഞു എന്ന HTTP code — Retry-After അനുസരിച്ച് കാത്തിരിക്കണം.",
  },
  {
    term: "503",
    aliases: ["503 Service Unavailable", "503 Unavailable"],
    plain:
      "HTTP status meaning Service Unavailable — the server is temporarily overloaded or down for maintenance; safe to retry later with backoff.",
    mlPlain:
      "സെർവർ താൽക്കാലികമായി തിരക്കിലോ തകരാറിലോ ആണെന്ന HTTP code — കുറച്ചു കഴിഞ്ഞ് backoff-ഓടെ വീണ്ടും ശ്രമിക്കാം.",
  },
  {
    term: "SameSite",
    aliases: ["SameSite=Lax", "SameSite=Strict", "SameSite=None"],
    plain:
      "A cookie rule stopping browsers from attaching your login cookie to sneaky cross-site requests (Strict blocks all, Lax allows safe top-level links, None requires Secure).",
    mlPlain:
      "മറ്റു സൈറ്റുകളിൽ നിന്നുള്ള request-കളിൽ login cookie പോകുന്നത് തടയുന്ന സുരക്ഷാ നിയമം (CSRF തടയാൻ സഹായിക്കുന്നു).",
  },
  {
    term: "HttpOnly",
    plain:
      "A cookie flag hiding the cookie from JavaScript (document.cookie) so even an XSS script cannot steal your login session token.",
    mlPlain:
      "JavaScript-ന് (document.cookie) cookie വായിക്കാൻ കഴിയാതാക്കുന്ന സുരക്ഷാ flag — XSS ആക്രമണം തടയാൻ സഹായിക്കുന്നു.",
  },
  {
    term: "ETag",
    aliases: ["ETags"],
    plain:
      "A short version fingerprint (like a hash) the server stamps on a response so browsers can ask 'has this file changed?' without re-downloading it.",
    mlPlain:
      "ഒരു ഫയലിന്റെ ചെറിയ version അടയാളം — മാറ്റമില്ലെങ്കിൽ മുഴുവൻ ഫയലും വീണ്ടും download ചെയ്യാതെ ഒഴിവാക്കാം.",
  },
  {
    term: "304",
    aliases: ["304 Not Modified"],
    plain:
      "HTTP status saying your cached copy is still fresh — zero file body sent, saving bandwidth and time.",
    mlPlain:
      "നിങ്ങളുടെ cache ചെയ്ത ഫയൽ ഇപ്പോഴും പുതിയതാണെന്ന HTTP മറുപടി — ഡാറ്റ വീണ്ടും അയക്കാതെ വേഗം ലാഭിക്കുന്നു.",
  },
  {
    term: "index-only scan",
    aliases: ["Index-Only Scan", "covering index"],
    plain:
      "A super-fast Postgres query plan where the index itself already contains every column the SELECT needs, skipping the main table lookup.",
    mlPlain:
      "ആവശ്യമായ എല്ലാ columns-ഉം index-ൽ തന്നെയുള്ളതിനാൽ main table തുറക്കാതെ വേഗം ഉത്തരം നൽകുന്ന Postgres രീതി.",
  },
  {
    term: "SERIALIZABLE",
    plain:
      "Postgres's strictest isolation level — guarantees concurrent transactions behave as if run one at a time, catching write skew (aborting conflicts with error 40001).",
    mlPlain:
      "ഏറ്റവും കർശനമായ Postgres isolation level — write skew തടയുകയും conflict വന്നാൽ 40001 നൽകി retry ചെയ്യിക്കുകയും ചെയ്യുന്നു.",
  },
  {
    term: "READ COMMITTED",
    plain:
      "Postgres's default isolation level — each SQL statement sees only committed data, so two SELECTs inside one transaction can still see different numbers if someone commits in between.",
    mlPlain:
      "Postgres-ന്റെ default isolation level — ഓരോ statement-ഉം commit ചെയ്ത ഡാറ്റ മാത്രം കാണും, പക്ഷേ read-check-write races തടയില്ല.",
  },
  {
    term: "REPEATABLE READ",
    plain:
      "A Postgres isolation level freezing one snapshot for the whole transaction — prevents non-repeatable and phantom reads, though disjoint write skew still needs SERIALIZABLE or locks.",
    mlPlain:
      "ഒരു transaction മുഴുവൻ ഒരേ snapshot കാണിക്കുന്ന രീതി — പക്ഷേ വ്യത്യസ്ത rows മാറ്റുന്ന write skew തടയാൻ SERIALIZABLE വേണം.",
  },
  {
    term: "CONCURRENTLY",
    aliases: ["CREATE INDEX CONCURRENTLY", "REFRESH MATERIALIZED VIEW CONCURRENTLY"],
    plain:
      "A Postgres option that builds an index or refreshes a materialized view without blocking live reads and writes while it runs (slightly slower, safe for production).",
    mlPlain:
      "Live traffic തടയാതെ index ഉണ്ടാക്കാനോ materialized view refresh ചെയ്യാനോ ഉള്ള Postgres സുരക്ഷാ option.",
  },
  {
    term: "BIGINT",
    plain:
      "A 64-bit integer column holding up to ~9 quintillion values — used instead of 32-bit INT (~2.14 billion max) so primary key IDs never run out.",
    mlPlain:
      "64-bit വലിയ സംഖ്യ സൂക്ഷിക്കുന്ന SQL column — 32-bit INT പരിധി (~2.14 ബില്യൺ) കടന്ന് ID തീർന്നുപോകാതിരിക്കാൻ ഉപയോഗിക്കുന്നു.",
  },
  {
    term: "exactly-once",
    aliases: ["effectively-once"],
    plain:
      "The illusion that a message or payment ran one single time even across network drops and retries — impossible on raw networks alone, achieved by idempotent receivers.",
    mlPlain:
      "Network മുറിഞ്ഞ് retry നടന്നാലും ഒരു പെയ്മെന്റ് ഒരിക്കൽ മാത്രം നടക്കുന്ന അവസ്ഥ (idempotency വഴിയാണ് ഇത് നേടുന്നത്).",
  },
  {
    term: "L1/L2/L3 cache",
    aliases: ["L1", "L2", "L3", "L1/L2", "L1 cache", "L2 cache", "L3 cache"],
    plain:
      "Three small and very fast memories inside the CPU chip. L1 is the smallest and fastest, about 1 ns. L2 and L3 are bigger and slower. Cores often share the bigger ones.",
    mlPlain:
      "CPU ചിപ്പിനുള്ളിലെ മൂന്ന് ചെറിയ, വളരെ വേഗമുള്ള memories. L1 ഏറ്റവും ചെറുതും വേഗമുള്ളതും, ഏകദേശം 1 ns. L2, L3 കൂടുതൽ വലുതും പതുക്കെയുമാണ്. വലിയവ പലപ്പോഴും cores പങ്കിടും.",
  },
  {
    term: "AoS vs SoA",
    aliases: ["AoS", "SoA", "Array of Structs", "Struct of Arrays"],
    plain:
      "Two ways to lay out data in RAM: Array of Structs packs all fields of one user together (good for full-row reads); Struct of Arrays puts all prices in one flat array (blazing fast for column scans).",
    mlPlain:
      "RAM-ൽ ഡാറ്റ അടുക്കുന്ന 2 രീതികൾ: AoS (ഒരു user-ന്റെ എല്ലാം ഒരുമിച്ച്) vs SoA (എല്ലാ prices-ഉം ഒരു തുടർച്ചയായ array-യിൽ — column scan-ന് വേഗം കൂടുതൽ).",
  },
  {
    term: "Big-O",
    plain:
      "Shorthand describing how work or memory grows as input size grows (for example, O(n) is one pass while O(n²) means slow nested-loop checks).",
    mlPlain:
      "ഇൻപുട്ട് വലിപ്പം കൂടുമ്പോൾ സമയമോ മെമ്മറിയോ എങ്ങനെ വളരുന്നുവെന്ന് പറയുന്ന അളവ് (ഉദാ: O(n) = ഒറ്റ നടത്തം, O(n²) = nested-loop checks).",
  },
  {
    term: "GPU",
    plain:
      "Graphics Processing Unit — the dedicated graphics chip in your device that draws pixels on screen.",
    mlPlain: "സ്ക്രീനിൽ pixels വരയ്ക്കുന്നതിനായുള്ള ഉപകരണത്തിലെ ഗ്രാഫിക്സ് ചിപ്പ്.",
  },
  {
    term: "RSA/ECC",
    aliases: ["RSA", "ECC"],
    plain:
      "Slow public-key math algorithms used only during the TLS handshake to verify identity and agree on a fast shared secret key.",
    mlPlain:
      "TLS handshake-ൽ മാത്രം തിരിച്ചറിയാനും രഹസ്യ key തീരുമാനിക്കാനും ഉപയോഗിക്കുന്ന slow public-key ഗണിത രീതികൾ.",
  },
  {
    term: "V8",
    plain:
      "Node.js and Chrome's JavaScript engine — it runs your JS code and manages the JS heap memory.",
    mlPlain: "Node.js-ലും Chrome-ലും JavaScript ഓടിക്കുകയും JS heap നിയന്ത്രിക്കുകയും ചെയ്യുന്ന എഞ്ചിൻ.",
  },
  {
    term: "dig",
    plain: "A DNS lookup CLI tool you run in the terminal to inspect domain records and TTLs.",
    mlPlain: "Terminal-ൽ domain IP വിലാസങ്ങളും TTL-ഉം പരിശോധിക്കാൻ ഉപയോഗിക്കുന്ന DNS lookup CLI tool.",
  },
  {
    term: "Nginx",
    plain:
      "Popular reverse-proxy server software placed in front of backend apps for TLS, routing, caching, and load balancing.",
    mlPlain:
      "TLS, routing, caching, load balancing എന്നിവയ്ക്കായി backend servers-ന് മുന്നിൽ വെക്കുന്ന reverse-proxy server software.",
  },
  {
    term: "Envoy",
    plain:
      "Modern reverse-proxy server software built for cloud microservices, routing, TLS, and observability.",
    mlPlain:
      "Microservices-ലും cloud apps-ലും routing-നും TLS-നും ഉപയോഗിക്കുന്ന reverse-proxy server software.",
  },
  {
    term: "etcd",
    plain:
      "A small Raft-based coordination service used (for example by Kubernetes) to store critical cluster state and leader leases.",
    mlPlain:
      "Kubernetes പോലുള്ളവയിൽ പ്രധാന cluster ഡാറ്റയും leader leases-ഉം സൂക്ഷിക്കുന്ന ചെറിയ Raft coordination സർവീസ്.",
  },
  {
    term: "Consul",
    plain:
      "A small Raft-based coordination and service-discovery service that tracks healthy backend servers and shared config.",
    mlPlain: "ആരോഗ്യമുള്ള servers-നെയും shared config-നെയും ട്രാക്ക് ചെയ്യുന്ന ചെറിയ Raft coordination സർവീസ്.",
  },
  {
    term: "CockroachDB",
    plain:
      "A distributed SQL database service that uses Raft consensus to keep replicated data consistent across multiple nodes.",
    mlPlain:
      "പല nodes-ൽ ഡാറ്റ സുരക്ഷിതമായി ഒരേപോലെ സൂക്ഷിക്കാൻ Raft ഉപയോഗിക്കുന്ന distributed SQL database സർവീസ്.",
  },
  {
    term: "401",
    aliases: ["401 Unauthorized"],
    plain:
      "HTTP status meaning you are not logged in yet (missing, invalid, or expired login credentials).",
    mlPlain: "നിങ്ങൾ ഇതുവരെ login ചെയ്തിട്ടില്ല അല്ലെങ്കിൽ session തീർന്നു എന്ന HTTP code.",
  },
  {
    term: "403",
    aliases: ["403 Forbidden"],
    plain:
      "HTTP status meaning the server knows who you are, but you do not have permission for this action.",
    mlPlain: "നിങ്ങൾ login ചെയ്തതാണെങ്കിലും ഈ ജോലി ചെയ്യാൻ അനുമതിയില്ല എന്ന HTTP code.",
  },
  {
    term: "502",
    aliases: ["502 Bad Gateway"],
    plain:
      "HTTP status meaning a proxy or load balancer received an invalid reply or crash from the backend server.",
    mlPlain: "Backend server crash ആയതിനാലോ തെറ്റായ മറുപടി നൽകിയതിനാലോ proxy നൽകുന്ന HTTP error.",
  },
  {
    term: "cache",
    aliases: ["caches"],
    plain:
      "A copy of data kept somewhere fast, so the next read does not have to fetch it from the slow place again.",
    mlPlain: "അടുത്ത തവണ വേഗം കിട്ടാൻ, വേഗമുള്ള ഒരിടത്ത് സൂക്ഷിക്കുന്ന ഡാറ്റയുടെ പകർപ്പ്.",
  },
  {
    term: "Buffer",
    plain:
      "A block of raw bytes in RAM, for example a file or an image that Node.js has just read.",
    mlPlain: "RAM-ലുള്ള bytes-ന്റെ ഒരു കഷണം. ഉദാഹരണം: Node.js ഇപ്പോൾ വായിച്ച ഒരു ഫയലോ ചിത്രമോ.",
  },
  {
    term: "stream",
    plain: "A way to read or write data piece by piece, so the whole file never has to fit in RAM.",
    mlPlain: "ഡാറ്റ ചെറിയ കഷണങ്ങളായി വായിക്കുന്ന, എഴുതുന്ന രീതി. മുഴുവൻ ഫയലും RAM-ൽ കൊള്ളേണ്ട ആവശ്യമില്ല.",
  },
  {
    term: "heap snapshot",
    aliases: ["heap snapshots"],
    plain:
      "A list of every object on the heap at one moment. Compare two of them to see what keeps growing.",
    mlPlain:
      "ഒരു നിമിഷത്തിൽ heap-ൽ ഉള്ള എല്ലാ objects-ന്റെയും പട്ടിക. രണ്ടെണ്ണം താരതമ്യം ചെയ്താൽ എന്താണ് കൂടുന്നതെന്ന് കാണാം.",
  },
  {
    term: "CPU profile",
    aliases: ["CPU profiler"],
    plain: "A recording that shows which functions used the most CPU time.",
    mlPlain: "ഏത് functions ആണ് കൂടുതൽ CPU സമയം എടുത്തതെന്ന് കാണിക്കുന്ന recording.",
  },
  {
    term: "DevTools",
    plain:
      "The developer tools built into the browser (F12). They show network calls, memory and slow code.",
    mlPlain:
      "Browser-ൽ തന്നെയുള്ള developer tools (F12). Network calls, മെമ്മറി, വേഗം കുറഞ്ഞ കോഡ് എന്നിവ കാണിക്കും.",
  },
  {
    term: "object storage",
    aliases: ["S3"],
    plain:
      "A storage service that keeps files outside your server, such as Amazon S3. Every copy of your app can reach them.",
    mlPlain:
      "നിങ്ങളുടെ server-ന് പുറത്ത് ഫയലുകൾ സൂക്ഷിക്കുന്ന സർവീസ് (ഉദാ: Amazon S3). ആപ്പിന്റെ എല്ലാ കോപ്പികൾക്കും അവ എടുക്കാം.",
  },
  {
    term: "Postgres",
    aliases: ["PostgreSQL"],
    plain: "A popular database that stores data in tables. It is a separate program from your app.",
    mlPlain:
      "ഡാറ്റ tables-ൽ സൂക്ഷിക്കുന്ന ഒരു ജനപ്രിയ database. ഇത് നിങ്ങളുടെ ആപ്പിൽ നിന്ന് വേറിട്ട ഒരു program ആണ്.",
  },
  {
    term: "SQLite",
    plain:
      "A small database that lives in one file and runs inside your app, with no separate server.",
    mlPlain: "ഒറ്റ ഫയലിൽ ഇരിക്കുന്ന ചെറിയ database. വേറെ server ഇല്ലാതെ ആപ്പിനുള്ളിൽ തന്നെ ഓടും.",
  },
  {
    term: "Kubernetes",
    plain: "A system that runs containers on many machines and restarts the ones that stop.",
    mlPlain: "പല machines-ൽ containers ഓടിക്കുകയും, നിന്നുപോയവ വീണ്ടും തുടങ്ങുകയും ചെയ്യുന്ന സംവിധാനം.",
  },
  {
    term: "connection pool",
    aliases: ["connection pools"],
    plain: "A small set of open database connections that requests borrow and give back.",
    mlPlain: "തുറന്നുവെച്ച കുറച്ച് database connections. Requests അവ കടമെടുത്ത് തിരികെ കൊടുക്കും.",
  },
  {
    term: "connection pooler",
    aliases: ["PgBouncer"],
    plain:
      "A small program between your app and the database. It lets many clients share a few real connections.",
    mlPlain: "ആപ്പിനും database-നും ഇടയിലുള്ള ചെറിയ program. കുറച്ച് യഥാർത്ഥ connections പലർക്കായി പങ്കിടും.",
  },
  {
    term: "transaction",
    aliases: ["transactions"],
    plain: "A group of database changes that are saved all together or not at all.",
    mlPlain:
      "ഒന്നുകിൽ എല്ലാം ഒരുമിച്ച് save ആകും, അല്ലെങ്കിൽ ഒന്നും ആകില്ല, അങ്ങനെയുള്ള ഒരു കൂട്ടം database മാറ്റങ്ങൾ.",
  },
  {
    term: "job queue",
    aliases: ["job queues"],
    plain:
      "A waiting list of work. Your app adds a job and replies at once, and another process does the job later.",
    mlPlain:
      "ചെയ്യാനുള്ള ജോലികളുടെ പട്ടിക. ആപ്പ് ജോലി ചേർത്ത് ഉടൻ മറുപടി നൽകും, മറ്റൊരു process പിന്നീട് അത് ചെയ്യും.",
  },
  {
    term: "Web Worker",
    aliases: ["Web Workers"],
    plain: "An extra thread in the browser that runs JavaScript away from the main thread.",
    mlPlain: "Browser-ൽ main thread-ന് പുറത്ത് JavaScript ഓടിക്കുന്ന ഒരു അധിക thread.",
  },
  {
    term: "Promise.all",
    plain:
      "A JavaScript function that waits for several promises together. If one fails, the whole wait fails.",
    mlPlain:
      "പല promises-നായി ഒരുമിച്ച് കാത്തിരിക്കുന്ന JavaScript function. ഒന്ന് പരാജയപ്പെട്ടാൽ മുഴുവനും പരാജയപ്പെടും.",
  },
  {
    term: "AbortController",
    plain:
      "A JavaScript object that cancels work you no longer want to wait for, such as a slow fetch.",
    mlPlain: "ഇനി കാത്തിരിക്കേണ്ടാത്ത ജോലി (ഉദാ: വൈകുന്ന ഒരു fetch) റദ്ദാക്കാനുള്ള JavaScript object.",
  },
  {
    term: "process.nextTick",
    plain:
      "A Node.js function that runs a callback right after the current code, before timers and network replies.",
    mlPlain:
      "ഇപ്പോഴത്തെ കോഡ് കഴിഞ്ഞ ഉടൻ, timers-നും network മറുപടികൾക്കും മുമ്പ്, callback ഓടിക്കുന്ന Node.js function.",
  },
  {
    term: "dns.lookup",
    plain:
      "The Node.js function that turns a site name into an IP address. It uses a libuv helper thread.",
    mlPlain:
      "Site-ന്റെ പേര് IP address ആക്കുന്ന Node.js function. ഇത് libuv-ന്റെ ഒരു helper thread ഉപയോഗിക്കുന്നു.",
  },
  {
    term: "health check",
    aliases: ["health checks"],
    plain:
      "A small request a load balancer sends again and again to ask your app: are you still working?",
    mlPlain: "ആപ്പ് ഇപ്പോഴും പ്രവർത്തിക്കുന്നുണ്ടോ എന്ന് അറിയാൻ load balancer ആവർത്തിച്ച് അയക്കുന്ന ചെറിയ request.",
  },
  {
    term: "load test",
    aliases: ["load tests"],
    plain: "A test that sends many requests at once to see how your app behaves when it is busy.",
    mlPlain: "തിരക്കുള്ളപ്പോൾ ആപ്പ് എങ്ങനെ പെരുമാറുന്നു എന്ന് കാണാൻ ഒരുപാട് requests ഒരുമിച്ച് അയക്കുന്ന test.",
  },
  {
    term: "optimistic locking",
    aliases: ["optimistic lock", "optimistic"],
    plain:
      "Do not lock. When you save, check that nobody changed the data since you read it, and try again if they did.",
    mlPlain:
      "Lock ചെയ്യില്ല. Save ചെയ്യുമ്പോൾ, വായിച്ചതിന് ശേഷം ആരെങ്കിലും മാറ്റിയോ എന്ന് നോക്കും. മാറ്റിയെങ്കിൽ വീണ്ടും ശ്രമിക്കും.",
  },
  {
    term: "pessimistic locking",
    aliases: ["pessimistic lock", "pessimistic"],
    plain: "Lock the data first, then change it. Everyone else waits until you finish.",
    mlPlain: "ആദ്യം ഡാറ്റ lock ചെയ്യും, പിന്നെ മാറ്റും. മറ്റുള്ളവർ അത് തീരുന്നതുവരെ കാത്തിരിക്കും.",
  },
  {
    term: "livelock",
    plain: "Two workers keep reacting to each other and moving, but neither gets any work done.",
    mlPlain: "രണ്ട് പേർ പരസ്പരം വഴിമാറി അനങ്ങിക്കൊണ്ടിരിക്കുന്നു, പക്ഷേ ആരുടെയും ജോലി നടക്കുന്നില്ല.",
  },
  {
    term: "Atomics.add",
    aliases: ["Atomics"],
    plain:
      "A JavaScript function that adds to a number in shared memory in one step, so no other thread can cut in.",
    mlPlain:
      "Shared memory-യിലെ ഒരു സംഖ്യയോട് ഒറ്റ ഘട്ടത്തിൽ കൂട്ടുന്ന JavaScript function. ഇടയിൽ മറ്റൊരു thread-ന് കയറാൻ കഴിയില്ല.",
  },
  {
    term: "WeakMap",
    plain:
      "A JavaScript map that does not keep its keys alive, so the garbage collector can still remove them.",
    mlPlain: "Keys-നെ ജീവനോടെ പിടിച്ചുവെക്കാത്ത JavaScript map. അതുകൊണ്ട് garbage collector-ന് അവ നീക്കാം.",
  },
  {
    term: "structuredClone",
    plain:
      "A JavaScript function that makes a full copy of an object, including the objects inside it.",
    mlPlain: "ഒരു object-ന്റെയും അതിനുള്ളിലെ objects-ന്റെയും പൂർണ്ണ പകർപ്പ് ഉണ്ടാക്കുന്ന JavaScript function.",
  },
  {
    term: "OOM killer",
    plain:
      "The part of Linux that stops a process when the machine or container has run out of RAM.",
    mlPlain: "Machine-ലോ container-ലോ RAM തീർന്നാൽ ഒരു process-നെ നിർത്തുന്ന Linux-ന്റെ ഭാഗം.",
  },
  {
    term: "exit code 134",
    aliases: ["exit 134"],
    plain:
      "The process stopped itself. In Node.js this usually means the JavaScript heap reached its limit.",
    mlPlain:
      "Process സ്വയം നിന്നു. Node.js-ൽ ഇത് സാധാരണ JavaScript heap അതിന്റെ പരിധിയിൽ എത്തി എന്നാണ് അർത്ഥം.",
  },
  {
    term: "group commit",
    plain:
      "One fsync that saves the changes of many users together, because one trip to the SSD is cheaper than many.",
    mlPlain:
      "പലരുടെ മാറ്റങ്ങൾ ഒറ്റ fsync കൊണ്ട് ഒരുമിച്ച് save ചെയ്യുന്ന രീതി. SSD-യിലേക്ക് പല തവണ പോകുന്നതിനേക്കാൾ ചെലവ് കുറവ്.",
  },
  {
    term: "mmap",
    plain:
      "A system call that makes a file look like normal memory. The OS brings in each part when you touch it.",
    mlPlain: "ഒരു ഫയലിനെ സാധാരണ മെമ്മറി പോലെ കാണിക്കുന്ന system call. തൊടുന്ന ഭാഗം OS കൊണ്ടുവരും.",
  },
  {
    term: "ENOSPC",
    plain: "The error for: no space left on the disk.",
    mlPlain: "Disk-ൽ സ്ഥലം തീർന്നു എന്ന error.",
  },
  {
    term: "EXDEV",
    plain: "The error for: you cannot rename a file onto a different disk. Copy it instead.",
    mlPlain: "മറ്റൊരു disk-ലേക്ക് rename ചെയ്യാൻ കഴിയില്ല എന്ന error. പകരം copy ചെയ്യുക.",
  },
  {
    term: "EACCES",
    plain: "The error for: you do not have permission to open this.",
    mlPlain: "ഇത് തുറക്കാൻ അനുമതി ഇല്ല എന്ന error.",
  },
  {
    term: "packet",
    aliases: ["packets"],
    plain: "A small piece of data that travels through the network alone, about 1,400 bytes.",
    mlPlain: "Network-ലൂടെ ഒറ്റയ്ക്ക് പോകുന്ന ഡാറ്റയുടെ ചെറിയ കഷണം, ഏകദേശം 1,400 bytes.",
  },
  {
    term: "router",
    aliases: ["routers"],
    plain:
      "A machine or a small program that passes a message on to the right place. The box for your wifi at home is one too.",
    mlPlain:
      "ഒരു സന്ദേശം ശരിയായ സ്ഥലത്തേക്ക് കൈമാറുന്ന machine അല്ലെങ്കിൽ ചെറിയ program. വീട്ടിലെ wifi പെട്ടിയും ഒരു router ആണ്.",
  },
  {
    term: "port",
    aliases: ["ports"],
    plain:
      "A number that says which program on a computer is meant, like the number of a door in a building.",
    mlPlain: "കമ്പ്യൂട്ടറിലെ ഏത് പ്രോഗ്രാം എന്ന് പറയുന്ന നമ്പർ, കെട്ടിടത്തിലെ വാതിലിന്റെ നമ്പർ പോലെ.",
  },
  {
    term: "handshake",
    aliases: ["handshakes"],
    plain: "A few short messages at the start, so that both sides are ready to talk.",
    mlPlain: "സംസാരിക്കാൻ രണ്ട് വശവും തയ്യാറാണെന്ന് ഉറപ്പാക്കുന്ന തുടക്കത്തിലെ ചെറിയ messages.",
  },
  {
    term: "HTTP",
    aliases: ["HTTP/1.1", "HTTP/2", "HTTP/3"],
    plain:
      "The language of browsers and servers: one request, one reply. The versions 1.1, 2 and 3 say the same things, but travel faster.",
    mlPlain:
      "Browser-ഉം server-ഉം സംസാരിക്കുന്ന ഭാഷ: ഒരു request, ഒരു മറുപടി. 1.1, 2, 3 എന്നിവ പറയുന്നത് ഒന്നുതന്നെ, പോകുന്ന വേഗം മാത്രം കൂടും.",
  },
  {
    term: "header",
    aliases: ["headers"],
    plain:
      "One line with extra information about a message, for example what kind of data it carries.",
    mlPlain: "ഒരു message-നെക്കുറിച്ചുള്ള അധിക വിവരം തരുന്ന ഒരു വരി, ഉദാഹരണത്തിന് ഏതുതരം ഡാറ്റ.",
  },
  {
    term: "cookie",
    aliases: ["cookies"],
    plain:
      "A small text from the server. The browser keeps it and sends it back each time, so the site knows you.",
    mlPlain:
      "Server തരുന്ന ചെറിയ text. Browser അത് സൂക്ഷിച്ച് ഓരോ തവണയും തിരികെ അയക്കും, അതുകൊണ്ട് site നിങ്ങളെ തിരിച്ചറിയും.",
  },
  {
    term: "redirect",
    aliases: ["redirects"],
    plain: "An answer that says: go to another address.",
    mlPlain: "മറ്റൊരു address-ലേക്ക് പോകൂ എന്ന് പറയുന്ന മറുപടി.",
  },
  {
    term: "certificate",
    aliases: ["certificates"],
    plain:
      "The ID card of a website. It says which name belongs to this server and is signed by a trusted office.",
    mlPlain:
      "ഒരു website-ന്റെ തിരിച്ചറിയൽ കാർഡ്. ഈ server ഏത് പേരിന്റേതെന്ന് പറയുന്നു, വിശ്വസനീയമായ ഓഫീസ് ഒപ്പിട്ടത്.",
  },
  {
    term: "subdomain",
    aliases: ["subdomains"],
    plain: "A name in front of your domain, for example api in api.shop.com.",
    mlPlain: "നിങ്ങളുടെ domain-ന് മുന്നിലുള്ള പേര്, ഉദാഹരണത്തിന് api.shop.com-ലെ api.",
  },
  {
    term: "proxy",
    aliases: ["proxies"],
    plain: "A program in the middle that takes a request and passes it on for somebody else.",
    mlPlain: "ഇടയിൽ നിന്ന് ഒരു request വാങ്ങി മറ്റൊരാൾക്കുവേണ്ടി കൈമാറുന്ന പ്രോഗ്രാം.",
  },
  {
    term: "reverse proxy",
    aliases: ["reverse proxies"],
    plain:
      "The front door of your servers. It takes every request and passes it on to one of your apps.",
    mlPlain: "നിങ്ങളുടെ servers-ന്റെ മുൻവാതിൽ. എല്ലാ request-ഉം വാങ്ങി ഒരു ആപ്പിലേക്ക് കൈമാറും.",
  },
  {
    term: "localhost",
    aliases: ["127.0.0.1"],
    plain: "A name for your own computer. A request to localhost never leaves it.",
    mlPlain: "സ്വന്തം കമ്പ്യൂട്ടറിന്റെ പേര്. localhost-ലേക്കുള്ള request പുറത്തേക്ക് പോകില്ല.",
  },
  {
    term: "curl",
    plain:
      "A small command line program that sends one HTTP request and shows the answer. It has none of the browser rules.",
    mlPlain:
      "ഒരു HTTP request അയച്ച് മറുപടി കാണിക്കുന്ന ചെറിയ command line പ്രോഗ്രാം. Browser നിയമങ്ങൾ ഇതിനില്ല.",
  },
  {
    term: "webhook",
    aliases: ["webhooks"],
    plain:
      "An address of your app that another service calls when something has happened, for example a payment.",
    mlPlain:
      "എന്തെങ്കിലും സംഭവിക്കുമ്പോൾ, ഉദാഹരണത്തിന് payment, മറ്റൊരു service വിളിക്കുന്ന നിങ്ങളുടെ ആപ്പിലെ address.",
  },
  {
    term: "service worker",
    aliases: ["service workers"],
    plain:
      "A script that the browser keeps for a site. It can answer requests by itself, even without internet.",
    mlPlain: "ഒരു site-നായി browser സൂക്ഷിക്കുന്ന script. Internet ഇല്ലെങ്കിലും requests-ന് സ്വയം മറുപടി തരാം.",
  },
  {
    term: "WebRTC",
    plain: "The tool in the browser for voice and video calls. It uses UDP where it can.",
    mlPlain: "Voice, video calls-നുള്ള browser tool. പറ്റുന്നിടത്ത് UDP ഉപയോഗിക്കും.",
  },
  {
    term: "VPN",
    plain:
      "A locked tunnel to another network. Websites then see the address of that network, not yours.",
    mlPlain: "മറ്റൊരു network-ലേക്കുള്ള പൂട്ടിയ തുരങ്കം. Websites കാണുന്നത് ആ network-ന്റെ address, നിങ്ങളുടേതല്ല.",
  },
  {
    term: "X-Forwarded-For",
    plain: "A header in which a proxy writes the real address of the user.",
    mlPlain: "User-ന്റെ യഥാർത്ഥ address proxy എഴുതുന്ന header.",
  },
  {
    term: "rate limit",
    aliases: ["rate limiter"],
    plain: "A rule for how many requests one user may send in a certain time.",
    mlPlain: "ഒരു user-ന് നിശ്ചിത സമയത്തിൽ എത്ര requests അയക്കാം എന്ന നിയമം.",
  },
  {
    term: "background job",
    aliases: ["background jobs"],
    plain: "Work that runs later or on the side, so that the user does not have to wait for it.",
    mlPlain: "User കാത്തിരിക്കേണ്ടിവരാതിരിക്കാൻ പിന്നീടോ പിന്നണിയിലോ ഓടുന്ന ജോലി.",
  },
  {
    term: "ECONNREFUSED",
    plain: "The error for: the computer answered, but no program listens at this port.",
    mlPlain: "കമ്പ്യൂട്ടർ മറുപടി തന്നു, പക്ഷേ ഈ port-ൽ ഒരു പ്രോഗ്രാമും കേൾക്കുന്നില്ല എന്ന error.",
  },
  {
    term: "ECONNRESET",
    plain: "The error for: the other side closed the connection suddenly.",
    mlPlain: "മറുവശം connection പെട്ടെന്ന് അടച്ചു എന്ന error.",
  },
  {
    term: "EADDRINUSE",
    plain: "The error for: another program already uses this port.",
    mlPlain: "മറ്റൊരു പ്രോഗ്രാം ഈ port ഉപയോഗിക്കുന്നുണ്ട് എന്ന error.",
  },
  {
    term: "session cookie",
    aliases: ["session cookies"],
    plain: "The cookie that holds your login number, so that the server knows you on each request.",
    mlPlain: "നിങ്ങളുടെ login നമ്പർ ഉള്ള cookie. അതുവെച്ച് server ഓരോ request-ലും നിങ്ങളെ തിരിച്ചറിയും.",
  },
  {
    term: "Postman",
    plain: "An app for sending test requests to an API without a browser.",
    mlPlain: "Browser ഇല്ലാതെ API-ലേക്ക് test requests അയക്കാനുള്ള ആപ്പ്.",
  },
  {
    term: "webpage waterfall",
    aliases: ["waterfall"],
    plain: "The picture in the Network tab that shows when each file started and how long it took.",
    mlPlain: "ഓരോ ഫയലും എപ്പോൾ തുടങ്ങി, എത്ര സമയമെടുത്തു എന്ന് കാണിക്കുന്ന Network tab-ലെ ചിത്രം.",
  },
  {
    term: "hot shard",
    aliases: ["hot shards", "celebrity key"],
    plain:
      "One shard that gets much more work than the others, for example because of one very big customer.",
    mlPlain: "മറ്റുള്ളവയേക്കാൾ വളരെ കൂടുതൽ ജോലി കിട്ടുന്ന ഒരു shard, ഉദാഹരണത്തിന് വളരെ വലിയ ഒരു customer കാരണം.",
  },
  {
    term: "primary key",
    aliases: ["primary keys"],
    plain:
      "The column that identifies each row, usually id. It is never empty and never the same twice.",
    mlPlain:
      "ഓരോ row-യെയും തിരിച്ചറിയുന്ന column, സാധാരണ id. അത് ഒരിക്കലും ശൂന്യമാകില്ല, ഒരിക്കലും ആവർത്തിക്കില്ല.",
  },
  {
    term: "DISTINCT ON",
    plain:
      "A Postgres command that keeps only the first row of each group. ORDER BY decides which row is first.",
    mlPlain:
      "ഓരോ കൂട്ടത്തിലെയും ആദ്യത്തെ row മാത്രം നിലനിർത്തുന്ന Postgres രീതി. ഏതാണ് ആദ്യത്തേതെന്ന് ORDER BY തീരുമാനിക്കും.",
  },
  {
    term: "Bitmap Heap Scan",
    aliases: ["Bitmap Index Scan"],
    plain:
      "Two steps that belong together: first Postgres collects the addresses of all matching rows from the index, then it reads those blocks of the table.",
    mlPlain:
      "ഒരുമിച്ച് വരുന്ന രണ്ട് ഘട്ടങ്ങൾ: ആദ്യം ചേരുന്ന rows-ന്റെ addresses index-ൽ നിന്ന് ശേഖരിക്കും, പിന്നെ table-ലെ ആ blocks വായിക്കും.",
  },
  {
    term: "uuid",
    aliases: ["uuid v4", "uuidv7()", "uuidv7", "uuids"],
    plain:
      "A long id that a computer can make by itself without asking others, and that is practically never the same twice. Version 4 is random, version 7 begins with the time.",
    mlPlain:
      "മറ്റാരോടും ചോദിക്കാതെ ഒരു കമ്പ്യൂട്ടറിന് സ്വയം ഉണ്ടാക്കാവുന്ന നീളമുള്ള id. അത് പ്രായോഗികമായി ഒരിക്കലും ആവർത്തിക്കില്ല. Version 4 ക്രമമില്ലാത്തതാണ്, version 7 സമയത്തിൽ തുടങ്ങും.",
  },
  {
    term: "pg_trgm",
    plain:
      "An add-on that comes with Postgres. It cuts text into pieces of three letters, so an index can also find a word in the middle.",
    mlPlain:
      "Postgres-നൊപ്പം വരുന്ന ഒരു add-on. Text മൂന്ന് അക്ഷരങ്ങളുള്ള കഷണങ്ങളാക്കും, അതുകൊണ്ട് നടുവിലുള്ള വാക്കും index-ന് കണ്ടെത്താം.",
  },
  {
    term: "prepared statement",
    aliases: ["prepared statements"],
    plain:
      "A query that the database has read and stored once, so that it can run it again quickly with other values.",
    mlPlain: "Database ഒരിക്കൽ വായിച്ച് സൂക്ഷിച്ച query. മറ്റ് values വെച്ച് അത് വീണ്ടും വേഗം ഓടിക്കാം.",
  },
  {
    term: "kill -9",
    plain: "A command that ends a program at once, without giving it time to finish its work.",
    mlPlain: "ഒരു പ്രോഗ്രാമിന് ജോലി തീർക്കാൻ സമയം കൊടുക്കാതെ ഉടനെ അവസാനിപ്പിക്കുന്ന command.",
  },
  {
    term: "replication slot",
    aliases: ["pg_replication_slots"],
    plain:
      "A mark in Postgres that says how far a copy of the database has read the log. The log is kept until the copy has read it.",
    mlPlain:
      "Database-ന്റെ ഒരു copy log എവിടെ വരെ വായിച്ചു എന്ന് Postgres സൂക്ഷിക്കുന്ന അടയാളം. Copy വായിക്കുന്നതുവരെ log സൂക്ഷിക്കും.",
  },
  {
    term: "benchmark",
    aliases: ["benchmarks"],
    plain:
      "A speed test that compares programs with made-up work. Your own app may behave differently.",
    mlPlain:
      "കൃത്രിമമായ ജോലി കൊടുത്ത് പ്രോഗ്രാമുകളുടെ വേഗം താരതമ്യം ചെയ്യുന്ന ടെസ്റ്റ്. നിങ്ങളുടെ ആപ്പിൽ ഫലം വേറെയാകാം.",
  },
  {
    term: "hash table",
    aliases: ["hash tables"],
    plain: "A list in RAM where you find an entry directly by its key, like a Map in JavaScript.",
    mlPlain: "ഒരു entry അതിന്റെ key വെച്ച് നേരിട്ട് കണ്ടെത്താവുന്ന, RAM-ലെ ഒരു list. JavaScript-ലെ Map പോലെ.",
  },
  {
    term: "pg_stat_statements",
    plain:
      "An add-on that comes with Postgres. It counts how often each query runs and how much time it takes in total.",
    mlPlain: "Postgres-നൊപ്പം വരുന്ന ഒരു add-on. ഓരോ query-യും എത്ര തവണ ഓടി, ആകെ എത്ര സമയം എടുത്തു എന്ന് എണ്ണും.",
  },
  {
    term: "replica set",
    aliases: ["replica sets"],
    plain:
      "A group of MongoDB servers that keep the same data. One is the primary, and the others can take over.",
    mlPlain: "ഒരേ ഡാറ്റ സൂക്ഷിക്കുന്ന MongoDB servers-ന്റെ ഗ്രൂപ്പ്. ഒന്ന് primary, മറ്റുള്ളവയ്ക്ക് ഏറ്റെടുക്കാം.",
  },
  {
    term: "writeConcern",
    plain: "A MongoDB setting: how many servers must have a write before you get the answer.",
    mlPlain: "ഒരു MongoDB setting: മറുപടി കിട്ടുന്നതിന് മുൻപ് എത്ര servers-ൽ write എത്തണം എന്നത്.",
  },
  {
    term: "readConcern",
    plain: "A MongoDB setting: how safe and how new the data of a read must be.",
    mlPlain: "ഒരു MongoDB setting: വായിക്കുന്ന ഡാറ്റ എത്ര സുരക്ഷിതവും പുതിയതുമാകണം എന്നത്.",
  },
  {
    term: "readPreference",
    plain: "A MongoDB setting: read from the primary or from another server of the group.",
    mlPlain:
      "ഒരു MongoDB setting: primary-യിൽ നിന്ന് വായിക്കണോ, ഗ്രൂപ്പിലെ മറ്റൊരു server-ൽ നിന്ന് വായിക്കണോ എന്നത്.",
  },
  {
    term: "causal consistency",
    plain:
      "If one change led to another, everyone sees them in this order. In one session, you also see your own changes.",
    mlPlain:
      "ഒരു മാറ്റം കാരണം മറ്റൊന്ന് ഉണ്ടായെങ്കിൽ എല്ലാവരും അവ ആ ക്രമത്തിൽ കാണും. ഒരു session-ൽ സ്വന്തം മാറ്റങ്ങളും കാണും.",
  },
  {
    term: "modulo",
    plain: "What is left after a division. 10 modulo 3 is 1. In JavaScript it is written 10 % 3.",
    mlPlain: "ഹരിച്ച ശേഷമുള്ള ശിഷ്ടം. 10 modulo 3 എന്നാൽ 1. JavaScript-ൽ 10 % 3 എന്ന് എഴുതും.",
  },
  {
    term: "data centre",
    aliases: ["data centres", "data center", "data centers"],
    plain: "A building with very many servers, its own power supply and fast network lines.",
    mlPlain: "ഒരുപാട് servers-ഉം സ്വന്തം വൈദ്യുതി സംവിധാനവും വേഗമുള്ള network ലൈനുകളുമുള്ള കെട്ടിടം.",
  },
  {
    term: "Cassandra",
    plain: "A database that runs on many servers without one single primary.",
    mlPlain: "ഒരൊറ്റ primary ഇല്ലാതെ പല servers-ൽ ഓടുന്ന ഒരു database.",
  },
  {
    term: "Redis Cluster",
    plain: "Several Redis servers that divide the keys between them, using 16,384 slots.",
    mlPlain: "16,384 slots ഉപയോഗിച്ച് keys തമ്മിൽ പങ്കിടുന്ന പല Redis servers.",
  },
  {
    term: "Patroni",
    plain:
      "A program that watches a group of Postgres servers and makes a replica the primary if the old one fails.",
    mlPlain:
      "Postgres servers-ന്റെ ഒരു ഗ്രൂപ്പിനെ ശ്രദ്ധിക്കുകയും പഴയ primary പരാജയപ്പെട്ടാൽ ഒരു replica-യെ primary ആക്കുകയും ചെയ്യുന്ന പ്രോഗ്രാം.",
  },
];
