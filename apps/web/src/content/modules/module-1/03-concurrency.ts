import type { StudyCard } from "@skillforge/shared";

export const CONCURRENCY_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "concurrency-race-conditions-mutexes-semaphores-deadlocks-and-how-to-prevent-them",
  title: "Concurrency: races, locks & deadlocks",
  category: "Type: Sharing data safely when things happen at once",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "processes-vs-threads-context-switching-cpu-scheduling-basics",
      label: "Processes vs threads",
    },
    {
      moduleNumber: 1,
      slug: "memory-stack-vs-heap-virtual-memory-paging-garbage-collection-basics",
      label: "Memory: stack, heap & GC",
    },
  ],
  oneLiner:
    "When two workers change the same data at the same time, one change can get lost. That bug is a race condition. A mutex lets only one worker in at a time. A semaphore lets in a fixed number. If workers wait for each other forever, that is a deadlock.",
  analogy:
    "Two chefs work in the same kitchen, each following their own recipe card. Both cards say: add 1 to the number on the board.\n\nThe board says 5. The first chef reads 5. Before that chef writes 6, the second chef also reads 5. Both write 6. Two dishes were made, but the board counted one.\n\nThe fix is a simple rule: there is one key for the board, and only the chef who holds the key may read and change it.",
  whenToUse:
    "Mutex: only one worker at a time may change this data.\n\nSemaphore: several may work at once, but not too many. Example: at most 10 database connections.\n\nNo lock: when nothing is shared, when data is only read, or when the database can do the check and the change in one step. Try this first.",
  complexityOrCost:
    "Taking a free lock is very cheap. Waiting for a lock is what costs time.\n\nWhile one worker holds the lock, all the others stand still. So hold it for as short a time as you can.",
  commonTrap:
    "Checking first and changing later, as two separate steps.\n\nBetween your check and your change, someone else can change the data. The check and the change must happen together.",
  guide: {
    whatIsIt:
      "Concurrency means that several jobs are in progress during the same time. That is good: your app can serve many people. The trouble starts when two jobs change the same data.\n\nTake one line: likes = likes + 1. It looks like one step, but it is three. Read the number from RAM, add 1 in the CPU, write the result back to RAM.\n\nNow two threads run this line together. Both read 5. Both calculate 6. Both write 6. Two likes came in, but the number went up by one. This is a race condition: the result depends on who is faster.\n\nRAM does not notice anything. It keeps the last value it was given. So your code must make the workers take turns.",
    whyItMatters:
      "These bugs are quiet. There is no error and no crash. The number is just wrong, and nobody knows since when.\n\nThey are also hard to find. On your laptop, you are the only user, so everything works. On the day of a big sale, 500 people press Buy in the same second.\n\nThe results are expensive: one seat sold to two people, one customer charged twice, or the changes of one colleague silently erased by another.\n\nLocks fix this, but they bring their own problem. Used without care, they make everyone wait, or stop the work completely. So you need to know both the tool and its danger.",
    analogyTable: {
      columns: ["In the restaurant", "In the computer", "What it does"],
      rows: [
        [
          "Two chefs, each with a recipe card",
          "Two cores, each running a thread",
          "Work at the same moment",
        ],
        ["The number on the board", "Shared data", "Everyone may read and change it"],
        ["Both read 5, both write 6", "Race condition", "One change gets lost"],
        ["The only key for the board", "Mutex (lock)", "Lets in one worker at a time"],
        ["An oven with 3 places and 3 tokens", "Semaphore", "Lets in up to 3 workers at a time"],
        [
          "One has the knife and waits for the board. The other has the board and waits for the knife",
          "Deadlock",
          "Both wait forever",
        ],
        [
          "House rule: always take the knife first, then the board",
          "Lock order",
          "Makes that deadlock impossible",
        ],
      ],
    },
    sections: [
      {
        heading: "Race condition: see one happen in Node.js",
        body: "Maybe you heard that JavaScript has one thread, so races cannot happen. They can. Run this and see.\n\nAt every await, your function pauses and other code may run. Asha's purchase checks the stock and then waits. During that wait, Ravi's purchase also checks, and the stock is still 1.",
        code: {
          language: "js",
          title: "race.mjs",
          code: `let stock = 1; // one ticket left
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function buy(name) {
  if (stock > 0) {
    await sleep(10); // like waiting for the payment
    stock = stock - 1;
    console.log(name, "bought it. Stock:", stock);
  } else {
    console.log(name, "is too late");
  }
}

await Promise.all([buy("Asha"), buy("Ravi")]);
// Asha bought it. Stock: 0
// Ravi bought it. Stock: -1   <- one ticket, sold twice`,
        },
        points: [
          "The pattern has a name: check-then-act. You check something, and by the time you act, it is no longer true.",
          "Look for the gap: any await between reading a value and writing it back is a place where a race can happen.",
          "The part that must not be disturbed has a name too: the critical section. Here it is everything from the check to the new stock value.",
          "With real threads it is worse: two worker threads each added 1 a million times to a shared number. We got about 1,018,000 instead of 2,000,000.",
        ],
      },
      {
        heading: "Mutex: one at a time",
        body: "Mutex is short for mutual exclusion. It is a lock with one key. Before a worker enters the critical section, it takes the key. When it is done, it gives the key back.\n\nAnyone who comes in between must wait. A waiting thread is asleep, so it uses no CPU core.\n\nJavaScript has no ready-made mutex for async functions, but a small one is easy to understand: every new job starts only after the job before it has ended.",
        code: {
          language: "js",
          title: "mutex.mjs",
          code: `class Mutex {
  #last = Promise.resolve(); // the end of the queue

  run(job) {
    const result = this.#last.then(job); // start after the one before me
    this.#last = result.catch(() => {}); // if I fail, the next one still starts
    return result;
  }
}

const lock = new Mutex();
let stock = 1;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const buy = (name) =>
  lock.run(async () => {
    if (stock === 0) return console.log(name, "is too late");
    await sleep(10);
    stock = stock - 1;
    console.log(name, "bought it. Stock:", stock);
  });

await Promise.all([buy("Asha"), buy("Ravi")]);
// Asha bought it. Stock: 0
// Ravi is too late`,
        },
        points: [
          "Put the check and the change inside the same lock. A lock around only one of them does not help.",
          "Everyone must use the same lock. Code that changes the stock without asking for the key breaks the rule for all.",
          "Always give the key back, even after an error. In many languages you do this in a finally block.",
        ],
      },
      {
        heading: "Semaphore: only so many at a time",
        body: "Sometimes one at a time is too strict. Your database can handle 10 connections well, but not 1,000. You want a limit, not a single key.\n\nA semaphore is a box with a fixed number of permits. Take one to start, and give it back when you finish. If the box is empty, you wait.",
        code: {
          language: "js",
          title: "semaphore.mjs",
          code: `class Semaphore {
  #free;
  #queue = [];

  constructor(permits) {
    this.#free = permits;
  }

  async run(job) {
    if (this.#free > 0) this.#free--;
    else await new Promise((resolve) => this.#queue.push(resolve)); // wait for a permit
    try {
      return await job();
    } finally {
      const next = this.#queue.shift();
      if (next) next(); // hand my permit to the next one
      else this.#free++;
    }
  }
}

// 5,000 emails, but never more than 10 at the same time:
// const limit = new Semaphore(10);
// await Promise.all(users.map((user) => limit.run(() => sendEmail(user))));`,
        },
        table: {
          columns: ["Question", "Mutex", "Semaphore"],
          rows: [
            ["How many may enter?", "1", "A number you choose, such as 10"],
            [
              "What does it protect?",
              "Data that must stay correct",
              "Something that can be overloaded",
            ],
            [
              "Who gives it back?",
              "The worker that took it",
              "Often the same worker, but it does not have to be",
            ],
            [
              "Example",
              "Changing the balance of an account",
              "Database connections, calls to another API",
            ],
          ],
        },
      },
      {
        heading: "Deadlock: everyone waits forever",
        body: "Transfer 1 moves money from account A to B. It locks A and then wants B. At the same moment, transfer 2 moves money from B to A. It locks B and then wants A.\n\nEach one holds what the other needs. Nobody lets go. There is no error message. The CPU is quiet, and nothing moves.\n\nA deadlock needs all four conditions in this table. Break only one of them, and it cannot happen.",
        table: {
          columns: ["Condition", "In simple words", "How you can break it"],
          rows: [
            [
              "Mutual exclusion",
              "Only one can hold the lock",
              "Share nothing, or only read the data",
            ],
            [
              "Hold and wait",
              "You keep one lock while you wait for another",
              "Take all the locks at once, or none",
            ],
            [
              "No preemption",
              "Nobody can take a lock away from you",
              "Set a time limit: give up, let go and try again",
            ],
            [
              "Circular wait",
              "I wait for you, and you wait for me",
              "Everyone takes the locks in the same order",
            ],
          ],
        },
        code: {
          language: "js",
          title: "The most common fix: the same order everywhere",
          code: `async function transfer(from, to, amount) {
  // One account would wait for its own lock forever
  if (from.id === to.id) throw new Error("Choose two different accounts");

  // Lock the account with the smaller id first, whatever the direction is
  const [first, second] = from.id < to.id ? [from, to] : [to, from];

  await first.lock.run(() =>
    second.lock.run(() => {
      if (from.balance < amount) throw new Error("Not enough money");
      from.balance -= amount;
      to.balance += amount;
    }),
  );
}

// transfer(A, B) and transfer(B, A) both lock A first.
// The second one waits at A and holds nothing, so nobody gets stuck.`,
        },
      },
      {
        heading: "Two servers: why a lock in your code is not enough",
        body: "The mutex above lives in the memory of one process. A real product often runs on two or more servers. Each one has its own memory and its own lock, so both can sell the last ticket.\n\nThe lock must be in a place that all servers share. Usually that place is the database.",
        table: {
          columns: ["Tool", "How it works", "Good for"],
          rows: [
            [
              "One UPDATE with a condition",
              "The database checks and changes the row in one step",
              "Stock, seats, credits. Try this first",
            ],
            [
              "UNIQUE constraint",
              "The database refuses the second identical row",
              "Double clicks, one vote per user",
            ],
            [
              "SELECT ... FOR UPDATE",
              "Locks the row until your transaction ends",
              "Several checks before you change something",
            ],
            [
              "Version number",
              "Save only if nobody changed the row since you read it",
              "Two people editing the same form",
            ],
          ],
        },
        points: [
          "Postgres also has deadlocks: two transactions can lock rows in opposite order. Postgres notices this after about a second and cancels one of them.",
          "So your code should be ready to run a cancelled transaction again.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Can two requests or threads change the same data at the same time?",
        ifYes: "You need protection. Go to the next question.",
        ifNo: "You need no lock. Data that is private or only read is always safe.",
      },
      {
        question: "Is the data in a database?",
        ifYes:
          "Let the database protect it: one UPDATE with a condition, a UNIQUE constraint or a transaction.",
        ifNo: "Use a mutex in your process. Remember that it works only inside that one process.",
      },
      {
        question: "May several workers run at once, as long as there are not too many?",
        ifYes: "Use a semaphore, or a pool with a maximum size.",
        ifNo: "Use a mutex, so that there is only one at a time.",
      },
      {
        question: "Does any piece of code hold two locks at once?",
        ifYes: "Choose one order for all locks and use it everywhere. Add a time limit.",
        ifNo: "Good. Without a second lock, two workers cannot block each other in a circle.",
      },
    ],
    howItWorks: [
      "Two threads want to change the same number. Both ask for the lock.",
      "Thread 1 is a tiny bit earlier and gets it. The CPU makes sure that only one can win.",
      "Thread 2 finds the lock taken. The OS puts it to sleep, so it uses no core.",
      "Thread 1 reads the number, changes it and writes it back. Nobody can disturb it.",
      "Thread 1 gives the lock back, even if there was an error.",
      "The OS wakes thread 2. It gets the lock and reads the new number, so no change is lost.",
    ],
    wordsToKnow: [
      {
        term: "Race condition",
        plain: "A bug where the result depends on which worker is faster.",
      },
      { term: "Shared data", plain: "Data that more than one worker can change." },
      {
        term: "Critical section",
        plain: "The lines that must not be disturbed by another worker.",
      },
      { term: "Mutex", plain: "A lock with one key. Only one worker can be inside." },
      {
        term: "Semaphore",
        plain: "A box with a fixed number of permits. That many workers can be inside.",
      },
      { term: "Deadlock", plain: "Workers wait for each other in a circle, forever." },
      { term: "Lock order", plain: "A rule about which lock is always taken first." },
      { term: "Atomic", plain: "Done as one step that nobody can interrupt in the middle." },
      {
        term: "Check-then-act",
        plain: "Check first, change later. In between, the check can become wrong.",
      },
    ],
    realWork: [
      {
        situation: "Your shop sells the last item twice",
        notice: "After a flash sale, the stock is -3 and three customers are angry.",
        think:
          "Did I read the stock, check it in my code and write it back later? Many requests do that at the same moment.",
        act: "Let the database do it in one step: UPDATE ... SET stock = stock - 1 WHERE id = 7 AND stock > 0. If 0 rows changed, it is sold out.",
      },
      {
        situation: "A customer is charged twice",
        notice: "The internet was slow, so the customer pressed Pay two times.",
        think:
          "Two identical requests can run side by side. Disabling the button helps, but a retry can still come.",
        act: "Create one ID for each payment, send it with the request, and store it with a UNIQUE constraint. The second request finds that ID and gets the first result back.",
      },
      {
        situation: "In your SaaS app, a colleague's changes disappear",
        notice:
          "Two people open the same customer record. Both save. Only the last one's changes are there.",
        think: "The second save wrote over the first without knowing about it.",
        act: "Add a version number to the row. Save only if the version is still the same. If not, tell the user that someone else changed it.",
      },
      {
        situation: "A script starts 5,000 calls at once and everything fails",
        notice:
          "You used Promise.all on a big list. The other API answers 429 (too many requests), or the database has no connections left.",
        think: "I do not need one at a time. I need a limit.",
        act: "Use a semaphore of about 10, or a small ready-made limit library. For large jobs, use a queue.",
      },
      {
        situation: "The daily email goes out twice",
        notice: "It started on the day you went from one server to two.",
        think: "Each server has its own timer and does not know about the other one.",
        act: "Let the servers claim the job in the database, for example by inserting a row for today with a UNIQUE date. Only the server that succeeds sends the emails.",
      },
      {
        situation: "Your search box shows results for the wrong word",
        notice:
          "The user types ca, then cat. The results for ca arrive last and replace the right ones.",
        think: "This is a race too. The replies do not have to come back in the order I sent them.",
        act: "Cancel the old request with an AbortController, or ignore every reply that does not belong to the newest text.",
      },
    ],
    realWorldUse:
      "Ticket and travel sites: when you choose a seat, it is held for you for a few minutes. That is a lock with a time limit. If you do not pay in time, others can have it.\n\nBanks: a transfer changes two accounts. Both changes happen in one database transaction, and the rows are locked for a very short time.\n\nPostgres connection pools: a pool with 10 connections works like a semaphore. Request number 11 waits until a connection is free.\n\nGoogle Docs and similar editors do not lock the document. They let everyone type and combine the changes. Locks are not the only answer. Sometimes a better design needs none.",
    edgeCases: [
      "A slow job inside the lock: you hold the lock and wait 3 seconds for a payment company. All other customers wait too. Fix: do the slow part outside, and take the lock only for the quick change.",
      "The key that never comes back: an error happens before the unlock line, so the lock stays closed. Fix: give it back in a finally block, or use a helper like run() above that does it for you.",
      "Locking too much: one lock for the whole shop is safe, but then only one person can buy at a time. Fix: use one lock per product, so people who buy different things do not wait for each other.",
      "Asking for a lock you already hold: with a simple mutex, a function inside the lock calls another function that wants the same lock. It waits for itself forever. Fix: take the lock in one place only.",
      "It works on my computer: races need bad timing, so you may never see them alone. Fix: in a test, start the same action 50 times with Promise.all, and check the final number.",
    ],
    seniorEdgeCases: [
      "Pessimistic and optimistic: a pessimistic lock says someone will disturb me, so I lock first. An optimistic one says probably nobody will, so I check the version when I save. Optimistic is faster when conflicts are rare. When they are common, people have to try again too often.",
      "A Redis lock with a time limit: it frees itself if a server dies, which is good. But if your work takes longer than the limit, a second server gets in while you still work. Protect the data as well, for example with a version number that rejects an old writer.",
      "Livelock: two workers both notice the conflict, both step back and both try again at the same moment, again and again. They are busy, but nothing gets done. Fix: wait a random short time before trying again.",
      "Starvation: a worker waits and others always get the lock first. A fair lock serves them in the order they came.",
      "Priority inversion: an urgent thread waits for a lock held by an unimportant one, and medium threads keep the unimportant one from running. Many systems solve it by raising the priority of the lock holder for a while.",
      "Read-write lock: many readers may enter together, but a writer must be alone. It helps when there are many reads and few writes. With many writes, it is no better than a normal mutex.",
      "Atomic operations: for a single number, the CPU can do read, add and write as one step. In JavaScript that is Atomics.add on a SharedArrayBuffer. With it, our two worker threads reached exactly 2,000,000.",
    ],
    codeExample: {
      language: "js",
      title: "Sell the last ticket safely, with any number of servers",
      code: `// db is a connection pool from the pg library
export async function buyTicket(db, eventId) {
  // The check (tickets_left > 0) and the change are one step in the database.
  const result = await db.query(
    \`UPDATE events
     SET tickets_left = tickets_left - 1
     WHERE id = $1 AND tickets_left > 0\`,
    [eventId],
  );

  // If two servers ask at once, Postgres lets one go first.
  // The second one then sees tickets_left = 0 and changes no row.
  return result.rowCount === 1 ? "sold" : "sold out";
}

// The wrong way, with a gap between the check and the change:
//   const event = await getEvent(id);
//   if (event.ticketsLeft > 0) await saveEvent({ ...event, ticketsLeft: event.ticketsLeft - 1 });`,
    },
    fadedCode: {
      title: "Never sell more than you have",
      prompt:
        "Many customers buy product 7 at the same moment. Which line keeps the stock from going below zero?",
      codeBefore: `UPDATE products
SET stock = stock - 1
WHERE id = 7
`,
      codeAfter: `

-- 1 row changed: sold
-- 0 rows changed: sold out`,
      options: [
        {
          label: "  OR stock > 0;",
          isCorrect: false,
          feedback:
            "OR would match every product that has stock. You would reduce the stock of the whole shop.",
        },
        {
          label: "  AND stock > 0;",
          isCorrect: true,
          feedback: "The check is part of the change, so nothing can happen in between.",
        },
        {
          label: "  AND stock = 1;",
          isCorrect: false,
          feedback: "This sells only when exactly one is left. With 20 in stock, nobody could buy.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Converting a PDF uses a lot of RAM. The server can handle 5 conversions at once, but not 50.",
        choices: ["Mutex", "Semaphore", "No protection needed"],
        answer: "Semaphore",
        why: "Several may run together, but there must be a limit. Give out 5 permits.",
      },
      {
        scenario: "Two threads change the same bank balance in memory.",
        choices: ["Mutex", "Semaphore with 5 permits", "No protection needed"],
        answer: "Mutex",
        why: "The balance must stay correct, so only one may change it at a time.",
      },
      {
        scenario: "Ten threads read the same list of countries. Nobody ever changes it.",
        choices: ["Mutex", "Semaphore", "No protection needed"],
        answer: "No protection needed",
        why: "A race needs at least one worker that changes the data. Reading alone is safe.",
      },
      {
        scenario:
          "The app stands still. The CPU is at 0%. Thread 1 waits for a lock of thread 2, and thread 2 waits for a lock of thread 1.",
        choices: ["Race condition", "Deadlock", "Memory leak"],
        answer: "Deadlock",
        why: "They wait for each other in a circle, so neither can continue.",
      },
      {
        scenario:
          "Your code checks that a username is free and then creates the user. Some names now exist twice.",
        choices: [
          "A UNIQUE constraint in the database",
          "A faster server",
          "A mutex in each server's memory",
        ],
        answer: "A UNIQUE constraint in the database",
        why: "Two requests can both see that the name is free. The database is the shared place that can refuse the second one.",
      },
      {
        scenario:
          "One function locks users and then orders. Another one locks orders and then users. Sometimes both hang.",
        choices: ["Add more threads", "Use the same lock order in both", "Remove all the locks"],
        answer: "Use the same lock order in both",
        why: "If both take users first, the second one waits without holding anything, and the circle cannot form.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is a race condition? Give an example.",
        "What is the difference between a mutex and a semaphore?",
        "What are the four conditions for a deadlock, and how do you prevent one?",
        "JavaScript is single-threaded. Can it still have race conditions?",
        "How do you stop two users from buying the last ticket?",
        "What is the difference between optimistic and pessimistic locking?",
      ],
      qa: [
        {
          question: "What is a race condition? Can it happen in Node.js?",
          sampleAnswer:
            "It is a bug where the result depends on timing, because two workers use the same data and at least one changes it. For example, both read a stock of 1, and both sell it.\n\nYes, it can happen in Node.js. My JavaScript runs on one thread, but at every await, other requests can run. If I check something before an await and change it after, the check may no longer be true. And with several servers, it can happen between them too.",
        },
        {
          question: "What is the difference between a mutex and a semaphore?",
          sampleAnswer:
            "A mutex lets in one worker at a time, and the worker that locked it must unlock it. I use it to keep shared data correct.\n\nA semaphore has a number of permits, so several workers can be inside. I use it to protect something from too much load, such as 10 database connections. A semaphore with one permit is similar to a mutex, but it usually does not check who gives the permit back.",
        },
        {
          question: "How does a deadlock happen, and how do you prevent it?",
          sampleAnswer:
            "Each worker holds a lock and waits for one that another worker holds. It needs four things at once: mutual exclusion, hold and wait, no preemption and circular wait.\n\nI prevent it by breaking one of them. The easiest is circular wait: everyone takes the locks in the same order, for example the smaller account id first. I also keep the locked part short and use time limits. Postgres finds deadlocks itself and cancels one transaction, so my code must be able to try again.",
        },
        {
          question:
            "Two users try to buy the last ticket at the same moment. How do you handle it?",
          sampleAnswer:
            "I would not read the number, check it in my code and write it back. I would do it in one statement: UPDATE events SET tickets_left = tickets_left - 1 WHERE id = 5 AND tickets_left > 0. If one row changed, the ticket is sold. If none changed, it is sold out.\n\nThis works with any number of servers, because the database is the shared place. If the payment takes minutes, I would hold the seat for a short time and free it if the user does not pay.",
        },
      ],
    },
    quiz: {
      question:
        "Your app runs on 3 servers. You protect the stock with a mutex in your Node.js code. Is that enough?",
      options: [
        {
          label: "Yes, a mutex always lets in only one worker",
          isCorrect: false,
          feedback: "Only inside one process. Three servers have three separate mutexes.",
        },
        {
          label: "No, each server has its own mutex",
          isCorrect: true,
          feedback:
            "Right. The protection must be in a place all three share, usually the database.",
        },
        {
          label: "Yes, because JavaScript has one thread",
          isCorrect: false,
          feedback:
            "That is one main thread per process. Three servers are three processes, and they really do run at the same moment.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: പലതും ഒരുമിച്ച് നടക്കുമ്പോൾ ഡാറ്റ സുരക്ഷിതമായി പങ്കിടൽ",
        oneLiner:
          "രണ്ട് workers ഒരേ ഡാറ്റ ഒരേസമയം മാറ്റിയാൽ ഒരു മാറ്റം നഷ്ടപ്പെടാം. ഈ പിഴവാണ് race condition. Mutex ഒരു സമയം ഒരാളെ മാത്രം കയറ്റും. Semaphore നിശ്ചിത എണ്ണം പേരെ കയറ്റും. Workers പരസ്പരം എന്നേക്കും കാത്തിരുന്നാൽ അതാണ് deadlock.",
        whatIsIt:
          "Concurrency എന്നാൽ ഒരേ കാലയളവിൽ പല ജോലികൾ നടക്കുന്നത്. ഇത് നല്ലതാണ്: ആപ്പിന് ഒരുപാട് പേരെ സഹായിക്കാം. രണ്ട് ജോലികൾ ഒരേ ഡാറ്റ മാറ്റുമ്പോഴാണ് പ്രശ്നം തുടങ്ങുന്നത്.\n\nഒരു വരി നോക്കാം: likes = likes + 1. കണ്ടാൽ ഒരു പടിയാണ്, പക്ഷേ ശരിക്കും മൂന്നാണ്. RAM-ൽ നിന്ന് സംഖ്യ വായിക്കുക, CPU-വിൽ 1 കൂട്ടുക, ഫലം RAM-ലേക്ക് തിരികെ എഴുതുക.\n\nഇനി രണ്ട് threads ഈ വരി ഒരുമിച്ച് ഓടിക്കുന്നു. രണ്ടും 5 വായിക്കുന്നു. രണ്ടും 6 എന്ന് കണക്കാക്കുന്നു. രണ്ടും 6 എഴുതുന്നു. രണ്ട് likes വന്നു, പക്ഷേ സംഖ്യ ഒന്നേ കൂടിയുള്ളൂ. ഇതാണ് race condition: ആര് വേഗം ചെയ്യുന്നു എന്നതനുസരിച്ച് ഫലം മാറും.\n\nRAM ഒന്നും ശ്രദ്ധിക്കില്ല. അവസാനം കിട്ടിയ മൂല്യം അത് സൂക്ഷിക്കും. അതുകൊണ്ട് workers ഊഴമെടുക്കുന്നുണ്ടെന്ന് നിങ്ങളുടെ കോഡ് ഉറപ്പാക്കണം.",
        whyItMatters:
          "ഈ പിഴവുകൾ നിശ്ശബ്ദമാണ്. Error ഇല്ല, crash ഇല്ല. സംഖ്യ തെറ്റാണെന്ന് മാത്രം, എപ്പോൾ മുതലെന്ന് ആർക്കും അറിയില്ല.\n\nകണ്ടുപിടിക്കാനും പ്രയാസമാണ്. നിങ്ങളുടെ ലാപ്‌ടോപ്പിൽ user നിങ്ങൾ മാത്രം, അതുകൊണ്ട് എല്ലാം ശരിയാകും. വലിയ sale ദിവസം 500 പേർ ഒരേ സെക്കൻഡിൽ Buy അമർത്തും.\n\nനഷ്ടം വലുതാണ്: ഒരു സീറ്റ് രണ്ട് പേർക്ക് വിറ്റു, ഒരു customer-ൽ നിന്ന് രണ്ട് തവണ പണം എടുത്തു, അല്ലെങ്കിൽ ഒരു സഹപ്രവർത്തകന്റെ മാറ്റങ്ങൾ മറ്റൊരാൾ അറിയാതെ മായ്ച്ചു.\n\nLocks ഇത് ശരിയാക്കും, പക്ഷേ അവയ്ക്ക് സ്വന്തം പ്രശ്നമുണ്ട്. ശ്രദ്ധിക്കാതെ ഉപയോഗിച്ചാൽ എല്ലാവരും കാത്തിരിക്കും, അല്ലെങ്കിൽ ജോലി പൂർണ്ണമായി നിൽക്കും. അതുകൊണ്ട് ഉപകരണവും അതിന്റെ അപകടവും അറിയണം.",
        analogy:
          "ഒരേ അടുക്കളയിൽ രണ്ട് ഷെഫുമാർ, ഓരോരുത്തരും സ്വന്തം recipe card നോക്കി ജോലി ചെയ്യുന്നു. രണ്ട് cards-ഉം പറയുന്നു: ബോർഡിലെ സംഖ്യയോട് 1 കൂട്ടുക.\n\nബോർഡിൽ 5 ആണ്. ഒന്നാമത്തെ ഷെഫ് 5 വായിക്കുന്നു. 6 എഴുതും മുൻപ് രണ്ടാമത്തെ ഷെഫും 5 വായിക്കുന്നു. രണ്ടുപേരും 6 എഴുതുന്നു. രണ്ട് വിഭവം ഉണ്ടാക്കി, പക്ഷേ ബോർഡ് ഒന്നേ എണ്ണിയുള്ളൂ.\n\nപരിഹാരം ലളിതമായ ഒരു നിയമമാണ്: ബോർഡിന് ഒരു താക്കോൽ. അത് കൈയിലുള്ള ഷെഫിന് മാത്രമേ വായിക്കാനും മാറ്റാനും പാടുള്ളൂ.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            [
              "Recipe card ഉള്ള രണ്ട് ഷെഫുമാർ",
              "ഓരോ thread വീതം ഓടിക്കുന്ന രണ്ട് cores",
              "ഒരേ നിമിഷം ജോലി ചെയ്യുന്നു",
            ],
            ["ബോർഡിലെ സംഖ്യ", "പങ്കിട്ട ഡാറ്റ", "എല്ലാവർക്കും വായിക്കാം, മാറ്റാം"],
            ["രണ്ടുപേരും 5 വായിച്ച് 6 എഴുതുന്നു", "Race condition", "ഒരു മാറ്റം നഷ്ടപ്പെടുന്നു"],
            ["ബോർഡിന്റെ ഒരേയൊരു താക്കോൽ", "Mutex (lock)", "ഒരു സമയം ഒരാളെ മാത്രം കയറ്റുന്നു"],
            ["3 സ്ഥലവും 3 ടോക്കണും ഉള്ള oven", "Semaphore", "ഒരു സമയം 3 പേരെ വരെ കയറ്റുന്നു"],
            [
              "ഒരാളുടെ കൈയിൽ കത്തി, പലക കാത്തിരിക്കുന്നു. മറ്റേയാളുടെ കൈയിൽ പലക, കത്തി കാത്തിരിക്കുന്നു",
              "Deadlock",
              "രണ്ടുപേരും എന്നേക്കും കാത്തിരിക്കുന്നു",
            ],
            ["നിയമം: എപ്പോഴും ആദ്യം കത്തി, പിന്നെ പലക", "Lock order", "ആ deadlock അസാധ്യമാക്കുന്നു"],
          ],
        },
        sections: [
          {
            heading: "Race condition: Node.js-ൽ ഒന്ന് നേരിട്ട് കാണാം",
            body: "JavaScript-ന് ഒരു thread മാത്രമേയുള്ളൂ, അതുകൊണ്ട് race വരില്ലെന്ന് കേട്ടിട്ടുണ്ടാകാം. വരും. ഇത് ഓടിച്ചുനോക്കൂ.\n\nഓരോ await-ലും നിങ്ങളുടെ function നിൽക്കും, മറ്റ് കോഡിന് ഓടാം. Asha-യുടെ വാങ്ങൽ stock നോക്കി കാത്തിരിക്കുന്നു. ആ സമയത്ത് Ravi-യുടേതും നോക്കുന്നു, stock ഇപ്പോഴും 1 ആണ്.",
            code: {
              language: "js",
              title: "race.mjs",
              code: `let stock = 1; // one ticket left
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function buy(name) {
  if (stock > 0) {
    await sleep(10); // like waiting for the payment
    stock = stock - 1;
    console.log(name, "bought it. Stock:", stock);
  } else {
    console.log(name, "is too late");
  }
}

await Promise.all([buy("Asha"), buy("Ravi")]);
// Asha bought it. Stock: 0
// Ravi bought it. Stock: -1   <- one ticket, sold twice`,
            },
            points: [
              "ഈ രീതിക്ക് ഒരു പേരുണ്ട്: check-then-act. ആദ്യം പരിശോധിക്കുന്നു, മാറ്റുമ്പോഴേക്കും അത് ശരിയല്ലാതായിരിക്കും.",
              "വിടവ് തിരയുക: ഒരു മൂല്യം വായിക്കുന്നതിനും തിരികെ എഴുതുന്നതിനും ഇടയിൽ await ഉണ്ടെങ്കിൽ അവിടെ race വരാം.",
              "തടസ്സപ്പെടാൻ പാടില്ലാത്ത ഭാഗത്തിനും പേരുണ്ട്: critical section. ഇവിടെ പരിശോധന മുതൽ പുതിയ stock എഴുതുന്നത് വരെയാണ് അത്.",
              "യഥാർത്ഥ threads ആണെങ്കിൽ കൂടുതൽ മോശം: രണ്ട് worker threads പങ്കിട്ട സംഖ്യയോട് പത്തുലക്ഷം തവണ വീതം 1 കൂട്ടി. 2,000,000-ന് പകരം കിട്ടിയത് ഏകദേശം 1,018,000.",
            ],
          },
          {
            heading: "Mutex: ഒരു സമയം ഒരാൾ",
            body: "Mutual exclusion എന്നതിന്റെ ചുരുക്കമാണ് mutex. ഒരു താക്കോൽ മാത്രമുള്ള പൂട്ടാണത്. Critical section-ൽ കയറും മുൻപ് worker താക്കോൽ എടുക്കും. തീർന്നാൽ തിരികെ കൊടുക്കും.\n\nഇടയിൽ വരുന്നവർ കാത്തിരിക്കണം. കാത്തിരിക്കുന്ന thread ഉറക്കത്തിലാണ്, അതുകൊണ്ട് CPU core ഉപയോഗിക്കില്ല.\n\nAsync functions-നായി JavaScript-ൽ തയ്യാറായ mutex ഇല്ല. പക്ഷേ ചെറിയ ഒരെണ്ണം എളുപ്പം മനസ്സിലാകും: മുൻപത്തെ ജോലി തീർന്നശേഷം മാത്രം അടുത്തത് തുടങ്ങും.",
            code: {
              language: "js",
              title: "mutex.mjs",
              code: `class Mutex {
  #last = Promise.resolve(); // the end of the queue

  run(job) {
    const result = this.#last.then(job); // start after the one before me
    this.#last = result.catch(() => {}); // if I fail, the next one still starts
    return result;
  }
}

const lock = new Mutex();
let stock = 1;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const buy = (name) =>
  lock.run(async () => {
    if (stock === 0) return console.log(name, "is too late");
    await sleep(10);
    stock = stock - 1;
    console.log(name, "bought it. Stock:", stock);
  });

await Promise.all([buy("Asha"), buy("Ravi")]);
// Asha bought it. Stock: 0
// Ravi is too late`,
            },
            points: [
              "പരിശോധനയും മാറ്റവും ഒരേ lock-നുള്ളിൽ വെക്കുക. ഒന്നിന് മാത്രം lock വെച്ചിട്ട് കാര്യമില്ല.",
              "എല്ലാവരും ഒരേ lock ഉപയോഗിക്കണം. താക്കോൽ ചോദിക്കാതെ stock മാറ്റുന്ന കോഡ് എല്ലാവരുടെയും നിയമം തെറ്റിക്കും.",
              "Error വന്നാലും താക്കോൽ തിരികെ കൊടുക്കണം. പല ഭാഷകളിലും ഇത് finally block-ലാണ് ചെയ്യുന്നത്.",
            ],
          },
          {
            heading: "Semaphore: ഒരു സമയം ഇത്ര പേർ മാത്രം",
            body: "ചിലപ്പോൾ ഒരു സമയം ഒരാൾ എന്നത് അധികം കർശനമാണ്. നിങ്ങളുടെ database-ന് 10 connections എളുപ്പമാണ്, 1,000 പറ്റില്ല. വേണ്ടത് ഒരൊറ്റ താക്കോലല്ല, ഒരു പരിധിയാണ്.\n\nനിശ്ചിത എണ്ണം permits ഉള്ള ഒരു പെട്ടിയാണ് semaphore. തുടങ്ങാൻ ഒന്ന് എടുക്കുക, തീരുമ്പോൾ തിരികെ വെക്കുക. പെട്ടി ഒഴിഞ്ഞാൽ കാത്തിരിക്കണം.",
            code: {
              language: "js",
              title: "semaphore.mjs",
              code: `class Semaphore {
  #free;
  #queue = [];

  constructor(permits) {
    this.#free = permits;
  }

  async run(job) {
    if (this.#free > 0) this.#free--;
    else await new Promise((resolve) => this.#queue.push(resolve)); // wait for a permit
    try {
      return await job();
    } finally {
      const next = this.#queue.shift();
      if (next) next(); // hand my permit to the next one
      else this.#free++;
    }
  }
}

// 5,000 emails, but never more than 10 at the same time:
// const limit = new Semaphore(10);
// await Promise.all(users.map((user) => limit.run(() => sendEmail(user))));`,
            },
            table: {
              columns: ["ചോദ്യം", "Mutex", "Semaphore"],
              rows: [
                ["എത്ര പേർക്ക് കയറാം?", "1", "നിങ്ങൾ തീരുമാനിക്കുന്ന എണ്ണം, ഉദാഹരണത്തിന് 10"],
                [
                  "എന്തിനെ സംരക്ഷിക്കുന്നു?",
                  "തെറ്റാൻ പാടില്ലാത്ത ഡാറ്റയെ",
                  "താങ്ങാവുന്നതിലധികം ഭാരം വരാവുന്ന ഒന്നിനെ",
                ],
                ["ആര് തിരികെ കൊടുക്കും?", "എടുത്ത worker തന്നെ", "മിക്കപ്പോഴും അതേ worker, പക്ഷേ നിർബന്ധമില്ല"],
                [
                  "ഉദാഹരണം",
                  "ഒരു account-ന്റെ balance മാറ്റുന്നത്",
                  "Database connections, മറ്റൊരു API-യിലേക്കുള്ള calls",
                ],
              ],
            },
          },
          {
            heading: "Deadlock: എല്ലാവരും എന്നേക്കും കാത്തിരിക്കുന്നു",
            body: "Transfer 1 account A-യിൽ നിന്ന് B-യിലേക്ക് പണം മാറ്റുന്നു. A lock ചെയ്തശേഷം അതിന് B വേണം. അതേ നിമിഷം transfer 2 B-യിൽ നിന്ന് A-യിലേക്ക് മാറ്റുന്നു. B lock ചെയ്തശേഷം അതിന് A വേണം.\n\nഓരോരുത്തരുടെയും കൈയിൽ മറ്റേയാൾക്ക് വേണ്ടതുണ്ട്. ആരും വിട്ടുകൊടുക്കില്ല. Error സന്ദേശമില്ല. CPU ശാന്തമാണ്, ഒന്നും അനങ്ങുന്നില്ല.\n\nഈ പട്ടികയിലെ നാല് കാര്യങ്ങളും ഒരുമിച്ച് ഉണ്ടെങ്കിലേ deadlock വരൂ. ഒന്ന് ഒഴിവാക്കിയാൽ മതി, പിന്നെ അത് സംഭവിക്കില്ല.",
            table: {
              columns: ["നിബന്ധന", "ലളിതമായി", "എങ്ങനെ ഒഴിവാക്കാം"],
              rows: [
                [
                  "Mutual exclusion",
                  "Lock ഒരാൾക്ക് മാത്രമേ പിടിക്കാനാകൂ",
                  "ഒന്നും പങ്കിടാതിരിക്കുക, അല്ലെങ്കിൽ വായിക്കുക മാത്രം ചെയ്യുക",
                ],
                [
                  "Hold and wait",
                  "ഒരു lock കൈയിൽ വെച്ച് മറ്റൊന്ന് കാത്തിരിക്കുന്നു",
                  "എല്ലാ locks-ഉം ഒരുമിച്ച് എടുക്കുക, അല്ലെങ്കിൽ ഒന്നും എടുക്കരുത്",
                ],
                [
                  "No preemption",
                  "നിങ്ങളുടെ lock ആർക്കും പിടിച്ചെടുക്കാൻ കഴിയില്ല",
                  "സമയ പരിധി വെക്കുക: വിട്ടുകൊടുത്ത് വീണ്ടും ശ്രമിക്കുക",
                ],
                [
                  "Circular wait",
                  "ഞാൻ നിങ്ങളെ കാത്തിരിക്കുന്നു, നിങ്ങൾ എന്നെയും",
                  "എല്ലാവരും ഒരേ ക്രമത്തിൽ locks എടുക്കുക",
                ],
              ],
            },
            code: {
              language: "js",
              title: "The most common fix: the same order everywhere",
              code: `async function transfer(from, to, amount) {
  // One account would wait for its own lock forever
  if (from.id === to.id) throw new Error("Choose two different accounts");

  // Lock the account with the smaller id first, whatever the direction is
  const [first, second] = from.id < to.id ? [from, to] : [to, from];

  await first.lock.run(() =>
    second.lock.run(() => {
      if (from.balance < amount) throw new Error("Not enough money");
      from.balance -= amount;
      to.balance += amount;
    }),
  );
}

// transfer(A, B) and transfer(B, A) both lock A first.
// The second one waits at A and holds nothing, so nobody gets stuck.`,
            },
          },
          {
            heading: "രണ്ട് servers: നിങ്ങളുടെ കോഡിലെ lock മതിയാകാത്തത് എന്തുകൊണ്ട്",
            body: "മുകളിലെ mutex ഒരു process-ന്റെ മെമ്മറിയിലാണ്. യഥാർത്ഥ product പലപ്പോഴും രണ്ടോ അതിലധികമോ servers-ൽ ഓടും. ഓരോന്നിനും സ്വന്തം മെമ്മറിയും സ്വന്തം lock-ഉം ഉണ്ട്. അതുകൊണ്ട് രണ്ടിനും അവസാനത്തെ ticket വിൽക്കാൻ കഴിയും.\n\nഎല്ലാ servers-ഉം പങ്കിടുന്ന ഒരിടത്താണ് lock വേണ്ടത്. സാധാരണ അത് database ആണ്.",
            table: {
              columns: ["ഉപകരണം", "എങ്ങനെ പ്രവർത്തിക്കുന്നു", "എന്തിന് നല്ലത്"],
              rows: [
                [
                  "നിബന്ധനയുള്ള ഒരൊറ്റ UPDATE",
                  "Database ഒരൊറ്റ പടിയിൽ row പരിശോധിച്ച് മാറ്റുന്നു",
                  "Stock, സീറ്റുകൾ, credits. ആദ്യം ഇത് നോക്കുക",
                ],
                [
                  "UNIQUE constraint",
                  "ഒരേപോലുള്ള രണ്ടാമത്തെ row database നിരസിക്കും",
                  "Double click, ഒരാൾക്ക് ഒരു വോട്ട്",
                ],
                [
                  "SELECT ... FOR UPDATE",
                  "നിങ്ങളുടെ transaction തീരുന്നത് വരെ row lock ചെയ്യും",
                  "മാറ്റും മുൻപ് പല പരിശോധനകൾ വേണമെങ്കിൽ",
                ],
                [
                  "Version number",
                  "വായിച്ചശേഷം ആരും row മാറ്റിയിട്ടില്ലെങ്കിൽ മാത്രം save ചെയ്യും",
                  "രണ്ടുപേർ ഒരേ form തിരുത്തുമ്പോൾ",
                ],
              ],
            },
            points: [
              "Postgres-ലും deadlock വരും: രണ്ട് transactions വിപരീത ക്രമത്തിൽ rows lock ചെയ്യാം. ഏകദേശം ഒരു സെക്കൻഡ് കഴിഞ്ഞ് Postgres അത് കണ്ടെത്തി ഒന്നിനെ റദ്ദാക്കും.",
              "അതുകൊണ്ട് റദ്ദായ transaction വീണ്ടും ഓടിക്കാൻ നിങ്ങളുടെ കോഡ് തയ്യാറായിരിക്കണം.",
            ],
          },
        ],
        realWork: [
          {
            situation: "നിങ്ങളുടെ shop അവസാനത്തെ സാധനം രണ്ട് തവണ വിൽക്കുന്നു",
            notice: "Flash sale കഴിഞ്ഞപ്പോൾ stock -3, മൂന്ന് customers ദേഷ്യത്തിൽ.",
            think:
              "Stock വായിച്ച്, എന്റെ കോഡിൽ പരിശോധിച്ച്, പിന്നീട് തിരികെ എഴുതുകയാണോ? ഒരേ നിമിഷം ഒരുപാട് requests അത് ചെയ്യുന്നു.",
            act: "Database ഒരൊറ്റ പടിയിൽ ചെയ്യട്ടെ: UPDATE ... SET stock = stock - 1 WHERE id = 7 AND stock > 0. 0 rows ആണ് മാറിയതെങ്കിൽ തീർന്നുപോയി.",
          },
          {
            situation: "ഒരു customer-ൽ നിന്ന് രണ്ട് തവണ പണം എടുത്തു",
            notice: "Internet പതുക്കെയായിരുന്നു, അതുകൊണ്ട് customer Pay രണ്ട് തവണ അമർത്തി.",
            think:
              "ഒരേപോലുള്ള രണ്ട് requests ഒരുമിച്ച് ഓടാം. ബട്ടൺ disable ചെയ്യുന്നത് സഹായിക്കും, എന്നാലും വീണ്ടും ശ്രമം വരാം.",
            act: "ഓരോ payment-നും ഒരു ID ഉണ്ടാക്കി request-നൊപ്പം അയക്കുക, UNIQUE constraint ഉപയോഗിച്ച് അത് സൂക്ഷിക്കുക. രണ്ടാമത്തെ request ആ ID കണ്ടെത്തി ആദ്യത്തെ ഫലം തിരികെ കൊടുക്കും.",
          },
          {
            situation: "നിങ്ങളുടെ SaaS ആപ്പിൽ സഹപ്രവർത്തകന്റെ മാറ്റങ്ങൾ കാണാതാകുന്നു",
            notice:
              "രണ്ടുപേർ ഒരേ customer record തുറക്കുന്നു. രണ്ടുപേരും save ചെയ്യുന്നു. അവസാനത്തേത് മാത്രം ബാക്കി.",
            think: "രണ്ടാമത്തെ save ആദ്യത്തേത് അറിയാതെ അതിന്റെ മുകളിൽ എഴുതി.",
            act: "Row-ൽ ഒരു version number ചേർക്കുക. Version മാറിയിട്ടില്ലെങ്കിൽ മാത്രം save ചെയ്യുക. മാറിയെങ്കിൽ മറ്റാരോ മാറ്റിയെന്ന് user-നോട് പറയുക.",
          },
          {
            situation: "ഒരു script 5,000 calls ഒരുമിച്ച് തുടങ്ങി എല്ലാം പരാജയപ്പെടുന്നു",
            notice:
              "വലിയ list-ൽ Promise.all ഉപയോഗിച്ചു. മറ്റേ API 429 (too many requests) തരുന്നു, അല്ലെങ്കിൽ database-ൽ connections തീർന്നു.",
            think: "ഒരു സമയം ഒന്ന് എന്നല്ല വേണ്ടത്. ഒരു പരിധിയാണ് വേണ്ടത്.",
            act: "ഏകദേശം 10-ന്റെ semaphore ഉപയോഗിക്കുക, അല്ലെങ്കിൽ തയ്യാറായി കിട്ടുന്ന ചെറിയ limit library. വലിയ ജോലികൾക്ക് queue ഉപയോഗിക്കുക.",
          },
          {
            situation: "ദിവസേനയുള്ള email രണ്ട് തവണ പോകുന്നു",
            notice: "ഒരു server രണ്ടാക്കിയ ദിവസമാണ് ഇത് തുടങ്ങിയത്.",
            think: "ഓരോ server-നും സ്വന്തം timer ഉണ്ട്, മറ്റേതിനെ കുറിച്ച് അറിയില്ല.",
            act: "Servers ആ ജോലി database-ൽ സ്വന്തമാക്കട്ടെ. ഉദാഹരണത്തിന്, UNIQUE തീയതിയോടെ ഇന്നത്തേക്ക് ഒരു row ചേർക്കുക. അത് വിജയിക്കുന്ന server മാത്രം emails അയക്കും.",
          },
          {
            situation: "Search box തെറ്റായ വാക്കിന്റെ ഫലങ്ങൾ കാണിക്കുന്നു",
            notice:
              "User ca എന്നും പിന്നെ cat എന്നും ടൈപ്പ് ചെയ്യുന്നു. ca-യുടെ ഫലം അവസാനം വന്ന് ശരിയായതിനെ മാറ്റുന്നു.",
            think: "ഇതും ഒരു race ആണ്. അയച്ച ക്രമത്തിൽ തന്നെ മറുപടികൾ വരണമെന്നില്ല.",
            act: "പഴയ request AbortController കൊണ്ട് റദ്ദാക്കുക, അല്ലെങ്കിൽ ഏറ്റവും പുതിയ വാക്കിന്റേതല്ലാത്ത മറുപടികൾ അവഗണിക്കുക.",
          },
        ],
        realWorldUse:
          "Ticket, യാത്ര sites: നിങ്ങൾ സീറ്റ് തിരഞ്ഞെടുത്താൽ കുറച്ച് മിനിറ്റ് അത് നിങ്ങൾക്കായി മാറ്റിവെക്കും. അത് സമയ പരിധിയുള്ള ഒരു lock ആണ്. സമയത്തിന് പണം കൊടുത്തില്ലെങ്കിൽ മറ്റുള്ളവർക്ക് കിട്ടും.\n\nBanks: ഒരു transfer രണ്ട് accounts മാറ്റുന്നു. രണ്ട് മാറ്റവും ഒരു database transaction-ലാണ്, rows വളരെ ചെറിയ സമയത്തേക്ക് മാത്രം lock ചെയ്യും.\n\nPostgres connection pools: 10 connections ഉള്ള pool ഒരു semaphore പോലെയാണ്. 11-ാമത്തെ request ഒരു connection ഒഴിയുന്നത് വരെ കാത്തിരിക്കും.\n\nGoogle Docs പോലുള്ള editors document lock ചെയ്യുന്നില്ല. എല്ലാവരെയും ടൈപ്പ് ചെയ്യാൻ അനുവദിച്ച് മാറ്റങ്ങൾ കൂട്ടിച്ചേർക്കും. Lock മാത്രമല്ല ഉത്തരം. ചിലപ്പോൾ നല്ല design-ന് lock തന്നെ വേണ്ട.",
        thinkFirst: [
          {
            question: "രണ്ട് requests-നോ threads-നോ ഒരേ ഡാറ്റ ഒരേസമയം മാറ്റാൻ കഴിയുമോ?",
            ifYes: "സംരക്ഷണം വേണം. അടുത്ത ചോദ്യത്തിലേക്ക് പോകുക.",
            ifNo: "Lock വേണ്ട. സ്വകാര്യമായതോ വായിക്കുക മാത്രം ചെയ്യുന്നതോ ആയ ഡാറ്റ എപ്പോഴും സുരക്ഷിതമാണ്.",
          },
          {
            question: "ഡാറ്റ database-ലാണോ?",
            ifYes:
              "Database തന്നെ സംരക്ഷിക്കട്ടെ: നിബന്ധനയുള്ള ഒരൊറ്റ UPDATE, UNIQUE constraint, അല്ലെങ്കിൽ transaction.",
            ifNo: "നിങ്ങളുടെ process-ൽ mutex ഉപയോഗിക്കുക. ആ ഒരു process-നുള്ളിൽ മാത്രമേ അത് പ്രവർത്തിക്കൂ എന്ന് ഓർക്കുക.",
          },
          {
            question: "പല workers ഒരുമിച്ച് ഓടാമോ, അധികമാകാതിരുന്നാൽ മതിയോ?",
            ifYes: "Semaphore ഉപയോഗിക്കുക, അല്ലെങ്കിൽ പരമാവധി വലുപ്പമുള്ള pool.",
            ifNo: "Mutex ഉപയോഗിക്കുക, അപ്പോൾ ഒരു സമയം ഒരാൾ മാത്രം.",
          },
          {
            question: "ഏതെങ്കിലും കോഡ് ഒരേസമയം രണ്ട് locks പിടിക്കുന്നുണ്ടോ?",
            ifYes: "എല്ലാ locks-നും ഒരു ക്രമം തീരുമാനിച്ച് എല്ലായിടത്തും അത് പാലിക്കുക. സമയ പരിധിയും വെക്കുക.",
            ifNo: "നല്ലത്. രണ്ടാമത്തെ lock ഇല്ലെങ്കിൽ രണ്ടുപേർക്ക് വട്ടത്തിൽ പരസ്പരം തടയാൻ കഴിയില്ല.",
          },
        ],
        howItWorks: [
          "രണ്ട് threads-ന് ഒരേ സംഖ്യ മാറ്റണം. രണ്ടും lock ചോദിക്കുന്നു.",
          "Thread 1 അല്പം നേരത്തെയാണ്, അതിന് കിട്ടുന്നു. ഒരാൾക്ക് മാത്രമേ കിട്ടൂ എന്ന് CPU ഉറപ്പാക്കുന്നു.",
          "Lock എടുത്തുപോയെന്ന് thread 2 കാണുന്നു. OS അതിനെ ഉറക്കുന്നു, അതുകൊണ്ട് core ഉപയോഗിക്കുന്നില്ല.",
          "Thread 1 സംഖ്യ വായിച്ച്, മാറ്റി, തിരികെ എഴുതുന്നു. ആർക്കും തടസ്സപ്പെടുത്താൻ കഴിയില്ല.",
          "Error വന്നാലും thread 1 lock തിരികെ കൊടുക്കുന്നു.",
          "OS thread 2-നെ ഉണർത്തുന്നു. അതിന് lock കിട്ടി പുതിയ സംഖ്യ വായിക്കുന്നു. ഒരു മാറ്റവും നഷ്ടപ്പെടുന്നില്ല.",
        ],
        wordsToKnow: [
          { term: "Race condition", plain: "ആര് വേഗം ചെയ്യുന്നു എന്നതനുസരിച്ച് ഫലം മാറുന്ന പിഴവ്." },
          { term: "Shared data", plain: "ഒന്നിലധികം workers-ന് മാറ്റാൻ കഴിയുന്ന ഡാറ്റ." },
          { term: "Critical section", plain: "മറ്റൊരു worker തടസ്സപ്പെടുത്താൻ പാടില്ലാത്ത വരികൾ." },
          { term: "Mutex", plain: "ഒരു താക്കോൽ മാത്രമുള്ള lock. അകത്ത് ഒരാൾ മാത്രം." },
          { term: "Semaphore", plain: "നിശ്ചിത എണ്ണം permits ഉള്ള പെട്ടി. അത്രയും പേർക്ക് അകത്ത് കയറാം." },
          { term: "Deadlock", plain: "Workers വട്ടത്തിൽ പരസ്പരം എന്നേക്കും കാത്തിരിക്കുന്നത്." },
          { term: "Lock order", plain: "ഏത് lock ആണ് എപ്പോഴും ആദ്യം എടുക്കേണ്ടതെന്ന നിയമം." },
          { term: "Atomic", plain: "ഇടയ്ക്ക് ആർക്കും തടസ്സപ്പെടുത്താൻ കഴിയാത്ത ഒരൊറ്റ പടി." },
          {
            term: "Check-then-act",
            plain: "ആദ്യം പരിശോധിക്കുക, പിന്നീട് മാറ്റുക. അതിനിടയിൽ പരിശോധന തെറ്റാകാം.",
          },
        ],
        whenToUse:
          "Mutex: ഒരു സമയം ഒരു worker മാത്രമേ ഈ ഡാറ്റ മാറ്റാവൂ എന്നുള്ളപ്പോൾ.\n\nSemaphore: പലർക്ക് ഒരുമിച്ച് ജോലി ചെയ്യാം, പക്ഷേ അധികമാകരുത്. ഉദാഹരണം: പരമാവധി 10 database connections.\n\nLock വേണ്ട: ഒന്നും പങ്കിടുന്നില്ലെങ്കിൽ, വായിക്കുക മാത്രമാണെങ്കിൽ, അല്ലെങ്കിൽ database-ന് പരിശോധനയും മാറ്റവും ഒരൊറ്റ പടിയിൽ ചെയ്യാൻ കഴിയുമെങ്കിൽ. ആദ്യം ഇത് നോക്കുക.",
        complexityOrCost:
          "ഒഴിവുള്ള lock എടുക്കാൻ ചെലവ് വളരെ കുറവാണ്. Lock-നായി കാത്തിരിക്കുന്നതാണ് സമയം കളയുന്നത്.\n\nഒരാൾ lock പിടിക്കുമ്പോൾ ബാക്കിയെല്ലാവരും നിൽക്കുകയാണ്. അതുകൊണ്ട് കഴിയുന്നത്ര കുറച്ച് സമയം മാത്രം പിടിക്കുക.",
        commonTrap:
          "ആദ്യം പരിശോധിച്ച്, പിന്നീട് വേറെ പടിയായി മാറ്റുന്നത്.\n\nപരിശോധനയ്ക്കും മാറ്റത്തിനും ഇടയിൽ മറ്റൊരാൾക്ക് ഡാറ്റ മാറ്റാം. രണ്ടും ഒരുമിച്ച് നടക്കണം.",
        edgeCases: [
          "Lock-നുള്ളിൽ പതുക്കെയുള്ള ജോലി: lock പിടിച്ചുകൊണ്ട് payment company-യെ 3 സെക്കൻഡ് കാത്തിരിക്കുന്നു. മറ്റെല്ലാ customers-ഉം കാത്തിരിക്കും. പരിഹാരം: പതുക്കെയുള്ള ഭാഗം പുറത്ത് ചെയ്യുക, വേഗമുള്ള മാറ്റത്തിന് മാത്രം lock എടുക്കുക.",
          "ഒരിക്കലും തിരികെ വരാത്ത താക്കോൽ: unlock വരിക്ക് മുൻപ് error വന്നാൽ lock അടഞ്ഞുതന്നെ കിടക്കും. പരിഹാരം: finally block-ൽ തിരികെ കൊടുക്കുക, അല്ലെങ്കിൽ മുകളിലെ run() പോലെ അത് തനിയെ ചെയ്യുന്ന helper ഉപയോഗിക്കുക.",
          "അധികം lock ചെയ്യുന്നത്: shop മുഴുവന് ഒരു lock സുരക്ഷിതമാണ്, പക്ഷേ ഒരു സമയം ഒരാൾക്ക് മാത്രമേ വാങ്ങാനാകൂ. പരിഹാരം: ഓരോ product-നും ഓരോ lock. അപ്പോൾ വേറെ സാധനങ്ങൾ വാങ്ങുന്നവർ പരസ്പരം കാത്തിരിക്കേണ്ട.",
          "കൈയിലുള്ള lock വീണ്ടും ചോദിക്കുന്നത്: ലളിതമായ mutex-ൽ, lock-നുള്ളിലെ function അതേ lock വേണ്ട മറ്റൊരു function വിളിക്കുന്നു. അത് തന്നെത്തന്നെ എന്നേക്കും കാത്തിരിക്കും. പരിഹാരം: lock ഒരിടത്ത് മാത്രം എടുക്കുക.",
          "എന്റെ കമ്പ്യൂട്ടറിൽ ശരിയാണ്: race വരാൻ മോശം സമയക്രമം വേണം, അതുകൊണ്ട് തനിച്ച് ഉപയോഗിക്കുമ്പോൾ കാണണമെന്നില്ല. പരിഹാരം: ടെസ്റ്റിൽ ഒരേ പ്രവൃത്തി Promise.all കൊണ്ട് 50 തവണ തുടങ്ങി അവസാന സംഖ്യ പരിശോധിക്കുക.",
        ],
        seniorEdgeCases: [
          "Pessimistic-ഉം optimistic-ഉം: ആരെങ്കിലും തടസ്സപ്പെടുത്തും, അതുകൊണ്ട് ആദ്യം lock ചെയ്യാം എന്നതാണ് pessimistic. മിക്കവാറും ആരും വരില്ല, save ചെയ്യുമ്പോൾ version നോക്കാം എന്നതാണ് optimistic. തർക്കം കുറവാണെങ്കിൽ optimistic വേഗമാണ്. കൂടുതലാണെങ്കിൽ ആളുകൾക്ക് വീണ്ടും വീണ്ടും ശ്രമിക്കേണ്ടിവരും.",
          "സമയ പരിധിയുള്ള Redis lock: server നിന്നുപോയാൽ lock തനിയെ ഒഴിയും, അത് നല്ലതാണ്. പക്ഷേ നിങ്ങളുടെ ജോലി പരിധിയേക്കാൾ നീണ്ടാൽ നിങ്ങൾ തീർക്കും മുൻപ് രണ്ടാമത്തെ server കയറും. ഡാറ്റയെയും സംരക്ഷിക്കുക, ഉദാഹരണത്തിന് പഴയ എഴുത്തുകാരനെ നിരസിക്കുന്ന version number കൊണ്ട്.",
          "Livelock: രണ്ട് workers-ഉം തർക്കം കണ്ട് പിന്മാറുന്നു, ഒരേ നിമിഷം വീണ്ടും ശ്രമിക്കുന്നു, ഇത് ആവർത്തിക്കുന്നു. തിരക്കിലാണ്, പക്ഷേ ഒന്നും തീരുന്നില്ല. പരിഹാരം: വീണ്ടും ശ്രമിക്കും മുൻപ് ക്രമമില്ലാത്ത ചെറിയ സമയം കാത്തിരിക്കുക.",
          "Starvation: ഒരു worker കാത്തിരിക്കുമ്പോൾ എപ്പോഴും മറ്റുള്ളവർക്ക് lock കിട്ടുന്നു. Fair lock വന്ന ക്രമത്തിൽ കൊടുക്കും.",
          "Priority inversion: അപ്രധാന thread പിടിച്ച lock-നായി അടിയന്തിര thread കാത്തിരിക്കുന്നു. ഇടത്തരം threads ആ അപ്രധാന thread-നെ ഓടാൻ അനുവദിക്കുന്നില്ല. Lock പിടിച്ചയാളുടെ priority കുറച്ചുനേരത്തേക്ക് കൂട്ടിയാണ് പല systems-ഉം ഇത് പരിഹരിക്കുന്നത്.",
          "Read-write lock: വായിക്കുന്നവർക്ക് ഒരുമിച്ച് കയറാം, എഴുതുന്നയാൾ തനിച്ചായിരിക്കണം. വായന കൂടുതലും എഴുത്ത് കുറവുമാണെങ്കിൽ ഗുണമുണ്ട്. എഴുത്ത് കൂടുതലാണെങ്കിൽ സാധാരണ mutex-നേക്കാൾ മെച്ചമില്ല.",
          "Atomic operations: ഒരൊറ്റ സംഖ്യയ്ക്ക് വായന, കൂട്ടൽ, എഴുത്ത് എന്നിവ CPU-വിന് ഒരൊറ്റ പടിയായി ചെയ്യാം. JavaScript-ൽ അത് SharedArrayBuffer-ലെ Atomics.add ആണ്. അത് ഉപയോഗിച്ചപ്പോൾ ഞങ്ങളുടെ രണ്ട് worker threads കൃത്യം 2,000,000-ൽ എത്തി.",
        ],
        interview: {
          howItIsAsked: [
            "Race condition എന്താണ്? ഒരു ഉദാഹരണം പറയൂ.",
            "Mutex-ഉം semaphore-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Deadlock-ന്റെ നാല് നിബന്ധനകൾ ഏതൊക്കെ, അത് എങ്ങനെ തടയും?",
            "JavaScript single-threaded ആണ്. എന്നിട്ടും race condition വരുമോ?",
            "രണ്ട് users അവസാനത്തെ ticket വാങ്ങുന്നത് എങ്ങനെ തടയും?",
            "Optimistic-ഉം pessimistic-ഉം locking തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
          ],
          qa: [
            {
              question: "Race condition എന്താണ്? Node.js-ൽ അത് വരുമോ?",
              sampleAnswer:
                "സമയക്രമം അനുസരിച്ച് ഫലം മാറുന്ന ഒരു പിഴവാണത്. രണ്ട് workers ഒരേ ഡാറ്റ ഉപയോഗിക്കുന്നു, ഒരാളെങ്കിലും അത് മാറ്റുന്നു. ഉദാഹരണത്തിന്, രണ്ടുപേരും stock 1 എന്ന് വായിച്ച് രണ്ടുപേരും വിൽക്കുന്നു.\n\nNode.js-ലും വരും. എന്റെ JavaScript ഒരു thread-ലാണ്, പക്ഷേ ഓരോ await-ലും മറ്റ് requests-ന് ഓടാം. Await-ന് മുൻപ് പരിശോധിച്ച് ശേഷം മാറ്റിയാൽ ആ പരിശോധന ശരിയല്ലാതായിരിക്കാം. പല servers ഉണ്ടെങ്കിൽ അവയ്ക്കിടയിലും ഇത് വരാം.",
            },
            {
              question: "Mutex-ഉം semaphore-ഉം തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
              sampleAnswer:
                "Mutex ഒരു സമയം ഒരു worker-നെ മാത്രം കയറ്റും, lock ചെയ്തയാൾ തന്നെ unlock ചെയ്യണം. പങ്കിട്ട ഡാറ്റ ശരിയായി നിലനിർത്താൻ ഞാൻ ഇത് ഉപയോഗിക്കും.\n\nSemaphore-ന് പല permits ഉണ്ട്, അതുകൊണ്ട് പലർക്ക് അകത്ത് കയറാം. അധികഭാരത്തിൽ നിന്ന് ഒന്നിനെ രക്ഷിക്കാൻ ഉപയോഗിക്കും, ഉദാഹരണത്തിന് 10 database connections. ഒരു permit മാത്രമുള്ള semaphore mutex പോലെയാണ്, പക്ഷേ ആരാണ് തിരികെ കൊടുക്കുന്നതെന്ന് സാധാരണ അത് നോക്കില്ല.",
            },
            {
              question: "Deadlock എങ്ങനെ ഉണ്ടാകും, എങ്ങനെ തടയും?",
              sampleAnswer:
                "ഓരോ worker-ഉം ഒരു lock പിടിച്ച്, മറ്റൊരാൾ പിടിച്ചിരിക്കുന്ന lock കാത്തിരിക്കുന്നു. നാല് കാര്യങ്ങൾ ഒരുമിച്ച് വേണം: mutual exclusion, hold and wait, no preemption, circular wait.\n\nഅതിലൊന്ന് ഒഴിവാക്കി ഞാൻ ഇത് തടയും. എളുപ്പം circular wait ആണ്: എല്ലാവരും ഒരേ ക്രമത്തിൽ locks എടുക്കുക, ഉദാഹരണത്തിന് ചെറിയ account id ആദ്യം. Lock ചെയ്ത ഭാഗം ചെറുതാക്കുകയും സമയ പരിധി വെക്കുകയും ചെയ്യും. Postgres സ്വയം deadlock കണ്ടെത്തി ഒരു transaction റദ്ദാക്കും, അതുകൊണ്ട് എന്റെ കോഡിന് വീണ്ടും ശ്രമിക്കാൻ കഴിയണം.",
            },
            {
              question:
                "രണ്ട് users ഒരേ നിമിഷം അവസാനത്തെ ticket വാങ്ങാൻ ശ്രമിക്കുന്നു. എങ്ങനെ കൈകാര്യം ചെയ്യും?",
              sampleAnswer:
                "സംഖ്യ വായിച്ച്, കോഡിൽ പരിശോധിച്ച്, തിരികെ എഴുതുന്ന രീതി ഞാൻ ഉപയോഗിക്കില്ല. ഒരൊറ്റ statement-ൽ ചെയ്യും: UPDATE events SET tickets_left = tickets_left - 1 WHERE id = 5 AND tickets_left > 0. ഒരു row മാറിയെങ്കിൽ ticket വിറ്റു. ഒന്നും മാറിയില്ലെങ്കിൽ തീർന്നുപോയി.\n\nഎത്ര servers ഉണ്ടായാലും ഇത് പ്രവർത്തിക്കും, കാരണം database ആണ് പൊതുവായ സ്ഥലം. Payment-ന് മിനിറ്റുകൾ വേണമെങ്കിൽ സീറ്റ് കുറച്ച് സമയത്തേക്ക് മാറ്റിവെക്കും, പണം കൊടുത്തില്ലെങ്കിൽ ഒഴിവാക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "ഉള്ളതിൽ കൂടുതൽ വിൽക്കരുത്",
          prompt:
            "ഒരേ നിമിഷം ഒരുപാട് customers product 7 വാങ്ങുന്നു. Stock പൂജ്യത്തിന് താഴെ പോകാതെ നോക്കുന്ന വരി ഏതാണ്?",
          codeBefore: `UPDATE products
SET stock = stock - 1
WHERE id = 7
`,
          codeAfter: `

-- 1 row changed: sold
-- 0 rows changed: sold out`,
          options: [
            {
              label: "  OR stock > 0;",
              isCorrect: false,
              feedback: "OR വെച്ചാൽ stock ഉള്ള എല്ലാ products-ഉം വരും. Shop-ലെ മുഴുവൻ stock-ഉം കുറയും.",
            },
            {
              label: "  AND stock > 0;",
              isCorrect: true,
              feedback: "പരിശോധന മാറ്റത്തിന്റെ തന്നെ ഭാഗമാണ്. അതുകൊണ്ട് ഇടയിൽ ഒന്നും സംഭവിക്കില്ല.",
            },
            {
              label: "  AND stock = 1;",
              isCorrect: false,
              feedback:
                "കൃത്യം ഒന്ന് ബാക്കിയുള്ളപ്പോൾ മാത്രമേ ഇത് വിൽക്കൂ. 20 എണ്ണം ഉണ്ടെങ്കിൽ ആർക്കും വാങ്ങാൻ കഴിയില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "PDF മാറ്റാൻ ഒരുപാട് RAM വേണം. Server-ന് ഒരേസമയം 5 എണ്ണം പറ്റും, 50 പറ്റില്ല.",
            choices: ["Mutex", "Semaphore", "No protection needed"],
            answer: "Semaphore",
            why: "പലതിന് ഒരുമിച്ച് ഓടാം, പക്ഷേ പരിധി വേണം. 5 permits കൊടുക്കുക.",
          },
          {
            scenario: "രണ്ട് threads മെമ്മറിയിലെ ഒരേ bank balance മാറ്റുന്നു.",
            choices: ["Mutex", "Semaphore with 5 permits", "No protection needed"],
            answer: "Mutex",
            why: "Balance തെറ്റാൻ പാടില്ല, അതുകൊണ്ട് ഒരു സമയം ഒരാൾ മാത്രം മാറ്റണം.",
          },
          {
            scenario: "പത്ത് threads രാജ്യങ്ങളുടെ ഒരേ പട്ടിക വായിക്കുന്നു. ആരും അത് മാറ്റുന്നില്ല.",
            choices: ["Mutex", "Semaphore", "No protection needed"],
            answer: "No protection needed",
            why: "Race വരാൻ ഒരാളെങ്കിലും ഡാറ്റ മാറ്റണം. വായന മാത്രം സുരക്ഷിതമാണ്.",
          },
          {
            scenario:
              "ആപ്പ് അനങ്ങുന്നില്ല. CPU 0%. Thread 1 thread 2-ന്റെ lock കാത്തിരിക്കുന്നു, thread 2 thread 1-ന്റേതും.",
            choices: ["Race condition", "Deadlock", "Memory leak"],
            answer: "Deadlock",
            why: "വട്ടത്തിൽ പരസ്പരം കാത്തിരിക്കുന്നു, അതുകൊണ്ട് രണ്ടിനും തുടരാൻ കഴിയില്ല.",
          },
          {
            scenario: "Username ഒഴിവാണെന്ന് നോക്കിയശേഷം കോഡ് user-നെ ഉണ്ടാക്കുന്നു. ചില പേരുകൾ ഇപ്പോൾ രണ്ടുണ്ട്.",
            choices: [
              "A UNIQUE constraint in the database",
              "A faster server",
              "A mutex in each server's memory",
            ],
            answer: "A UNIQUE constraint in the database",
            why: "രണ്ട് requests-നും പേര് ഒഴിവാണെന്ന് കാണാം. രണ്ടാമത്തേത് നിരസിക്കാൻ കഴിയുന്ന പൊതുവായ സ്ഥലം database ആണ്.",
          },
          {
            scenario:
              "ഒരു function ആദ്യം users, പിന്നെ orders lock ചെയ്യുന്നു. മറ്റൊന്ന് orders, പിന്നെ users. ചിലപ്പോൾ രണ്ടും നിന്നുപോകുന്നു.",
            choices: [
              "Add more threads",
              "Use the same lock order in both",
              "Remove all the locks",
            ],
            answer: "Use the same lock order in both",
            why: "രണ്ടും ആദ്യം users എടുത്താൽ രണ്ടാമത്തേത് ഒന്നും പിടിക്കാതെ കാത്തിരിക്കും. വട്ടം ഉണ്ടാകില്ല.",
          },
        ],
        quiz: {
          question: "ആപ്പ് 3 servers-ൽ ഓടുന്നു. Node.js കോഡിലെ mutex കൊണ്ട് stock സംരക്ഷിക്കുന്നു. അത് മതിയോ?",
          options: [
            {
              label: "മതി, mutex എപ്പോഴും ഒരാളെ മാത്രമേ കയറ്റൂ",
              isCorrect: false,
              feedback: "ഒരു process-നുള്ളിൽ മാത്രം. മൂന്ന് servers-ന് വേറെ വേറെ മൂന്ന് mutex ഉണ്ട്.",
            },
            {
              label: "പോരാ, ഓരോ server-നും സ്വന്തം mutex ആണ്",
              isCorrect: true,
              feedback: "ശരി. മൂന്നും പങ്കിടുന്ന ഒരിടത്താണ് സംരക്ഷണം വേണ്ടത്, സാധാരണ database-ൽ.",
            },
            {
              label: "മതി, കാരണം JavaScript-ന് ഒരു thread മാത്രം",
              isCorrect: false,
              feedback:
                "അത് ഒരു process-ന് ഒരു main thread എന്നാണ്. മൂന്ന് servers മൂന്ന് processes ആണ്, അവ ശരിക്കും ഒരേ നിമിഷം ഓടും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Sharing safely, in 62 seconds",
    goal: "Watch a like get lost, fix it with a lock, then see how locks can get stuck and what to do with two servers.",
    durationSeconds: 62,
    steps: [
      {
        sceneId: "concurrency-race-clash",
        label: "1 · Race",
        badge: "How can a like get lost?",
        caption:
          "Follow the numbers from 1 to 4. Both threads read 5 before either one writes. Both write 6, so one like is lost.",
        mlCaption:
          "1 മുതൽ 4 വരെ നോക്കുക. ആരും എഴുതും മുൻപ് രണ്ട് threads-ഉം 5 വായിച്ചു. രണ്ടും 6 എഴുതി. ഒരു like നഷ്ടപ്പെട്ടു.",
        durationMs: 11000,
        predict: {
          prompt: "What would stop this from happening?",
          options: [
            {
              label: "A faster CPU",
              isCorrect: false,
              feedback: "The gap would be shorter, but it would still be there.",
            },
            {
              label: "Let them take turns",
              isCorrect: true,
              feedback: "If thread 2 reads only after thread 1 has written, nothing gets lost.",
            },
          ],
        },
      },
      {
        sceneId: "concurrency-mutex-fix",
        label: "2 · Mutex",
        badge: "How does a lock fix it?",
        caption:
          "There is one key. Thread 1 goes in and changes 5 to 6. Only then can thread 2 go in, and it reads 6. The result is 7.",
        mlCaption:
          "ഒരു താക്കോൽ മാത്രം. Thread 1 അകത്ത് കയറി 5-നെ 6 ആക്കുന്നു. അതിനുശേഷം മാത്രം thread 2 കയറി 6 വായിക്കുന്നു. ഫലം 7.",
        durationMs: 10000,
      },
      {
        sceneId: "concurrency-semaphore",
        label: "3 · Semaphore",
        badge: "What if several may enter?",
        caption:
          "A semaphore has a fixed number of permits, here 3. When request 1 is done, it gives its permit back, and request 4 can start.",
        mlCaption:
          "Semaphore-ൽ നിശ്ചിത എണ്ണം permits ഉണ്ട്, ഇവിടെ 3. Request 1 കഴിഞ്ഞാൽ permit തിരികെ കൊടുക്കും, അപ്പോൾ request 4 തുടങ്ങും.",
        durationMs: 10000,
      },
      {
        sceneId: "concurrency-deadlock-freeze",
        label: "4 · Deadlock",
        badge: "How do two locks get stuck?",
        caption:
          "Transfer 1 holds A and wants B. Transfer 2 holds B and wants A. Each waits for the other, and nothing moves again.",
        mlCaption:
          "Transfer 1 A പിടിച്ചുവെച്ച് B കാത്തിരിക്കുന്നു. Transfer 2 B പിടിച്ചുവെച്ച് A കാത്തിരിക്കുന്നു. രണ്ടും പരസ്പരം കാത്തിരിക്കുന്നു, ഒന്നും അനങ്ങില്ല.",
        durationMs: 10000,
        predict: {
          prompt: "Which rule makes this impossible?",
          options: [
            {
              label: "Everyone takes A first, then B",
              isCorrect: true,
              feedback: "Then the second one waits at A with empty hands, so there is no circle.",
            },
            {
              label: "Everyone works faster",
              isCorrect: false,
              feedback: "It would happen less often, but it could still happen.",
            },
          ],
        },
      },
      {
        sceneId: "concurrency-lock-order-fix",
        label: "5 · Same order",
        badge: "How do you prevent it?",
        caption:
          "Everyone takes A first. Transfer 2 waits with empty hands, so transfer 1 can finish. Then transfer 2 gets its turn.",
        mlCaption:
          "എല്ലാവരും ആദ്യം A എടുക്കുന്നു. Transfer 2 ഒന്നും പിടിക്കാതെ കാത്തിരിക്കുന്നു, അതുകൊണ്ട് transfer 1 തീരും. പിന്നെ transfer 2-ന്റെ ഊഴം.",
        durationMs: 9000,
      },
      {
        sceneId: "concurrency-two-servers",
        label: "6 · Two servers",
        badge: "What if you have two servers?",
        caption:
          "A lock in one server's memory cannot stop the other server. So the shared database checks and changes in one step. Only one buyer wins.",
        mlCaption:
          "ഒരു server-ന്റെ മെമ്മറിയിലെ lock-ന് മറ്റേ server-നെ തടയാൻ കഴിയില്ല. അതുകൊണ്ട് പൊതുവായ database ഒരൊറ്റ പടിയിൽ പരിശോധിച്ച് മാറ്റുന്നു. ഒരാൾക്ക് മാത്രം കിട്ടും.",
        durationMs: 12000,
      },
    ],
  },
};
