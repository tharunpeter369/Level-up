import type { StudyCard } from "@skillforge/shared";

export const FILE_SYSTEMS_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "file-systems-page-cache-system-calls",
  title: "File systems, page cache & syscalls",
  category: "Type: How data gets to the SSD and back",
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
    "Your app cannot touch the SSD itself. It asks the operating system (OS) with a system call. The OS keeps recently used file data in spare RAM, called the page cache, so files feel fast. But this also means that data you just saved may not be on the SSD yet.",
  analogy:
    "In our restaurant building, no chef may enter the back warehouse. The building manager has the only key.\n\nYou go to the manager's window and ask for a box. That is a system call. The manager brings it, and keeps a copy near the window, because someone may ask again soon. That is the page cache.\n\nWhen you give something back, the manager puts it near the window and says: OK. It goes into the warehouse later. If the building burns down before that, it is gone. For something important, you say: please put it in the warehouse now, I will wait. That is fsync.",
  whenToUse:
    "Think about this when your app saves something people must not lose, handles big files, or writes very often.\n\nFor payments, orders and users, use a real database. It already does the difficult part for you.\n\nFor files that users upload, use object storage such as Amazon S3, not the disk of your server.",
  complexityOrCost:
    "Reading from the page cache: as fast as copying RAM.\n\nReading from the SSD: about 0.1 ms.\n\nfsync: often one to several ms, because it really waits for the SSD.",
  commonTrap:
    "Thinking that saved means safe.\n\nWhen write() says OK, the data may be only in RAM. A power cut in the next seconds can erase it.",
  guide: {
    whatIsIt:
      "An SSD stores nothing but a very long row of small blocks. It does not know what a file or a folder is. The file system is the part of the OS that adds this order: names, folders, sizes and permissions.\n\nYour app may not use the SSD directly. The CPU has two modes for this. Your app runs in user mode, where touching the hardware is forbidden. The central part of the OS, called the kernel, runs in kernel mode, where it is allowed.\n\nA system call is the door between the two. Your app says: please read notes.txt. The kernel checks if you are allowed, gets the data and gives it to you.\n\nAn SSD is much slower than RAM. So the kernel uses spare RAM to keep copies of file data. This is the page cache.",
    whyItMatters:
      "Why a door at all? Safety. Without it, any app could read another user's files or destroy the whole disk.\n\nWhy the page cache? Speed. Apps read the same files again and again. The second time, the data is already in RAM.\n\nWhy must you know this? Because speed has a price. The OS says OK before the data is really on the SSD. Most of the time that is fine. For a payment, it is not.\n\nYou will also meet it in daily work: uploads that disappear, a disk that is full, a server that is slow just after a restart, and a script that is slow for no clear reason.",
    analogyTable: {
      columns: ["In the restaurant", "In the computer", "What it does"],
      rows: [
        ["Back warehouse", "SSD", "Keeps things, even with the power off"],
        ["Building manager with the key", "OS kernel", "The only one who may enter the warehouse"],
        ["Asking at the manager's window", "System call", "Your app asks the OS to do something"],
        [
          "Copies kept near the window",
          "Page cache",
          "File data in spare RAM, ready for the next one who asks",
        ],
        [
          "A box near the window that must still go to the warehouse",
          "Dirty page",
          "Changed data that is only in RAM",
        ],
        [
          '"Put it in the warehouse now, I will wait"',
          "fsync",
          "Waits until the data is really on the SSD",
        ],
        ["Label card of a box", "Inode", "Size, owner, dates, and where the content is"],
        [
          "Ticket number for the box you opened",
          "File descriptor",
          "A small number for an open file",
        ],
      ],
    },
    sections: [
      {
        heading: "File systems: what is a file, really?",
        body: "What we call a file has three parts. They are stored in different places, and that explains many strange things.\n\nThe name is not inside the file. It is in the folder. A folder is just a list: this name belongs to label card number 5817.",
        code: {
          language: "js",
          title: "label.mjs: look at the label card of a file",
          code: `import { stat } from "node:fs/promises";

const info = await stat("notes.txt");
console.log(info.size); // how many bytes
console.log(info.mtime); // when the content was last changed
console.log(info.ino); // the number of the label card (inode)

// The name is not here. It is stored in the folder.`,
        },
        table: {
          columns: ["Part", "What is in it", "Where it is"],
          rows: [
            ["Name", "notes.txt, and the number of its label card", "In the folder"],
            [
              "Label card (inode)",
              "Size, owner, permissions, dates, and where the blocks are",
              "In the file system's own area",
            ],
            ["Content", "The bytes themselves, in blocks of often 4 KB", "Anywhere on the SSD"],
          ],
        },
        points: [
          "Renaming is quick, even for a 50 GB file: only the list in the folder changes. This is true as long as the file stays on the same disk.",
          "Deleting removes the name: the content is freed only when no program has the file open any more.",
          "The file system also protects its own order. After a power cut, it repairs its lists. It does not promise that your last data is there.",
        ],
      },
      {
        heading: "System calls: asking the OS",
        body: "You use system calls all day without seeing them. When you write readFile in Node.js, Node makes several of them for you: open, read and close.\n\nIt is not only about files. Anything outside your own memory needs the OS.",
        table: {
          columns: ["What you want", "The system call", "In Node.js"],
          rows: [
            [
              "Open a file",
              "open: gives you a number, the file descriptor",
              "open() from node:fs/promises",
            ],
            ["Read or write it", "read, write", "readFile, writeFile, streams"],
            ["Make sure it is on the SSD", "fsync", "file.sync()"],
            ["Talk over the network", "socket, send, recv", "fetch, http"],
            ["Start another program", "fork, exec", "spawn() from node:child_process"],
          ],
        },
        numbered: true,
        points: [
          "Your app puts the request in place: read from file number 11.",
          "The CPU switches from user mode to kernel mode.",
          "The kernel checks: is this allowed? If not, you get an error such as EACCES (permission denied).",
          "The kernel does the work and copies the bytes into your app's memory.",
          "The CPU switches back, and your code continues.",
        ],
      },
      {
        heading: "Page cache: why the second time is faster",
        body: "The first time you open a file, the kernel must get it from the SSD. It keeps a copy in RAM that nobody else needs at the moment. The next read, even from another program, comes from that copy.\n\nThis happens by itself. You turn nothing on. When an app needs more memory, the kernel gives up some of these copies.",
        table: {
          columns: ["Situation", "Where the data comes from", "How it feels"],
          rows: [
            ["First read after a restart (cold cache)", "The SSD", "Slower"],
            ["Read again a little later (warm cache)", "The page cache in RAM", "Very fast"],
            [
              "The files are larger than the free RAM",
              "A mix of both",
              "Sometimes fast, sometimes slow",
            ],
          ],
        },
        points: [
          "On Linux, look at free -h. The column buff/cache is mostly the page cache. A server with almost no free RAM can be perfectly healthy. Look at the column available instead.",
          "Be careful when you measure: your second test run is often faster only because the file is now in RAM.",
        ],
      },
      {
        heading: "Writing: OK does not mean safe",
        body: "When you write to a file, the kernel copies your data into the page cache and says OK. That part of the cache is now dirty: it is newer than the SSD. Later, the kernel writes it down in the background. On Linux, this often happens within about 30 seconds.\n\nIf only your app crashes, nothing is lost, because the kernel still has the data. If the power fails or the whole machine crashes, it is gone.\n\nWith fsync you say: come back only when it is on the SSD.",
        code: {
          language: "js",
          title: "safe-write.mjs",
          code: `import { open } from "node:fs/promises";

const file = await open("payments.log", "a");
try {
  await file.write("paid 500\\n"); // now in RAM (page cache)
  await file.sync(); // fsync: now on the SSD
} finally {
  await file.close();
}
console.log("OK, your payment is saved"); // only now is this true`,
        },
        table: {
          columns: ["Our test on a Mac", "Time for 200 lines", "After a power cut"],
          rows: [
            ["write() only", "About 1 ms", "The last lines can be lost"],
            ["write() and fsync for every line", "About 650 ms", "Every confirmed line is there"],
          ],
        },
        points: [
          "So use fsync only where it matters. For a normal log file, losing the last second is usually fine.",
          "Databases do this for you: Postgres waits for the SSD before it tells you that a transaction is committed.",
        ],
      },
      {
        heading: "Replace a file without breaking it",
        body: "Your app writes a new settings.json over the old one, and it crashes in the middle. Now the file is half old, half empty, and the app does not start any more.\n\nThe trick is to write a new file next to it and then rename it. A rename on the same disk is one step. Anyone who opens the file gets the complete old version or the complete new one, never a mix.\n\nGive every new file its own name. If two users save at the same moment and share one temporary file, they write over each other and the result is broken. With two names, both files are complete, and the last save wins. After a crash, an old .tmp file can stay behind. You can delete it.",
        code: {
          language: "js",
          title: "save-safely.mjs",
          code: `import { randomUUID } from "node:crypto";
import { open, rename } from "node:fs/promises";

export async function saveSafely(path, text) {
  // A new file in the same folder. Its own name, so two saves never share it
  const temp = path + "." + randomUUID() + ".tmp";
  const file = await open(temp, "w");
  try {
    await file.writeFile(text);
    await file.sync(); // the new content is complete and on the SSD
  } finally {
    await file.close();
  }
  await rename(temp, path); // swap: old version out, new version in
}

await saveSafely("settings.json", '{"theme":"dark"}');`,
        },
      },
      {
        heading: "Few big trips are better than many small ones",
        body: "Every system call is a trip through the door. One trip is very short, but 100,000 of them are not.\n\nThis test writes the same text twice. The first way took about 285 ms on our Mac, the second less than 1 ms.",
        code: {
          language: "js",
          title: "trips.mjs",
          code: `import { closeSync, openSync, writeFileSync, writeSync } from "node:fs";
const line = "hello world\\n";

console.time("100,000 small writes");
const file = openSync("small.txt", "w");
for (let i = 0; i < 100_000; i++) writeSync(file, line); // one trip each
closeSync(file);
console.timeEnd("100,000 small writes");

console.time("1 big write");
writeFileSync("big.txt", line.repeat(100_000)); // one trip for everything
console.timeEnd("1 big write");`,
        },
        points: [
          "But do not make one piece too big. We read a 300 MB file in one go, and Node used about 340 MB of RAM. With a stream, it used about 80 MB.",
          "A stream is the middle way: pieces of 64 KB or so. Few trips and little RAM.",
          "The same idea works with a database: one INSERT with 1,000 rows is much faster than 1,000 INSERTs with one row.",
        ],
      },
      {
        heading: "Where should my app keep its files?",
        body: "When you build a product, this is the most common question about files. The disk of your server is usually the wrong answer.\n\nMost hosting platforms run your app in a container. With each deploy you get a new container with a fresh disk, unless you have added a permanent one. And with two servers, a file on server 1 does not exist on server 2.",
        table: {
          columns: ["What you have", "Where to keep it", "Why"],
          rows: [
            [
              "Photos, PDFs, videos from users",
              "Object storage, such as Amazon S3",
              "Survives deploys, and every server can reach it",
            ],
            [
              "Orders, payments, users",
              "A database, such as Postgres",
              "Handles fsync, crashes and many users at once",
            ],
            [
              "Data you can calculate again",
              "A cache, such as Redis",
              "Fast, and losing it is no disaster",
            ],
            [
              "A file you need for one minute",
              "The temp folder of the server",
              "Simple. Delete it when you are done",
            ],
            [
              "Log messages",
              "Print them. The platform collects them",
              "A log file on the disk can grow until the disk is full",
            ],
          ],
        },
      },
    ],
    thinkFirst: [
      {
        question:
          "Would it be a real problem if the last second of data disappeared in a power cut?",
        ifYes:
          "Use a database. If you really must write a file yourself, call fsync before you say OK.",
        ifNo: "A normal write is enough, and it is much faster.",
      },
      {
        question:
          "Must the file still be there after the next deploy, or be visible to all servers?",
        ifYes: "Put it in object storage, not on the disk of the server.",
        ifNo: "The temp folder is fine. Delete the file when you are done.",
      },
      {
        question: "Could the file be larger than about 50 MB?",
        ifYes: "Use a stream, so that only a small piece is in RAM at any moment.",
        ifNo: "readFile and writeFile are simple and good.",
      },
    ],
    howItWorks: [
      "Your app wants to read notes.txt. Node.js makes the system calls open and read.",
      "The CPU switches to kernel mode. The kernel checks your permission and finds the file's label card.",
      "Is the data in the page cache? Then you get it at once. If not, the kernel brings it from the SSD and keeps a copy.",
      "Your app changes the text and writes it. The kernel puts it in the page cache, marks it dirty and says OK.",
      "A little later, the kernel writes the dirty pages to the SSD in the background.",
      "If your app calls fsync, it waits until the SSD confirms. Only then is the data safe from a power cut.",
    ],
    wordsToKnow: [
      {
        term: "File system",
        plain: "The part of the OS that turns blocks on the SSD into files and folders.",
      },
      { term: "Kernel", plain: "The central part of the OS. Only it may touch the hardware." },
      { term: "System call", plain: "A request from your app to the kernel. Short form: syscall." },
      {
        term: "User mode",
        plain: "The CPU mode for normal apps. Touching the hardware is forbidden.",
      },
      { term: "Kernel mode", plain: "The CPU mode for the kernel. Everything is allowed." },
      { term: "Page cache", plain: "Copies of file data in spare RAM." },
      { term: "Dirty page", plain: "Changed data that is in RAM but not on the SSD yet." },
      { term: "fsync()", plain: "The call that waits until your data is really on the SSD." },
      {
        term: "Inode",
        plain: "The label card of a file: size, owner, dates and where its content is.",
      },
      { term: "File descriptor", plain: "The number your app gets for an open file." },
    ],
    realWork: [
      {
        situation: "Users' profile photos disappear after every deploy",
        notice: "It works for days. Then you publish a new version, and all pictures are broken.",
        think:
          "Where did I save them? On the disk of the container, and the new version got a new container.",
        act: "Upload them to object storage such as S3, and save only the link in your database.",
      },
      {
        situation: "At 3 at night everything stops: no space left on device",
        notice: "The error is ENOSPC. The app cannot save anything, and the database stops too.",
        think:
          "What grows quietly every day? Very often it is log files, old backups or temp files.",
        act: "Run df -h to see how full each disk is, then du -sh * to see which folder is big. Limit the logs, delete old files automatically, and set an alert at 80% full.",
      },
      {
        situation: "You deleted a 40 GB log file, but the disk is still full",
        notice: "The file is gone from the folder, but df -h shows no change.",
        think: "Deleting only removed the name. Some program still has the file open.",
        act: "Restart that program, or tell it to open a new log file. The space comes back at once.",
      },
      {
        situation: "The app is slow for ten minutes after each restart of the database server",
        notice: "The same queries that take 5 ms now take 200 ms. Later they are fast again.",
        think: "The caches in RAM are empty, so everything comes from the SSD.",
        act: "Restart at a quiet time. Bring the traffic back step by step, or run the most important queries once before users arrive.",
      },
      {
        situation: "Your import of one million rows takes an hour",
        notice: "The CPU is not busy and the SSD is not full. It is just slow.",
        think:
          "I save after every single row. Each save is a trip, and in a database each one also waits for the SSD.",
        act: "Send 1,000 rows at once, in one transaction. An hour often becomes a minute.",
      },
      {
        situation: "You think about keeping orders in a JSON file, because it is simple",
        notice: "It works well while you are the only user.",
        think:
          "What if two orders arrive at the same moment? What if the server crashes in the middle of a save?",
        act: "Use a database from the first day. SQLite is also just one file, but it handles both problems.",
      },
    ],
    realWorldUse:
      "Postgres: before it confirms a commit, it writes a short note about the change to a log called the WAL and calls fsync. The big table files are updated later. After a crash, it reads the log and repairs the tables.\n\nKafka: it writes messages to files and lets the page cache do the work. Readers who are up to date get the data directly from RAM.\n\nNginx: for a static file, it can use a system call named sendfile. The kernel sends the file from the page cache to the network, without copying it through the app.\n\nYour editor: many editors save the way you saw above. They write a new file first and then give it the old name, so a crash cannot destroy your work.",
    edgeCases: [
      "Works on my Mac, fails on the server: you import ./Button but the file is named button.js. A Mac usually treats both names as the same. Linux does not. Fix: write the names exactly alike, and run the build on Linux before you deploy.",
      "Forgotten close: you open files and never close them. After a few thousand, the app gets EMFILE, too many open files. Fix: close in a finally block, or use readFile, which closes the file for you.",
      "A file name from a user: someone asks for ../../secret.env and gets a file outside your folder. Fix: do not use names from users as paths. Create your own random name and keep the original one in the database.",
      "Reading a file that is still being written: another program opens it too early and sees only half. Fix: write to a temp name and rename it when it is complete.",
      "Rename to another disk: rename() fails with EXDEV if the temp folder is on a different disk. Fix: put the temp file in the same folder as the final file.",
    ],
    seniorEdgeCases: [
      "fsync for the folder too: a new name is stored in the folder, not in the file. To be fully safe on Linux after creating or renaming a file, databases also call fsync on the folder.",
      "Two caches: Postgres has its own cache in RAM, and below it is the page cache. The same data can be in both. Some databases go around the page cache with a mode called direct I/O (O_DIRECT) and manage everything themselves.",
      "One fsync for many users: waiting for the SSD once for each transaction would be slow. So databases collect transactions that arrive at the same time and use one fsync for all of them. This is called group commit.",
      "No inodes left: the disk has free space, but you still get no space left on device. Many file systems have a fixed number of label cards, and millions of tiny files used them all. Check it with df -i.",
      "When fsync fails: the kernel may forget which data was not saved. Trying again can then look successful although data is missing. Careful databases stop and recover from their log instead.",
      "mmap: a program can ask the kernel to make a file appear as part of its memory. Reading it then looks like reading a variable, and page faults bring in the data. It is practical, but the program can no longer see when it is waiting for the SSD.",
    ],
    codeExample: {
      language: "js",
      title: "compress.mjs: handle a file of any size with little RAM",
      code: `import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

// Read a piece, compress it, write it, then take the next piece.
// Only a few pieces are in RAM at any moment, even with a 50 GB file.
await pipeline(
  createReadStream("orders.csv"),
  createGzip(),
  createWriteStream("orders.csv.gz"),
);

// pipeline also closes all the files if something goes wrong,
// and it slows down the reading if the writing cannot keep up.
console.log("done");`,
    },
    fadedCode: {
      title: "Make sure the payment is really saved",
      prompt:
        "The user may see OK only when a power cut can no longer erase the payment. Which line is missing?",
      codeBefore: `const file = await open("payments.log", "a");
await file.write("paid 500\\n");
`,
      codeAfter: `
await file.close();
reply("OK, your payment is saved");`,
      options: [
        {
          label: "await file.stat();",
          isCorrect: false,
          feedback: "stat only reads the label card, such as the size. It saves nothing.",
        },
        {
          label: "await file.sync();",
          isCorrect: true,
          feedback: "sync() calls fsync. Your code continues only when the data is on the SSD.",
        },
        {
          label: "await sleep(100);",
          isCorrect: false,
          feedback: "Waiting is only a guess. The OS may write the data much later than that.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "The same report opens in 900 ms the first time and in 40 ms the second time. Nobody changed the code.",
        choices: ["Page cache", "fsync", "Garbage collector"],
        answer: "Page cache",
        why: "The first read brought the file into RAM. The second one did not need the SSD.",
      },
      {
        scenario:
          "The app said saved. The power failed 3 seconds later, and the last entries are missing.",
        choices: ["The file had no inode", "fsync was not called", "The page cache was empty"],
        answer: "fsync was not called",
        why: "The entries were only in RAM. Only fsync waits until they are on the SSD.",
      },
      {
        scenario: "Users upload invoices. You have 3 servers and deploy every day.",
        choices: ["Object storage such as S3", "The disk of each server", "A global Map in memory"],
        answer: "Object storage such as S3",
        why: "The files survive each deploy, and all three servers can reach them.",
      },
      {
        scenario:
          "A script writes 5 million short lines, each with its own write call. It is far too slow.",
        choices: [
          "Buy a larger SSD",
          "Call fsync more often",
          "Collect lines and write bigger pieces",
        ],
        answer: "Collect lines and write bigger pieces",
        why: "Each call is a trip into the kernel. Fewer and bigger trips save most of the time.",
      },
      {
        scenario: "A crash during saving leaves a settings file that is half written.",
        choices: ["Write a temp file, then rename it", "Save it twice", "Make the file smaller"],
        answer: "Write a temp file, then rename it",
        why: "The rename puts the complete new file in place in one step. There is never a half version.",
      },
      {
        scenario:
          "A Linux server shows only 200 MB of free RAM, but 6 GB in buff/cache. Everything is fast.",
        choices: ["A memory leak", "Healthy. Do nothing", "Restart it now"],
        answer: "Healthy. Do nothing",
        why: "The kernel uses spare RAM for file copies and gives it back when an app needs it.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is a system call, and why do we need it?",
        "What is the page cache?",
        "write() returned successfully. Is the data safe?",
        "How do databases make sure that a commit survives a power cut?",
        "How do you replace a file safely while others are reading it?",
        "You deleted a big file, but the disk is still full. Why?",
      ],
      qa: [
        {
          question: "What is a system call? What happens during one?",
          sampleAnswer:
            "It is how a program asks the kernel for something it may not do itself, such as reading a file or sending data over the network.\n\nThe CPU switches from user mode to kernel mode, the kernel checks the permission, does the work and switches back. One call is quick, but millions of tiny ones add up. That is why we read and write in larger pieces.",
        },
        {
          question: "What is the page cache, and what is the risk?",
          sampleAnswer:
            "The kernel keeps copies of file data in spare RAM. Repeated reads are fast because they do not need the SSD. Writes are fast too, because the kernel only copies the data into the cache and says OK.\n\nThe risk is a power cut before the data reaches the SSD. If I cannot accept that, I call fsync and wait for it. The price is speed: in my test, 200 writes took about 1 ms without it and 650 ms with it.",
        },
        {
          question: "How does a database keep your data safe when the power fails?",
          sampleAnswer:
            "It uses a write-ahead log. Before it confirms a commit, it adds a short record of the change to the log and calls fsync. The tables themselves can be updated later.\n\nAfter a crash, it reads the log again and repeats what is missing. This is fast because it only adds to the end of one file, and one fsync can cover several transactions.",
        },
        {
          question: "Where would you store files that users upload, and why?",
          sampleAnswer:
            "In object storage such as S3, with the link and the owner in the database. The disk of the server is a bad place, because a container often gets a fresh disk with each deploy, and a second server cannot see the files of the first.\n\nI would stream the upload instead of loading it into RAM, set a maximum size and create my own file name. That also avoids problems with dangerous names from users.",
        },
      ],
    },
    quiz: {
      question:
        "Your app calls write() and gets OK. Then only your app crashes. The computer keeps running. Is the data lost?",
      options: [
        {
          label: "Yes, everything in RAM belongs to the app",
          isCorrect: false,
          feedback:
            "The page cache belongs to the kernel, not to your app. It stays when the app is gone.",
        },
        {
          label: "No, the kernel still has it and will write it to the SSD",
          isCorrect: true,
          feedback:
            "Right. The danger is a power cut or a crash of the whole machine, not a crash of your app.",
        },
        {
          label: "Only if the file is larger than 4 KB",
          isCorrect: false,
          feedback:
            "The size does not matter. What matters is whether the kernel is still running.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഡാറ്റ SSD-യിലേക്കും തിരിച്ചും പോകുന്നത് എങ്ങനെ",
        oneLiner:
          "നിങ്ങളുടെ ആപ്പിന് SSD നേരിട്ട് തൊടാൻ കഴിയില്ല. System call വഴി OS-നോട് ചോദിക്കണം. അടുത്തിടെ ഉപയോഗിച്ച ഫയൽ ഡാറ്റ OS ഒഴിവുള്ള RAM-ൽ വെക്കും, അതാണ് page cache. അതുകൊണ്ട് ഫയലുകൾ വേഗം കിട്ടും. പക്ഷേ ഇപ്പോൾ save ചെയ്തത് SSD-യിൽ എത്തിയിട്ടുണ്ടാകണമെന്നില്ല.",
        whatIsIt:
          "SSD-യിൽ ഉള്ളത് ചെറിയ blocks-ന്റെ നീണ്ട ഒരു നിര മാത്രമാണ്. ഫയൽ എന്താണെന്നോ folder എന്താണെന്നോ അതിന് അറിയില്ല. പേരുകൾ, folders, വലുപ്പം, അനുവാദങ്ങൾ എന്നീ ചിട്ട കൊണ്ടുവരുന്ന OS-ന്റെ ഭാഗമാണ് file system.\n\nആപ്പിന് SSD നേരിട്ട് ഉപയോഗിക്കാൻ അനുവാദമില്ല. ഇതിനായി CPU-വിന് രണ്ട് modes ഉണ്ട്. നിങ്ങളുടെ ആപ്പ് user mode-ലാണ്, അവിടെ hardware തൊടാൻ പാടില്ല. OS-ന്റെ ഉൾഭാഗമായ kernel ഓടുന്നത് kernel mode-ലാണ്, അവിടെ അനുവാദമുണ്ട്.\n\nഇവയ്ക്കിടയിലെ വാതിലാണ് system call. ആപ്പ് പറയും: ദയവായി notes.txt വായിക്കൂ. Kernel അനുവാദം നോക്കി, ഡാറ്റ എടുത്ത് തരും.\n\nSSD RAM-നേക്കാൾ വളരെ പതുക്കെയാണ്. അതുകൊണ്ട് ഫയൽ ഡാറ്റയുടെ പകർപ്പുകൾ വെക്കാൻ kernel ഒഴിവുള്ള RAM ഉപയോഗിക്കും. ഇതാണ് page cache.",
        whyItMatters:
          "എന്തിനാണ് ഒരു വാതിൽ? സുരക്ഷയ്ക്ക്. അതില്ലെങ്കിൽ ഏത് ആപ്പിനും മറ്റൊരാളുടെ ഫയലുകൾ വായിക്കാം, disk മുഴുവൻ നശിപ്പിക്കാം.\n\nഎന്തിനാണ് page cache? വേഗത്തിന്. ആപ്പുകൾ ഒരേ ഫയലുകൾ വീണ്ടും വീണ്ടും വായിക്കും. രണ്ടാം തവണ ഡാറ്റ RAM-ൽ തന്നെയുണ്ട്.\n\nഇത് നിങ്ങൾ അറിയേണ്ടത് എന്തുകൊണ്ട്? വേഗത്തിന് ഒരു വിലയുണ്ട്. ഡാറ്റ ശരിക്കും SSD-യിൽ എത്തും മുൻപ് OS OK പറയും. മിക്കപ്പോഴും അത് മതി. ഒരു payment-ന് അത് പോരാ.\n\nദിവസേനയുള്ള ജോലിയിലും ഇത് കാണാം: കാണാതാകുന്ന uploads, നിറഞ്ഞ disk, restart കഴിഞ്ഞ ഉടനെ പതുക്കെയായ server, കാരണം അറിയാതെ പതുക്കെ ഓടുന്ന script.",
        analogy:
          "നമ്മുടെ റെസ്റ്റോറന്റ് കെട്ടിടത്തിൽ ഒരു ഷെഫിനും പുറകിലെ ഗോഡൗണിൽ കയറാൻ അനുവാദമില്ല. താക്കോൽ മാനേജരുടെ കൈയിൽ മാത്രം.\n\nനിങ്ങൾ മാനേജരുടെ ജനലിൽ ചെന്ന് ഒരു പെട്ടി ചോദിക്കുന്നു. അതാണ് system call. മാനേജർ അത് കൊണ്ടുവരും, ഒരു പകർപ്പ് ജനലിനടുത്ത് വെക്കും, കാരണം വൈകാതെ ആരെങ്കിലും വീണ്ടും ചോദിച്ചേക്കാം. അതാണ് page cache.\n\nനിങ്ങൾ എന്തെങ്കിലും തിരികെ കൊടുക്കുമ്പോൾ മാനേജർ അത് ജനലിനടുത്ത് വെച്ച് OK പറയും. ഗോഡൗണിലേക്ക് പിന്നീടേ പോകൂ. അതിന് മുൻപ് തീപിടിച്ചാൽ അത് പോയി. പ്രധാനപ്പെട്ടതാണെങ്കിൽ നിങ്ങൾ പറയും: ഇപ്പോൾ തന്നെ ഗോഡൗണിൽ വെക്കൂ, ഞാൻ കാത്തിരിക്കാം. അതാണ് fsync.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "കമ്പ്യൂട്ടറിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["പുറകിലെ ഗോഡൗൺ", "SSD", "കറന്റ് പോയാലും സാധനങ്ങൾ സൂക്ഷിക്കുന്നു"],
            ["താക്കോലുള്ള മാനേജർ", "OS kernel", "ഗോഡൗണിൽ കയറാൻ കഴിയുന്ന ഒരേയൊരാൾ"],
            ["മാനേജരുടെ ജനലിൽ ചോദിക്കുന്നത്", "System call", "എന്തെങ്കിലും ചെയ്യാൻ ആപ്പ് OS-നോട് ചോദിക്കുന്നു"],
            ["ജനലിനടുത്ത് വെച്ച പകർപ്പുകൾ", "Page cache", "അടുത്തയാൾക്കായി ഒഴിവുള്ള RAM-ൽ വെച്ച ഫയൽ ഡാറ്റ"],
            [
              "ഗോഡൗണിലേക്ക് ഇനിയും പോകാനുള്ള, ജനലിനടുത്തുള്ള പെട്ടി",
              "Dirty page",
              "RAM-ൽ മാത്രമുള്ള, മാറ്റം വന്ന ഡാറ്റ",
            ],
            [
              '"ഇപ്പോൾ തന്നെ ഗോഡൗണിൽ വെക്കൂ, ഞാൻ കാത്തിരിക്കാം"',
              "fsync",
              "ഡാറ്റ ശരിക്കും SSD-യിൽ എത്തുന്നത് വരെ കാത്തിരിക്കുന്നു",
            ],
            ["പെട്ടിയുടെ ലേബൽ കാർഡ്", "Inode", "വലുപ്പം, ഉടമ, തീയതികൾ, ഉള്ളടക്കം എവിടെയെന്നത്"],
            ["നിങ്ങൾ തുറന്ന പെട്ടിയുടെ ടോക്കൺ നമ്പർ", "File descriptor", "തുറന്ന ഫയലിനുള്ള ചെറിയ നമ്പർ"],
          ],
        },
        sections: [
          {
            heading: "File systems: ശരിക്കും എന്താണ് ഒരു ഫയൽ?",
            body: "നമ്മൾ ഫയൽ എന്ന് വിളിക്കുന്നതിന് മൂന്ന് ഭാഗങ്ങളുണ്ട്. അവ വേറെ വേറെ സ്ഥലങ്ങളിലാണ്. വിചിത്രമായി തോന്നുന്ന പലതിനും കാരണം ഇതാണ്.\n\nപേര് ഫയലിനുള്ളിലല്ല, folder-ലാണ്. Folder ഒരു പട്ടിക മാത്രമാണ്: ഈ പേര് ലേബൽ കാർഡ് നമ്പർ 5817-ന്റേതാണ്.",
            code: {
              language: "js",
              title: "label.mjs: look at the label card of a file",
              code: `import { stat } from "node:fs/promises";

const info = await stat("notes.txt");
console.log(info.size); // how many bytes
console.log(info.mtime); // when the content was last changed
console.log(info.ino); // the number of the label card (inode)

// The name is not here. It is stored in the folder.`,
            },
            table: {
              columns: ["ഭാഗം", "അതിൽ എന്താണ്", "എവിടെയാണ്"],
              rows: [
                ["പേര്", "notes.txt, അതിന്റെ ലേബൽ കാർഡിന്റെ നമ്പറും", "Folder-ൽ"],
                [
                  "ലേബൽ കാർഡ് (inode)",
                  "വലുപ്പം, ഉടമ, അനുവാദങ്ങൾ, തീയതികൾ, blocks എവിടെയെന്നത്",
                  "File system-ന്റെ സ്വന്തം സ്ഥലത്ത്",
                ],
                ["ഉള്ളടക്കം", "Bytes തന്നെ, പലപ്പോഴും 4 KB വീതമുള്ള blocks-ൽ", "SSD-യിൽ എവിടെയും"],
              ],
            },
            points: [
              "പേര് മാറ്റാൻ വേഗമാണ്, 50 GB ഫയലിന് പോലും: folder-ലെ പട്ടിക മാത്രമേ മാറുന്നുള്ളൂ. ഫയൽ അതേ disk-ൽ തന്നെ നിൽക്കുമ്പോൾ മാത്രമാണ് ഇത് ശരി.",
              "Delete ചെയ്യുന്നത് പേര് നീക്കുന്നതാണ്: ഒരു പ്രോഗ്രാമും ആ ഫയൽ തുറന്നുവെച്ചിട്ടില്ലെങ്കിൽ മാത്രമേ ഉള്ളടക്കം ഒഴിവാകൂ.",
              "File system സ്വന്തം ചിട്ട സംരക്ഷിക്കും. കറന്റ് പോയശേഷം അത് പട്ടികകൾ ശരിയാക്കും. നിങ്ങളുടെ അവസാനത്തെ ഡാറ്റ ഉണ്ടാകുമെന്ന് ഉറപ്പുതരില്ല.",
            ],
          },
          {
            heading: "System calls: OS-നോട് ചോദിക്കുന്നത്",
            body: "കാണാതെ തന്നെ നിങ്ങൾ ദിവസം മുഴുവൻ system calls ഉപയോഗിക്കുന്നുണ്ട്. Node.js-ൽ readFile എഴുതുമ്പോൾ Node നിങ്ങൾക്കായി പലതും ചെയ്യും: open, read, close.\n\nഇത് ഫയലുകൾക്ക് മാത്രമല്ല. നിങ്ങളുടെ സ്വന്തം മെമ്മറിക്ക് പുറത്തുള്ള എന്തിനും OS വേണം.",
            table: {
              columns: ["നിങ്ങൾക്ക് വേണ്ടത്", "System call", "Node.js-ൽ"],
              rows: [
                ["ഫയൽ തുറക്കാൻ", "open: ഒരു നമ്പർ തരും, file descriptor", "node:fs/promises-ലെ open()"],
                ["വായിക്കാനോ എഴുതാനോ", "read, write", "readFile, writeFile, streams"],
                ["SSD-യിൽ എത്തിയെന്ന് ഉറപ്പാക്കാൻ", "fsync", "file.sync()"],
                ["Network വഴി സംസാരിക്കാൻ", "socket, send, recv", "fetch, http"],
                ["മറ്റൊരു പ്രോഗ്രാം തുടങ്ങാൻ", "fork, exec", "node:child_process-ലെ spawn()"],
              ],
            },
            numbered: true,
            points: [
              "ആപ്പ് ആവശ്യം തയ്യാറാക്കുന്നു: ഫയൽ നമ്പർ 11-ൽ നിന്ന് വായിക്കുക.",
              "CPU user mode-ൽ നിന്ന് kernel mode-ലേക്ക് മാറുന്നു.",
              "Kernel നോക്കുന്നു: ഇതിന് അനുവാദമുണ്ടോ? ഇല്ലെങ്കിൽ EACCES (permission denied) പോലുള്ള error കിട്ടും.",
              "Kernel ജോലി ചെയ്ത് bytes ആപ്പിന്റെ മെമ്മറിയിലേക്ക് പകർത്തുന്നു.",
              "CPU തിരികെ മാറുന്നു, നിങ്ങളുടെ കോഡ് തുടരുന്നു.",
            ],
          },
          {
            heading: "Page cache: രണ്ടാം തവണ വേഗം കൂടുന്നത് എന്തുകൊണ്ട്",
            body: "ആദ്യമായി ഒരു ഫയൽ തുറക്കുമ്പോൾ kernel അത് SSD-യിൽ നിന്ന് എടുക്കണം. ഇപ്പോൾ മറ്റാർക്കും വേണ്ടാത്ത RAM-ൽ ഒരു പകർപ്പ് വെക്കും. അടുത്ത വായന, മറ്റൊരു പ്രോഗ്രാമിന്റേതായാലും, ആ പകർപ്പിൽ നിന്നാണ്.\n\nഇത് തനിയെ നടക്കും. നിങ്ങൾ ഒന്നും ഓണാക്കേണ്ട. ആപ്പുകൾക്ക് കൂടുതൽ മെമ്മറി വേണ്ടിവന്നാൽ kernel ഈ പകർപ്പുകളിൽ ചിലത് ഒഴിവാക്കും.",
            table: {
              columns: ["സാഹചര്യം", "ഡാറ്റ എവിടെനിന്ന്", "എങ്ങനെ തോന്നും"],
              rows: [
                ["Restart കഴിഞ്ഞുള്ള ആദ്യ വായന (cold cache)", "SSD", "പതുക്കെ"],
                ["അല്പം കഴിഞ്ഞ് വീണ്ടും വായിക്കുന്നത് (warm cache)", "RAM-ലെ page cache", "വളരെ വേഗം"],
                ["ഒഴിവുള്ള RAM-നേക്കാൾ വലിയ ഫയലുകൾ", "രണ്ടിൽ നിന്നും", "ചിലപ്പോൾ വേഗം, ചിലപ്പോൾ പതുക്കെ"],
              ],
            },
            points: [
              "Linux-ൽ free -h നോക്കുക. buff/cache എന്ന കോളം കൂടുതലും page cache ആണ്. ഒഴിവുള്ള RAM ഏതാണ്ട് ഇല്ലാത്ത server പോലും ആരോഗ്യത്തോടെയിരിക്കാം. പകരം available എന്ന കോളം നോക്കുക.",
              "അളക്കുമ്പോൾ ശ്രദ്ധിക്കുക: രണ്ടാമത്തെ ടെസ്റ്റ് വേഗമായത് പലപ്പോഴും ഫയൽ ഇപ്പോൾ RAM-ൽ ഉള്ളതുകൊണ്ട് മാത്രമാണ്.",
            ],
          },
          {
            heading: "എഴുത്ത്: OK എന്നാൽ സുരക്ഷിതം എന്നല്ല",
            body: "ഫയലിൽ എഴുതുമ്പോൾ kernel ഡാറ്റ page cache-ലേക്ക് പകർത്തി OK പറയും. ആ ഭാഗം ഇപ്പോൾ dirty ആണ്: SSD-യിലുള്ളതിനേക്കാൾ പുതിയത്. പിന്നീട് kernel പിന്നണിയിൽ അത് എഴുതും. Linux-ൽ പലപ്പോഴും ഏകദേശം 30 സെക്കൻഡിനുള്ളിൽ.\n\nനിങ്ങളുടെ ആപ്പ് മാത്രം crash ആയാൽ ഒന്നും നഷ്ടപ്പെടില്ല, കാരണം ഡാറ്റ kernel-ന്റെ കൈയിലുണ്ട്. കറന്റ് പോയാലോ machine മുഴുവൻ crash ആയാലോ അത് പോകും.\n\nfsync കൊണ്ട് നിങ്ങൾ പറയുന്നു: SSD-യിൽ എത്തിയശേഷം മാത്രം തിരികെ വരിക.",
            code: {
              language: "js",
              title: "safe-write.mjs",
              code: `import { open } from "node:fs/promises";

const file = await open("payments.log", "a");
try {
  await file.write("paid 500\\n"); // now in RAM (page cache)
  await file.sync(); // fsync: now on the SSD
} finally {
  await file.close();
}
console.log("OK, your payment is saved"); // only now is this true`,
            },
            table: {
              columns: ["Mac-ലെ ഞങ്ങളുടെ ടെസ്റ്റ്", "200 വരികൾക്കുള്ള സമയം", "കറന്റ് പോയാൽ"],
              rows: [
                ["write() മാത്രം", "ഏകദേശം 1 ms", "അവസാന വരികൾ നഷ്ടപ്പെടാം"],
                ["ഓരോ വരിക്കും write()-ഉം fsync-ഉം", "ഏകദേശം 650 ms", "OK പറഞ്ഞ എല്ലാ വരികളും ഉണ്ടാകും"],
              ],
            },
            points: [
              "അതുകൊണ്ട് പ്രധാനപ്പെട്ടിടത്ത് മാത്രം fsync ഉപയോഗിക്കുക. സാധാരണ log ഫയലിൽ അവസാന സെക്കൻഡ് നഷ്ടപ്പെട്ടാൽ മിക്കപ്പോഴും കുഴപ്പമില്ല.",
              "Databases ഇത് നിങ്ങൾക്കായി ചെയ്യും: SSD-യിൽ എത്തിയശേഷം മാത്രമേ transaction commit ആയെന്ന് Postgres പറയൂ.",
            ],
          },
          {
            heading: "ഫയൽ കേടാകാതെ മാറ്റുക",
            body: "ആപ്പ് പുതിയ settings.json പഴയതിന്റെ മുകളിൽ എഴുതുന്നു, ഇടയ്ക്ക് crash ആകുന്നു. ഇപ്പോൾ ഫയൽ പകുതി മാത്രം, ആപ്പ് ഇനി തുടങ്ങുന്നില്ല.\n\nസൂത്രം ഇതാണ്: അടുത്ത് ഒരു പുതിയ ഫയൽ എഴുതുക, പിന്നെ പേര് മാറ്റുക. ഒരേ disk-ൽ പേര് മാറ്റൽ ഒരൊറ്റ പടിയാണ്. ഫയൽ തുറക്കുന്നയാൾക്ക് പഴയത് മുഴുവനായോ പുതിയത് മുഴുവനായോ കിട്ടും, ഒരിക്കലും പാതി അല്ല.\n\nഓരോ പുതിയ ഫയലിനും സ്വന്തം പേര് കൊടുക്കുക. രണ്ട് users ഒരേ നിമിഷം save ചെയ്യുകയും ഒരേ temporary ഫയൽ ഉപയോഗിക്കുകയും ചെയ്താൽ, അവർ പരസ്പരം മുകളിൽ എഴുതും, ഫയൽ കേടാകും. രണ്ട് പേരുകളാണെങ്കിൽ രണ്ട് ഫയലുകളും പൂർണ്ണമാണ്, അവസാനത്തെ save നിലനിൽക്കും. Crash-ന് ശേഷം പഴയ ഒരു .tmp ഫയൽ ബാക്കിയാകാം. അത് delete ചെയ്യാം.",
            code: {
              language: "js",
              title: "save-safely.mjs",
              code: `import { randomUUID } from "node:crypto";
import { open, rename } from "node:fs/promises";

export async function saveSafely(path, text) {
  // A new file in the same folder. Its own name, so two saves never share it
  const temp = path + "." + randomUUID() + ".tmp";
  const file = await open(temp, "w");
  try {
    await file.writeFile(text);
    await file.sync(); // the new content is complete and on the SSD
  } finally {
    await file.close();
  }
  await rename(temp, path); // swap: old version out, new version in
}

await saveSafely("settings.json", '{"theme":"dark"}');`,
            },
          },
          {
            heading: "ഒരുപാട് ചെറിയ യാത്രകളേക്കാൾ നല്ലത് കുറച്ച് വലിയവ",
            body: "ഓരോ system call-ഉം വാതിലിലൂടെ ഒരു യാത്രയാണ്. ഒരു യാത്ര വളരെ ചെറുതാണ്, പക്ഷേ 100,000 എണ്ണം അങ്ങനെയല്ല.\n\nഈ ടെസ്റ്റ് ഒരേ text രണ്ട് രീതിയിൽ എഴുതുന്നു. ഞങ്ങളുടെ Mac-ൽ ആദ്യത്തേതിന് ഏകദേശം 285 ms, രണ്ടാമത്തേതിന് 1 ms-ൽ താഴെ.",
            code: {
              language: "js",
              title: "trips.mjs",
              code: `import { closeSync, openSync, writeFileSync, writeSync } from "node:fs";
const line = "hello world\\n";

console.time("100,000 small writes");
const file = openSync("small.txt", "w");
for (let i = 0; i < 100_000; i++) writeSync(file, line); // one trip each
closeSync(file);
console.timeEnd("100,000 small writes");

console.time("1 big write");
writeFileSync("big.txt", line.repeat(100_000)); // one trip for everything
console.timeEnd("1 big write");`,
            },
            points: [
              "പക്ഷേ ഒരു കഷണം അധികം വലുതാക്കരുത്. 300 MB ഫയൽ ഒറ്റയടിക്ക് വായിച്ചപ്പോൾ Node ഏകദേശം 340 MB RAM ഉപയോഗിച്ചു. Stream ആയപ്പോൾ ഏകദേശം 80 MB.",
              "Stream ആണ് നടുവഴി: 64 KB പോലുള്ള കഷണങ്ങൾ. കുറച്ച് യാത്രകൾ, കുറച്ച് RAM.",
              "Database-ലും ഇതേ ആശയം: 1,000 rows ഉള്ള ഒരു INSERT, ഒരു row വീതമുള്ള 1,000 INSERT-കളേക്കാൾ വളരെ വേഗമാണ്.",
            ],
          },
          {
            heading: "എന്റെ ആപ്പ് ഫയലുകൾ എവിടെ വെക്കണം?",
            body: "ഒരു product ഉണ്ടാക്കുമ്പോൾ ഫയലുകളെ കുറിച്ച് ഏറ്റവും കൂടുതൽ വരുന്ന ചോദ്യം ഇതാണ്. Server-ന്റെ disk സാധാരണ തെറ്റായ ഉത്തരമാണ്.\n\nമിക്ക hosting platforms-ഉം ആപ്പ് ഒരു container-ൽ ഓടിക്കും. സ്ഥിരമായ disk നിങ്ങൾ ചേർത്തിട്ടില്ലെങ്കിൽ, ഓരോ deploy-ലും പുതിയ disk ഉള്ള പുതിയ container കിട്ടും. രണ്ട് servers ഉണ്ടെങ്കിൽ, server 1-ലെ ഫയൽ server 2-ൽ ഇല്ല.",
            table: {
              columns: ["നിങ്ങളുടെ കൈയിലുള്ളത്", "എവിടെ വെക്കണം", "എന്തുകൊണ്ട്"],
              rows: [
                [
                  "Users-ന്റെ ഫോട്ടോ, PDF, video",
                  "Amazon S3 പോലുള്ള object storage",
                  "Deploy കഴിഞ്ഞാലും ഉണ്ടാകും, എല്ലാ servers-നും കിട്ടും",
                ],
                [
                  "Orders, payments, users",
                  "Postgres പോലുള്ള database",
                  "fsync, crash, ഒരേസമയം പല users എന്നിവ കൈകാര്യം ചെയ്യും",
                ],
                ["വീണ്ടും കണക്കാക്കാവുന്ന ഡാറ്റ", "Redis പോലുള്ള cache", "വേഗമാണ്, പോയാലും വലിയ നഷ്ടമില്ല"],
                [
                  "ഒരു മിനിറ്റ് മാത്രം വേണ്ട ഫയൽ",
                  "Server-ന്റെ temp folder",
                  "ലളിതം. ആവശ്യം കഴിഞ്ഞാൽ delete ചെയ്യുക",
                ],
                [
                  "Log സന്ദേശങ്ങൾ",
                  "Print ചെയ്യുക. Platform ശേഖരിക്കും",
                  "Disk-ലെ log ഫയൽ disk നിറയുന്നത് വരെ വളരാം",
                ],
              ],
            },
          },
        ],
        realWork: [
          {
            situation: "ഓരോ deploy കഴിയുമ്പോഴും users-ന്റെ profile ഫോട്ടോകൾ കാണാതാകുന്നു",
            notice: "ദിവസങ്ങളോളം ശരിയാണ്. പിന്നെ പുതിയ version ഇറക്കുന്നു, എല്ലാ ചിത്രങ്ങളും പോകുന്നു.",
            think:
              "ഞാൻ എവിടെയാണ് save ചെയ്തത്? Container-ന്റെ disk-ൽ. പുതിയ version-ന് പുതിയ container കിട്ടി.",
            act: "S3 പോലുള്ള object storage-ലേക്ക് upload ചെയ്യുക, database-ൽ link മാത്രം വെക്കുക.",
          },
          {
            situation: "രാത്രി 3 മണിക്ക് എല്ലാം നിൽക്കുന്നു: no space left on device",
            notice: "Error ENOSPC ആണ്. ആപ്പിന് ഒന്നും save ചെയ്യാൻ കഴിയുന്നില്ല, database-ഉം നിൽക്കുന്നു.",
            think:
              "എല്ലാ ദിവസവും ആരും അറിയാതെ വളരുന്നത് എന്താണ്? മിക്കപ്പോഴും log ഫയലുകൾ, പഴയ backups, temp ഫയലുകൾ.",
            act: "ഓരോ disk-ഉം എത്ര നിറഞ്ഞു എന്ന് df -h കാണിക്കും. ഏത് folder ആണ് വലുത് എന്ന് du -sh * കാണിക്കും. Logs-ന് പരിധി വെക്കുക, പഴയവ തനിയെ delete ആക്കുക, 80% നിറയുമ്പോൾ alert വെക്കുക.",
          },
          {
            situation: "40 GB log ഫയൽ delete ചെയ്തു, എന്നിട്ടും disk നിറഞ്ഞിരിക്കുന്നു",
            notice: "Folder-ൽ ഫയൽ ഇല്ല, പക്ഷേ df -h-ൽ മാറ്റമില്ല.",
            think: "Delete ചെയ്തപ്പോൾ പേര് മാത്രമേ പോയുള്ളൂ. ഏതോ പ്രോഗ്രാം ആ ഫയൽ ഇപ്പോഴും തുറന്നുവെച്ചിട്ടുണ്ട്.",
            act: "ആ പ്രോഗ്രാം restart ചെയ്യുക, അല്ലെങ്കിൽ പുതിയ log ഫയൽ തുറക്കാൻ പറയുക. സ്ഥലം ഉടനെ തിരികെ കിട്ടും.",
          },
          {
            situation: "Database server restart ചെയ്താൽ പത്ത് മിനിറ്റ് ആപ്പ് പതുക്കെയാണ്",
            notice: "5 ms എടുത്തിരുന്ന queries ഇപ്പോൾ 200 ms എടുക്കുന്നു. പിന്നീട് വീണ്ടും വേഗമാകുന്നു.",
            think: "RAM-ലെ caches ഒഴിഞ്ഞിരിക്കുന്നു, അതുകൊണ്ട് എല്ലാം SSD-യിൽ നിന്നാണ് വരുന്നത്.",
            act: "തിരക്കില്ലാത്ത സമയത്ത് restart ചെയ്യുക. Users-നെ പടിപടിയായി തിരികെ കൊണ്ടുവരിക, അല്ലെങ്കിൽ അവർ വരും മുൻപ് പ്രധാന queries ഒരിക്കൽ ഓടിക്കുക.",
          },
          {
            situation: "പത്തുലക്ഷം rows import ചെയ്യാൻ ഒരു മണിക്കൂർ വേണം",
            notice: "CPU-വിന് തിരക്കില്ല, SSD നിറഞ്ഞിട്ടുമില്ല. വെറുതെ പതുക്കെയാണ്.",
            think:
              "ഓരോ row കഴിയുമ്പോഴും ഞാൻ save ചെയ്യുന്നു. ഓരോ save-ഉം ഒരു യാത്രയാണ്, database-ൽ ഓരോന്നും SSD-യെ കാത്തിരിക്കുകയും ചെയ്യും.",
            act: "1,000 rows ഒരുമിച്ച്, ഒരു transaction-ൽ അയക്കുക. ഒരു മണിക്കൂർ പലപ്പോഴും ഒരു മിനിറ്റാകും.",
          },
          {
            situation: "എളുപ്പമായതുകൊണ്ട് orders ഒരു JSON ഫയലിൽ വെക്കാൻ നിങ്ങൾ ആലോചിക്കുന്നു",
            notice: "User നിങ്ങൾ മാത്രമായിരിക്കുമ്പോൾ നന്നായി പ്രവർത്തിക്കും.",
            think: "രണ്ട് orders ഒരേ നിമിഷം വന്നാലോ? Save ചെയ്യുന്നതിനിടയിൽ server crash ആയാലോ?",
            act: "ആദ്യ ദിവസം മുതൽ database ഉപയോഗിക്കുക. SQLite-ഉം ഒരൊറ്റ ഫയലാണ്, പക്ഷേ ഈ രണ്ട് പ്രശ്നവും അത് നോക്കും.",
          },
        ],
        realWorldUse:
          "Postgres: commit ഉറപ്പാക്കും മുൻപ്, മാറ്റത്തെ കുറിച്ചുള്ള ചെറിയ കുറിപ്പ് WAL എന്ന log-ൽ എഴുതി fsync വിളിക്കും. വലിയ table ഫയലുകൾ പിന്നീടേ മാറ്റൂ. Crash കഴിഞ്ഞാൽ log വായിച്ച് tables ശരിയാക്കും.\n\nKafka: സന്ദേശങ്ങൾ ഫയലുകളിൽ എഴുതി, ബാക്കി page cache-നെ ഏൽപ്പിക്കും. ഒപ്പം വായിക്കുന്നവർക്ക് ഡാറ്റ നേരിട്ട് RAM-ൽ നിന്ന് കിട്ടും.\n\nNginx: static ഫയലിന് sendfile എന്ന system call ഉപയോഗിക്കാം. Kernel ഫയൽ page cache-ൽ നിന്ന് നേരിട്ട് network-ലേക്ക് അയക്കും, ആപ്പിലൂടെ പകർത്താതെ.\n\nനിങ്ങളുടെ editor: മുകളിൽ കണ്ട രീതിയിലാണ് പല editors-ഉം save ചെയ്യുന്നത്. ആദ്യം പുതിയ ഫയൽ എഴുതി, പിന്നെ പേരുകൾ മാറ്റും. അതുകൊണ്ട് crash വന്നാലും നിങ്ങളുടെ ജോലി നശിക്കില്ല.",
        thinkFirst: [
          {
            question: "കറന്റ് പോയി അവസാന സെക്കൻഡിലെ ഡാറ്റ നഷ്ടപ്പെട്ടാൽ അത് വലിയ പ്രശ്നമാണോ?",
            ifYes: "Database ഉപയോഗിക്കുക. സ്വന്തമായി ഫയൽ എഴുതിയേ പറ്റൂ എങ്കിൽ OK പറയും മുൻപ് fsync വിളിക്കുക.",
            ifNo: "സാധാരണ write മതി, അത് വളരെ വേഗമാണ്.",
          },
          {
            question: "അടുത്ത deploy കഴിഞ്ഞും ഫയൽ വേണോ, അല്ലെങ്കിൽ എല്ലാ servers-നും കാണണോ?",
            ifYes: "Server-ന്റെ disk-ൽ അല്ല, object storage-ൽ വെക്കുക.",
            ifNo: "Temp folder മതി. ആവശ്യം കഴിഞ്ഞാൽ delete ചെയ്യുക.",
          },
          {
            question: "ഫയൽ ഏകദേശം 50 MB-യേക്കാൾ വലുതാകാമോ?",
            ifYes: "Stream ഉപയോഗിക്കുക, അപ്പോൾ ഒരു സമയം ചെറിയ കഷണം മാത്രം RAM-ൽ.",
            ifNo: "readFile-ഉം writeFile-ഉം ലളിതവും നല്ലതുമാണ്.",
          },
        ],
        howItWorks: [
          "ആപ്പിന് notes.txt വായിക്കണം. Node.js open, read എന്നീ system calls ചെയ്യുന്നു.",
          "CPU kernel mode-ലേക്ക് മാറുന്നു. Kernel നിങ്ങളുടെ അനുവാദം നോക്കി ഫയലിന്റെ ലേബൽ കാർഡ് കണ്ടെത്തുന്നു.",
          "ഡാറ്റ page cache-ൽ ഉണ്ടോ? എങ്കിൽ ഉടനെ കിട്ടും. ഇല്ലെങ്കിൽ kernel SSD-യിൽ നിന്ന് കൊണ്ടുവന്ന് ഒരു പകർപ്പ് വെക്കും.",
          "ആപ്പ് text മാറ്റി എഴുതുന്നു. Kernel അത് page cache-ൽ വെച്ച്, dirty എന്ന് അടയാളപ്പെടുത്തി, OK പറയുന്നു.",
          "അല്പം കഴിഞ്ഞ് kernel പിന്നണിയിൽ dirty pages SSD-യിലേക്ക് എഴുതുന്നു.",
          "ആപ്പ് fsync വിളിച്ചാൽ SSD ഉറപ്പ് പറയുന്നത് വരെ കാത്തിരിക്കും. അപ്പോൾ മാത്രമേ കറന്റ് പോയാലും ഡാറ്റ സുരക്ഷിതമാകൂ.",
        ],
        wordsToKnow: [
          { term: "File system", plain: "SSD-യിലെ blocks-നെ ഫയലുകളും folders-ഉം ആക്കുന്ന OS-ന്റെ ഭാഗം." },
          { term: "Kernel", plain: "OS-ന്റെ ഉൾഭാഗം. Hardware തൊടാൻ അതിന് മാത്രമേ കഴിയൂ." },
          { term: "System call", plain: "ആപ്പ് kernel-നോട് ചോദിക്കുന്ന ഒരു ആവശ്യം. ചുരുക്കം: syscall." },
          { term: "User mode", plain: "സാധാരണ ആപ്പുകൾക്കുള്ള CPU mode. Hardware തൊടാൻ പാടില്ല." },
          { term: "Kernel mode", plain: "Kernel-നുള്ള CPU mode. എല്ലാത്തിനും അനുവാദമുണ്ട്." },
          { term: "Page cache", plain: "ഒഴിവുള്ള RAM-ലെ ഫയൽ ഡാറ്റയുടെ പകർപ്പുകൾ." },
          { term: "Dirty page", plain: "RAM-ൽ മാറിയ, പക്ഷേ SSD-യിൽ ഇതുവരെ എത്താത്ത ഡാറ്റ." },
          { term: "fsync()", plain: "ഡാറ്റ ശരിക്കും SSD-യിൽ എത്തുന്നത് വരെ കാത്തിരിക്കുന്ന call." },
          { term: "Inode", plain: "ഫയലിന്റെ ലേബൽ കാർഡ്: വലുപ്പം, ഉടമ, തീയതികൾ, ഉള്ളടക്കം എവിടെയെന്നത്." },
          { term: "File descriptor", plain: "തുറന്ന ഫയലിന് ആപ്പിന് കിട്ടുന്ന നമ്പർ." },
        ],
        whenToUse:
          "നഷ്ടപ്പെടാൻ പാടില്ലാത്തത് save ചെയ്യുമ്പോഴും, വലിയ ഫയലുകൾ കൈകാര്യം ചെയ്യുമ്പോഴും, ഇടയ്ക്കിടെ എഴുതുമ്പോഴും ഇത് ചിന്തിക്കുക.\n\nPayments, orders, users എന്നിവയ്ക്ക് യഥാർത്ഥ database ഉപയോഗിക്കുക. പ്രയാസമുള്ള ഭാഗം അത് ചെയ്തുതരും.\n\nUsers upload ചെയ്യുന്ന ഫയലുകൾക്ക് server-ന്റെ disk അല്ല, Amazon S3 പോലുള്ള object storage ഉപയോഗിക്കുക.",
        complexityOrCost:
          "Page cache-ൽ നിന്നുള്ള വായന: RAM പകർത്തുന്ന വേഗം.\n\nSSD-യിൽ നിന്നുള്ള വായന: ഏകദേശം 0.1 ms.\n\nfsync: പലപ്പോഴും ഒന്ന് മുതൽ ഏതാനും ms വരെ, കാരണം അത് ശരിക്കും SSD-യെ കാത്തിരിക്കുന്നു.",
        commonTrap:
          "Save ആയി എന്നാൽ സുരക്ഷിതമായി എന്ന് കരുതുന്നത്.\n\nwrite() OK പറയുമ്പോൾ ഡാറ്റ RAM-ൽ മാത്രമായിരിക്കാം. അടുത്ത സെക്കൻഡുകളിൽ കറന്റ് പോയാൽ അത് മായാം.",
        edgeCases: [
          "എന്റെ Mac-ൽ ശരിയാണ്, server-ൽ പരാജയം: ./Button import ചെയ്യുന്നു, പക്ഷേ ഫയലിന്റെ പേര് button.js. Mac സാധാരണ രണ്ടും ഒന്നായി കാണും. Linux കാണില്ല. പരിഹാരം: പേരുകൾ കൃത്യം ഒരുപോലെ എഴുതുക, deploy ചെയ്യും മുൻപ് Linux-ൽ build ഓടിക്കുക.",
          "അടയ്ക്കാൻ മറന്നത്: ഫയലുകൾ തുറക്കുന്നു, അടയ്ക്കുന്നില്ല. ഏതാനും ആയിരം കഴിഞ്ഞാൽ EMFILE, too many open files വരും. പരിഹാരം: finally block-ൽ അടയ്ക്കുക, അല്ലെങ്കിൽ തനിയെ അടയ്ക്കുന്ന readFile ഉപയോഗിക്കുക.",
          "User തന്ന ഫയൽ പേര്: ഒരാൾ ../../secret.env ചോദിക്കുന്നു, നിങ്ങളുടെ folder-ന് പുറത്തുള്ള ഫയൽ കിട്ടുന്നു. പരിഹാരം: users തരുന്ന പേരുകൾ path ആയി ഉപയോഗിക്കരുത്. സ്വന്തമായി ഒരു random പേര് ഉണ്ടാക്കുക, യഥാർത്ഥ പേര് database-ൽ വെക്കുക.",
          "എഴുതിത്തീരാത്ത ഫയൽ വായിക്കുന്നത്: മറ്റൊരു പ്രോഗ്രാം നേരത്തെ തുറന്ന് പകുതി മാത്രം കാണുന്നു. പരിഹാരം: temp പേരിൽ എഴുതി, പൂർത്തിയായാൽ പേര് മാറ്റുക.",
          "മറ്റൊരു disk-ലേക്ക് rename: temp folder വേറെ disk-ൽ ആണെങ്കിൽ rename() EXDEV error തരും. പരിഹാരം: temp ഫയൽ അവസാന ഫയലിന്റെ അതേ folder-ൽ വെക്കുക.",
        ],
        seniorEdgeCases: [
          "Folder-നും fsync: പുതിയ പേര് ഫയലിലല്ല, folder-ലാണ്. Linux-ൽ ഫയൽ ഉണ്ടാക്കിയശേഷമോ പേര് മാറ്റിയശേഷമോ പൂർണ്ണ സുരക്ഷയ്ക്ക് databases folder-ലും fsync വിളിക്കും.",
          "രണ്ട് caches: Postgres-ന് RAM-ൽ സ്വന്തം cache ഉണ്ട്, അതിന് താഴെ page cache-ഉം. ഒരേ ഡാറ്റ രണ്ടിലും ഉണ്ടാകാം. ചില databases direct I/O (O_DIRECT) എന്ന രീതിയിൽ page cache ഒഴിവാക്കി എല്ലാം സ്വയം നോക്കും.",
          "പല users-ന് ഒരു fsync: ഓരോ transaction-നും SSD-യെ കാത്തിരുന്നാൽ പതുക്കെയാകും. അതുകൊണ്ട് ഒരേസമയം വരുന്ന transactions ഒരുമിച്ച് കൂട്ടി എല്ലാറ്റിനും ഒരു fsync ഉപയോഗിക്കും. ഇതാണ് group commit.",
          "Inodes തീർന്നു: disk-ൽ സ്ഥലമുണ്ട്, എന്നിട്ടും no space left on device. പല file systems-ലും ലേബൽ കാർഡുകളുടെ എണ്ണം നിശ്ചിതമാണ്. ലക്ഷക്കണക്കിന് ചെറിയ ഫയലുകൾ അവ മുഴുവൻ ഉപയോഗിച്ചു. df -i കൊണ്ട് നോക്കുക.",
          "fsync പരാജയപ്പെട്ടാൽ: ഏത് ഡാറ്റയാണ് save ആകാത്തതെന്ന് kernel മറന്നേക്കാം. വീണ്ടും വിളിച്ചാൽ വിജയിച്ചതായി തോന്നും, പക്ഷേ ഡാറ്റ ഇല്ല. ശ്രദ്ധയുള്ള databases നിർത്തി, സ്വന്തം log-ൽ നിന്ന് വീണ്ടെടുക്കും.",
          "mmap: ഒരു ഫയൽ സ്വന്തം മെമ്മറിയുടെ ഭാഗമായി കാണിക്കാൻ പ്രോഗ്രാമിന് kernel-നോട് ആവശ്യപ്പെടാം. അപ്പോൾ വായന ഒരു variable വായിക്കുന്നത് പോലെയാണ്, page faults ഡാറ്റ കൊണ്ടുവരും. സൗകര്യമാണ്, പക്ഷേ എപ്പോഴാണ് SSD-യെ കാത്തിരിക്കുന്നതെന്ന് പ്രോഗ്രാമിന് അറിയാൻ കഴിയില്ല.",
        ],
        interview: {
          howItIsAsked: [
            "System call എന്താണ്, അത് എന്തിന് വേണം?",
            "Page cache എന്താണ്?",
            "write() വിജയിച്ചു. ഡാറ്റ സുരക്ഷിതമാണോ?",
            "കറന്റ് പോയാലും commit നിലനിൽക്കുമെന്ന് databases എങ്ങനെ ഉറപ്പാക്കും?",
            "മറ്റുള്ളവർ വായിക്കുമ്പോൾ ഒരു ഫയൽ സുരക്ഷിതമായി എങ്ങനെ മാറ്റും?",
            "വലിയ ഫയൽ delete ചെയ്തു, എന്നിട്ടും disk നിറഞ്ഞിരിക്കുന്നു. എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "System call എന്താണ്? അപ്പോൾ എന്താണ് നടക്കുന്നത്?",
              sampleAnswer:
                "ഒരു പ്രോഗ്രാമിന് സ്വയം ചെയ്യാൻ അനുവാദമില്ലാത്ത കാര്യം kernel-നോട് ചോദിക്കുന്ന രീതിയാണത്. ഉദാഹരണത്തിന് ഫയൽ വായിക്കുക, network വഴി ഡാറ്റ അയക്കുക.\n\nCPU user mode-ൽ നിന്ന് kernel mode-ലേക്ക് മാറും, kernel അനുവാദം നോക്കി ജോലി ചെയ്ത് തിരികെ മാറും. ഒരു call വേഗമാണ്, പക്ഷേ ലക്ഷക്കണക്കിന് ചെറിയവ കൂടിയാൽ സമയമെടുക്കും. അതുകൊണ്ടാണ് വലിയ കഷണങ്ങളായി വായിക്കുന്നതും എഴുതുന്നതും.",
            },
            {
              question: "Page cache എന്താണ്, അതിലെ അപകടം എന്താണ്?",
              sampleAnswer:
                "Kernel ഫയൽ ഡാറ്റയുടെ പകർപ്പുകൾ ഒഴിവുള്ള RAM-ൽ വെക്കും. വീണ്ടും വായിക്കുമ്പോൾ SSD വേണ്ട, അതുകൊണ്ട് വേഗമാണ്. എഴുത്തും വേഗമാണ്, കാരണം kernel ഡാറ്റ cache-ലേക്ക് പകർത്തി OK പറയുക മാത്രമാണ്.\n\nSSD-യിൽ എത്തും മുൻപ് കറന്റ് പോകുന്നതാണ് അപകടം. അത് സമ്മതിക്കാൻ കഴിയില്ലെങ്കിൽ fsync വിളിച്ച് കാത്തിരിക്കും. വില വേഗമാണ്: എന്റെ ടെസ്റ്റിൽ 200 writes-ന് അതില്ലാതെ ഏകദേശം 1 ms, അതുണ്ടെങ്കിൽ 650 ms.",
            },
            {
              question: "കറന്റ് പോകുമ്പോൾ database നിങ്ങളുടെ ഡാറ്റ എങ്ങനെ സംരക്ഷിക്കുന്നു?",
              sampleAnswer:
                "അത് write-ahead log ഉപയോഗിക്കുന്നു. Commit ഉറപ്പാക്കും മുൻപ് മാറ്റത്തിന്റെ ചെറിയ രേഖ log-ൽ ചേർത്ത് fsync വിളിക്കും. Tables പിന്നീട് മാറ്റിയാൽ മതി.\n\nCrash കഴിഞ്ഞാൽ log വീണ്ടും വായിച്ച് ഇല്ലാത്തത് ആവർത്തിക്കും. ഒരു ഫയലിന്റെ അവസാനത്തിൽ ചേർക്കുക മാത്രമായതുകൊണ്ട് ഇത് വേഗമാണ്, ഒരു fsync പല transactions-ന് മതിയാകും.",
            },
            {
              question: "Users upload ചെയ്യുന്ന ഫയലുകൾ എവിടെ വെക്കും, എന്തുകൊണ്ട്?",
              sampleAnswer:
                "S3 പോലുള്ള object storage-ൽ, link-ഉം ഉടമയും database-ൽ. Server-ന്റെ disk നല്ല സ്ഥലമല്ല, കാരണം ഓരോ deploy-ലും container-ന് പലപ്പോഴും പുതിയ disk കിട്ടും, ഒന്നാമത്തെ server-ലെ ഫയലുകൾ രണ്ടാമത്തേതിന് കാണാനും കഴിയില്ല.\n\nUpload മുഴുവൻ RAM-ലേക്ക് എടുക്കാതെ stream ചെയ്യും, പരമാവധി വലുപ്പം വെക്കും, ഫയൽ പേര് സ്വന്തമായി ഉണ്ടാക്കും. Users തരുന്ന അപകടകരമായ പേരുകളുടെ പ്രശ്നവും അങ്ങനെ ഒഴിവാകും.",
            },
          ],
        },
        fadedCode: {
          title: "Payment ശരിക്കും save ആയെന്ന് ഉറപ്പാക്കുക",
          prompt: "കറന്റ് പോയാലും payment മായില്ല എന്നായശേഷം മാത്രമേ user OK കാണാവൂ. ഏത് വരിയാണ് വിട്ടുപോയത്?",
          codeBefore: `const file = await open("payments.log", "a");
await file.write("paid 500\\n");
`,
          codeAfter: `
await file.close();
reply("OK, your payment is saved");`,
          options: [
            {
              label: "await file.stat();",
              isCorrect: false,
              feedback: "stat വലുപ്പം പോലുള്ള ലേബൽ കാർഡ് വിവരങ്ങൾ വായിക്കുക മാത്രമാണ്. ഒന്നും save ചെയ്യില്ല.",
            },
            {
              label: "await file.sync();",
              isCorrect: true,
              feedback: "sync() fsync വിളിക്കും. ഡാറ്റ SSD-യിൽ എത്തിയശേഷം മാത്രം കോഡ് തുടരും.",
            },
            {
              label: "await sleep(100);",
              isCorrect: false,
              feedback: "കാത്തിരിക്കുന്നത് ഒരു ഊഹം മാത്രമാണ്. OS അതിലും ഏറെ കഴിഞ്ഞാകാം എഴുതുന്നത്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരേ report ആദ്യം 900 ms-ൽ തുറക്കുന്നു, രണ്ടാം തവണ 40 ms-ൽ. കോഡ് ആരും മാറ്റിയിട്ടില്ല.",
            choices: ["Page cache", "fsync", "Garbage collector"],
            answer: "Page cache",
            why: "ആദ്യത്തെ വായന ഫയലിനെ RAM-ൽ എത്തിച്ചു. രണ്ടാമത്തേതിന് SSD വേണ്ടിവന്നില്ല.",
          },
          {
            scenario: "ആപ്പ് save ആയെന്ന് പറഞ്ഞു. 3 സെക്കൻഡ് കഴിഞ്ഞ് കറന്റ് പോയി, അവസാനത്തെ വിവരങ്ങൾ കാണാനില്ല.",
            choices: ["The file had no inode", "fsync was not called", "The page cache was empty"],
            answer: "fsync was not called",
            why: "അവ RAM-ൽ മാത്രമായിരുന്നു. SSD-യിൽ എത്തുന്നത് വരെ കാത്തിരിക്കുന്നത് fsync മാത്രമാണ്.",
          },
          {
            scenario:
              "Users invoices upload ചെയ്യുന്നു. നിങ്ങൾക്ക് 3 servers ഉണ്ട്, എല്ലാ ദിവസവും deploy ചെയ്യും.",
            choices: [
              "Object storage such as S3",
              "The disk of each server",
              "A global Map in memory",
            ],
            answer: "Object storage such as S3",
            why: "ഓരോ deploy കഴിഞ്ഞാലും ഫയലുകൾ ഉണ്ടാകും, മൂന്ന് servers-നും കിട്ടും.",
          },
          {
            scenario:
              "ഒരു script 50 ലക്ഷം ചെറിയ വരികൾ എഴുതുന്നു, ഓരോന്നിനും വേറെ write call. വളരെ പതുക്കെയാണ്.",
            choices: [
              "Buy a larger SSD",
              "Call fsync more often",
              "Collect lines and write bigger pieces",
            ],
            answer: "Collect lines and write bigger pieces",
            why: "ഓരോ call-ഉം kernel-ലേക്കുള്ള യാത്രയാണ്. കുറച്ച് വലിയ യാത്രകൾ മിക്ക സമയവും ലാഭിക്കും.",
          },
          {
            scenario: "Save ചെയ്യുന്നതിനിടയിൽ crash വന്ന് settings ഫയൽ പകുതിയായി.",
            choices: [
              "Write a temp file, then rename it",
              "Save it twice",
              "Make the file smaller",
            ],
            answer: "Write a temp file, then rename it",
            why: "Rename പൂർത്തിയായ പുതിയ ഫയലിനെ ഒരൊറ്റ പടിയിൽ കൊണ്ടുവരും. പാതി ഫയൽ ഒരിക്കലും ഉണ്ടാകില്ല.",
          },
          {
            scenario:
              "ഒരു Linux server-ൽ 200 MB മാത്രം ഒഴിവുള്ള RAM, പക്ഷേ buff/cache-ൽ 6 GB. എല്ലാം വേഗമാണ്.",
            choices: ["A memory leak", "Healthy. Do nothing", "Restart it now"],
            answer: "Healthy. Do nothing",
            why: "Kernel ഒഴിവുള്ള RAM ഫയൽ പകർപ്പുകൾക്ക് ഉപയോഗിക്കുന്നു, ആപ്പിന് വേണ്ടിവന്നാൽ തിരികെ കൊടുക്കും.",
          },
        ],
        quiz: {
          question:
            "ആപ്പ് write() വിളിച്ച് OK കിട്ടി. പിന്നെ ആപ്പ് മാത്രം crash ആയി, കമ്പ്യൂട്ടർ ഓടിക്കൊണ്ടിരിക്കുന്നു. ഡാറ്റ നഷ്ടപ്പെട്ടോ?",
          options: [
            {
              label: "അതെ, RAM-ലുള്ളതെല്ലാം ആപ്പിന്റേതാണ്",
              isCorrect: false,
              feedback: "Page cache ആപ്പിന്റേതല്ല, kernel-ന്റേതാണ്. ആപ്പ് പോയാലും അത് നിൽക്കും.",
            },
            {
              label: "ഇല്ല, അത് kernel-ന്റെ കൈയിലുണ്ട്, SSD-യിലേക്ക് എഴുതും",
              isCorrect: true,
              feedback: "ശരി. അപകടം കറന്റ് പോകുന്നതോ machine മുഴുവൻ crash ആകുന്നതോ ആണ്, ആപ്പിന്റെ crash അല്ല.",
            },
            {
              label: "ഫയൽ 4 KB-യേക്കാൾ വലുതാണെങ്കിൽ മാത്രം",
              isCorrect: false,
              feedback: "വലുപ്പം പ്രധാനമല്ല. Kernel ഇപ്പോഴും ഓടുന്നുണ്ടോ എന്നതാണ് പ്രധാനം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "From your app to the SSD, in 53 seconds",
    goal: "Follow a file through the OS, see why the second read is fast, and find out when saved data can still be lost.",
    durationSeconds: 53,
    steps: [
      {
        sceneId: "files-system-call",
        label: "1 · The door",
        badge: "Can your app read the SSD itself?",
        caption:
          "No. Your app asks the kernel, the central part of the OS. The kernel checks if you are allowed, then brings the bytes. This request is a system call.",
        mlCaption:
          "ഇല്ല. ആപ്പ് OS-ന്റെ ഉൾഭാഗമായ kernel-നോട് ചോദിക്കും. അനുവാദമുണ്ടോ എന്ന് നോക്കിയശേഷം kernel bytes കൊണ്ടുവരും. ഈ ചോദ്യമാണ് system call.",
        durationMs: 11000,
      },
      {
        sceneId: "files-page-cache",
        label: "2 · Page cache",
        badge: "Why is the second read faster?",
        caption:
          "The first read comes from the SSD. The OS keeps a copy in spare RAM, called the page cache. The second read uses that copy.",
        mlCaption:
          "ആദ്യത്തെ വായന SSD-യിൽ നിന്നാണ്. OS ഒരു പകർപ്പ് ഒഴിവുള്ള RAM-ൽ വെക്കും, അതാണ് page cache. രണ്ടാമത്തെ വായനയ്ക്ക് ആ പകർപ്പ് മതി.",
        durationMs: 11000,
      },
      {
        sceneId: "files-write-later",
        label: "3 · Saving",
        badge: "What does OK mean when you save?",
        caption:
          "You save a payment, and the OS says OK. But the data is only in RAM. It goes to the SSD a little later.",
        mlCaption:
          "നിങ്ങൾ ഒരു payment save ചെയ്യുന്നു, OS OK പറയുന്നു. പക്ഷേ ഡാറ്റ RAM-ൽ മാത്രമാണ്. അല്പം കഴിഞ്ഞേ SSD-യിലേക്ക് പോകൂ.",
        durationMs: 10000,
        predict: {
          prompt: "The power goes off one second after OK. What happens to the payment?",
          options: [
            {
              label: "It is safe, because the OS said OK",
              isCorrect: false,
              feedback: "OK only means that the OS has it in RAM. Press Next to see.",
            },
            {
              label: "It can be lost",
              isCorrect: true,
              feedback: "RAM forgets everything without power, and the SSD did not have it yet.",
            },
          ],
        },
      },
      {
        sceneId: "files-power-cut",
        label: "4 · Power cut",
        badge: "How do you keep it safe?",
        caption:
          "With write alone, the payment is lost. With fsync, your app waits until it is on the SSD, and only then says OK.",
        mlCaption:
          "write മാത്രമാണെങ്കിൽ payment നഷ്ടപ്പെടും. fsync ഉപയോഗിച്ചാൽ SSD-യിൽ എത്തുന്നത് വരെ ആപ്പ് കാത്തിരിക്കും, അതിനുശേഷം മാത്രം OK പറയും.",
        durationMs: 11000,
      },
      {
        sceneId: "files-many-small-writes",
        label: "5 · Trips",
        badge: "Why can saving be so slow?",
        caption:
          "Each small write is a trip through the door. Collect the data and write it in bigger pieces, and it is much faster.",
        mlCaption:
          "ഓരോ ചെറിയ write-ഉം വാതിലിലൂടെ ഒരു യാത്രയാണ്. ഡാറ്റ ശേഖരിച്ച് വലിയ കഷണങ്ങളായി എഴുതിയാൽ വളരെ വേഗമാകും.",
        durationMs: 10000,
      },
    ],
  },
};
