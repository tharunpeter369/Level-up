import type { StudyCard } from "@skillforge/shared";

export const REPLICATION_PARTITIONING_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "replication-and-partitioning-concepts",
  title: "Replication & partitioning (sharding)",
  category: "Type: Two ways to use more than one database server",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "cap-theorem-and-pacelc-consistency-models-strong-eventual-read-your-writes",
      label: "CAP theorem, PACELC & consistency",
    },
    {
      moduleNumber: 1,
      slug: "b-trees-vs-lsm-trees-write-ahead-logs-mvcc-vs-locking",
      label: "B-trees vs LSM, WAL & MVCC",
    },
  ],
  oneLiner:
    "Replication keeps the same data on several servers. The app survives a broken server, and more servers can answer reads. Partitioning over several servers, called sharding, puts different data on each server. You need it when one server cannot store or write everything any more.",
  analogy:
    "Our shop has branches in Kochi, Delhi and Mumbai. There are two ways to share the work with the record book.\n\nThe first way: every branch has a full copy. Customers can ask in any branch, and if one branch burns down, the book still exists. But the book is not thinner. And every change must be written in all three places.\n\nThe second way: the book has become too thick for one desk. So it is cut into three volumes, and each branch keeps one. Now each branch has less to store and less to write. But if you want to know something about all customers, you must call all three.\n\nBig shops do both: they cut the book into volumes, and keep a copy of each volume in another branch.",
  whenToUse:
    "Replication when the app must survive a broken server, or when reads are too much for one server. Most apps that matter should have it.\n\nSharding only when the writes or the size of the data are too much for one large server, and simpler steps have not helped: indexes, better queries, deleting old data, a bigger server.\n\nDo not shard at the beginning. You lose easy joins, transactions and unique rules over all data.",
  complexityOrCost:
    "Replication costs one more server for each copy, and the copies can be behind.\n\nSharding costs simplicity. And when you add a server, data must move. In our test from 3 to 4 servers, the simplest rule moved about 75 percent of the keys. A better rule, consistent hashing, moved about 23 percent.",
  commonTrap:
    "Adding replicas because the writes are too slow or the disk is full.\n\nEach replica must store everything and repeat every write. Replicas help with reads and with failures, not with writes or size.",
  guide: {
    whatIsIt:
      "One database server is one computer. It has a certain number of CPU cores, a certain amount of RAM and a disk of a certain size. When that is not enough, or when you are afraid that this one computer breaks, you use several.\n\nThere are two different ideas for this, and they solve different problems. Replication copies the same rows to other servers. Partitioning divides the rows, so that each part is smaller.\n\nThe word partitioning has two uses. Postgres can cut a table into parts on one single server. When the parts are on different servers, most people say sharding, and one part is called a shard.\n\nDo not mix this up with the network partition from the last lesson. That was a failure. This one is a plan.",
    whyItMatters:
      "Imagine that your only database server breaks on a Friday evening. Without a copy, the shop is closed until somebody has restored the backup. All orders since the last backup may be lost. With a replica, another server can take over, often in less than a minute.\n\nNow imagine that the shop has grown for years, and one server cannot write all the orders any more. More copies do not help, because each copy has to write all the orders too. Here you must divide the data.\n\nIf you know which of the two problems you have, you save yourself months of work on the wrong solution.",
    analogyTable: {
      columns: ["In the shop", "In the system", "What it does"],
      rows: [
        ["A branch", "Database server (node)", "Stores data and answers"],
        ["A full copy of the book in each branch", "Replication", "The same data, more than once"],
        [
          "Kochi, where changes are written first",
          "Primary",
          "Takes the writes and sends them to the copies",
        ],
        [
          "Kochi has called, but Delhi has not written it down yet",
          "Replication lag",
          "The copy is a little behind",
        ],
        ["Delhi takes over when Kochi is closed", "Failover", "A copy becomes the new primary"],
        ["One volume of the book", "Shard", "Only a part of the data"],
        [
          "The customer number, which decides the volume",
          "Shard key",
          "Leads each question to the right server",
        ],
      ],
    },
    sections: [
      {
        heading: "Replication: the same data on several servers",
        body: "One server is the primary. It takes all writes. It keeps a log of every change, and it sends this log to the replicas. Each replica repeats the changes in the same order. In MongoDB, a replica set works in a similar way.\n\nThe important question is when the user gets the answer saved. With synchronous replication, the primary waits until a replica has the change too. With asynchronous replication, it answers at once and sends the change a moment later.\n\nAsynchronous is the default in Postgres. It is fast, and a broken replica does not stop the writes. But there is a short time in which only one server knows about your order.",
        table: {
          columns: ["Compare", "Synchronous", "Asynchronous"],
          rows: [
            ["When does the user get the answer?", "After a replica has the change", "At once"],
            [
              "Our small simulation: 100 ms to the copy and back",
              "A little more than 100 ms per write",
              "A few ms per write",
            ],
            [
              "The primary breaks",
              "Confirmed writes are on the replica too",
              "The last writes can be lost",
            ],
            [
              "The replica breaks",
              "Writes wait, unless another replica can confirm",
              "Writes go on",
            ],
          ],
        },
        points: [
          "A replica is not a backup. If somebody deletes all orders by mistake, the replicas delete them too, within a second.",
          "Some systems have several primaries, or none at all. Then two people can change the same row in two places, and you need a rule for conflicts. Start with one primary.",
        ],
      },
      {
        heading: "Lag and failover: when the primary breaks",
        body: "Lag is the time that a replica is behind the primary. It is often only milliseconds. During a big import or a slow network, it can grow to minutes.\n\nHow do the others know that the primary is dead? They cannot know it. They can only wait for its small signs of life, called heartbeats. If nothing comes for some time, they guess. We tried it with two small programs and a limit of one second. We kept one of them busy for three seconds on purpose, and it sent nothing. The other one called it dead after one second. Then it came back.\n\nIf the others agree, one replica becomes the new primary. This is called failover. Changes that had not reached it are gone. MongoDB does this by itself. Postgres needs an extra program for it, for example Patroni.",
        numbered: true,
        points: [
          "The heartbeats of the primary stop.",
          "After a time limit, the others vote. More than half must agree.",
          "The replica with the newest data should win.",
          "It starts to take writes, and the app is sent to the new address.",
          "The old primary must be stopped before it writes again. Otherwise there are two.",
        ],
        table: {
          columns: [
            "Our small simulation: 20 writes, one every 10 ms, a message needs 50 ms, then the primary breaks",
            "Confirmed to the user",
            "Found on the new primary",
          ],
          rows: [
            ["Asynchronous", "20", "16"],
            ["Synchronous", "20", "20"],
          ],
        },
      },
      {
        heading: "Quorum: R + W > N",
        body: "Some databases, for example Cassandra, have no single primary for a row. The app writes to several nodes and reads from several nodes. A quorum is the number of nodes that must answer before the work counts as done.\n\nN is the number of copies. W is how many must confirm a write. R is how many you ask when you read. If R + W is larger than N, the two groups must share at least one node. So at least one of the nodes you ask has the newest finished write. A version or a time shows which value is the newest.",
        table: {
          columns: ["N = 3 copies", "R + W", "How often does a read miss the new value?"],
          rows: [
            ["W = 1, R = 1", "2", "In 6 of 9 possible cases"],
            ["W = 2, R = 1", "3", "In 3 of 9 possible cases"],
            ["W = 2, R = 2", "4", "Never"],
            ["W = 3, R = 1", "4", "Never, but one broken node stops all writes"],
          ],
        },
        points: [
          "W = 2, R = 2 is the usual choice for three copies. One node can be down, and reading and writing still work.",
          "The rule has limits. If a write reaches only one node and then fails, one reader can see the new value and a later reader the old one. We played it through in a small program, and it happens.",
          "So R + W > N alone does not make the system behave like one single copy. Two writers at the same moment also need a rule about who wins.",
        ],
      },
      {
        heading: "Sharding: different data on each server",
        body: "With sharding, each row lives on one shard only. A rule finds the shard from one column, the shard key. For orders, this is often user_id. A small program called a router, or the database driver, uses the rule and sends the query to the right server.\n\nThe choice of the shard key is the most important decision, and it is hard to change later. A good key has many different values, spreads the work evenly, and is part of almost every query.\n\nBefore you do this, look at table partitioning in Postgres. It divides a table on the same server. It does not give you more CPU or disk, but old months can be removed in milliseconds.",
        code: {
          language: "sql",
          title: "Partitioning on one server is not sharding",
          code: `CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY,
  user_id bigint NOT NULL,
  total numeric(10, 2) NOT NULL,
  created_at timestamptz NOT NULL,
  PRIMARY KEY (id, created_at) -- must contain the column that divides the table
) PARTITION BY RANGE (created_at);

CREATE TABLE orders_2026_11 PARTITION OF orders
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE orders_2026_12 PARTITION OF orders
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- Reads only the part for December:
SELECT * FROM orders
WHERE created_at >= '2026-12-10' AND created_at < '2026-12-11';

-- Removes a whole month. In our test with about 43,000 rows: 12 ms.
DROP TABLE orders_2026_11;`,
        },
        table: {
          columns: ["Shard key for orders", "What is good", "What goes wrong"],
          rows: [
            [
              "user_id",
              "All orders of Asha are on one shard",
              "One very big customer can fill a shard with work",
            ],
            ["created_at", "A report about one day is easy", "All new orders go to the same shard"],
            ["status", "Nothing", "Only a few values, so only a few shards are used"],
          ],
        },
        points: [
          "Hot shard: one shard gets most of the work. In our small simulation with four shards, one customer made half of all orders. The shard of this customer got about 62 percent, the others about 12 percent each.",
          "A cure is to cut the big key into parts, for example user 7#0 to 7#15. The writes are spread. The price: to read all orders of this customer, you must ask several shards.",
          "A query without the shard key goes to all shards and waits for the slowest one. If each shard is slow once in 100 times, then with 10 shards about 1 in 10 queries is slow.",
          "A transaction over two shards needs extra messages between them. It is slower, and there are more ways to fail. A unique rule, for example for email, is checked only inside one shard.",
        ],
      },
      {
        heading: "Moving data when a new server comes",
        body: "The simplest rule is hash modulo number of servers. A hash turns the key into a number, and modulo gives the server. It works until you add a server. Then the number after modulo changes for almost every key, and most of the data must move.\n\nConsistent hashing solves this with a ring. Imagine a clock face with numbers. Each server gets many points on it. A key belongs to the next point in clockwise direction. A new server takes only the pieces right before its own points. All other keys stay.\n\nThe other solution is fixed slots. You cut the data into many small parts at the beginning, far more than you have servers. A table says which server has which part. A new server gets some parts, and the rule for the key never changes. Redis Cluster does this with 16,384 slots. It has no ring.",
        table: {
          columns: ["From 3 to 4 servers, 100,000 keys, our test", "Keys that move"],
          rows: [
            ["Hash modulo number of servers", "75,289"],
            ["Ring with 200 points for each server", "23,155"],
            ["16,384 fixed slots", "24,982"],
          ],
        },
        points: [
          "The best possible result is a quarter, because the new server should have a quarter of the data. The ring is a little below, because its parts are not exactly equal.",
          "Moving without a pause: copy the part while the old server still works, send the changes that came in the meantime, and only then switch the table to the new server.",
          "Move slowly. Copying is extra work for servers that are already busy.",
        ],
      },
    ],
    realWork: [
      {
        situation: "The database CPU is at 95 percent, almost all of it for reads",
        notice: "The writes are few, but lists and searches are slow.",
        think: "Reads can be shared. But first: are the queries good?",
        act: "Look at the slowest queries and add missing indexes. If it is still too much, add a replica and send reads there that may be a little old.",
      },
      {
        situation: "After a failover, three customers say that their order is gone",
        notice: "They have the confirmation mail, but the row does not exist.",
        think: "The replication was asynchronous. The last writes were only on the old primary.",
        act: "Measure the normal lag. For orders, wait for a second server before you confirm. For page views, leave it as it is.",
      },
      {
        situation: "The disk of the database is 90 percent full",
        notice: "Somebody proposes two more replicas.",
        think: "Every replica stores everything. That does not make space.",
        act: "See which tables are big. Often it is logs or old events. Divide them by month and remove old months. Next step: a bigger disk. Sharding comes last.",
      },
      {
        situation: "You use shards, and one of them is always at its limit",
        notice: "The other shards are half asleep.",
        think: "A hot shard. One key has most of the work.",
        act: "Count the requests per key. Give the big customer their own shard, or cut their key into parts.",
      },
      {
        situation: "A report over all orders has become slow since you use shards",
        notice: "Each shard answers fast, but the report waits for all of them.",
        think: "The query has no shard key, so it goes to every shard.",
        act: "Do not run it on the live shards. Copy the data into a separate database for reports, for example every night.",
      },
      {
        situation: "A new project, and someone wants to use shards from the first day",
        notice: "There are 200 users and 1 GB of data.",
        think:
          "One server can handle this for a very long time. Shards would make each feature harder.",
        act: "Use one primary, one replica and backups. Measure the size and the writes each month. Do put user_id into your tables. It helps if you divide them one day.",
      },
    ],
    thinkFirst: [
      {
        question: "Are reads the problem, or the fear that the server breaks?",
        ifYes: "Replication: add a replica.",
        ifNo: "Look at the writes and the size of the data.",
      },
      {
        question: "Are writes or size too much for one large server, even after cleaning up?",
        ifYes: "Sharding can be right. First choose the shard key.",
        ifNo: "Stay with one primary. It is much simpler.",
      },
      {
        question: "May the last second of confirmed writes be lost if the primary breaks?",
        ifYes: "Asynchronous replication is fine and fast.",
        ifNo: "Wait for a second server before you confirm.",
      },
      {
        question: "Is the shard key part of almost every query?",
        ifYes: "Good. Most queries go to one shard.",
        ifNo: "Look for another key, or many queries will ask all shards.",
      },
    ],
    howItWorks: [
      "The router looks at the shard key of the query, for example user_id = 5.",
      "The rule, a ring or a table of slots, says which shard has this user.",
      "The write goes to the primary of this shard.",
      "This primary writes the change into its log and sends it to its replicas.",
      "Reads go to the primary, or to a replica if a slightly old value is fine.",
      "If the primary stops giving signs of life, a replica takes over. The other shards do not notice.",
    ],
    wordsToKnow: [
      { term: "Replication", plain: "Keeping the same data on several servers." },
      { term: "Primary", plain: "The server that takes the writes and sends them to the copies." },
      { term: "Replication lag", plain: "How far a copy is behind the primary." },
      {
        term: "Failover",
        plain: "A copy becomes the new primary because the old one does not answer.",
      },
      { term: "Heartbeat", plain: "A small message that says again and again: I am alive." },
      {
        term: "Quorum",
        plain: "The number of nodes that must answer before a read or write counts.",
      },
      { term: "Partitioning", plain: "Cutting data into parts, on one server or on several." },
      { term: "Shard", plain: "One part of the data on its own server." },
      { term: "Shard key", plain: "The column that decides on which shard a row lives." },
      { term: "Hot shard", plain: "A shard that gets much more work than the others." },
      {
        term: "Hash",
        plain:
          "A calculation that turns any text into a number, always the same one for the same text.",
      },
      {
        term: "Consistent hashing",
        plain:
          "Servers and keys on a ring, so that a new server moves only a small part of the data.",
      },
    ],
    realWorldUse:
      "Redis Cluster shows both ideas together. All keys are divided into 16,384 slots. Redis calculates the slot from the key, and each primary owns some of the slots. If you add a server, you give it some slots, and only these keys move.\n\nEach primary also has replicas. If it breaks, one of its replicas takes over its slots. This replication is asynchronous. So a write that was confirmed a moment ago can be lost, and the Redis documentation says so openly.\n\nYou also meet the price of dividing: a command with several keys works only if all of them are in the same slot. With curly brackets you can force this. The keys cart:{5} and address:{5} go to the same slot, because only the part in the brackets counts.\n\nMongoDB does the same in its own way: replica sets for copies, and a sharded cluster with a shard key for dividing.",
    edgeCases: [
      "The lost order: the primary confirms an order and breaks 5 ms later. The replica never got it. Fix: for important writes, wait for one more server.",
      "Dead or only busy: the primary cleans up its memory for some seconds and sends no heartbeat. The others choose a new one, and then the old one wakes up. Fix: a time limit that is not too short, and a block for the old primary, for example with a fencing token.",
      "The famous customer: one account makes half of all orders, and its shard is at the limit. More shards do not help, because one key always goes to one shard. Fix: cut this key into parts, or give it its own server.",
      "The full new shard: orders are divided by date. The server for this month works hard, and the others sleep. Fix: divide by the hash of user_id.",
    ],
    seniorEdgeCases: [
      "One point per server is not enough: with only one point each on the ring, one of our three servers got 87 percent of the keys. With 200 points each, all were between 30 and 35 percent. These extra points are called virtual nodes.",
      "More shards, more slow queries: if each shard is slow in 1 percent of the cases, a query to 100 shards is slow in about 63 percent of the cases. Keep queries on one shard, or limit how long you wait and show a partial result.",
      "Copies on the same power line: three replicas in the same rack are lost together. Put them into different data centres of the same region. That costs about a millisecond per write and removes a big risk.",
      "Synchronous with one replica: if this single replica breaks, all writes wait. So people use two replicas, and one of them must confirm. In Postgres, this is written as ANY 1 (a, b) in synchronous_standby_names.",
    ],
    codeExample: {
      language: "js",
      title: "move.mjs: how many keys move when a fourth server comes?",
      code: `import { createHash } from "node:crypto";

// Turns any text into a number between 0 and about 4 billion.
const hash = (text) => createHash("sha1").update(text).digest().readUInt32BE(0);

const byModulo = (key, servers) => servers[hash(key) % servers.length];

// Each server gets 200 points on the ring, so the parts are similar in size.
function makeRing(servers) {
  const points = servers.flatMap((server) =>
    Array.from({ length: 200 }, (_, i) => ({ at: hash(server + "#" + i), server })),
  );
  return points.sort((a, b) => a.at - b.at);
}

// Walk clockwise to the next point. After the last one, start again.
function byRing(key, ring) {
  const h = hash(key);
  return (ring.find((point) => point.at >= h) ?? ring[0]).server;
}

const three = ["A", "B", "C"];
const four = ["A", "B", "C", "D"];
const ring3 = makeRing(three);
const ring4 = makeRing(four);

let movedModulo = 0;
let movedRing = 0;
for (let id = 1; id <= 100_000; id++) {
  const key = "user:" + id;
  if (byModulo(key, three) !== byModulo(key, four)) movedModulo++;
  if (byRing(key, ring3) !== byRing(key, ring4)) movedRing++;
}
console.log("moved with modulo:", movedModulo); // 75289
console.log("moved with ring:", movedRing); // 23155`,
    },
    fadedCode: {
      title: "Find the server with fixed slots",
      prompt:
        "slotOwner is a list with 16,384 entries. Each entry says which server has this slot. Which line lets you add a server later without moving most of the keys?",
      codeBefore: `const SLOTS = 16384;

function serverFor(userId) {
`,
      codeAfter: `
}`,
      options: [
        {
          label: "  return servers[slotOwner[hash(userId) % SLOTS]];",
          isCorrect: true,
          feedback:
            "Right. The slot of a user never changes. For a new server, you only change some entries in slotOwner and move those slots.",
        },
        {
          label: "  return servers[hash(userId) % servers.length];",
          isCorrect: false,
          feedback: "With one more server, the result changes for most users.",
        },
        {
          label: "  return servers[Math.floor(Math.random() * servers.length)];",
          isCorrect: false,
          feedback: "Then you would never find the data again.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "95 percent of the work is reads. The queries already have good indexes, but the CPU is full.",
        choices: ["Sharding", "A shorter heartbeat", "A read replica"],
        answer: "A read replica",
        why: "Reads can be shared by copies, and the app hardly changes.",
      },
      {
        scenario: "One large server cannot keep up with the writes any more.",
        choices: ["Three more replicas", "Sharding", "A backup"],
        answer: "Sharding",
        why: "Each replica would have to do the same writes. Only dividing the data makes the writes fewer for each server.",
      },
      {
        scenario:
          "Three copies. A write waits for 2, a read asks 2. Can a read miss a finished write?",
        choices: ["No, 2 + 2 is more than 3", "Yes, always", "Only at night"],
        answer: "No, 2 + 2 is more than 3",
        why: "Both groups share at least one node, and that one has the new value.",
      },
      {
        scenario:
          "The orders are divided by date. Today's server is at its limit, the others do nothing.",
        choices: ["Replication lag", "Split brain", "A hot shard"],
        answer: "A hot shard",
        why: "All new rows have a similar date, so they all go to one shard.",
      },
      {
        scenario: "Somebody ran DELETE without WHERE. You have two replicas.",
        choices: ["Restore from a backup", "Read from a replica", "Start a failover"],
        answer: "Restore from a backup",
        why: "The replicas have repeated the DELETE. Only a backup knows the old state.",
      },
      {
        scenario:
          "A cache with hash modulo 5 servers gets a sixth one. Suddenly the database is flooded.",
        choices: [
          "The network was cut",
          "Most keys now belong to another server",
          "The hash is random",
        ],
        answer: "Most keys now belong to another server",
        why: "The keys are looked for in the wrong place, so almost everything is a miss. A ring or fixed slots prevent this.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between replication and sharding?",
        "Synchronous or asynchronous replication: what do you choose?",
        "What happens when the primary fails?",
        "Explain R + W > N. Does it guarantee strong consistency?",
        "How do you choose a shard key? What is a hot shard?",
        "What is consistent hashing, and why not hash modulo N?",
      ],
      qa: [
        {
          question: "What is the difference between replication and sharding?",
          sampleAnswer:
            "Replication puts the same data on several servers. It helps with failures and with many reads. Sharding puts different data on each server. It helps when writes or size are too much for one server.\n\nThey are often used together: every shard has its own replicas. I would start with one primary and a replica, and shard only when measurements show that one server is not enough.",
        },
        {
          question: "What can be lost in a failover?",
          sampleAnswer:
            "With asynchronous replication, all writes that were confirmed but had not reached the new primary. How many depends on the lag at this moment. With synchronous replication, confirmed writes exist on a second server.\n\nThere is a second danger. The old primary may not be dead, only slow. So failover needs a majority vote, and the old primary must be blocked.",
        },
        {
          question: "Explain R + W > N.",
          sampleAnswer:
            "N is the number of copies, W the number that must confirm a write, R the number I read from. If R + W is larger than N, both groups share at least one node, so I see the last finished write. With three copies, two and two is common.\n\nIt is not the same as linearizable. A write that failed halfway can be seen by one reader and not by the next one. And two writers at the same time need a rule for the winner.",
        },
        {
          question: "How do you choose a shard key?",
          sampleAnswer:
            "I look at the most frequent queries. The key should be part of them, so that one shard can answer. It needs many different values, and no value should have most of the work.\n\nFor orders, user_id is often good. A date is dangerous, because all new rows go to one shard. For very big customers, I plan a way to divide them.",
        },
        {
          question: "Why consistent hashing and not hash modulo N?",
          sampleAnswer:
            "With modulo, the result changes for most keys when N changes. From 3 to 4 servers, about 75 percent of the keys move. With a ring, only the part for the new server moves, about a quarter.\n\nFixed slots reach the same goal: many small parts and a table that says who owns them. Redis Cluster does that with 16,384 slots.",
        },
      ],
    },
    quiz: {
      question:
        "Your database disk is almost full, and writes are slow. A colleague wants to add two read replicas. What happens?",
      options: [
        {
          label: "The disk gets free space, because the data is divided",
          isCorrect: false,
          feedback: "Replicas do not divide anything. Each one has all the data.",
        },
        {
          label: "Nothing gets better for writes and disk",
          isCorrect: true,
          feedback:
            "Right. Each replica stores everything and repeats all writes. Only reads and safety get better.",
        },
        {
          label: "The writes become three times as fast",
          isCorrect: false,
          feedback: "All writes still go to the one primary, and then to the replicas too.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഒന്നിലധികം database servers ഉപയോഗിക്കാനുള്ള രണ്ട് വഴികൾ",
        oneLiner:
          "Replication ഒരേ ഡാറ്റ പല servers-ൽ വെക്കുന്നു. ഒരു server കേടായാലും ആപ്പ് നിൽക്കില്ല, കൂടുതൽ servers-ന് reads-ന് മറുപടി പറയാം. ഡാറ്റ പല servers-ലായി മുറിച്ചുവെക്കുന്നതിനെ sharding എന്ന് പറയും, ഓരോ server-ലും വേറെ ഡാറ്റ. ഒരൊറ്റ server-ന് എല്ലാം സൂക്ഷിക്കാനോ എഴുതാനോ കഴിയാതെ വരുമ്പോഴാണ് അത് വേണ്ടത്.",
        analogy:
          "നമ്മുടെ ഷോപ്പിന് കൊച്ചി, ഡൽഹി, മുംബൈ എന്നിവിടങ്ങളിൽ branches ഉണ്ട്. Record book-ന്റെ ജോലി പങ്കിടാൻ രണ്ട് വഴിയുണ്ട്.\n\nആദ്യത്തെ വഴി: ഓരോ branch-ലും മുഴുവൻ പകർപ്പുണ്ട്. Customers-ന് ഏത് branch-ലും ചോദിക്കാം, ഒരു branch കത്തിപ്പോയാലും book ബാക്കിയുണ്ട്. പക്ഷേ book-ന്റെ കനം കുറയുന്നില്ല. ഓരോ മാറ്റവും മൂന്നിടത്തും എഴുതുകയും വേണം.\n\nരണ്ടാമത്തെ വഴി: book ഒരു മേശയിൽ കൊള്ളാത്തത്ര വലുതായി. അതുകൊണ്ട് അതിനെ മൂന്ന് വാല്യങ്ങളാക്കി, ഓരോ branch-ഉം ഒന്ന് വെക്കുന്നു. ഇപ്പോൾ ഓരോരുത്തർക്കും സൂക്ഷിക്കാനും എഴുതാനും കുറവാണ്. പക്ഷേ എല്ലാ customers-നെയും കുറിച്ച് എന്തെങ്കിലും അറിയണമെങ്കിൽ മൂന്നിടത്തും വിളിക്കണം.\n\nവലിയ ഷോപ്പുകൾ രണ്ടും ചെയ്യും: book വാല്യങ്ങളാക്കും, ഓരോ വാല്യത്തിന്റെയും പകർപ്പ് മറ്റൊരു branch-ൽ വെക്കും.",
        whenToUse:
          "ഒരു server കേടായാലും ആപ്പ് ഓടണമെങ്കിൽ, അല്ലെങ്കിൽ reads ഒരു server-ന് താങ്ങാൻ കഴിയുന്നില്ലെങ്കിൽ replication. പ്രധാനപ്പെട്ട മിക്ക ആപ്പുകൾക്കും അത് വേണം.\n\nWrites-ഓ ഡാറ്റയുടെ വലിപ്പമോ വലിയൊരു server-ന് പോലും താങ്ങാൻ കഴിയാതെ വരുമ്പോൾ മാത്രം sharding. അതിന് മുൻപ് എളുപ്പമുള്ള വഴികൾ നോക്കണം: indexes, നല്ല queries, പഴയ ഡാറ്റ കളയൽ, വലിയ server.\n\nതുടക്കത്തിൽ തന്നെ shard ചെയ്യരുത്. എളുപ്പമുള്ള joins, transactions, മുഴുവൻ ഡാറ്റയിലെയും unique നിയമങ്ങൾ എന്നിവ നഷ്ടപ്പെടും.",
        complexityOrCost:
          "Replication-ന് ഓരോ പകർപ്പിനും ഒരു server കൂടി വേണം, പകർപ്പുകൾ പിന്നിലാകാം.\n\nSharding-ന്റെ വില ലാളിത്യമാണ്. ഒരു server ചേർക്കുമ്പോൾ ഡാറ്റ മാറ്റുകയും വേണം. 3-ൽ നിന്ന് 4 servers ആക്കിയ ഞങ്ങളുടെ ടെസ്റ്റിൽ, ഏറ്റവും എളുപ്പമുള്ള നിയമം ഏകദേശം 75 ശതമാനം keys മാറ്റി. Consistent hashing എന്ന നല്ല നിയമം ഏകദേശം 23 ശതമാനം മാത്രം.",
        commonTrap:
          "Writes പതുക്കെയായതുകൊണ്ടോ disk നിറഞ്ഞതുകൊണ്ടോ replicas ചേർക്കുന്നത്.\n\nഓരോ replica-യും എല്ലാം സൂക്ഷിക്കണം, എല്ലാ write-ഉം ആവർത്തിക്കണം. Replicas സഹായിക്കുന്നത് reads-നും തകരാറുകൾക്കുമാണ്, writes-നോ വലിപ്പത്തിനോ അല്ല.",
        whatIsIt:
          "ഒരു database server എന്നാൽ ഒരു കമ്പ്യൂട്ടറാണ്. അതിന് നിശ്ചിത എണ്ണം CPU cores, നിശ്ചിത RAM, നിശ്ചിത വലിപ്പമുള്ള disk എന്നിവയുണ്ട്. അത് പോരാതെ വരുമ്പോൾ, അല്ലെങ്കിൽ ഈ ഒരു കമ്പ്യൂട്ടർ കേടാകുമെന്ന് പേടിയുള്ളപ്പോൾ, പലതും ഉപയോഗിക്കും.\n\nഇതിന് രണ്ട് വ്യത്യസ്ത ആശയങ്ങളുണ്ട്, അവ പരിഹരിക്കുന്നത് വേറെ വേറെ പ്രശ്നങ്ങളാണ്. Replication ഒരേ rows മറ്റ് servers-ലേക്ക് പകർത്തുന്നു. Partitioning rows വിഭജിക്കുന്നു, അതുകൊണ്ട് ഓരോ ഭാഗവും ചെറുതാകും.\n\nPartitioning എന്ന വാക്കിന് രണ്ട് ഉപയോഗമുണ്ട്. ഒരൊറ്റ server-ൽ തന്നെ ഒരു table-നെ ഭാഗങ്ങളാക്കാൻ Postgres-ന് കഴിയും. ഭാഗങ്ങൾ വേറെ servers-ൽ ആണെങ്കിൽ മിക്കവരും sharding എന്ന് പറയും, ഒരു ഭാഗത്തെ shard എന്നും.\n\nകഴിഞ്ഞ പാഠത്തിലെ network partition-മായി ഇത് കൂട്ടിക്കുഴയ്ക്കരുത്. അത് ഒരു തകരാറായിരുന്നു. ഇത് ഒരു പ്ലാനാണ്.",
        whyItMatters:
          "നിങ്ങളുടെ ഒരേയൊരു database server ഒരു വെള്ളിയാഴ്ച വൈകുന്നേരം കേടായെന്ന് കരുതുക. പകർപ്പില്ലെങ്കിൽ ആരെങ്കിലും backup തിരികെ വെക്കുന്നത് വരെ ഷോപ്പ് അടഞ്ഞുകിടക്കും. അവസാനത്തെ backup-ന് ശേഷമുള്ള orders മുഴുവൻ നഷ്ടപ്പെടാം. Replica ഉണ്ടെങ്കിൽ മറ്റൊരു server-ന് ഏറ്റെടുക്കാം, പലപ്പോഴും ഒരു മിനിറ്റിനുള്ളിൽ.\n\nഇനി ഷോപ്പ് വർഷങ്ങളായി വളർന്നെന്നും ഒരു server-ന് എല്ലാ orders-ഉം എഴുതാൻ കഴിയുന്നില്ലെന്നും കരുതുക. കൂടുതൽ പകർപ്പുകൾ സഹായിക്കില്ല, കാരണം ഓരോ പകർപ്പും എല്ലാ orders-ഉം എഴുതണം. ഇവിടെ ഡാറ്റ വിഭജിക്കണം.\n\nഇതിൽ ഏത് പ്രശ്നമാണ് നിങ്ങളുടേതെന്ന് അറിയാമെങ്കിൽ, തെറ്റായ പരിഹാരത്തിനായി മാസങ്ങൾ കളയേണ്ടിവരില്ല.",
        analogyTable: {
          columns: ["ഷോപ്പിൽ", "System-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു branch", "Database server (node)", "ഡാറ്റ സൂക്ഷിക്കും, മറുപടി പറയും"],
            ["ഓരോ branch-ലും book-ന്റെ മുഴുവൻ പകർപ്പ്", "Replication", "ഒരേ ഡാറ്റ, ഒന്നിലധികം തവണ"],
            ["കൊച്ചി, മാറ്റങ്ങൾ ആദ്യം എഴുതുന്ന സ്ഥലം", "Primary", "Writes എടുത്ത് പകർപ്പുകളിലേക്ക് അയക്കും"],
            ["കൊച്ചി വിളിച്ചു, പക്ഷേ ഡൽഹി ഇതുവരെ എഴുതിയിട്ടില്ല", "Replication lag", "പകർപ്പ് അല്പം പിന്നിലാണ്"],
            ["കൊച്ചി അടഞ്ഞപ്പോൾ ഡൽഹി ഏറ്റെടുക്കുന്നു", "Failover", "ഒരു പകർപ്പ് പുതിയ primary ആകുന്നു"],
            ["Book-ന്റെ ഒരു വാല്യം", "Shard", "ഡാറ്റയുടെ ഒരു ഭാഗം മാത്രം"],
            [
              "ഏത് വാല്യം എന്ന് തീരുമാനിക്കുന്ന customer നമ്പർ",
              "Shard key",
              "ഓരോ ചോദ്യവും ശരിയായ server-ൽ എത്തിക്കും",
            ],
          ],
        },
        sections: [
          {
            heading: "Replication: ഒരേ ഡാറ്റ പല servers-ൽ",
            body: "ഒരു server ആണ് primary. എല്ലാ writes-ഉം അത് എടുക്കും. ഓരോ മാറ്റവും ഒരു log-ൽ എഴുതി ആ log replicas-ലേക്ക് അയക്കും. ഓരോ replica-യും അതേ ക്രമത്തിൽ മാറ്റങ്ങൾ ആവർത്തിക്കും. MongoDB-യിലെ replica set-ഉം ഏകദേശം ഇങ്ങനെയാണ്.\n\nSave ചെയ്തു എന്ന മറുപടി user-ന് എപ്പോൾ കിട്ടും എന്നതാണ് പ്രധാന ചോദ്യം. Synchronous replication-ൽ ഒരു replica-യ്ക്കും മാറ്റം കിട്ടുന്നത് വരെ primary കാത്തിരിക്കും. Asynchronous replication-ൽ ഉടൻ മറുപടി പറയും, മാറ്റം അല്പം കഴിഞ്ഞ് അയക്കും.\n\nPostgres-ൽ സാധാരണയായി asynchronous ആണ്. അത് വേഗമാണ്, ഒരു replica കേടായാലും writes നിൽക്കില്ല. പക്ഷേ നിങ്ങളുടെ order-നെക്കുറിച്ച് ഒരൊറ്റ server-ന് മാത്രം അറിയാവുന്ന ചെറിയൊരു സമയമുണ്ട്.",
            table: {
              columns: ["താരതമ്യം", "Synchronous", "Asynchronous"],
              rows: [
                ["User-ന് മറുപടി എപ്പോൾ?", "ഒരു replica-യ്ക്ക് മാറ്റം കിട്ടിയ ശേഷം", "ഉടൻ"],
                [
                  "ഞങ്ങളുടെ ചെറിയ simulation: പകർപ്പിലേക്ക് പോയി വരാൻ 100 ms",
                  "ഒരു write-ന് 100 ms-ൽ അല്പം കൂടുതൽ",
                  "ഒരു write-ന് ഏതാനും ms",
                ],
                ["Primary കേടായാൽ", "ഉറപ്പിച്ച writes replica-യിലും ഉണ്ട്", "അവസാനത്തെ writes നഷ്ടപ്പെടാം"],
                [
                  "Replica കേടായാൽ",
                  "ഉറപ്പിക്കാൻ മറ്റൊരു replica ഇല്ലെങ്കിൽ writes കാത്തിരിക്കും",
                  "Writes തുടരും",
                ],
              ],
            },
            points: [
              "Replica ഒരു backup അല്ല. ആരെങ്കിലും അബദ്ധത്തിൽ എല്ലാ orders-ഉം delete ചെയ്താൽ replicas-ഉം ഒരു സെക്കൻഡിനുള്ളിൽ അത് delete ചെയ്യും.",
              "ചില systems-ന് പല primaries ഉണ്ട്, ചിലതിന് ഒന്നുമില്ല. അപ്പോൾ രണ്ടുപേർക്ക് ഒരേ row രണ്ടിടത്ത് മാറ്റാം, തർക്കം തീർക്കാൻ ഒരു നിയമം വേണം. ഒരൊറ്റ primary-യിൽ തുടങ്ങുക.",
            ],
          },
          {
            heading: "Lag, failover: primary കേടാകുമ്പോൾ",
            body: "ഒരു replica primary-യേക്കാൾ എത്ര സമയം പിന്നിലാണ് എന്നതാണ് lag. പലപ്പോഴും അത് milliseconds മാത്രമാണ്. വലിയ import നടക്കുമ്പോഴോ network പതുക്കെയാകുമ്പോഴോ അത് മിനിറ്റുകൾ വരെയാകാം.\n\nPrimary പോയെന്ന് മറ്റുള്ളവർ എങ്ങനെ അറിയും? അറിയാൻ കഴിയില്ല. ജീവനുണ്ടെന്ന ചെറിയ അടയാളങ്ങൾക്കായി കാത്തിരിക്കാനേ കഴിയൂ, അവയെ heartbeats എന്ന് പറയും. കുറച്ചുനേരം ഒന്നും വന്നില്ലെങ്കിൽ അവർ ഊഹിക്കും. രണ്ട് ചെറിയ പ്രോഗ്രാമുകളും ഒരു സെക്കൻഡ് പരിധിയും വെച്ച് ഞങ്ങൾ ഇത് പരീക്ഷിച്ചു. അതിൽ ഒന്നിനെ ഞങ്ങൾ മനഃപൂർവം മൂന്ന് സെക്കൻഡ് തിരക്കിലാക്കി, അത് ഒന്നും അയച്ചില്ല. ഒരു സെക്കൻഡ് കഴിഞ്ഞപ്പോൾ അത് പോയെന്ന് മറ്റേത് പറഞ്ഞു. പിന്നെ അത് തിരികെ വന്നു.\n\nമറ്റുള്ളവർ സമ്മതിച്ചാൽ ഒരു replica പുതിയ primary ആകും. ഇതിനെ failover എന്ന് പറയും. അവിടെ എത്താത്ത മാറ്റങ്ങൾ പോയി. MongoDB ഇത് സ്വയം ചെയ്യും. Postgres-ന് ഇതിനായി Patroni പോലുള്ള മറ്റൊരു പ്രോഗ്രാം വേണം.",
            table: {
              columns: [
                "ഞങ്ങളുടെ ചെറിയ simulation: 10 ms ഇടവിട്ട് 20 writes, ഒരു message-ന് 50 ms, പിന്നെ primary കേടാകുന്നു",
                "User-നോട് ഉറപ്പിച്ചത്",
                "പുതിയ primary-യിൽ ഉള്ളത്",
              ],
              rows: [
                ["Asynchronous", "20", "16"],
                ["Synchronous", "20", "20"],
              ],
            },
            numbered: true,
            points: [
              "Primary-യുടെ heartbeats നിൽക്കുന്നു.",
              "സമയപരിധി കഴിഞ്ഞാൽ മറ്റുള്ളവർ വോട്ട് ചെയ്യുന്നു. പകുതിയിലധികം സമ്മതിക്കണം.",
              "ഏറ്റവും പുതിയ ഡാറ്റയുള്ള replica ജയിക്കണം.",
              "അത് writes എടുത്തുതുടങ്ങുന്നു, ആപ്പിനെ പുതിയ address-ലേക്ക് അയക്കുന്നു.",
              "പഴയ primary വീണ്ടും എഴുതുന്നതിന് മുൻപ് അതിനെ തടയണം. അല്ലെങ്കിൽ രണ്ടെണ്ണം ഉണ്ടാകും.",
            ],
          },
          {
            heading: "Quorum: R + W > N",
            body: "Cassandra പോലുള്ള ചില databases-ൽ ഒരു row-ന് ഒരൊറ്റ primary ഇല്ല. ആപ്പ് പല nodes-ലേക്ക് എഴുതും, പല nodes-ൽ നിന്ന് വായിക്കും. ഒരു ജോലി തീർന്നെന്ന് കണക്കാക്കാൻ എത്ര nodes മറുപടി പറയണം എന്നതാണ് quorum.\n\nN എന്നാൽ പകർപ്പുകളുടെ എണ്ണം. W എന്നാൽ ഒരു write ഉറപ്പിക്കേണ്ടവരുടെ എണ്ണം. R എന്നാൽ വായിക്കുമ്പോൾ ചോദിക്കുന്നവരുടെ എണ്ണം. R + W, N-നേക്കാൾ വലുതാണെങ്കിൽ രണ്ട് ഗ്രൂപ്പിലും ഒരു node എങ്കിലും പൊതുവായി ഉണ്ടാകും. അതായത് നിങ്ങൾ ചോദിക്കുന്ന ഒരു node-ലെങ്കിലും തീർന്ന ഏറ്റവും പുതിയ write ഉണ്ട്. ഏതാണ് പുതിയതെന്ന് version-ഓ സമയമോ കാണിക്കും.",
            table: {
              columns: ["N = 3 പകർപ്പുകൾ", "R + W", "പുതിയ value കാണാതെ പോകുന്നത് എത്ര തവണ?"],
              rows: [
                ["W = 1, R = 1", "2", "സാധ്യമായ 9-ൽ 6 തവണ"],
                ["W = 2, R = 1", "3", "സാധ്യമായ 9-ൽ 3 തവണ"],
                ["W = 2, R = 2", "4", "ഒരിക്കലുമില്ല"],
                ["W = 3, R = 1", "4", "ഒരിക്കലുമില്ല, പക്ഷേ ഒരു node കേടായാൽ എല്ലാ writes-ഉം നിൽക്കും"],
              ],
            },
            points: [
              "മൂന്ന് പകർപ്പുകൾക്ക് സാധാരണ W = 2, R = 2 ആണ്. ഒരു node പോയാലും വായനയും എഴുത്തും നടക്കും.",
              "ഈ നിയമത്തിന് പരിധിയുണ്ട്. ഒരു write ഒരൊറ്റ node-ൽ മാത്രം എത്തി പരാജയപ്പെട്ടാൽ, ഒരാൾ പുതിയ value കാണും, പിന്നീട് വായിക്കുന്നയാൾ പഴയതും. ഒരു ചെറിയ പ്രോഗ്രാമിൽ ഞങ്ങൾ ഇത് ചെയ്തുനോക്കി, അത് സംഭവിക്കും.",
              "അതുകൊണ്ട് R + W > N ഉണ്ടെന്ന് കരുതി system ഒരൊറ്റ പകർപ്പ് പോലെ പെരുമാറില്ല. ഒരേ നിമിഷം രണ്ടുപേർ എഴുതിയാൽ ആര് ജയിക്കും എന്നതിനും ഒരു നിയമം വേണം.",
            ],
          },
          {
            heading: "Sharding: ഓരോ server-ലും വേറെ ഡാറ്റ",
            body: "Sharding-ൽ ഓരോ row-ഉം ഒരൊറ്റ shard-ൽ മാത്രമാണ്. ഒരു column നോക്കി ഒരു നിയമം shard കണ്ടെത്തും, ആ column ആണ് shard key. Orders-ന് അത് പലപ്പോഴും user_id ആണ്. Router എന്ന ചെറിയ പ്രോഗ്രാമോ database driver-ഓ ഈ നിയമം ഉപയോഗിച്ച് query ശരിയായ server-ലേക്ക് അയക്കും.\n\nShard key തിരഞ്ഞെടുക്കുന്നതാണ് ഏറ്റവും പ്രധാനം, പിന്നീട് മാറ്റാൻ പ്രയാസമാണ്. നല്ല key-ക്ക് വ്യത്യസ്തമായ ധാരാളം values ഉണ്ടാകും, ജോലി തുല്യമായി വീതിക്കും, മിക്കവാറും എല്ലാ query-യിലും ഉണ്ടാകും.\n\nഇത് ചെയ്യുന്നതിന് മുൻപ് Postgres-ലെ table partitioning നോക്കുക. അത് അതേ server-ൽ തന്നെ ഒരു table വിഭജിക്കുന്നു. കൂടുതൽ CPU-വോ disk-ഓ കിട്ടില്ല, പക്ഷേ പഴയ മാസങ്ങൾ milliseconds-ൽ കളയാം.",
            code: {
              language: "sql",
              title: "Partitioning on one server is not sharding",
              code: `CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY,
  user_id bigint NOT NULL,
  total numeric(10, 2) NOT NULL,
  created_at timestamptz NOT NULL,
  PRIMARY KEY (id, created_at) -- must contain the column that divides the table
) PARTITION BY RANGE (created_at);

CREATE TABLE orders_2026_11 PARTITION OF orders
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE orders_2026_12 PARTITION OF orders
  FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- Reads only the part for December:
SELECT * FROM orders
WHERE created_at >= '2026-12-10' AND created_at < '2026-12-11';

-- Removes a whole month. In our test with about 43,000 rows: 12 ms.
DROP TABLE orders_2026_11;`,
            },
            table: {
              columns: ["Orders-ന്റെ shard key", "ഗുണം", "എന്ത് തെറ്റാം"],
              rows: [
                [
                  "user_id",
                  "ആശയുടെ എല്ലാ orders-ഉം ഒരൊറ്റ shard-ൽ",
                  "വളരെ വലിയ ഒരു customer ഒരു shard-നെ ജോലി കൊണ്ട് നിറയ്ക്കാം",
                ],
                ["created_at", "ഒരു ദിവസത്തെ report എളുപ്പം", "പുതിയ orders എല്ലാം ഒരേ shard-ലേക്ക്"],
                ["status", "ഒന്നുമില്ല", "കുറച്ച് values മാത്രം, അതുകൊണ്ട് കുറച്ച് shards മാത്രം ഉപയോഗിക്കും"],
              ],
            },
            points: [
              "Hot shard: ജോലിയുടെ ഭൂരിഭാഗവും ഒരു shard-ന് കിട്ടുന്നു. നാല് shards ഉള്ള ഞങ്ങളുടെ ചെറിയ simulation-ൽ ഒരു customer പകുതി orders ചെയ്തു. അയാളുടെ shard-ന് ഏകദേശം 62 ശതമാനം, മറ്റുള്ളവയ്ക്ക് ഏകദേശം 12 ശതമാനം വീതം.",
              "വലിയ key-യെ ഭാഗങ്ങളാക്കുന്നതാണ് ഒരു പരിഹാരം, ഉദാഹരണത്തിന് user 7#0 മുതൽ 7#15 വരെ. Writes വീതിക്കപ്പെടും. വില: ഈ customer-ന്റെ എല്ലാ orders-ഉം വായിക്കാൻ പല shards-നോട് ചോദിക്കണം.",
              "Shard key ഇല്ലാത്ത query എല്ലാ shards-ലേക്കും പോയി ഏറ്റവും പതുക്കെയുള്ളതിനായി കാത്തിരിക്കും. ഓരോ shard-ഉം 100-ൽ ഒരിക്കൽ പതുക്കെയാണെങ്കിൽ 10 shards ഉള്ളപ്പോൾ ഏകദേശം 10 queries-ൽ 1 പതുക്കെയാകും.",
              "രണ്ട് shards-ലെ transaction-ന് അവയ്ക്കിടയിൽ കൂടുതൽ messages വേണം. അത് പതുക്കെയാണ്, പരാജയപ്പെടാൻ കൂടുതൽ വഴികളുമുണ്ട്. Unique നിയമം, ഉദാഹരണത്തിന് email-ന്, ഒരു shard-നുള്ളിൽ മാത്രമേ പരിശോധിക്കൂ.",
            ],
          },
          {
            heading: "പുതിയ server വരുമ്പോൾ ഡാറ്റ മാറ്റുന്നത്",
            body: "ഏറ്റവും എളുപ്പമുള്ള നിയമം hash modulo servers-ന്റെ എണ്ണം ആണ്. Hash key-യെ ഒരു നമ്പർ ആക്കും, modulo അതിൽ നിന്ന് server തരും. ഒരു server ചേർക്കുന്നത് വരെ ഇത് ശരിയാണ്. അപ്പോൾ മിക്കവാറും എല്ലാ key-യുടെയും ഫലം മാറും, ഡാറ്റയുടെ ഭൂരിഭാഗവും മാറ്റണം.\n\nConsistent hashing ഇത് ഒരു ring കൊണ്ട് പരിഹരിക്കുന്നു. നമ്പറുകളുള്ള ഒരു ക്ലോക്ക് ഓർക്കുക. ഓരോ server-നും അതിൽ പല points കിട്ടും. ഒരു key ക്ലോക്കിന്റെ ദിശയിൽ അടുത്തുള്ള point-ന്റേതാണ്. പുതിയ server സ്വന്തം points-ന് തൊട്ടുമുൻപുള്ള കഷണങ്ങൾ മാത്രം എടുക്കും. മറ്റ് keys എല്ലാം അവിടെത്തന്നെ.\n\nമറ്റൊരു പരിഹാരം സ്ഥിരമായ slots ആണ്. തുടക്കത്തിൽ തന്നെ ഡാറ്റ ചെറിയ പല ഭാഗങ്ങളാക്കും, servers-നേക്കാൾ വളരെ കൂടുതൽ. ഏത് ഭാഗം ഏത് server-ൽ എന്ന് ഒരു table പറയും. പുതിയ server-ന് കുറച്ച് ഭാഗങ്ങൾ കിട്ടും, key-യുടെ നിയമം ഒരിക്കലും മാറില്ല. Redis Cluster 16,384 slots കൊണ്ട് ഇത് ചെയ്യുന്നു. അതിൽ ring ഇല്ല.",
            table: {
              columns: ["3-ൽ നിന്ന് 4 servers, 100,000 keys, ഞങ്ങളുടെ ടെസ്റ്റ്", "മാറുന്ന keys"],
              rows: [
                ["Hash modulo servers-ന്റെ എണ്ണം", "75,289"],
                ["ഓരോ server-നും 200 points ഉള്ള ring", "23,155"],
                ["16,384 സ്ഥിരമായ slots", "24,982"],
              ],
            },
            points: [
              "ഏറ്റവും നല്ല ഫലം നാലിലൊന്നാണ്, കാരണം പുതിയ server-ന് ഡാറ്റയുടെ നാലിലൊന്ന് വേണം. Ring അല്പം താഴെയാണ്, അതിന്റെ ഭാഗങ്ങൾ കൃത്യമായി തുല്യമല്ലാത്തതുകൊണ്ട്.",
              "നിർത്താതെ മാറ്റാൻ: പഴയ server ജോലി ചെയ്യുമ്പോൾ തന്നെ ഭാഗം പകർത്തുക, അതിനിടയിൽ വന്ന മാറ്റങ്ങൾ അയക്കുക, അതിന് ശേഷം മാത്രം table-ൽ പുതിയ server ആക്കുക.",
              "പതുക്കെ മാറ്റുക. ഇപ്പോൾ തന്നെ തിരക്കുള്ള servers-ന് പകർത്തൽ അധിക ജോലിയാണ്.",
            ],
          },
        ],
        realWork: [
          {
            situation: "Database CPU 95 ശതമാനത്തിലാണ്, മിക്കവാറും മുഴുവൻ reads-ന് വേണ്ടി",
            notice: "Writes കുറവാണ്, പക്ഷേ lists-ഉം തിരയലും പതുക്കെയാണ്.",
            think: "Reads പങ്കിടാൻ കഴിയും. പക്ഷേ ആദ്യം: queries നല്ലതാണോ?",
            act: "ഏറ്റവും പതുക്കെയുള്ള queries നോക്കി ഇല്ലാത്ത indexes ചേർക്കുക. എന്നിട്ടും കൂടുതലാണെങ്കിൽ ഒരു replica ചേർത്ത്, അല്പം പഴയതാകാവുന്ന reads അങ്ങോട്ട് അയക്കുക.",
          },
          {
            situation: "Failover-ന് ശേഷം order കാണാനില്ലെന്ന് മൂന്ന് customers പറയുന്നു",
            notice: "ഉറപ്പിച്ച mail അവരുടെ കയ്യിലുണ്ട്, പക്ഷേ row ഇല്ല.",
            think: "Replication asynchronous ആയിരുന്നു. അവസാനത്തെ writes പഴയ primary-യിൽ മാത്രമായിരുന്നു.",
            act: "സാധാരണ lag എത്രയെന്ന് അളക്കുക. Orders ഉറപ്പിക്കുന്നതിന് മുൻപ് രണ്ടാമതൊരു server-നായി കാത്തിരിക്കുക. Page views-ന് ഇപ്പോഴുള്ളത് മതി.",
          },
          {
            situation: "Database-ന്റെ disk 90 ശതമാനം നിറഞ്ഞു",
            notice: "രണ്ട് replicas കൂടി വേണമെന്ന് ആരോ പറയുന്നു.",
            think: "ഓരോ replica-യും എല്ലാം സൂക്ഷിക്കും. അതുകൊണ്ട് സ്ഥലം ഉണ്ടാകില്ല.",
            act: "ഏത് tables ആണ് വലുതെന്ന് നോക്കുക. പലപ്പോഴും logs-ഓ പഴയ events-ഓ ആയിരിക്കും. മാസം അനുസരിച്ച് വിഭജിച്ച് പഴയ മാസങ്ങൾ കളയുക. അടുത്തത്: വലിയ disk. Sharding ഏറ്റവും അവസാനം.",
          },
          {
            situation: "നിങ്ങൾ shards ഉപയോഗിക്കുന്നു, അതിൽ ഒന്ന് എപ്പോഴും പരിധിയിലാണ്",
            notice: "മറ്റ് shards പകുതി ഉറക്കത്തിലാണ്.",
            think: "ഒരു hot shard. ഒരു key-ക്കാണ് ജോലിയുടെ ഭൂരിഭാഗവും.",
            act: "ഓരോ key-ക്കും എത്ര requests എന്ന് എണ്ണുക. വലിയ customer-ന് സ്വന്തം shard കൊടുക്കുക, അല്ലെങ്കിൽ അയാളുടെ key ഭാഗങ്ങളാക്കുക.",
          },
          {
            situation: "Shards വന്ന ശേഷം എല്ലാ orders-ന്റെയും report പതുക്കെയായി",
            notice: "ഓരോ shard-ഉം വേഗം മറുപടി പറയും, പക്ഷേ report എല്ലാത്തിനുമായി കാത്തിരിക്കുന്നു.",
            think: "Query-യിൽ shard key ഇല്ല, അതുകൊണ്ട് അത് എല്ലാ shard-ലേക്കും പോകുന്നു.",
            act: "Users ഉപയോഗിക്കുന്ന shards-ൽ ഇത് ഓടിക്കരുത്. Reports-ന് വേണ്ടി വേറൊരു database-ലേക്ക് ഡാറ്റ പകർത്തുക, ഉദാഹരണത്തിന് എല്ലാ രാത്രിയും.",
          },
          {
            situation: "പുതിയ project, ആദ്യ ദിവസം മുതൽ shards വേണമെന്ന് ഒരാൾ പറയുന്നു",
            notice: "200 users, 1 GB ഡാറ്റ.",
            think: "ഒരു server-ന് ഇത് വളരെക്കാലം താങ്ങാൻ കഴിയും. Shards ഓരോ feature-ഉം പ്രയാസമാക്കും.",
            act: "ഒരു primary, ഒരു replica, backups എന്നിവ മതി. എല്ലാ മാസവും വലിപ്പവും writes-ഉം അളക്കുക. Tables-ൽ user_id വെക്കുക. എന്നെങ്കിലും വിഭജിക്കേണ്ടിവന്നാൽ അത് സഹായിക്കും.",
          },
        ],
        thinkFirst: [
          {
            question: "പ്രശ്നം reads ആണോ, അതോ server കേടാകുമെന്ന പേടിയാണോ?",
            ifYes: "Replication: ഒരു replica ചേർക്കുക.",
            ifNo: "Writes-ഉം ഡാറ്റയുടെ വലിപ്പവും നോക്കുക.",
          },
          {
            question: "വൃത്തിയാക്കിയ ശേഷവും writes-ഓ വലിപ്പമോ വലിയൊരു server-ന് താങ്ങാൻ കഴിയുന്നില്ലേ?",
            ifYes: "Sharding ശരിയായേക്കാം. ആദ്യം shard key തിരഞ്ഞെടുക്കുക.",
            ifNo: "ഒരൊറ്റ primary-യിൽ തുടരുക. അത് വളരെ ലളിതമാണ്.",
          },
          {
            question: "Primary കേടായാൽ ഉറപ്പിച്ച അവസാന സെക്കൻഡിലെ writes നഷ്ടപ്പെടാമോ?",
            ifYes: "Asynchronous replication മതി, വേഗമാണ്.",
            ifNo: "ഉറപ്പിക്കുന്നതിന് മുൻപ് രണ്ടാമതൊരു server-നായി കാത്തിരിക്കുക.",
          },
          {
            question: "മിക്കവാറും എല്ലാ query-യിലും shard key ഉണ്ടോ?",
            ifYes: "നല്ലത്. മിക്ക queries-ഉം ഒരു shard-ലേക്ക് മാത്രം പോകും.",
            ifNo: "മറ്റൊരു key നോക്കുക, അല്ലെങ്കിൽ പല queries-ഉം എല്ലാ shards-നോടും ചോദിക്കും.",
          },
        ],
        howItWorks: [
          "Router query-യിലെ shard key നോക്കുന്നു, ഉദാഹരണത്തിന് user_id = 5.",
          "ഈ user ഏത് shard-ൽ എന്ന് നിയമം പറയുന്നു, അത് ring ആകാം, slots-ന്റെ table ആകാം.",
          "Write ഈ shard-ന്റെ primary-ലേക്ക് പോകുന്നു.",
          "ആ primary മാറ്റം log-ൽ എഴുതി സ്വന്തം replicas-ലേക്ക് അയക്കുന്നു.",
          "Reads primary-ലേക്ക് പോകും, അല്പം പഴയ value മതിയെങ്കിൽ replica-യിലേക്കും.",
          "Primary ജീവന്റെ അടയാളം തരുന്നത് നിർത്തിയാൽ ഒരു replica ഏറ്റെടുക്കും. മറ്റ് shards ഇത് അറിയില്ല.",
        ],
        wordsToKnow: [
          { term: "Replication", plain: "ഒരേ ഡാറ്റ പല servers-ൽ വെക്കുന്നത്." },
          { term: "Primary", plain: "Writes എടുത്ത് പകർപ്പുകളിലേക്ക് അയക്കുന്ന server." },
          { term: "Replication lag", plain: "ഒരു പകർപ്പ് primary-യേക്കാൾ എത്ര പിന്നിലാണ് എന്നത്." },
          { term: "Failover", plain: "പഴയ primary മറുപടി പറയാത്തതുകൊണ്ട് ഒരു പകർപ്പ് പുതിയ primary ആകുന്നത്." },
          { term: "Heartbeat", plain: "ഞാൻ ജീവനോടെയുണ്ട് എന്ന് വീണ്ടും വീണ്ടും പറയുന്ന ചെറിയ message." },
          { term: "Quorum", plain: "ഒരു read-ഓ write-ഓ കണക്കാക്കാൻ മറുപടി പറയേണ്ട nodes-ന്റെ എണ്ണം." },
          { term: "Partitioning", plain: "ഡാറ്റ ഭാഗങ്ങളാക്കുന്നത്, ഒരു server-ലോ പലതിലോ." },
          { term: "Shard", plain: "സ്വന്തം server-ലുള്ള ഡാറ്റയുടെ ഒരു ഭാഗം." },
          { term: "Shard key", plain: "ഒരു row ഏത് shard-ൽ എന്ന് തീരുമാനിക്കുന്ന column." },
          { term: "Hot shard", plain: "മറ്റുള്ളവയേക്കാൾ വളരെ കൂടുതൽ ജോലി കിട്ടുന്ന shard." },
          { term: "Hash", plain: "ഏത് എഴുത്തിനെയും ഒരു നമ്പർ ആക്കുന്ന കണക്ക്, ഒരേ എഴുത്തിന് എപ്പോഴും ഒരേ നമ്പർ." },
          {
            term: "Consistent hashing",
            plain:
              "Servers-ഉം keys-ഉം ഒരു ring-ൽ, അതുകൊണ്ട് പുതിയ server വന്നാൽ ഡാറ്റയുടെ ചെറിയൊരു ഭാഗം മാത്രം മാറും.",
          },
        ],
        realWorldUse:
          "Redis Cluster-ൽ രണ്ട് ആശയങ്ങളും ഒരുമിച്ച് കാണാം. എല്ലാ keys-ഉം 16,384 slots ആയി വിഭജിച്ചിരിക്കുന്നു. Key-യിൽ നിന്ന് Redis slot കണക്കാക്കും, ഓരോ primary-ക്കും കുറച്ച് slots സ്വന്തമാണ്. ഒരു server ചേർത്താൽ അതിന് കുറച്ച് slots കൊടുക്കും, ആ keys മാത്രം മാറും.\n\nഓരോ primary-ക്കും replicas-ഉം ഉണ്ട്. അത് കേടായാൽ അതിന്റെ ഒരു replica ആ slots ഏറ്റെടുക്കും. ഈ replication asynchronous ആണ്. അതുകൊണ്ട് അല്പം മുൻപ് ഉറപ്പിച്ച ഒരു write നഷ്ടപ്പെടാം, Redis documentation തന്നെ അത് തുറന്ന് പറയുന്നുണ്ട്.\n\nവിഭജിച്ചതിന്റെ വിലയും ഇവിടെ കാണാം: പല keys ഉള്ള ഒരു command നടക്കണമെങ്കിൽ എല്ലാം ഒരേ slot-ൽ ആയിരിക്കണം. Curly brackets കൊണ്ട് അത് ഉറപ്പാക്കാം. cart:{5}, address:{5} എന്നീ keys ഒരേ slot-ലേക്ക് പോകും, കാരണം bracket-നുള്ളിലെ ഭാഗം മാത്രമേ കണക്കിലെടുക്കൂ.\n\nMongoDB ഇതുതന്നെ അതിന്റെ രീതിയിൽ ചെയ്യുന്നു: പകർപ്പുകൾക്ക് replica sets, വിഭജിക്കാൻ shard key ഉള്ള sharded cluster.",
        edgeCases: [
          "നഷ്ടപ്പെട്ട order: primary ഒരു order ഉറപ്പിക്കുന്നു, 5 ms കഴിഞ്ഞ് കേടാകുന്നു. Replica-യ്ക്ക് അത് കിട്ടിയതേയില്ല. പരിഹാരം: പ്രധാനപ്പെട്ട writes-ന് ഒരു server-നായി കൂടി കാത്തിരിക്കുക.",
          "പോയതോ അതോ തിരക്കോ: primary കുറച്ച് സെക്കൻഡ് memory വൃത്തിയാക്കുന്നു, heartbeat അയക്കുന്നില്ല. മറ്റുള്ളവർ പുതിയതിനെ തിരഞ്ഞെടുക്കുന്നു, അപ്പോൾ പഴയത് ഉണരുന്നു. പരിഹാരം: തീരെ ചെറുതല്ലാത്ത സമയപരിധി, പഴയ primary-യെ തടയാൻ ഒരു മാർഗം, ഉദാഹരണത്തിന് fencing token.",
          "പ്രശസ്തനായ customer: ഒരു account പകുതി orders ചെയ്യുന്നു, അതിന്റെ shard പരിധിയിലാണ്. കൂടുതൽ shards സഹായിക്കില്ല, കാരണം ഒരു key എപ്പോഴും ഒരു shard-ലേക്കാണ്. പരിഹാരം: ഈ key ഭാഗങ്ങളാക്കുക, അല്ലെങ്കിൽ സ്വന്തം server കൊടുക്കുക.",
          "നിറഞ്ഞ പുതിയ shard: orders തീയതി അനുസരിച്ച് വിഭജിച്ചിരിക്കുന്നു. ഈ മാസത്തെ server കഷ്ടപ്പെടുന്നു, മറ്റുള്ളവ ഉറങ്ങുന്നു. പരിഹാരം: user_id-യുടെ hash അനുസരിച്ച് വിഭജിക്കുക.",
        ],
        seniorEdgeCases: [
          "ഒരു server-ന് ഒരു point പോരാ: ring-ൽ ഓരോ point മാത്രം കൊടുത്തപ്പോൾ ഞങ്ങളുടെ മൂന്ന് servers-ൽ ഒന്നിന് 87 ശതമാനം keys കിട്ടി. 200 points വീതം കൊടുത്തപ്പോൾ എല്ലാം 30-നും 35-നും ഇടയിൽ. ഈ അധിക points-നെ virtual nodes എന്ന് വിളിക്കും.",
          "Shards കൂടിയാൽ പതുക്കെയുള്ള queries-ഉം കൂടും: ഓരോ shard-ഉം 1 ശതമാനം തവണ പതുക്കെയാണെങ്കിൽ, 100 shards-ലേക്കുള്ള ഒരു query ഏകദേശം 63 ശതമാനം തവണ പതുക്കെയാകും. Queries ഒരു shard-ൽ ഒതുക്കുക, അല്ലെങ്കിൽ കാത്തിരിപ്പിന് പരിധി വെച്ച് കിട്ടിയത്ര കാണിക്കുക.",
          "ഒരേ വൈദ്യുതി ലൈനിലെ പകർപ്പുകൾ: ഒരേ rack-ലെ മൂന്ന് replicas ഒരുമിച്ച് പോകും. അവ ഒരേ region-ലെ വേറെ data centres-ൽ വെക്കുക. ഒരു write-ന് ഏകദേശം ഒരു millisecond കൂടും, പക്ഷേ വലിയൊരു risk ഒഴിവാകും.",
          "ഒരൊറ്റ replica-യുമായി synchronous: ആ ഒരു replica കേടായാൽ എല്ലാ writes-ഉം കാത്തിരിക്കും. അതുകൊണ്ട് രണ്ട് replicas വെച്ച് അതിൽ ഒന്ന് ഉറപ്പിച്ചാൽ മതി എന്നാക്കും. Postgres-ൽ ഇത് synchronous_standby_names-ൽ ANY 1 (a, b) എന്ന് എഴുതും.",
        ],
        fadedCode: {
          title: "സ്ഥിരമായ slots കൊണ്ട് server കണ്ടെത്തുക",
          prompt:
            "16,384 entries ഉള്ള ഒരു list ആണ് slotOwner. ഈ slot ഏത് server-ൽ എന്ന് ഓരോ entry-യും പറയുന്നു. മിക്ക keys-ഉം മാറ്റാതെ പിന്നീട് ഒരു server ചേർക്കാൻ കഴിയുന്ന വരി ഏത്?",
          codeBefore: `const SLOTS = 16384;

function serverFor(userId) {
`,
          codeAfter: `
}`,
          options: [
            {
              label: "  return servers[slotOwner[hash(userId) % SLOTS]];",
              isCorrect: true,
              feedback:
                "ശരി. ഒരു user-ന്റെ slot ഒരിക്കലും മാറില്ല. പുതിയ server-ന് slotOwner-ലെ കുറച്ച് entries മാറ്റി ആ slots മാത്രം നീക്കിയാൽ മതി.",
            },
            {
              label: "  return servers[hash(userId) % servers.length];",
              isCorrect: false,
              feedback: "ഒരു server കൂടി വന്നാൽ മിക്ക users-ന്റെയും ഫലം മാറും.",
            },
            {
              label: "  return servers[Math.floor(Math.random() * servers.length)];",
              isCorrect: false,
              feedback: "അപ്പോൾ ഡാറ്റ പിന്നീട് ഒരിക്കലും കണ്ടെത്താൻ കഴിയില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ജോലിയുടെ 95 ശതമാനം reads ആണ്. Queries-ന് നല്ല indexes ഉണ്ട്, എന്നിട്ടും CPU നിറഞ്ഞു.",
            choices: ["Sharding", "A shorter heartbeat", "A read replica"],
            answer: "A read replica",
            why: "Reads പകർപ്പുകൾക്ക് പങ്കിടാം, ആപ്പ് മിക്കവാറും മാറ്റേണ്ട.",
          },
          {
            scenario: "വലിയൊരു server-ന് writes-ന്റെ വേഗത്തിനൊപ്പം എത്താൻ കഴിയുന്നില്ല.",
            choices: ["Three more replicas", "Sharding", "A backup"],
            answer: "Sharding",
            why: "ഓരോ replica-യും അതേ writes ചെയ്യണം. ഡാറ്റ വിഭജിച്ചാൽ മാത്രമേ ഓരോ server-നും writes കുറയൂ.",
          },
          {
            scenario:
              "മൂന്ന് പകർപ്പുകൾ. ഒരു write 2 പേർക്കായി കാത്തിരിക്കും, ഒരു read 2 പേരോട് ചോദിക്കും. തീർന്ന ഒരു write കാണാതെ പോകുമോ?",
            choices: ["No, 2 + 2 is more than 3", "Yes, always", "Only at night"],
            answer: "No, 2 + 2 is more than 3",
            why: "രണ്ട് ഗ്രൂപ്പിലും ഒരു node എങ്കിലും പൊതുവായുണ്ട്, അതിൽ പുതിയ value ഉണ്ട്.",
          },
          {
            scenario:
              "Orders തീയതി അനുസരിച്ച് വിഭജിച്ചിരിക്കുന്നു. ഇന്നത്തെ server പരിധിയിലാണ്, മറ്റുള്ളവ ഒന്നും ചെയ്യുന്നില്ല.",
            choices: ["Replication lag", "Split brain", "A hot shard"],
            answer: "A hot shard",
            why: "പുതിയ rows-ന്റെ തീയതി ഏകദേശം ഒന്നുതന്നെ, അതുകൊണ്ട് എല്ലാം ഒരു shard-ലേക്ക് പോകുന്നു.",
          },
          {
            scenario: "ആരോ WHERE ഇല്ലാതെ DELETE ഓടിച്ചു. നിങ്ങൾക്ക് രണ്ട് replicas ഉണ്ട്.",
            choices: ["Restore from a backup", "Read from a replica", "Start a failover"],
            answer: "Restore from a backup",
            why: "Replicas-ഉം ആ DELETE ആവർത്തിച്ചു. പഴയ അവസ്ഥ അറിയുന്നത് backup-ന് മാത്രം.",
          },
          {
            scenario:
              "Hash modulo 5 servers ഉള്ള ഒരു cache-ന് ആറാമത്തേത് വരുന്നു. പെട്ടെന്ന് database-ലേക്ക് ഒരുപാട് queries വരുന്നു.",
            choices: [
              "The network was cut",
              "Most keys now belong to another server",
              "The hash is random",
            ],
            answer: "Most keys now belong to another server",
            why: "Keys തെറ്റായ സ്ഥലത്താണ് തിരയുന്നത്, അതുകൊണ്ട് മിക്കവാറും ഒന്നും cache-ൽ കിട്ടുന്നില്ല. Ring-ഓ സ്ഥിരമായ slots-ഓ ഇത് തടയും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Replication-ഉം sharding-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "Synchronous അല്ലെങ്കിൽ asynchronous replication: ഏത് തിരഞ്ഞെടുക്കും?",
            "Primary പരാജയപ്പെട്ടാൽ എന്ത് സംഭവിക്കും?",
            "R + W > N വിശദീകരിക്കാമോ? അത് strong consistency ഉറപ്പുതരുമോ?",
            "Shard key എങ്ങനെ തിരഞ്ഞെടുക്കും? Hot shard എന്താണ്?",
            "Consistent hashing എന്താണ്, എന്തുകൊണ്ട് hash modulo N പോരാ?",
          ],
          qa: [
            {
              question: "Replication-ഉം sharding-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
              sampleAnswer:
                "Replication ഒരേ ഡാറ്റ പല servers-ൽ വെക്കുന്നു. തകരാറുകൾക്കും ധാരാളം reads-നും അത് സഹായിക്കും. Sharding ഓരോ server-ലും വേറെ ഡാറ്റ വെക്കുന്നു. Writes-ഓ വലിപ്പമോ ഒരു server-ന് താങ്ങാൻ കഴിയാത്തപ്പോൾ അത് സഹായിക്കും.\n\nപലപ്പോഴും രണ്ടും ഒരുമിച്ചാണ്: ഓരോ shard-നും സ്വന്തം replicas. ഞാൻ ഒരു primary-യും ഒരു replica-യും വെച്ച് തുടങ്ങും, ഒരു server പോരെന്ന് അളന്ന് ബോധ്യപ്പെട്ടാൽ മാത്രം shard ചെയ്യും.",
            },
            {
              question: "Failover-ൽ എന്ത് നഷ്ടപ്പെടാം?",
              sampleAnswer:
                "Asynchronous replication ആണെങ്കിൽ, ഉറപ്പിച്ചെങ്കിലും പുതിയ primary-യിൽ എത്താത്ത എല്ലാ writes-ഉം. എത്രയെണ്ണം എന്നത് ആ നിമിഷത്തെ lag അനുസരിച്ചാണ്. Synchronous ആണെങ്കിൽ ഉറപ്പിച്ച writes രണ്ടാമതൊരു server-ലും ഉണ്ട്.\n\nരണ്ടാമതൊരു അപകടം കൂടിയുണ്ട്. പഴയ primary പോയിട്ടുണ്ടാകില്ല, പതുക്കെയായതാകാം. അതുകൊണ്ട് failover-ന് ഭൂരിപക്ഷ വോട്ട് വേണം, പഴയ primary-യെ തടയുകയും വേണം.",
            },
            {
              question: "R + W > N വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "N പകർപ്പുകളുടെ എണ്ണം, W ഒരു write ഉറപ്പിക്കേണ്ടവരുടെ എണ്ണം, R ഞാൻ വായിക്കുന്നവരുടെ എണ്ണം. R + W, N-നേക്കാൾ വലുതാണെങ്കിൽ രണ്ട് ഗ്രൂപ്പിലും ഒരു node എങ്കിലും പൊതുവായുണ്ട്, അതുകൊണ്ട് തീർന്ന അവസാനത്തെ write ഞാൻ കാണും. മൂന്ന് പകർപ്പുകൾക്ക് രണ്ടും രണ്ടും സാധാരണമാണ്.\n\nഇത് linearizable-ന് തുല്യമല്ല. പാതിവഴിയിൽ പരാജയപ്പെട്ട ഒരു write ഒരാൾ കാണും, അടുത്തയാൾ കാണില്ല. ഒരേസമയം രണ്ടുപേർ എഴുതിയാൽ ജയിക്കുന്നത് ആരെന്ന നിയമവും വേണം.",
            },
            {
              question: "Shard key എങ്ങനെ തിരഞ്ഞെടുക്കും?",
              sampleAnswer:
                "ഏറ്റവും കൂടുതൽ വരുന്ന queries നോക്കും. Key അവയിൽ ഉണ്ടാകണം, അപ്പോൾ ഒരു shard-ന് മറുപടി പറയാം. വ്യത്യസ്തമായ ധാരാളം values വേണം, ഒരു value-ക്കും ജോലിയുടെ ഭൂരിഭാഗം ഉണ്ടാകരുത്.\n\nOrders-ന് user_id പലപ്പോഴും നല്ലതാണ്. തീയതി അപകടമാണ്, കാരണം പുതിയ rows എല്ലാം ഒരു shard-ലേക്ക് പോകും. വളരെ വലിയ customers-നെ വിഭജിക്കാനുള്ള വഴിയും ഞാൻ പ്ലാൻ ചെയ്യും.",
            },
            {
              question: "എന്തുകൊണ്ട് consistent hashing, എന്തുകൊണ്ട് hash modulo N അല്ല?",
              sampleAnswer:
                "N മാറുമ്പോൾ modulo-യുടെ ഫലം മിക്ക keys-നും മാറും. 3-ൽ നിന്ന് 4 servers ആകുമ്പോൾ ഏകദേശം 75 ശതമാനം keys മാറണം. Ring-ൽ പുതിയ server-ന്റെ ഭാഗം മാത്രം മാറും, ഏകദേശം നാലിലൊന്ന്.\n\nസ്ഥിരമായ slots-ഉം ഇതേ ലക്ഷ്യത്തിലെത്തും: ചെറിയ പല ഭാഗങ്ങൾ, ആരുടേതെന്ന് പറയുന്ന ഒരു table. Redis Cluster 16,384 slots കൊണ്ട് അത് ചെയ്യുന്നു.",
            },
          ],
        },
        quiz: {
          question:
            "Database-ന്റെ disk മിക്കവാറും നിറഞ്ഞു, writes പതുക്കെയാണ്. രണ്ട് read replicas ചേർക്കണമെന്ന് കൂടെ ജോലി ചെയ്യുന്നയാൾ പറയുന്നു. എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "ഡാറ്റ വിഭജിക്കപ്പെടുന്നതുകൊണ്ട് disk-ൽ സ്ഥലം കിട്ടും",
              isCorrect: false,
              feedback: "Replicas ഒന്നും വിഭജിക്കുന്നില്ല. ഓരോന്നിലും മുഴുവൻ ഡാറ്റയുണ്ട്.",
            },
            {
              label: "Writes-നും disk-നും ഒന്നും മെച്ചപ്പെടില്ല",
              isCorrect: true,
              feedback:
                "ശരി. ഓരോ replica-യും എല്ലാം സൂക്ഷിക്കും, എല്ലാ writes-ഉം ആവർത്തിക്കും. Reads-ഉം സുരക്ഷയും മാത്രമേ മെച്ചപ്പെടൂ.",
            },
            {
              label: "Writes മൂന്നിരട്ടി വേഗത്തിലാകും",
              isCorrect: false,
              feedback: "എല്ലാ writes-ഉം ഇപ്പോഴും ഒരൊറ്റ primary-ലേക്ക് പോകും, പിന്നെ replicas-ലേക്കും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Copy the book, or cut it into parts",
    goal: "See what copies can do and what can be lost, why big data is divided, and why adding a server should not move everything.",
    durationSeconds: 66,
    steps: [
      {
        sceneId: "replica-copies",
        label: "1 · Copies",
        badge: "What is replication?",
        caption:
          "The same book is in three places. Writes go to the primary, and it passes every change on. You can read from any copy.",
        mlCaption:
          "ഒരേ book മൂന്ന് സ്ഥലത്തുണ്ട്. Writes primary-ലേക്ക് പോകും, അത് ഓരോ മാറ്റവും കൈമാറും. ഏത് പകർപ്പിൽ നിന്നും വായിക്കാം.",
        durationMs: 11000,
      },
      {
        sceneId: "replica-lag",
        label: "2 · Behind",
        badge: "Are the copies always equal?",
        caption:
          "The primary has saved order 20 and has said: done. The message to the copy is still on its way. The copy is behind.",
        mlCaption:
          "Primary order 20 save ചെയ്ത് തീർന്നെന്ന് പറഞ്ഞു. പകർപ്പിലേക്കുള്ള message ഇപ്പോഴും വഴിയിലാണ്. പകർപ്പ് പിന്നിലാണ്.",
        durationMs: 11000,
        predict: {
          prompt:
            "At this moment the primary breaks, and the copy takes over. What happens to order 20?",
          options: [
            {
              label: "It is safe, because it was confirmed",
              isCorrect: false,
              feedback: "Confirmed, yes, but only one server had it. Press Next.",
            },
            {
              label: "It is lost",
              isCorrect: true,
              feedback: "The new primary has never heard of it.",
            },
          ],
        },
      },
      {
        sceneId: "replica-failover",
        label: "3 · Taking over",
        badge: "What if the primary breaks?",
        caption:
          "A copy becomes the new primary. In our simulation, 20 writes were confirmed, and it had only 16. Waiting for a copy prevents this.",
        mlCaption:
          "ഒരു പകർപ്പ് പുതിയ primary ആകുന്നു. ഞങ്ങളുടെ simulation-ൽ 20 writes ഉറപ്പിച്ചിരുന്നു, അതിൽ 16 മാത്രമേ ഉണ്ടായിരുന്നുള്ളൂ. പകർപ്പിനായി കാത്തിരുന്നാൽ ഇത് തടയാം.",
        durationMs: 11000,
      },
      {
        sceneId: "replica-shards",
        label: "4 · Parts",
        badge: "What if the book is too thick?",
        caption:
          "Sharding puts different users on each server. The user id decides where a row lives. Each server stores less and writes less.",
        mlCaption:
          "Sharding ഓരോ server-ലും വേറെ users-നെ വെക്കുന്നു. ഒരു row എവിടെ എന്ന് user id തീരുമാനിക്കും. ഓരോ server-നും സൂക്ഷിക്കാനും എഴുതാനും കുറവ്.",
        durationMs: 11000,
        predict: {
          prompt: "One customer makes half of all orders. Where do these orders go?",
          options: [
            {
              label: "They are spread over all servers",
              isCorrect: false,
              feedback:
                "The user id is always the same, so the rule gives the same server. Press Next.",
            },
            {
              label: "All to one server",
              isCorrect: true,
              feedback: "One key always leads to one shard.",
            },
          ],
        },
      },
      {
        sceneId: "replica-hot-shard",
        label: "5 · Hot shard",
        badge: "Is the work always divided evenly?",
        caption:
          "One big customer means one busy shard. It has 62 percent of the work, and the others have little to do.",
        mlCaption:
          "ഒരു വലിയ customer എന്നാൽ തിരക്കുള്ള ഒരു shard. ജോലിയുടെ 62 ശതമാനം അതിനാണ്, മറ്റുള്ളവ മിക്കവാറും വെറുതെ ഇരിക്കുന്നു.",
        durationMs: 10000,
        predict: {
          prompt:
            "A fourth server comes to three. The rule is hash modulo number of servers. How much data must move?",
          options: [
            {
              label: "About a quarter",
              isCorrect: false,
              feedback: "That would be the best case, but modulo cannot do it. Press Next.",
            },
            {
              label: "About three quarters",
              isCorrect: true,
              feedback: "The result of modulo changes for most keys.",
            },
          ],
        },
      },
      {
        sceneId: "replica-ring",
        label: "6 · A new server",
        badge: "How do we add a server?",
        caption:
          "With modulo, 75 percent of the keys move. On a ring, the new server takes only its own pieces, about 23 percent. The rest stays.",
        mlCaption:
          "Modulo ആണെങ്കിൽ 75 ശതമാനം keys മാറണം. Ring-ൽ പുതിയ server സ്വന്തം കഷണങ്ങൾ മാത്രം എടുക്കും, ഏകദേശം 23 ശതമാനം. ബാക്കി അവിടെത്തന്നെ.",
        durationMs: 12000,
      },
    ],
  },
};
