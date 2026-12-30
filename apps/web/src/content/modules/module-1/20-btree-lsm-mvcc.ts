import type { StudyCard } from "@skillforge/shared";

export const BTREE_LSM_MVCC_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "b-trees-vs-lsm-trees-write-ahead-logs-mvcc-vs-locking",
  title: "B-trees vs LSM, WAL & MVCC",
  category: "Type: How a database writes to the SSD",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "indexes-b-trees-composite-and-covering-indexes-when-an-index-doesn-t-help",
      label: "Postgres index vs full scan",
    },
    {
      moduleNumber: 1,
      slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
      label: "Transactions, ACID & isolation",
    },
    {
      moduleNumber: 1,
      slug: "file-systems-page-cache-system-calls",
      label: "File systems & page cache",
    },
  ],
  oneLiner:
    "A database must find data quickly, save it quickly, and lose nothing in a crash. A B-tree keeps entries sorted in place, an LSM tree collects writes and sorts them into files later. A log on the SSD saves each change first. And old versions of a row let people read while others write.",
  analogy:
    "Look at how the clerk in the record room works. Before he touches a folder, he writes the change into a notebook. If the power goes out, he reads the notebook and repeats what is missing. This is the write-ahead log.\n\nHe never erases anything in a folder. He puts in a new sheet and marks the old one as replaced. Somebody who is still reading the old sheet can finish. Later, a cleaner takes out the old sheets.\n\nFor finding folders, he has a box of sorted cards. A new card goes exactly into its place. That is a B-tree. In another shop, new cards are first collected on a tray and later put on the shelf as a sorted bundle. That is an LSM tree.",
  whenToUse:
    "A database with B-trees, such as Postgres or MySQL, is right for most apps: orders, users, payments, with many reads and joins.\n\nA database with LSM trees, such as Cassandra, or the storage library RocksDB, fits when a very large number of writes comes in all the time, for example measurements and events.\n\nDo not change your database because of a benchmark. First measure if writing is really your problem.",
  complexityOrCost:
    "B-tree: reading is quick and even. Each extra index makes every insert more expensive. In our test, five extra indexes made 200,000 inserts about six times slower.\n\nLSM tree: writing is cheap at first. The price comes later, when files are merged, and when a read has to look into several files.\n\nMVCC: readers do not wait, but old versions need space and must be cleaned up.",
  commonTrap:
    "Thinking that UPDATE in Postgres changes the row where it is.\n\nIt writes a new version and leaves the old one behind. If the clean-up cannot keep up, the table grows although the number of rows stays the same.",
  guide: {
    whatIsIt:
      "A database keeps its data in files on the SSD. It reads and writes them in blocks, in Postgres 8 KB each. Blocks that are used often are also kept in RAM, because RAM is much faster.\n\nThis part of a database, which decides how data lies in the files, is called the storage engine. It has to answer three questions.\n\nHow do I find an entry, and where do I put a new one? B-trees and LSM trees are two answers. What if the power goes out in the middle? The answer is the write-ahead log. What if one person reads while another one writes? The answer is MVCC.\n\nYou do not program any of this. But you feel it: in slow inserts, in growing tables, and in the time that a COMMIT needs.",
    whyItMatters:
      "Imagine a table with 200,000 rows that takes 20 MB instead of 10. Nobody has added a row. If you know that each update leaves an old version behind, you know where to look.\n\nOr somebody forgets an open transaction in the evening. The next morning, the database is slow, and the clean-up reports that it could remove nothing.\n\nAnd in interviews, this topic shows if you know only the commands or also what they do. Why is a COMMIT safe, although the table file has not been changed yet? You can answer that after this lesson.",
    analogyTable: {
      columns: ["In the record room", "In the database", "What it does"],
      rows: [
        ["The clerk", "The database program", "Reads and changes the data"],
        ["The notebook", "Write-ahead log (WAL)", "Each change is written here first"],
        ["One folder", "Row", "For example one product"],
        ["One sheet in the folder", "Row version", "How the row was from a certain moment on"],
        ["The cleaner", "VACUUM", "Removes sheets that nobody needs any more"],
        ["The box of sorted cards", "B-tree", "A new card goes exactly into its place"],
        ["The tray for new cards", "MemTable of an LSM tree", "Collects new entries in RAM"],
        [
          "A sorted bundle on the shelf",
          "SSTable of an LSM tree",
          "A finished file that is never changed",
        ],
      ],
    },
    sections: [
      {
        heading: "B-tree: every entry in its place",
        body: "A B-tree is a tree of blocks. The top block says: up to M go left, from N on go right. After three or four such steps you are at the right block, even with millions of entries. All entries are sorted.\n\nA new entry goes into the block where it belongs. That block is changed in RAM and written to the SSD later. If the block is full, it is split into two.\n\nIn Postgres, indexes are B-trees. The table itself is not. It is a heap, a pile without order, where a row lies wherever there is space. In MySQL with InnoDB, the table itself is a B-tree, sorted by its primary key. MongoDB uses B-trees by default too.",
        table: {
          columns: ["Our test with 200,000 inserts", "Time", "Written to the log"],
          rows: [
            ["Table with its primary key", "About 0.3 s", "29 MB"],
            ["The same with 5 more indexes", "About 2 s", "101 MB"],
          ],
        },
        points: [
          "Write amplification means: the SSD must write more than you changed. One insert becomes several writes, the row and one entry in each index. And for one small entry, a whole block of 8 KB is written later.",
          "Random keys jump all over the tree. In our test, one million random ids (uuid version 4) made an index of 38 MB. Ids that grow with time (uuidv7 in Postgres 18) made one of 30 MB and were faster.",
        ],
      },
      {
        heading: "LSM tree: collect first, sort into files later",
        body: "An LSM tree does not look for the right place on the SSD when it writes. The new entry goes into a sorted list in RAM, the MemTable. That is quick.\n\nWhen the list is full, it is written to the SSD in one go, as a sorted file. This file is called an SSTable, and it is never changed again. A newer value for the same key lands in a newer file.\n\nSo a read may have to look in several places: first in RAM, then in the files, the newest one first. In the background, files are merged, and old values are thrown away. This is called compaction.",
        table: {
          columns: ["Compare", "B-tree", "LSM tree"],
          rows: [
            ["A write", "Goes to its place in the tree", "Goes into RAM, later into a new file"],
            ["A read of one key", "One way through the tree", "Perhaps several files"],
            [
              "A range, such as May to June",
              "Quick, the entries lie in order",
              "Good, but several files are read together",
            ],
            [
              "Work in the background",
              "Little for the tree itself",
              "Merging files, again and again",
            ],
            ["Used by", "Postgres, MySQL, MongoDB", "Cassandra, RocksDB"],
          ],
        },
        points: [
          "Looking in several files for one key is called read amplification. A Bloom filter helps: a small note in RAM that can say, this key is surely not in this file. Then the file is skipped.",
          "LSM trees also write data more than once, because merging writes it again. But they write in long pieces, and SSDs like that better than many small ones.",
          "Deleting is a write too. A marker says that the key is gone. The space comes back only when the files are merged.",
          "An LSM tree also needs a log. What is only in RAM would be gone after a crash.",
        ],
      },
      {
        heading: "Write-ahead log: write it down first",
        body: "A sale changes blocks in several places: the order, the stock, the indexes. Writing all of them to the SSD before each answer would be slow. But if they are only in RAM, a power cut destroys them.\n\nSo Postgres writes a short note about each change to the end of a file, the write-ahead log, or WAL. At COMMIT, it waits until this note is really on the SSD. Only then you get the answer: saved. The table files follow later.\n\nAfter a crash, Postgres reads the log and repeats the changes that are missing in the files. Changes of transactions without a COMMIT stay invisible.",
        numbered: true,
        points: [
          "The change is made in RAM, and a note about it is prepared.",
          "COMMIT: the notes are written to the log, and fsync makes sure that they are on the SSD.",
          "Your app gets the answer.",
          "Later, a checkpoint writes all changed blocks to the table files. By default, this happens at least every 5 minutes while there are changes.",
          "After a crash, only the log since the last checkpoint must be repeated.",
        ],
        table: {
          columns: ["To save one small change", "How much must reach the SSD before the answer?"],
          rows: [
            ["Without a log: every changed block", "8 KB for each one, in different places"],
            [
              "With the log",
              "One block at the end of one file. Our note had about 110 bytes, so many notes fit into it",
            ],
          ],
        },
      },
      {
        heading: "MVCC vs locking: reading while others write",
        body: "What should happen if you read a row that somebody is changing right now? With locks alone, you would have to wait, or he would have to wait for you.\n\nPostgres keeps several versions of a row instead. This is called MVCC, multi-version concurrency control. The writer makes a new version. You still see the old one until he has committed. Nobody waits.\n\nEach version has a hidden number, xmin: the transaction that made it. Another one, xmax, holds the transaction that replaced or locked it. ctid is the place in the file. The sample shows real values.",
        code: {
          language: "sql",
          title: "An UPDATE writes a new version",
          code: `CREATE TABLE lamps (id int PRIMARY KEY, stock int NOT NULL);
INSERT INTO lamps VALUES (1, 10);

SELECT ctid, xmin, stock FROM lamps;
-- (0,1) | 12579 | 10     block 0, place 1

UPDATE lamps SET stock = 9 WHERE id = 1;

SELECT ctid, xmin, stock FROM lamps;
-- (0,2) | 12580 | 9      block 0, place 2: a new version`,
        },
        table: {
          columns: ["At the same time, on the same row", "Must anyone wait?"],
          rows: [
            ["Two people read", "No"],
            ["One reads, one writes", "No. The reader sees the last saved version"],
            ["Two people write", "Yes. The second one waits for the end of the first"],
            ["One reads with FOR UPDATE, one writes", "Yes. FOR UPDATE takes a row lock"],
          ],
        },
        points: [
          "Our test: person A changed the stock from 9 to 5, and we let her wait 3 seconds before the COMMIT. In between, a reader got 9 at once. Person B wanted to subtract 1, had to wait, and then got 4.",
          "So MVCC does not replace locks. It only takes away the waiting between readers and writers.",
          "MongoDB works in a similar way inside: readers see a fixed state while others write.",
        ],
      },
      {
        heading: "VACUUM and bloat: who cleans up?",
        body: "After an UPDATE, the old version still lies in the table. The same is true after a DELETE. When no transaction can see it any more, it is dead. Postgres calls it a dead tuple.\n\nVACUUM looks for dead versions and frees their space for new rows. Postgres starts it by itself. This is called autovacuum. By default, it begins when about 20 percent of a table has changed.\n\nThe file usually does not get smaller. The free space stays inside and is used again. If much more space is lost than the rows need, we call it bloat.",
        table: {
          columns: ["Our test with 200,000 rows", "Size of the table", "Dead versions"],
          rows: [
            ["New table", "10 MB", "0"],
            ["After an UPDATE of all rows", "20 MB", "200,000"],
            ["After VACUUM", "20 MB, half of it free inside", "0"],
            [
              "After another UPDATE of all rows",
              "Still 20 MB, the space was used again",
              "200,000",
            ],
            ["After VACUUM FULL", "10 MB", "0"],
          ],
        },
        code: {
          language: "sql",
          title: "Look at your own database",
          code: `-- Which tables have the most dead versions?
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;

-- Which transactions have been open the longest?
SELECT pid, state, now() - xact_start AS open_for, left(query, 60) AS last_query
FROM pg_stat_activity
WHERE xact_start IS NOT NULL
ORDER BY xact_start;`,
        },
        points: [
          "An old transaction can stop the clean-up. In our test, one was still open, and VACUUM said: 200,000 are dead but not yet removable. After its end, all of them could go.",
          "VACUUM FULL makes the file small, but it writes the whole table again, and nobody can even read it meanwhile. Do not use it as a daily habit.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Do far more writes come in than one Postgres server can take, day and night?",
        ifYes: "Measure it. Then a database with LSM trees can be worth a look.",
        ifNo: "Stay with Postgres. For most apps, it is more than fast enough.",
      },
      {
        question: "Are the inserts slow, but the reads are fine?",
        ifYes: "Count the indexes. Remove those that no query uses.",
        ifNo: "Look at the slow query first, not at the storage.",
      },
      {
        question: "Does a table grow although the number of rows stays the same?",
        ifYes: "Look at n_dead_tup and at open transactions.",
        ifNo: "Growth with new rows is normal.",
      },
      {
        question: "May the last moment before a crash get lost, for example for click counts?",
        ifYes: "Then COMMIT need not wait for the SSD. Set this only for such data.",
        ifNo: "Leave the settings as they are. Never switch fsync off.",
      },
    ],
    howItWorks: [
      "You send an UPDATE. Postgres loads the block with the row into RAM.",
      "It adds a new version of the row and marks the old one as replaced.",
      "It writes a note about this for the log.",
      "At COMMIT, the notes go to the SSD, and you get the answer.",
      "Others who started earlier may still see the old version.",
      "A checkpoint writes the changed blocks to the files, and VACUUM removes dead versions.",
    ],
    wordsToKnow: [
      { term: "Storage engine", plain: "The part of a database that puts data into files." },
      { term: "Block", plain: "The unit in which data is read and written, 8 KB in Postgres." },
      { term: "B-tree", plain: "A sorted tree of blocks. New entries go into their place." },
      {
        term: "Heap",
        plain:
          "In Postgres: the table file, a pile of rows without order. Not the heap of a program.",
      },
      {
        term: "LSM tree",
        plain: "Collects writes in RAM, saves them as sorted files and merges these later.",
      },
      { term: "MemTable", plain: "The sorted list in RAM where an LSM tree collects new entries." },
      { term: "SSTable", plain: "A sorted file of an LSM tree. It is never changed." },
      { term: "Compaction", plain: "Merging files and throwing away old values." },
      {
        term: "Bloom filter",
        plain: "A small helper that can say: this key is surely not in this file.",
      },
      {
        term: "WAL",
        plain: "Write-ahead log: the file in which each change is written first.",
      },
      {
        term: "Checkpoint",
        plain: "The moment when changed blocks are written to the table files.",
      },
      {
        term: "MVCC",
        plain: "Several versions of a row, so that readers and writers do not wait.",
      },
      {
        term: "Dead tuple",
        plain: "An old version of a row that nobody can see any more.",
      },
      { term: "VACUUM", plain: "The clean-up that frees the space of dead versions." },
      { term: "Autovacuum", plain: "Postgres starts VACUUM by itself when enough has changed." },
      { term: "Bloat", plain: "Much more space in the file than the rows need." },
    ],
    realWork: [
      {
        situation: "A table has 2 million rows as always, but it takes three times the space",
        notice: "Queries that read the whole table become slower week by week.",
        think: "Many updates, and the clean-up cannot keep up.",
        act: "Look at n_dead_tup and last_autovacuum. Look for transactions that are open for hours, and end them. If autovacuum starts too late for this table, let it start earlier, for example at 5 percent.",
      },
      {
        situation: "Importing products takes the whole night",
        notice: "The table has twelve indexes.",
        think: "Each row causes one write in the table and one in each index.",
        act: "Look at idx_scan in pg_stat_user_indexes to see which indexes are never used. Check copies of the database too. Then remove them one by one. Keep those that guard a rule, such as a unique email.",
      },
      {
        situation: "Your app saves 5,000 small events, each with its own COMMIT",
        notice: "The CPU has little to do, but the import is slow.",
        think: "At each COMMIT, the database waits for the SSD.",
        act: "Measure the time for one COMMIT. Then put about 1,000 events into one INSERT or one transaction. If one fails, the whole group must be sent again.",
      },
      {
        situation: "A colleague wants to move to Cassandra, because LSM trees write faster",
        notice: "The app saves 50 orders per second and has many joins.",
        think: "Is writing our problem at all?",
        act: "Run a load test with the numbers that you expect in two years. 50 writes per second are little for Postgres. You would lose joins and easy transactions and win nothing.",
      },
      {
        situation: "The disk of the database server is full",
        notice: "The folder pg_wal takes most of the space.",
        think:
          "The log is kept because somebody still needs it, for example a copy that is switched off.",
        act: "Look at pg_replication_slots: which one is not active? Bring that copy back, or remove the slot if it is no longer needed. Never delete files in pg_wal by hand.",
      },
      {
        situation: "A small table with settings has 40 dead versions",
        notice: "A tool shows it in red: 40 percent dead.",
        think: "40 small versions fit into one block.",
        act: "Look at the size in KB, not only at the percent. Do nothing. Autovacuum starts for small tables after about 50 changes plus 20 percent.",
      },
    ],
    realWorldUse:
      "Your own shop on Postgres: Asha buys a lamp. Postgres adds an order, writes a new version of the lamp's row and new entries in the indexes. All this is noted in the log, and after COMMIT she sees: order saved.\n\nAt the same time, Ravi reads the page of this lamp. He does not wait. He sees the old stock until her transaction is done.\n\nNow think of a million sensors that each send a temperature every ten seconds. That is 100,000 writes per second, and nearly nobody changes old values. Here an LSM database such as Cassandra fits. It collects the values in RAM and writes them as sorted files.",
    edgeCases: [
      "The forgotten transaction: somebody types BEGIN and one UPDATE in a tool and goes home. All night, VACUUM can remove nothing that died since then. Fix: end it, and set idle_in_transaction_session_timeout, for example to one minute. Postgres then closes such connections.",
      "The table stays large after a big DELETE: you deleted 90 percent of the rows, but the file is as large as before. This is normal, the space inside is free for new rows. Fix: usually none. If you need the space on the disk, plan a VACUUM FULL at a quiet time.",
      "One index too many: the inserts get slower with every index that somebody added just in case. Fix: look which ones are used, and remove the others.",
      "The log is not a backup: it repairs the files after a crash. If you delete a table by mistake, the log repeats that too. Fix: make real backups, and try to restore one.",
    ],
    seniorEdgeCases: [
      "Not every open transaction stops VACUUM. We tested it. With the default level READ COMMITTED, a transaction that has only read and is now idle did not stop it. One that had written something did. So did one with REPEATABLE READ. A long query that is still running does as well.",
      "The quick update (HOT): if no indexed column changes and there is free space in the same block, Postgres needs no new index entries. In our test with fillfactor 50, which leaves half of each block free, all 20,000 updates were of this kind. After we added an index on the changed column, none was.",
      "The first change after a checkpoint is larger: Postgres then writes the whole block into the log, without its empty part, because a power cut can leave half a block in the file. In our test, the same small change took 456 bytes first and then 112. Very frequent checkpoints therefore make the log larger.",
      "Transaction numbers are used again: xmin has only 32 bits, about 4 billion values. VACUUM marks very old versions as visible for all, so that the numbers can start again. If it is blocked for too long, Postgres refuses new writes before data becomes wrong.",
      "COMMIT without waiting: with synchronous_commit = off, the answer comes before the note is on the SSD. After a crash, the last moments can be lost, but the files stay correct. With fsync = off, the files themselves can break.",
    ],
    codeExample: {
      language: "js",
      title: "mini-lsm.mjs: a tiny store with a log, a MemTable and sorted files",
      code: `import fs from "node:fs";

const memory = new Map(); // the newest values, in RAM
const files = () => fs.readdirSync(".").filter((f) => f.startsWith("sorted-"));

export function put(key, value) {
  fs.writeSync(log, JSON.stringify([key, value]) + "\\n"); // 1. note it in the log
  fs.fsyncSync(log); // 2. wait until the note is really on the SSD
  memory.set(key, value); // 3. now change the memory
}

export function flush() {
  const rows = [...memory].sort(([a], [b]) => (a < b ? -1 : 1));
  const name = \`sorted-\${String(files().length + 1).padStart(6, "0")}.json\`;
  fs.writeFileSync("new.tmp", JSON.stringify(rows), { flush: true });
  fs.renameSync("new.tmp", name); // the finished file appears in one step
  const folder = fs.openSync(".");
  fs.fsyncSync(folder); // now the new name is on the SSD too
  fs.closeSync(folder);
  fs.ftruncateSync(log); // these notes are no longer needed
  memory.clear();
}

export function get(key) {
  if (memory.has(key)) return memory.get(key);
  for (const name of files().sort().reverse()) {
    // the newest file first
    const row = JSON.parse(fs.readFileSync(name, "utf8")).find(([k]) => k === key);
    if (row) return row[1];
  }
}

// At the start, read the notes again. Half a line at the end was never confirmed.
const log = fs.openSync("wal.log", "a+");
const lines = fs.readFileSync("wal.log", "utf8").split("\\n").slice(0, -1);
for (const line of lines) memory.set(...JSON.parse(line));
if (memory.size > 0) flush();
else fs.ftruncateSync(log);

// put("lamp", 10); put("cup", 5); flush(); put("lamp", 9);
// get("lamp") is 9 (from memory), get("cup") is 5 (from the file)`,
    },
    fadedCode: {
      title: "First the log, then the answer",
      prompt:
        "Your small store must not lose a value after it has said: saved. What comes before the change in memory?",
      codeBefore: `function put(key, value) {
  const note = JSON.stringify([key, value]) + "\\n";
  `,
      codeAfter: `
  memory.set(key, value);
  return "saved";
}`,
      options: [
        {
          label: "setTimeout(() => fs.writeSync(log, note), 1000);",
          isCorrect: false,
          feedback: "For one second, the value is only in RAM. A crash in this time loses it.",
        },
        {
          label: "fs.writeSync(log, note); fs.fsyncSync(log);",
          isCorrect: true,
          feedback: "The note is written, and fsync waits until it is really on the SSD.",
        },
        {
          label: "fs.writeSync(log, note);",
          isCorrect: false,
          feedback:
            "Better, but the note may still be in the RAM of the operating system. A power cut loses it.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "200,000 measurements per second come in. Old values are never changed.",
        choices: ["A database with LSM trees", "Postgres with 10 indexes", "One large JSON file"],
        answer: "A database with LSM trees",
        why: "It collects writes in RAM and saves them in long, sorted pieces.",
      },
      {
        scenario: "A table is updated all day. The number of rows stays the same, the file grows.",
        choices: ["Too few indexes", "Dead row versions", "A broken log"],
        answer: "Dead row versions",
        why: "Each update leaves an old version. Check VACUUM and open transactions.",
      },
      {
        scenario: "The power goes out one second after COMMIT. The table file was not written yet.",
        choices: ["The order is lost", "The user must send it again", "The log brings it back"],
        answer: "The log brings it back",
        why: "The note was on the SSD before the answer. Postgres repeats it at the start.",
      },
      {
        scenario: "Ravi reads a row while Asha is changing it.",
        choices: ["Ravi waits", "Ravi gets the old version", "Ravi gets an error"],
        answer: "Ravi gets the old version",
        why: "With MVCC, readers do not wait for writers.",
      },
      {
        scenario: "Two people change the stock of the same lamp at the same moment.",
        choices: ["Both write at once", "One change is thrown away", "The second one waits"],
        answer: "The second one waits",
        why: "Two writers of one row still need a lock.",
      },
      {
        scenario: "An LSM database looks for a key that does not exist. It has 12 files.",
        choices: ["Bloom filters skip most files", "It must read all 12 files", "It asks the log"],
        answer: "Bloom filters skip most files",
        why: "A Bloom filter can say that a key is surely not in a file.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between a B-tree and an LSM tree?",
        "What are read and write amplification?",
        "How does a write-ahead log protect data in a crash?",
        "What is MVCC, and does it replace locks?",
        "Why does Postgres need VACUUM?",
        "A table grows without new rows. What do you check?",
      ],
      qa: [
        {
          question: "How does a B-tree take in a new entry?",
          sampleAnswer:
            "It walks from the top to the block where the entry belongs, and puts it there in sorted order. If the block is full, it is split. So reading one key or a range is quick and predictable.\n\nThe price is that each index must be changed at each insert, and random keys touch blocks all over the tree. In Postgres, the indexes are B-trees, and the table is an unordered heap.",
        },
        {
          question: "What does an LSM tree do differently, and what does it cost?",
          sampleAnswer:
            "It collects writes in a sorted list in RAM and saves them as sorted files that never change. So writing is cheap, because long pieces are written in one go.\n\nReading can be more work, because a key may be in several files. Bloom filters skip most of them. And the files must be merged in the background, which needs CPU, SSD time and free space.",
        },
        {
          question: "What are read and write amplification?",
          sampleAnswer:
            "Write amplification: the SSD writes more than I changed. In a B-tree, a small entry costs a whole block, and that for each index. In an LSM tree, merging writes the same data again.\n\nRead amplification: one read has to look in several places. A B-tree has one way down. An LSM tree may have to look into several files, and Bloom filters skip most of them.",
        },
        {
          question: "Why is a COMMIT safe although the table file has not been written yet?",
          sampleAnswer:
            "Because the change is already in the write-ahead log on the SSD. COMMIT waits for that. It is one short piece at the end of a file, so it is quicker than writing all changed blocks.\n\nAfter a crash, Postgres starts at the last checkpoint and repeats the changes from the log. Transactions without a COMMIT stay invisible.",
        },
        {
          question: "What is MVCC, and do we still need locks?",
          sampleAnswer:
            "An UPDATE writes a new version of the row and keeps the old one. Each transaction sees the versions that fit its moment. So readers do not wait for writers, and writers do not wait for readers.\n\nWe still need locks. If two transactions change the same row, the second one waits. Also FOR UPDATE and ALTER TABLE take locks.",
        },
        {
          question: "Why does Postgres need VACUUM, and what can stop it?",
          sampleAnswer:
            "Updates and deletes leave old versions in the table. VACUUM removes those that nobody can see any more, so that the space can be used again. Normally autovacuum does this by itself.\n\nAn old transaction can stop it, because it might still need these versions. So I look for transactions that have been open for a long time, and set a time limit for idle ones.",
        },
      ],
    },
    quiz: {
      question:
        "You update all 200,000 rows of a table. Then VACUUM runs, and no other transaction is open. What is true?",
      options: [
        {
          label: "The file is as small as before the update",
          isCorrect: false,
          feedback: "Only VACUUM FULL writes a new, small file. The normal one frees space inside.",
        },
        {
          label: "The file stays larger, but the free space is used again",
          isCorrect: true,
          feedback:
            "Right. In our test it stayed at 20 MB, also after the next update of all rows.",
        },
        {
          label: "The old versions stay for ever",
          isCorrect: false,
          feedback: "No transaction needs them any more, so VACUUM removes them.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Database SSD-യിലേക്ക് എങ്ങനെ എഴുതുന്നു",
        oneLiner:
          "Database ഡാറ്റ വേഗം കണ്ടെത്തണം, വേഗം save ചെയ്യണം, crash വന്നാലും ഒന്നും നഷ്ടപ്പെടരുത്. B-tree ഓരോന്നും അതിന്റെ സ്ഥാനത്ത് ക്രമത്തിൽ വെക്കും, LSM tree writes ശേഖരിച്ച് പിന്നീട് ക്രമമുള്ള ഫയലുകളാക്കും. SSD-യിലെ ഒരു log ഓരോ മാറ്റവും ആദ്യം save ചെയ്യും. മറ്റുള്ളവർ എഴുതുമ്പോഴും വായിക്കാൻ row-യുടെ പഴയ versions സഹായിക്കും.",
        whatIsIt:
          "Database ഡാറ്റ സൂക്ഷിക്കുന്നത് SSD-യിലെ ഫയലുകളിലാണ്. അത് blocks ആയാണ് വായിക്കുന്നതും എഴുതുന്നതും, Postgres-ൽ ഓരോന്നും 8 KB. കൂടെക്കൂടെ വേണ്ട blocks RAM-ലും വെക്കും, കാരണം RAM വളരെ വേഗമുള്ളതാണ്.\n\nഡാറ്റ ഫയലുകളിൽ എങ്ങനെ കിടക്കണമെന്ന് തീരുമാനിക്കുന്ന ഭാഗത്തിന് storage engine എന്ന് പറയും. അതിന് മൂന്ന് ചോദ്യങ്ങൾക്ക് ഉത്തരം വേണം.\n\nഒരു entry എങ്ങനെ കണ്ടെത്തും, പുതിയത് എവിടെ വെക്കും? B-tree, LSM tree എന്നിവ രണ്ട് ഉത്തരങ്ങളാണ്. ഇടയ്ക്ക് കറന്റ് പോയാലോ? Write-ahead log ആണ് ഉത്തരം. ഒരാൾ വായിക്കുമ്പോൾ മറ്റൊരാൾ എഴുതിയാലോ? MVCC ആണ് ഉത്തരം.\n\nഇതൊന്നും നിങ്ങൾ program ചെയ്യേണ്ട. പക്ഷേ അനുഭവിക്കും: പതുക്കെയായ inserts-ൽ, വളരുന്ന tables-ൽ, COMMIT-ന് വേണ്ട സമയത്തിൽ.",
        whyItMatters:
          "200,000 rows ഉള്ള ഒരു table 10 MB-ക്ക് പകരം 20 MB എടുക്കുന്നു എന്ന് കരുതുക. ആരും row ചേർത്തിട്ടില്ല. ഓരോ update-ഉം ഒരു പഴയ version ബാക്കിവെക്കുമെന്ന് അറിയാമെങ്കിൽ എവിടെ നോക്കണമെന്ന് അറിയാം.\n\nഅല്ലെങ്കിൽ വൈകുന്നേരം ആരോ ഒരു transaction തുറന്നുവെച്ച് മറന്നു. പിറ്റേന്ന് രാവിലെ database പതുക്കെ, ഒന്നും നീക്കാൻ പറ്റിയില്ലെന്ന് വൃത്തിയാക്കൽ പറയുന്നു.\n\nCommands മാത്രമാണോ, അവ എന്ത് ചെയ്യുന്നു എന്നതും അറിയാമോ എന്ന് interview-ൽ ഈ വിഷയം കാണിക്കും. Table ഫയൽ ഇതുവരെ മാറിയിട്ടില്ലെങ്കിലും COMMIT സുരക്ഷിതമാകുന്നത് എന്തുകൊണ്ട്? ഈ പാഠം കഴിഞ്ഞാൽ നിങ്ങൾക്ക് ഉത്തരം പറയാം.",
        analogy:
          "Record room-ലെ ക്ലർക്ക് എങ്ങനെ പണിയെടുക്കുന്നു എന്ന് നോക്കാം. ഒരു folder തൊടുന്നതിന് മുൻപ് അയാൾ മാറ്റം ഒരു നോട്ട്ബുക്കിൽ എഴുതും. കറന്റ് പോയാൽ നോട്ട്ബുക്ക് വായിച്ച് ബാക്കിയുള്ളത് വീണ്ടും ചെയ്യും. ഇതാണ് write-ahead log.\n\nFolder-ൽ അയാൾ ഒന്നും മായ്ക്കില്ല. പുതിയ ഒരു കടലാസ് വെക്കും, പഴയതിൽ മാറ്റി എന്ന് അടയാളമിടും. പഴയ കടലാസ് വായിച്ചുകൊണ്ടിരിക്കുന്നയാൾക്ക് വായിച്ചുതീർക്കാം. പിന്നീട് വൃത്തിയാക്കുന്നയാൾ പഴയ കടലാസുകൾ എടുത്തുമാറ്റും.\n\nFolders കണ്ടെത്താൻ ക്രമത്തിൽ വെച്ച cards-ന്റെ ഒരു പെട്ടിയുണ്ട്. പുതിയ card കൃത്യം അതിന്റെ സ്ഥാനത്ത് പോകും. അതാണ് B-tree. മറ്റൊരു കടയിൽ പുതിയ cards ആദ്യം ഒരു ട്രേയിൽ ശേഖരിച്ച്, പിന്നീട് ക്രമത്തിലുള്ള ഒരു കെട്ടായി ഷെൽഫിൽ വെക്കും. അതാണ് LSM tree.",
        analogyTable: {
          columns: ["Record room-ൽ", "Database-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ക്ലർക്ക്", "Database പ്രോഗ്രാം", "ഡാറ്റ വായിക്കും, മാറ്റും"],
            ["നോട്ട്ബുക്ക്", "Write-ahead log (WAL)", "ഓരോ മാറ്റവും ആദ്യം ഇവിടെ എഴുതും"],
            ["ഒരു folder", "Row", "ഉദാഹരണത്തിന് ഒരു product"],
            ["Folder-ലെ ഒരു കടലാസ്", "Row version", "ഒരു നിശ്ചിത നിമിഷം മുതൽ row എങ്ങനെയായിരുന്നു എന്ന്"],
            ["വൃത്തിയാക്കുന്നയാൾ", "VACUUM", "ആർക്കും വേണ്ടാത്ത കടലാസുകൾ മാറ്റും"],
            ["ക്രമത്തിലുള്ള cards-ന്റെ പെട്ടി", "B-tree", "പുതിയ card കൃത്യം അതിന്റെ സ്ഥാനത്ത്"],
            ["പുതിയ cards-ന്റെ ട്രേ", "LSM tree-യുടെ MemTable", "പുതിയ entries RAM-ൽ ശേഖരിക്കും"],
            ["ഷെൽഫിലെ ക്രമത്തിലുള്ള ഒരു കെട്ട്", "LSM tree-യുടെ SSTable", "ഒരിക്കലും മാറ്റാത്ത, പൂർത്തിയായ ഫയൽ"],
          ],
        },
        sections: [
          {
            heading: "B-tree: ഓരോന്നും അതിന്റെ സ്ഥാനത്ത്",
            body: "Blocks കൊണ്ടുള്ള ഒരു മരമാണ് B-tree. ഏറ്റവും മുകളിലെ block പറയും: M വരെ ഇടത്തോട്ട്, N മുതൽ വലത്തോട്ട്. ദശലക്ഷക്കണക്കിന് entries ഉണ്ടെങ്കിലും ഇങ്ങനെ മൂന്നോ നാലോ ചുവടിൽ ശരിയായ block-ൽ എത്തും. എല്ലാ entries-ഉം ക്രമത്തിലാണ്.\n\nപുതിയ entry അതിന്റെ സ്ഥാനമുള്ള block-ലേക്ക് പോകും. ആ block RAM-ൽ മാറ്റും, പിന്നീട് SSD-യിൽ എഴുതും. Block നിറഞ്ഞെങ്കിൽ അത് രണ്ടാക്കും.\n\nPostgres-ൽ indexes ആണ് B-trees. Table അങ്ങനെയല്ല. അത് heap ആണ്, ക്രമമില്ലാത്ത ഒരു കൂമ്പാരം, സ്ഥലമുള്ളിടത്ത് row കിടക്കും. InnoDB ഉള്ള MySQL-ൽ table തന്നെ primary key ക്രമത്തിലുള്ള ഒരു B-tree ആണ്. MongoDB-യും സാധാരണയായി B-trees ഉപയോഗിക്കുന്നു.",
            table: {
              columns: ["200,000 inserts ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റ്", "സമയം", "Log-ൽ എഴുതിയത്"],
              rows: [
                ["Primary key മാത്രമുള്ള table", "ഏകദേശം 0.3 s", "29 MB"],
                ["5 indexes കൂടി ഉള്ളപ്പോൾ", "ഏകദേശം 2 s", "101 MB"],
              ],
            },
            points: [
              "Write amplification എന്നാൽ നിങ്ങൾ മാറ്റിയതിനേക്കാൾ കൂടുതൽ SSD എഴുതേണ്ടിവരുന്നത്. ഒരു insert പല writes ആകും, row-യും ഓരോ index-ലും ഒരു entry-യും. ചെറിയ ഒരു entry-ക്ക് പോലും പിന്നീട് 8 KB ഉള്ള ഒരു block മുഴുവൻ എഴുതും.",
              "Random keys മരത്തിന്റെ എല്ലായിടത്തേക്കും ചാടും. ഞങ്ങളുടെ ടെസ്റ്റിൽ പത്തുലക്ഷം random ids (uuid version 4) 38 MB ഉള്ള index ഉണ്ടാക്കി. സമയത്തിനൊപ്പം വളരുന്ന ids (Postgres 18-ലെ uuidv7) 30 MB മാത്രം, വേഗവും കൂടുതൽ.",
            ],
          },
          {
            heading: "LSM tree: ആദ്യം ശേഖരിക്കുക, പിന്നീട് ക്രമമുള്ള ഫയലാക്കുക",
            body: "എഴുതുമ്പോൾ LSM tree SSD-യിൽ ശരിയായ സ്ഥാനം തിരയില്ല. പുതിയ entry RAM-ലെ ക്രമമുള്ള ഒരു list-ലേക്ക് പോകും, അതാണ് MemTable. അത് വേഗമാണ്.\n\nList നിറഞ്ഞാൽ അത് ക്രമത്തിലുള്ള ഒരു ഫയലായി ഒറ്റയടിക്ക് SSD-യിൽ എഴുതും. ഈ ഫയലിന് SSTable എന്ന് പറയും, പിന്നെ ഒരിക്കലും അത് മാറ്റില്ല. അതേ key-യുടെ പുതിയ value പുതിയ ഫയലിൽ വരും.\n\nഅതുകൊണ്ട് വായിക്കുമ്പോൾ പലയിടത്ത് നോക്കേണ്ടിവരാം: ആദ്യം RAM-ൽ, പിന്നെ ഫയലുകളിൽ, ഏറ്റവും പുതിയത് ആദ്യം. പിന്നണിയിൽ ഫയലുകൾ ഒന്നിപ്പിക്കും, പഴയ values കളയും. ഇതിന് compaction എന്ന് പറയും.",
            table: {
              columns: ["താരതമ്യം", "B-tree", "LSM tree"],
              rows: [
                ["ഒരു write", "മരത്തിലെ അതിന്റെ സ്ഥാനത്തേക്ക്", "RAM-ലേക്ക്, പിന്നീട് പുതിയ ഫയലിലേക്ക്"],
                ["ഒരു key വായിക്കാൻ", "മരത്തിലൂടെ ഒരു വഴി", "ചിലപ്പോൾ പല ഫയലുകൾ"],
                [
                  "ഒരു range, ഉദാഹരണത്തിന് മേയ് മുതൽ ജൂൺ വരെ",
                  "വേഗം, entries ക്രമത്തിൽ കിടക്കുന്നു",
                  "നല്ലത്, പക്ഷേ പല ഫയലുകൾ ഒരുമിച്ച് വായിക്കണം",
                ],
                ["പിന്നണിയിലെ ജോലി", "മരത്തിന് മാത്രമായി കുറവ്", "ഫയലുകൾ ഒന്നിപ്പിക്കൽ, വീണ്ടും വീണ്ടും"],
                ["ഉപയോഗിക്കുന്നത്", "Postgres, MySQL, MongoDB", "Cassandra, RocksDB"],
              ],
            },
            points: [
              "ഒരു key-ക്കായി പല ഫയലുകൾ നോക്കുന്നതിന് read amplification എന്ന് പറയും. Bloom filter സഹായിക്കും: ഈ key ഈ ഫയലിൽ തീർച്ചയായും ഇല്ല എന്ന് പറയാൻ കഴിയുന്ന, RAM-ലെ ചെറിയൊരു കുറിപ്പ്. അപ്പോൾ ആ ഫയൽ ഒഴിവാക്കാം.",
              "LSM trees-ഉം ഡാറ്റ ഒന്നിലധികം തവണ എഴുതും, കാരണം ഒന്നിപ്പിക്കുമ്പോൾ വീണ്ടും എഴുതണം. പക്ഷേ നീളമുള്ള കഷണങ്ങളായാണ് എഴുതുന്നത്, ചെറിയ പലതിനേക്കാൾ SSD-ക്ക് അതാണ് നല്ലത്.",
              "Delete ചെയ്യുന്നതും ഒരു write ആണ്. Key പോയി എന്ന് ഒരു അടയാളം പറയും. ഫയലുകൾ ഒന്നിപ്പിക്കുമ്പോൾ മാത്രമേ സ്ഥലം തിരികെ കിട്ടൂ.",
              "LSM tree-ക്കും ഒരു log വേണം. RAM-ൽ മാത്രമുള്ളത് crash കഴിഞ്ഞാൽ പോകും.",
            ],
          },
          {
            heading: "Write-ahead log: ആദ്യം എഴുതിവെക്കുക",
            body: "ഒരു വിൽപ്പന പലയിടത്തെ blocks മാറ്റും: order, stock, indexes. ഓരോ മറുപടിക്കും മുൻപ് അവയെല്ലാം SSD-യിൽ എഴുതിയാൽ പതുക്കെയാകും. RAM-ൽ മാത്രമാണെങ്കിൽ കറന്റ് പോയാൽ നഷ്ടപ്പെടും.\n\nഅതുകൊണ്ട് Postgres ഓരോ മാറ്റത്തെക്കുറിച്ചും ഒരു ചെറിയ കുറിപ്പ് ഒരു ഫയലിന്റെ അവസാനത്തിൽ എഴുതും. അതാണ് write-ahead log, അഥവാ WAL. COMMIT-ൽ ഈ കുറിപ്പ് ശരിക്കും SSD-യിൽ എത്തുന്നതുവരെ കാത്തിരിക്കും. അതിനുശേഷമേ save ആയി എന്ന മറുപടി കിട്ടൂ. Table ഫയലുകൾ പിന്നീട്.\n\nCrash കഴിഞ്ഞാൽ Postgres log വായിച്ച് ഫയലുകളിൽ ഇല്ലാത്ത മാറ്റങ്ങൾ വീണ്ടും ചെയ്യും. COMMIT ചെയ്യാത്ത transactions-ന്റെ മാറ്റങ്ങൾ ആരും കാണില്ല.",
            numbered: true,
            points: [
              "മാറ്റം RAM-ൽ വരുത്തും, അതിനെക്കുറിച്ച് ഒരു കുറിപ്പ് തയ്യാറാക്കും.",
              "COMMIT: കുറിപ്പുകൾ log-ൽ എഴുതും, അവ SSD-യിൽ ഉണ്ടെന്ന് fsync ഉറപ്പാക്കും.",
              "ആപ്പിന് മറുപടി കിട്ടും.",
              "പിന്നീട് ഒരു checkpoint മാറിയ എല്ലാ blocks-ഉം table ഫയലുകളിൽ എഴുതും. സാധാരണ setting-ൽ, മാറ്റങ്ങൾ ഉള്ളപ്പോൾ കുറഞ്ഞത് ഓരോ 5 മിനിറ്റിലും.",
              "Crash കഴിഞ്ഞാൽ അവസാനത്തെ checkpoint മുതലുള്ള log മാത്രം വീണ്ടും ചെയ്താൽ മതി.",
            ],
            table: {
              columns: ["ഒരു ചെറിയ മാറ്റം save ചെയ്യാൻ", "മറുപടിക്ക് മുൻപ് SSD-യിൽ എത്തേണ്ടത് എത്ര?"],
              rows: [
                ["Log ഇല്ലെങ്കിൽ: മാറിയ ഓരോ block-ഉം", "ഓരോന്നിനും 8 KB, പല സ്ഥലങ്ങളിൽ"],
                [
                  "Log ഉണ്ടെങ്കിൽ",
                  "ഒരു ഫയലിന്റെ അവസാനത്തിൽ ഒരു block. ഞങ്ങളുടെ കുറിപ്പിന് ഏകദേശം 110 bytes മാത്രം, അതുകൊണ്ട് ഒരുപാട് കുറിപ്പുകൾ അതിൽ കൊള്ളും",
                ],
              ],
            },
          },
          {
            heading: "MVCC vs locking: മറ്റുള്ളവർ എഴുതുമ്പോൾ വായിക്കുക",
            body: "മറ്റൊരാൾ ഇപ്പോൾ മാറ്റിക്കൊണ്ടിരിക്കുന്ന row നിങ്ങൾ വായിച്ചാൽ എന്ത് സംഭവിക്കണം? Locks മാത്രമാണെങ്കിൽ നിങ്ങൾ കാത്തിരിക്കണം, അല്ലെങ്കിൽ അയാൾ നിങ്ങൾക്കായി കാത്തിരിക്കണം.\n\nപകരം Postgres ഒരു row-യുടെ പല versions സൂക്ഷിക്കും. ഇതിന് MVCC എന്ന് പറയും, multi-version concurrency control. എഴുതുന്നയാൾ പുതിയ version ഉണ്ടാക്കും. അയാൾ commit ചെയ്യുന്നതുവരെ നിങ്ങൾ പഴയത് കാണും. ആരും കാത്തിരിക്കില്ല.\n\nഓരോ version-നും xmin എന്ന ഒളിഞ്ഞിരിക്കുന്ന നമ്പറുണ്ട്: അത് ഉണ്ടാക്കിയ transaction. xmax എന്ന മറ്റൊന്നിൽ അതിനെ മാറ്റിയതോ lock ചെയ്തതോ ആയ transaction. ഫയലിലെ സ്ഥാനമാണ് ctid. Sample-ൽ യഥാർത്ഥ values കാണാം.",
            code: {
              language: "sql",
              title: "An UPDATE writes a new version",
              code: `CREATE TABLE lamps (id int PRIMARY KEY, stock int NOT NULL);
INSERT INTO lamps VALUES (1, 10);

SELECT ctid, xmin, stock FROM lamps;
-- (0,1) | 12579 | 10     block 0, place 1

UPDATE lamps SET stock = 9 WHERE id = 1;

SELECT ctid, xmin, stock FROM lamps;
-- (0,2) | 12580 | 9      block 0, place 2: a new version`,
            },
            table: {
              columns: ["ഒരേ സമയം, ഒരേ row-യിൽ", "ആരെങ്കിലും കാത്തിരിക്കണോ?"],
              rows: [
                ["രണ്ടുപേർ വായിക്കുന്നു", "വേണ്ട"],
                ["ഒരാൾ വായിക്കുന്നു, ഒരാൾ എഴുതുന്നു", "വേണ്ട. വായിക്കുന്നയാൾ അവസാനം save ചെയ്ത version കാണും"],
                ["രണ്ടുപേർ എഴുതുന്നു", "വേണം. ആദ്യത്തേത് തീരാൻ രണ്ടാമത്തെയാൾ കാത്തിരിക്കും"],
                ["ഒരാൾ FOR UPDATE ചേർത്ത് വായിക്കുന്നു, ഒരാൾ എഴുതുന്നു", "വേണം. FOR UPDATE row lock എടുക്കും"],
              ],
            },
            points: [
              "ഞങ്ങളുടെ ടെസ്റ്റ്: A stock 9-ൽ നിന്ന് 5 ആക്കി, COMMIT-ന് മുൻപ് ഞങ്ങൾ മനഃപൂർവം 3 സെക്കൻഡ് കാത്തു. ഇതിനിടയിൽ വായിച്ചയാൾക്ക് ഉടനെ 9 കിട്ടി. B-ക്ക് 1 കുറയ്ക്കണമായിരുന്നു, കാത്തിരിക്കേണ്ടിവന്നു, പിന്നെ 4 കിട്ടി.",
              "അതായത് MVCC locks-ന് പകരമല്ല. വായിക്കുന്നവരും എഴുതുന്നവരും തമ്മിലുള്ള കാത്തിരിപ്പ് മാത്രമാണ് അത് ഒഴിവാക്കുന്നത്.",
              "MongoDB-യും ഉള്ളിൽ ഏതാണ്ട് ഇങ്ങനെയാണ്: മറ്റുള്ളവർ എഴുതുമ്പോൾ വായിക്കുന്നവർ ഉറച്ച ഒരു അവസ്ഥ കാണും.",
            ],
          },
          {
            heading: "VACUUM, bloat: ആര് വൃത്തിയാക്കും?",
            body: "UPDATE കഴിഞ്ഞാലും പഴയ version table-ൽ തന്നെ കിടക്കും. DELETE കഴിഞ്ഞാലും അങ്ങനെ തന്നെ. ഒരു transaction-നും ഇനി അത് കാണാൻ പറ്റില്ലെങ്കിൽ അത് dead ആണ്. Postgres അതിനെ dead tuple എന്ന് വിളിക്കും.\n\nVACUUM dead versions കണ്ടെത്തി ആ സ്ഥലം പുതിയ rows-ന് കൊടുക്കും. Postgres അത് തനിയെ തുടങ്ങും. ഇതിന് autovacuum എന്ന് പറയും. സാധാരണ setting-ൽ table-ന്റെ ഏകദേശം 20 ശതമാനം മാറിയാൽ തുടങ്ങും.\n\nഫയൽ മിക്കപ്പോഴും ചെറുതാകില്ല. ഒഴിഞ്ഞ സ്ഥലം ഉള്ളിൽ തന്നെ നിൽക്കും, വീണ്ടും ഉപയോഗിക്കും. Rows-ന് വേണ്ടതിനേക്കാൾ വളരെ കൂടുതൽ സ്ഥലം പോയാൽ അതിനെ bloat എന്ന് പറയും.",
            table: {
              columns: ["200,000 rows ഉള്ള ഞങ്ങളുടെ ടെസ്റ്റ്", "Table-ന്റെ വലിപ്പം", "Dead versions"],
              rows: [
                ["പുതിയ table", "10 MB", "0"],
                ["എല്ലാ rows-ഉം UPDATE ചെയ്തശേഷം", "20 MB", "200,000"],
                ["VACUUM കഴിഞ്ഞ്", "20 MB, പകുതി ഉള്ളിൽ ഒഴിവ്", "0"],
                [
                  "എല്ലാ rows-ഉം വീണ്ടും UPDATE ചെയ്തശേഷം",
                  "ഇപ്പോഴും 20 MB, ആ സ്ഥലം വീണ്ടും ഉപയോഗിച്ചു",
                  "200,000",
                ],
                ["VACUUM FULL കഴിഞ്ഞ്", "10 MB", "0"],
              ],
            },
            code: {
              language: "sql",
              title: "Look at your own database",
              code: `-- Which tables have the most dead versions?
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;

-- Which transactions have been open the longest?
SELECT pid, state, now() - xact_start AS open_for, left(query, 60) AS last_query
FROM pg_stat_activity
WHERE xact_start IS NOT NULL
ORDER BY xact_start;`,
            },
            points: [
              "പഴയ ഒരു transaction-ന് വൃത്തിയാക്കൽ തടയാൻ കഴിയും. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരെണ്ണം തുറന്നിരുന്നു, VACUUM പറഞ്ഞു: 200,000 are dead but not yet removable. അത് തീർന്നപ്പോൾ എല്ലാം നീക്കാൻ പറ്റി.",
              "VACUUM FULL ഫയൽ ചെറുതാക്കും, പക്ഷേ table മുഴുവൻ വീണ്ടും എഴുതും, ആ സമയം ആർക്കും വായിക്കാൻ പോലും പറ്റില്ല. ഇത് ദിവസേനയുള്ള ശീലമാക്കരുത്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഒരു Postgres server-ന് താങ്ങാവുന്നതിലും വളരെ കൂടുതൽ writes രാവും പകലും വരുന്നുണ്ടോ?",
            ifYes: "അളക്കുക. എന്നിട്ട് LSM trees ഉള്ള ഒരു database നോക്കാം.",
            ifNo: "Postgres-ൽ തുടരുക. മിക്ക ആപ്പുകൾക്കും അത് ആവശ്യത്തിലധികം വേഗമുള്ളതാണ്.",
          },
          {
            question: "Inserts പതുക്കെയാണ്, പക്ഷേ reads കുഴപ്പമില്ല, അങ്ങനെയാണോ?",
            ifYes: "Indexes എണ്ണുക. ഒരു query-യും ഉപയോഗിക്കാത്തവ കളയുക.",
            ifNo: "ആദ്യം പതുക്കെയായ query നോക്കുക, storage അല്ല.",
          },
          {
            question: "Rows-ന്റെ എണ്ണം മാറാതെ table വളരുന്നുണ്ടോ?",
            ifYes: "n_dead_tup-ഉം തുറന്നിരിക്കുന്ന transactions-ഉം നോക്കുക.",
            ifNo: "പുതിയ rows വരുമ്പോൾ വളരുന്നത് സാധാരണമാണ്.",
          },
          {
            question: "Crash-ന് തൊട്ടുമുൻപുള്ള നിമിഷം നഷ്ടപ്പെട്ടാൽ കുഴപ്പമില്ലേ, ഉദാഹരണത്തിന് click എണ്ണം?",
            ifYes: "എങ്കിൽ COMMIT SSD-ക്കായി കാത്തിരിക്കേണ്ട. അത്തരം ഡാറ്റയ്ക്ക് മാത്രം അങ്ങനെ വെക്കുക.",
            ifNo: "Settings അങ്ങനെതന്നെ വെക്കുക. fsync ഒരിക്കലും ഓഫ് ചെയ്യരുത്.",
          },
        ],
        howItWorks: [
          "നിങ്ങൾ ഒരു UPDATE അയക്കുന്നു. Row ഉള്ള block Postgres RAM-ലേക്ക് എടുക്കുന്നു.",
          "Row-യുടെ പുതിയ version ചേർക്കുന്നു, പഴയതിൽ മാറ്റി എന്ന് അടയാളമിടുന്നു.",
          "ഇതിനെക്കുറിച്ച് log-നായി ഒരു കുറിപ്പ് എഴുതുന്നു.",
          "COMMIT-ൽ കുറിപ്പുകൾ SSD-യിലേക്ക് പോകുന്നു, നിങ്ങൾക്ക് മറുപടി കിട്ടുന്നു.",
          "നേരത്തെ തുടങ്ങിയ മറ്റുള്ളവർ ഇപ്പോഴും പഴയ version കണ്ടേക്കാം.",
          "Checkpoint മാറിയ blocks ഫയലുകളിൽ എഴുതുന്നു, VACUUM dead versions നീക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "Storage engine", plain: "ഡാറ്റ ഫയലുകളിൽ വെക്കുന്ന, database-ന്റെ ഭാഗം." },
          { term: "Block", plain: "ഡാറ്റ വായിക്കുകയും എഴുതുകയും ചെയ്യുന്ന അളവ്, Postgres-ൽ 8 KB." },
          { term: "B-tree", plain: "ക്രമത്തിലുള്ള blocks-ന്റെ മരം. പുതിയ entries അവയുടെ സ്ഥാനത്ത് പോകും." },
          {
            term: "Heap",
            plain: "Postgres-ൽ: table ഫയൽ, ക്രമമില്ലാത്ത rows-ന്റെ കൂമ്പാരം. പ്രോഗ്രാമിന്റെ heap അല്ല.",
          },
          {
            term: "LSM tree",
            plain: "Writes RAM-ൽ ശേഖരിച്ച്, ക്രമമുള്ള ഫയലുകളായി save ചെയ്ത്, പിന്നീട് ഒന്നിപ്പിക്കും.",
          },
          { term: "MemTable", plain: "LSM tree പുതിയ entries ശേഖരിക്കുന്ന, RAM-ലെ ക്രമമുള്ള list." },
          { term: "SSTable", plain: "LSM tree-യുടെ ക്രമമുള്ള ഫയൽ. അത് ഒരിക്കലും മാറ്റില്ല." },
          { term: "Compaction", plain: "ഫയലുകൾ ഒന്നിപ്പിച്ച് പഴയ values കളയുന്നത്." },
          {
            term: "Bloom filter",
            plain: "ഈ key ഈ ഫയലിൽ തീർച്ചയായും ഇല്ല എന്ന് പറയാൻ കഴിയുന്ന ചെറിയ സഹായി.",
          },
          {
            term: "WAL",
            plain: "Write-ahead log: ഓരോ മാറ്റവും ആദ്യം എഴുതുന്ന ഫയൽ.",
          },
          { term: "Checkpoint", plain: "മാറിയ blocks table ഫയലുകളിൽ എഴുതുന്ന സമയം." },
          {
            term: "MVCC",
            plain: "ഒരു row-യുടെ പല versions, വായിക്കുന്നവരും എഴുതുന്നവരും കാത്തിരിക്കാതിരിക്കാൻ.",
          },
          {
            term: "Dead tuple",
            plain: "ആർക്കും ഇനി കാണാൻ പറ്റാത്ത, row-യുടെ പഴയ version.",
          },
          { term: "VACUUM", plain: "Dead versions-ന്റെ സ്ഥലം ഒഴിച്ചെടുക്കുന്ന വൃത്തിയാക്കൽ." },
          { term: "Autovacuum", plain: "ആവശ്യത്തിന് മാറ്റം വന്നാൽ Postgres തനിയെ VACUUM തുടങ്ങുന്നത്." },
          { term: "Bloat", plain: "Rows-ന് വേണ്ടതിനേക്കാൾ വളരെ കൂടുതൽ സ്ഥലം ഫയലിൽ." },
        ],
        realWork: [
          {
            situation: "Table-ൽ എപ്പോഴത്തെയും പോലെ 20 ലക്ഷം rows, പക്ഷേ മൂന്നിരട്ടി സ്ഥലം എടുക്കുന്നു",
            notice: "Table മുഴുവൻ വായിക്കുന്ന queries ഓരോ ആഴ്ചയും കൂടുതൽ പതുക്കെയാകുന്നു.",
            think: "ഒരുപാട് updates, വൃത്തിയാക്കലിന് ഒപ്പമെത്താൻ പറ്റുന്നില്ല.",
            act: "n_dead_tup, last_autovacuum എന്നിവ നോക്കുക. മണിക്കൂറുകളായി തുറന്നിരിക്കുന്ന transactions കണ്ടെത്തി അവസാനിപ്പിക്കുക. ഈ table-ന് autovacuum വൈകിയാണ് തുടങ്ങുന്നതെങ്കിൽ നേരത്തെയാക്കുക, ഉദാഹരണത്തിന് 5 ശതമാനത്തിൽ.",
          },
          {
            situation: "Products import ചെയ്യാൻ ഒരു രാത്രി മുഴുവൻ വേണം",
            notice: "Table-ന് പന്ത്രണ്ട് indexes ഉണ്ട്.",
            think: "ഓരോ row-യും table-ൽ ഒരു write-ഉം ഓരോ index-ലും ഒരു write-ഉം ഉണ്ടാക്കും.",
            act: "ഒരിക്കലും ഉപയോഗിക്കാത്ത indexes ഏതെന്ന് കാണാൻ pg_stat_user_indexes-ലെ idx_scan നോക്കുക. Database-ന്റെ copies-ലും നോക്കുക. പിന്നെ ഓരോന്നായി കളയുക. Unique email പോലെ ഒരു നിയമം കാക്കുന്നവ നിലനിർത്തുക.",
          },
          {
            situation: "ആപ്പ് 5,000 ചെറിയ events save ചെയ്യുന്നു, ഓരോന്നിനും സ്വന്തം COMMIT",
            notice: "CPU-വിന് കാര്യമായ പണിയില്ല, എന്നിട്ടും import പതുക്കെ.",
            think: "ഓരോ COMMIT-ലും database SSD-ക്കായി കാത്തിരിക്കും.",
            act: "ഒരു COMMIT-ന് എത്ര സമയം വേണമെന്ന് അളക്കുക. പിന്നെ ഏകദേശം 1,000 events ഒരു INSERT-ലോ ഒരു transaction-ലോ ആക്കുക. ഒന്ന് പരാജയപ്പെട്ടാൽ ആ കൂട്ടം മുഴുവൻ വീണ്ടും അയക്കണം.",
          },
          {
            situation:
              "LSM trees വേഗത്തിൽ എഴുതും എന്നതുകൊണ്ട് Cassandra-യിലേക്ക് മാറണമെന്ന് ഒരു സഹപ്രവർത്തകൻ പറയുന്നു",
            notice: "ആപ്പ് സെക്കൻഡിൽ 50 orders save ചെയ്യുന്നു, ഒരുപാട് joins ഉണ്ട്.",
            think: "എഴുത്താണോ ശരിക്കും നമ്മുടെ പ്രശ്നം?",
            act: "രണ്ട് വർഷം കഴിഞ്ഞ് പ്രതീക്ഷിക്കുന്ന സംഖ്യകൾ വെച്ച് ഒരു load test ഓടിക്കുക. സെക്കൻഡിൽ 50 writes Postgres-ന് ചെറുതാണ്. Joins-ഉം എളുപ്പമുള്ള transactions-ഉം നഷ്ടപ്പെടും, ഒന്നും നേടില്ല.",
          },
          {
            situation: "Database server-ന്റെ disk നിറഞ്ഞു",
            notice: "pg_wal എന്ന folder ആണ് കൂടുതൽ സ്ഥലവും എടുക്കുന്നത്.",
            think: "ആർക്കോ ഇപ്പോഴും വേണ്ടതുകൊണ്ടാണ് log സൂക്ഷിക്കുന്നത്, ഉദാഹരണത്തിന് ഓഫ് ആയ ഒരു copy.",
            act: "pg_replication_slots നോക്കുക: ഏതാണ് active അല്ലാത്തത്? ആ copy തിരികെ കൊണ്ടുവരുക, അല്ലെങ്കിൽ വേണ്ടാത്ത slot കളയുക. pg_wal-ലെ ഫയലുകൾ ഒരിക്കലും കൈകൊണ്ട് delete ചെയ്യരുത്.",
          },
          {
            situation: "Settings ഉള്ള ഒരു ചെറിയ table-ൽ 40 dead versions",
            notice: "ഒരു tool അത് ചുവപ്പിൽ കാണിക്കുന്നു: 40 ശതമാനം dead.",
            think: "ചെറിയ 40 versions ഒരു block-ൽ കൊള്ളും.",
            act: "ശതമാനം മാത്രമല്ല, KB-യിലെ വലിപ്പം നോക്കുക. ഒന്നും ചെയ്യേണ്ട. ചെറിയ tables-ന് ഏകദേശം 50 മാറ്റങ്ങളും കൂടെ 20 ശതമാനവും ആയാൽ autovacuum തുടങ്ങും.",
          },
        ],
        realWorldUse:
          "Postgres-ലുള്ള നിങ്ങളുടെ സ്വന്തം shop: ആശ ഒരു വിളക്ക് വാങ്ങുന്നു. Postgres ഒരു order ചേർക്കും, വിളക്കിന്റെ row-യുടെ പുതിയ version-ഉം indexes-ൽ പുതിയ entries-ഉം എഴുതും. ഇതെല്ലാം log-ൽ കുറിക്കും, COMMIT കഴിഞ്ഞാൽ അവൾ കാണും: order saved.\n\nഅതേ സമയം രവി ഈ വിളക്കിന്റെ page വായിക്കുന്നു. അവൻ കാത്തിരിക്കില്ല. അവളുടെ transaction തീരുന്നതുവരെ പഴയ stock കാണും.\n\nഇനി, ഓരോ പത്ത് സെക്കൻഡിലും താപനില അയക്കുന്ന പത്തുലക്ഷം sensors ചിന്തിക്കുക. സെക്കൻഡിൽ 100,000 writes, പഴയ values ഏതാണ്ട് ആരും മാറ്റില്ല. ഇവിടെ Cassandra പോലുള്ള LSM database ചേരും. അത് values RAM-ൽ ശേഖരിച്ച് ക്രമമുള്ള ഫയലുകളായി എഴുതും.",
        whenToUse:
          "Postgres, MySQL പോലെ B-trees ഉള്ള database മിക്ക ആപ്പുകൾക്കും ശരിയാണ്: orders, users, payments, ഒരുപാട് reads-ഉം joins-ഉം.\n\nവളരെ വലിയ എണ്ണം writes എപ്പോഴും വരുന്നിടത്ത് LSM trees ഉള്ളത് ചേരും, ഉദാഹരണത്തിന് Cassandra, അല്ലെങ്കിൽ RocksDB എന്ന storage library. അളവുകളും events-ഉം പോലുള്ള ഡാറ്റയ്ക്ക്.\n\nഒരു benchmark കണ്ട് database മാറ്റരുത്. എഴുത്താണോ ശരിക്കും പ്രശ്നമെന്ന് ആദ്യം അളക്കുക.",
        complexityOrCost:
          "B-tree: വായന വേഗം, എപ്പോഴും ഏതാണ്ട് ഒരുപോലെ. ഓരോ അധിക index-ഉം എല്ലാ insert-ന്റെയും ചെലവ് കൂട്ടും. ഞങ്ങളുടെ ടെസ്റ്റിൽ അഞ്ച് indexes കൂടി ചേർത്തപ്പോൾ 200,000 inserts ഏകദേശം ആറ് മടങ്ങ് പതുക്കെയായി.\n\nLSM tree: എഴുത്തിന് തുടക്കത്തിൽ ചെലവ് കുറവ്. വില പിന്നീടാണ്, ഫയലുകൾ ഒന്നിപ്പിക്കുമ്പോഴും ഒരു read പല ഫയലുകൾ നോക്കേണ്ടിവരുമ്പോഴും.\n\nMVCC: വായിക്കുന്നവർ കാത്തിരിക്കില്ല, പക്ഷേ പഴയ versions-ന് സ്ഥലം വേണം, അവ വൃത്തിയാക്കണം.",
        commonTrap:
          "Postgres-ൽ UPDATE row-യെ അവിടെത്തന്നെ മാറ്റുമെന്ന് കരുതുന്നത്.\n\nഅത് പുതിയ version എഴുതി പഴയത് ബാക്കിവെക്കും. വൃത്തിയാക്കലിന് ഒപ്പമെത്താൻ പറ്റിയില്ലെങ്കിൽ rows-ന്റെ എണ്ണം മാറാതെ തന്നെ table വളരും.",
        edgeCases: [
          "മറന്നുപോയ transaction: ആരോ ഒരു tool-ൽ BEGIN-ഉം ഒരു UPDATE-ഉം അടിച്ച് വീട്ടിൽ പോയി. അതിനുശേഷം dead ആയ ഒന്നും രാത്രി മുഴുവൻ VACUUM-ന് നീക്കാൻ പറ്റില്ല. പരിഹാരം: അത് അവസാനിപ്പിക്കുക, idle_in_transaction_session_timeout വെക്കുക, ഉദാഹരണത്തിന് ഒരു മിനിറ്റ്. അപ്പോൾ Postgres അത്തരം connections അടയ്ക്കും.",
          "വലിയ DELETE കഴിഞ്ഞും table വലുത്: 90 ശതമാനം rows കളഞ്ഞു, പക്ഷേ ഫയൽ പഴയ വലിപ്പത്തിൽ തന്നെ. ഇത് സാധാരണമാണ്, ഉള്ളിലെ സ്ഥലം പുതിയ rows-ന് കിട്ടും. പരിഹാരം: മിക്കപ്പോഴും ഒന്നും വേണ്ട. Disk-ൽ സ്ഥലം വേണമെങ്കിൽ തിരക്കില്ലാത്ത സമയത്ത് VACUUM FULL പ്ലാൻ ചെയ്യുക.",
          "ആവശ്യമില്ലാത്ത ഒരു index: എപ്പോഴെങ്കിലും വേണ്ടിവന്നാലോ എന്ന് കരുതി ചേർത്ത ഓരോ index-ഉം inserts പതുക്കെയാക്കും. പരിഹാരം: ഏതൊക്കെ ഉപയോഗിക്കുന്നു എന്ന് നോക്കുക, ബാക്കി കളയുക.",
          "Log ഒരു backup അല്ല: crash കഴിഞ്ഞ് അത് ഫയലുകൾ ശരിയാക്കും. അബദ്ധത്തിൽ ഒരു table കളഞ്ഞാൽ log അതും വീണ്ടും ചെയ്യും. പരിഹാരം: ശരിയായ backups എടുക്കുക, ഒരെണ്ണം തിരികെ കൊണ്ടുവന്ന് പരീക്ഷിക്കുക.",
        ],
        seniorEdgeCases: [
          "തുറന്നിരിക്കുന്ന എല്ലാ transaction-ഉം VACUUM തടയില്ല. ഞങ്ങൾ ടെസ്റ്റ് ചെയ്തു. സാധാരണ level ആയ READ COMMITTED-ൽ, വായിക്കുക മാത്രം ചെയ്ത് ഇപ്പോൾ വെറുതെയിരിക്കുന്ന transaction തടഞ്ഞില്ല. എന്തെങ്കിലും എഴുതിയത് തടഞ്ഞു. REPEATABLE READ ഉള്ളതും തടഞ്ഞു. ഇപ്പോഴും ഓടുന്ന നീണ്ട query-യും തടയും.",
          "വേഗമുള്ള update (HOT): index ഉള്ള column ഒന്നും മാറുന്നില്ല, അതേ block-ൽ സ്ഥലവുമുണ്ട്, എങ്കിൽ Postgres-ന് പുതിയ index entries വേണ്ട. ഓരോ block-ന്റെയും പകുതി ഒഴിച്ചിടുന്ന fillfactor 50 വെച്ച ഞങ്ങളുടെ ടെസ്റ്റിൽ 20,000 updates-ഉം ഇങ്ങനെയായിരുന്നു. മാറുന്ന column-ന് index ചേർത്തപ്പോൾ ഒന്നുപോലും അങ്ങനെയായില്ല.",
          "Checkpoint കഴിഞ്ഞുള്ള ആദ്യ മാറ്റം വലുതാണ്: അപ്പോൾ Postgres block മുഴുവൻ, ഒഴിഞ്ഞ ഭാഗം ഒഴികെ, log-ൽ എഴുതും, കാരണം കറന്റ് പോയാൽ ഫയലിൽ പകുതി block മാത്രം എഴുതിയ നിലയിലാകാം. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരേ ചെറിയ മാറ്റത്തിന് ആദ്യം 456 bytes, പിന്നെ 112. അതുകൊണ്ട് കൂടെക്കൂടെയുള്ള checkpoints log വലുതാക്കും.",
          "Transaction നമ്പറുകൾ വീണ്ടും ഉപയോഗിക്കും: xmin-ന് 32 bits മാത്രം, ഏകദേശം 400 കോടി values. നമ്പറുകൾ വീണ്ടും തുടങ്ങാൻ, വളരെ പഴയ versions എല്ലാവർക്കും കാണാം എന്ന് VACUUM അടയാളമിടും. ഇത് വളരെക്കാലം തടസ്സപ്പെട്ടാൽ, ഡാറ്റ തെറ്റാകുന്നതിന് മുൻപ് Postgres പുതിയ writes നിരസിക്കും.",
          "കാത്തിരിക്കാത്ത COMMIT: synchronous_commit = off ആണെങ്കിൽ കുറിപ്പ് SSD-യിൽ എത്തുന്നതിന് മുൻപ് മറുപടി വരും. Crash ആയാൽ അവസാന നിമിഷങ്ങൾ നഷ്ടപ്പെടാം, പക്ഷേ ഫയലുകൾ ശരിയായിരിക്കും. fsync = off ആണെങ്കിൽ ഫയലുകൾ തന്നെ കേടാകാം.",
        ],
        interview: {
          howItIsAsked: [
            "B-tree-യും LSM tree-യും തമ്മിലുള്ള വ്യത്യാസം എന്താണ്?",
            "Read amplification, write amplification എന്നാൽ എന്ത്?",
            "Crash വന്നാൽ write-ahead log ഡാറ്റ എങ്ങനെ സംരക്ഷിക്കും?",
            "MVCC എന്താണ്, അത് locks-ന് പകരമാണോ?",
            "Postgres-ന് VACUUM എന്തിന് വേണം?",
            "പുതിയ rows ഇല്ലാതെ table വളരുന്നു. എന്ത് നോക്കും?",
          ],
          qa: [
            {
              question: "B-tree പുതിയ entry എങ്ങനെ സ്വീകരിക്കും?",
              sampleAnswer:
                "മുകളിൽ നിന്ന് entry-യുടെ സ്ഥാനമുള്ള block വരെ പോകും, അവിടെ ക്രമത്തിൽ വെക്കും. Block നിറഞ്ഞെങ്കിൽ അത് രണ്ടാക്കും. അതുകൊണ്ട് ഒരു key-യോ range-ഓ വായിക്കാൻ വേഗം, സമയം ഊഹിക്കാനും പറ്റും.\n\nചെലവ്: ഓരോ insert-ലും എല്ലാ indexes-ഉം മാറ്റണം, random keys മരത്തിന്റെ എല്ലായിടത്തെയും blocks തൊടും. Postgres-ൽ indexes ആണ് B-trees, table ക്രമമില്ലാത്ത heap ആണ്.",
            },
            {
              question: "LSM tree എന്താണ് വ്യത്യസ്തമായി ചെയ്യുന്നത്, അതിന്റെ ചെലവ് എന്ത്?",
              sampleAnswer:
                "അത് writes RAM-ലെ ക്രമമുള്ള list-ൽ ശേഖരിച്ച്, ഒരിക്കലും മാറാത്ത ക്രമമുള്ള ഫയലുകളായി save ചെയ്യും. നീളമുള്ള കഷണങ്ങൾ ഒറ്റയടിക്ക് എഴുതുന്നതുകൊണ്ട് എഴുത്തിന് ചെലവ് കുറവ്.\n\nവായനയ്ക്ക് കൂടുതൽ പണി വന്നേക്കാം, കാരണം ഒരു key പല ഫയലുകളിൽ ഉണ്ടാകാം. Bloom filters മിക്കതും ഒഴിവാക്കും. പിന്നണിയിൽ ഫയലുകൾ ഒന്നിപ്പിക്കണം, അതിന് CPU, SSD സമയം, ഒഴിഞ്ഞ സ്ഥലം എന്നിവ വേണം.",
            },
            {
              question: "Read amplification, write amplification എന്നാൽ എന്ത്?",
              sampleAnswer:
                "Write amplification: ഞാൻ മാറ്റിയതിനേക്കാൾ കൂടുതൽ SSD എഴുതുന്നു. B-tree-ൽ ചെറിയ ഒരു entry-ക്ക് ഒരു block മുഴുവൻ എഴുതണം, അതും ഓരോ index-നും. LSM tree-ൽ ഫയലുകൾ ഒന്നിപ്പിക്കുമ്പോൾ അതേ ഡാറ്റ വീണ്ടും എഴുതും.\n\nRead amplification: ഒരു read പലയിടത്ത് നോക്കേണ്ടിവരുന്നു. B-tree-ൽ താഴേക്ക് ഒരു വഴി മാത്രം. LSM tree-ൽ പല ഫയലുകൾ നോക്കേണ്ടിവരാം, Bloom filters മിക്കതും ഒഴിവാക്കും.",
            },
            {
              question: "Table ഫയൽ ഇതുവരെ എഴുതിയിട്ടില്ലെങ്കിലും COMMIT സുരക്ഷിതമാകുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "മാറ്റം SSD-യിലെ write-ahead log-ൽ എത്തിക്കഴിഞ്ഞതുകൊണ്ട്. COMMIT അതിനായി കാത്തിരിക്കും. ഒരു ഫയലിന്റെ അവസാനത്തിലെ ചെറിയ കഷണമാണത്, അതുകൊണ്ട് മാറിയ എല്ലാ blocks-ഉം എഴുതുന്നതിനേക്കാൾ വേഗം.\n\nCrash കഴിഞ്ഞാൽ Postgres അവസാനത്തെ checkpoint-ൽ നിന്ന് തുടങ്ങി log-ലെ മാറ്റങ്ങൾ വീണ്ടും ചെയ്യും. COMMIT ഇല്ലാത്ത transactions ആരും കാണില്ല.",
            },
            {
              question: "MVCC എന്താണ്, എന്നിട്ടും locks വേണോ?",
              sampleAnswer:
                "UPDATE row-യുടെ പുതിയ version എഴുതും, പഴയത് സൂക്ഷിക്കും. ഓരോ transaction-ഉം അതിന്റെ നിമിഷത്തിന് ചേരുന്ന versions കാണും. അതുകൊണ്ട് വായിക്കുന്നവർ എഴുതുന്നവർക്കായും, എഴുതുന്നവർ വായിക്കുന്നവർക്കായും കാത്തിരിക്കില്ല.\n\nLocks എന്നിട്ടും വേണം. രണ്ട് transactions ഒരേ row മാറ്റിയാൽ രണ്ടാമത്തേത് കാത്തിരിക്കും. FOR UPDATE, ALTER TABLE എന്നിവയും locks എടുക്കും.",
            },
            {
              question: "Postgres-ന് VACUUM എന്തിന് വേണം, എന്തിന് അതിനെ തടയാൻ കഴിയും?",
              sampleAnswer:
                "Updates-ഉം deletes-ഉം പഴയ versions table-ൽ ബാക്കിവെക്കും. ആർക്കും കാണാൻ പറ്റാത്തവ VACUUM നീക്കും, ആ സ്ഥലം വീണ്ടും ഉപയോഗിക്കാം. സാധാരണ autovacuum ഇത് തനിയെ ചെയ്യും.\n\nപഴയ ഒരു transaction-ന് അത് തടയാൻ കഴിയും, കാരണം അതിന് ഈ versions ഇനിയും വേണ്ടിവന്നേക്കാം. അതുകൊണ്ട് വളരെ നേരമായി തുറന്നിരിക്കുന്ന transactions നോക്കും, വെറുതെയിരിക്കുന്നവയ്ക്ക് സമയപരിധി വെക്കും.",
            },
          ],
        },
        fadedCode: {
          title: "ആദ്യം log, പിന്നെ മറുപടി",
          prompt:
            "Saved എന്ന് പറഞ്ഞശേഷം നിങ്ങളുടെ ചെറിയ store ഒരു value-യും നഷ്ടപ്പെടുത്തരുത്. Memory മാറ്റുന്നതിന് മുൻപ് എന്ത് വേണം?",
          codeBefore: `function put(key, value) {
  const note = JSON.stringify([key, value]) + "\\n";
  `,
          codeAfter: `
  memory.set(key, value);
  return "saved";
}`,
          options: [
            {
              label: "setTimeout(() => fs.writeSync(log, note), 1000);",
              isCorrect: false,
              feedback: "ഒരു സെക്കൻഡ് നേരം value RAM-ൽ മാത്രം. ആ സമയത്ത് crash വന്നാൽ അത് പോയി.",
            },
            {
              label: "fs.writeSync(log, note); fs.fsyncSync(log);",
              isCorrect: true,
              feedback: "കുറിപ്പ് എഴുതി, അത് ശരിക്കും SSD-യിൽ എത്തുന്നതുവരെ fsync കാത്തിരിക്കും.",
            },
            {
              label: "fs.writeSync(log, note);",
              isCorrect: false,
              feedback:
                "മെച്ചമാണ്, പക്ഷേ കുറിപ്പ് ഇപ്പോഴും operating system-ന്റെ RAM-ൽ ആകാം. കറന്റ് പോയാൽ അത് നഷ്ടപ്പെടും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "സെക്കൻഡിൽ 200,000 അളവുകൾ വരുന്നു. പഴയ values ഒരിക്കലും മാറ്റില്ല.",
            choices: [
              "A database with LSM trees",
              "Postgres with 10 indexes",
              "One large JSON file",
            ],
            answer: "A database with LSM trees",
            why: "അത് writes RAM-ൽ ശേഖരിച്ച് നീളമുള്ള, ക്രമമുള്ള കഷണങ്ങളായി save ചെയ്യും.",
          },
          {
            scenario: "ഒരു table ദിവസം മുഴുവൻ update ചെയ്യുന്നു. Rows-ന്റെ എണ്ണം മാറുന്നില്ല, ഫയൽ വളരുന്നു.",
            choices: ["Too few indexes", "Dead row versions", "A broken log"],
            answer: "Dead row versions",
            why: "ഓരോ update-ഉം പഴയ version ബാക്കിവെക്കും. VACUUM-ഉം തുറന്ന transactions-ഉം നോക്കുക.",
          },
          {
            scenario: "COMMIT കഴിഞ്ഞ് ഒരു സെക്കൻഡിൽ കറന്റ് പോയി. Table ഫയൽ ഇതുവരെ എഴുതിയിട്ടില്ല.",
            choices: ["The order is lost", "The user must send it again", "The log brings it back"],
            answer: "The log brings it back",
            why: "മറുപടിക്ക് മുൻപ് കുറിപ്പ് SSD-യിൽ എത്തിയിരുന്നു. തുടങ്ങുമ്പോൾ Postgres അത് വീണ്ടും ചെയ്യും.",
          },
          {
            scenario: "ആശ ഒരു row മാറ്റിക്കൊണ്ടിരിക്കുമ്പോൾ രവി അത് വായിക്കുന്നു.",
            choices: ["Ravi waits", "Ravi gets the old version", "Ravi gets an error"],
            answer: "Ravi gets the old version",
            why: "MVCC ഉള്ളതുകൊണ്ട് വായിക്കുന്നവർ എഴുതുന്നവർക്കായി കാത്തിരിക്കില്ല.",
          },
          {
            scenario: "രണ്ടുപേർ ഒരേ നിമിഷം ഒരേ വിളക്കിന്റെ stock മാറ്റുന്നു.",
            choices: ["Both write at once", "One change is thrown away", "The second one waits"],
            answer: "The second one waits",
            why: "ഒരേ row എഴുതുന്ന രണ്ടുപേർക്ക് ഇപ്പോഴും lock വേണം.",
          },
          {
            scenario: "ഇല്ലാത്ത ഒരു key ഒരു LSM database തിരയുന്നു. അതിന് 12 ഫയലുകളുണ്ട്.",
            choices: [
              "Bloom filters skip most files",
              "It must read all 12 files",
              "It asks the log",
            ],
            answer: "Bloom filters skip most files",
            why: "ഒരു key ഒരു ഫയലിൽ തീർച്ചയായും ഇല്ലെന്ന് Bloom filter-ന് പറയാൻ കഴിയും.",
          },
        ],
        quiz: {
          question:
            "ഒരു table-ലെ 200,000 rows-ഉം നിങ്ങൾ update ചെയ്യുന്നു. പിന്നെ VACUUM ഓടുന്നു, മറ്റ് transactions ഒന്നും തുറന്നിട്ടില്ല. ഏതാണ് ശരി?",
          options: [
            {
              label: "ഫയൽ update-ന് മുൻപത്തെപ്പോലെ ചെറുതാകും",
              isCorrect: false,
              feedback:
                "VACUUM FULL മാത്രമേ ചെറിയ പുതിയ ഫയൽ എഴുതൂ. സാധാരണ VACUUM ഉള്ളിൽ സ്ഥലം ഒഴിച്ചെടുക്കും.",
            },
            {
              label: "ഫയൽ വലുതായിത്തന്നെ നിൽക്കും, പക്ഷേ ഒഴിഞ്ഞ സ്ഥലം വീണ്ടും ഉപയോഗിക്കും",
              isCorrect: true,
              feedback: "ശരി. ഞങ്ങളുടെ ടെസ്റ്റിൽ എല്ലാ rows-ഉം വീണ്ടും update ചെയ്തിട്ടും 20 MB തന്നെ.",
            },
            {
              label: "പഴയ versions എന്നെന്നേക്കും നിൽക്കും",
              isCorrect: false,
              feedback: "ഒരു transaction-നും അവ വേണ്ട, അതുകൊണ്ട് VACUUM അവ നീക്കും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How a database writes without losing anything",
    goal: "See where a new entry goes, why a crash loses nothing, and why old versions of a row must be cleaned up.",
    durationSeconds: 56,
    steps: [
      {
        sceneId: "storage-btree-write",
        label: "1 · B-tree",
        badge: "Where does a new entry go?",
        caption:
          "A B-tree keeps all entries sorted. The new entry 42 goes down the tree to its block. Reading it later takes the same short way.",
        mlCaption:
          "B-tree എല്ലാ entries-ഉം ക്രമത്തിൽ വെക്കും. പുതിയ entry 42 മരത്തിലൂടെ താഴേക്ക്, അതിന്റെ block-ലേക്ക് പോകും. പിന്നീട് വായിക്കാനും അതേ ചെറിയ വഴി.",
        durationMs: 11000,
      },
      {
        sceneId: "storage-lsm-write",
        label: "2 · LSM tree",
        badge: "Can writing be cheaper?",
        caption:
          "An LSM tree collects new entries in RAM. When the list is full, it becomes a sorted file. Files are merged later. Reads may need several.",
        mlCaption:
          "LSM tree പുതിയ entries RAM-ൽ ശേഖരിക്കും. List നിറഞ്ഞാൽ അത് ക്രമമുള്ള ഒരു ഫയലാകും. പിന്നീട് ഫയലുകൾ ഒന്നിപ്പിക്കും. വായിക്കാൻ പലതും വേണ്ടിവരാം.",
        durationMs: 11000,
        predict: {
          prompt:
            "Asha's order is saved, but the table file is not written yet. The power goes out. What saves the order?",
          options: [
            {
              label: "The changed block in RAM",
              isCorrect: false,
              feedback: "RAM is empty after a power cut. Press Next.",
            },
            {
              label: "A note that was already on the SSD",
              isCorrect: true,
              feedback: "The database wrote it down before it answered.",
            },
          ],
        },
      },
      {
        sceneId: "storage-wal-crash",
        label: "3 · The log",
        badge: "What if the power goes out?",
        caption:
          "Each change is in the log on the SSD before the answer: saved. After a crash, the database reads the log and repeats what is missing.",
        mlCaption:
          "Saved എന്ന മറുപടിക്ക് മുൻപ് ഓരോ മാറ്റവും SSD-യിലെ log-ൽ ഉണ്ടാകും. Crash കഴിഞ്ഞാൽ database log വായിച്ച് ബാക്കിയുള്ളത് വീണ്ടും ചെയ്യും.",
        durationMs: 11000,
        predict: {
          prompt:
            "Asha is changing the stock from 10 to 9. Ravi reads it before she is done. What does he get?",
          options: [
            {
              label: "10, at once",
              isCorrect: true,
              feedback: "He sees the last saved version.",
            },
            {
              label: "He must wait for Asha",
              isCorrect: false,
              feedback: "Readers do not wait for writers in Postgres. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "storage-mvcc-versions",
        label: "4 · Versions",
        badge: "Can we read while others write?",
        caption:
          "Asha's update writes a new version with stock 9. The old one with 10 stays. Ravi reads 10 at once, because Asha has not committed yet.",
        mlCaption:
          "ആശയുടെ update stock 9 ഉള്ള പുതിയ version എഴുതുന്നു. 10 ഉള്ള പഴയത് അവിടെത്തന്നെ. ആശ commit ചെയ്യാത്തതുകൊണ്ട് രവി ഉടനെ 10 വായിക്കുന്നു.",
        durationMs: 12000,
        predict: {
          prompt: "After many updates, the table is full of old versions. What happens to them?",
          options: [
            {
              label: "They vanish at COMMIT",
              isCorrect: false,
              feedback: "Others may still be reading them. Press Next.",
            },
            {
              label: "A clean-up removes them later",
              isCorrect: true,
              feedback: "As soon as nobody can see them any more.",
            },
          ],
        },
      },
      {
        sceneId: "storage-vacuum",
        label: "5 · Clean-up",
        badge: "Who removes the old versions?",
        caption:
          "VACUUM frees the space of versions that nobody can see. New rows use it again. An old open transaction can stop this.",
        mlCaption:
          "ആർക്കും കാണാൻ പറ്റാത്ത versions-ന്റെ സ്ഥലം VACUUM ഒഴിച്ചെടുക്കും. പുതിയ rows അത് വീണ്ടും ഉപയോഗിക്കും. തുറന്നിരിക്കുന്ന പഴയ transaction-ന് ഇത് തടയാൻ കഴിയും.",
        durationMs: 11000,
      },
    ],
  },
};
