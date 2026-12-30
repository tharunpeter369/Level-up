import type { StudyCard } from "@skillforge/shared";

export const CONSENSUS_RAFT_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "consensus-raft-at-a-conceptual-level-clocks-and-ordering-leader-election",
  title: "Consensus (Raft), clocks & leaders",
  category: "Type: How several servers agree on one answer",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "cap-theorem-and-pacelc-consistency-models-strong-eventual-read-your-writes",
      label: "CAP theorem, PACELC & consistency",
    },
    {
      moduleNumber: 1,
      slug: "replication-and-partitioning-concepts",
      label: "Replication & partitioning (sharding)",
    },
  ],
  oneLiner:
    "Several servers must sometimes agree on one thing, for example which of them is the boss. This is called consensus. Raft is a set of rules for it: the servers vote, and only what more than half of them have accepted counts. Clocks cannot do this job, because no two servers have exactly the same time.",
  analogy:
    "Our shop now has five branches with equal rights. Each one has a copy of the record book. They talk by phone, and a line can be cut.\n\nThey need one head branch, which decides the order of all entries. So they vote. Each round of voting has a number: round 1, round 2, round 3. In one round, each branch has one vote. A branch with three of five votes is the head.\n\nWhen the head branch wants to write something into the book, it calls the others. When three branches, itself included, have written it down, the entry counts.\n\nThe head branch puts the number of its round on every order to the warehouse. If a former head was asleep and sends an order with an old number, the warehouse refuses it.",
  whenToUse:
    "Use a system with consensus for small and important facts: who is the leader, who holds a lock, which servers belong to the group, important settings.\n\nDo not build Raft yourself. Use etcd, Consul or a database that has it inside. Often a row in your one Postgres is enough.\n\nDo not send likes, logs or images through it. Each write waits for more than half of the servers.",
  complexityOrCost:
    "Three servers survive the loss of one, five survive the loss of two. Each write costs one round trip to more than half of the servers, plus writing to their disks.\n\nWhile a new leader is elected, writes stop for a short time, often from a fraction of a second to some seconds.",
  commonTrap:
    "Using Date.now() from two servers to decide which change is newer.\n\nThe clocks are never exactly equal. The older change can have the later time, and then the newer change is lost without an error.",
  guide: {
    whatIsIt:
      "Imagine five servers that run the same small program. Each has its own disk with a list of entries, called a log. They are connected only by the network. The goal: all of them have the same entries in the same order, even if some servers break or messages get lost.\n\nTo reach agreement like this is called consensus. Raft is one well-known way. It is not a product, but a set of rules that a program follows. The program etcd, for example, uses Raft.\n\nRaft makes the problem smaller. First the servers elect one leader. Then only the leader decides what comes next in the log. If the leader is gone, they elect a new one.\n\nWhat Raft does not do: it does not make anything faster. It makes sure that there is one truth, and this costs time.",
    whyItMatters:
      "Imagine that you have three app servers, and each one starts the job send invoices at midnight. Every customer gets three invoices. You need exactly one server that does it.\n\nSo you choose server A. But at midnight, A is broken, and nobody sends anything. You need a new choice, without a person who gets up at night. And if A was only slow and comes back, there must not be two.\n\nThis is the leader problem. You find it in every database with a primary, in job systems and in Kubernetes. Even if you never write Raft, you must know what it promises and where your own code still has to be careful.",
    analogyTable: {
      columns: ["In the shop", "In the system", "What it does"],
      rows: [
        ["A branch", "Node (server)", "Keeps the log and votes"],
        ["The record book", "Log", "All entries in one order"],
        ["The head branch", "Leader", "Decides what comes next"],
        ["The number of the voting round", "Term", "Shows which leader is newer"],
        ["Three of five branches", "Majority", "Enough to decide"],
        ["The head calls again and again: I am here", "Heartbeat", "Without it, a new vote begins"],
        [
          "The round number on each order to the warehouse",
          "Fencing token",
          "Orders with an old number are refused",
        ],
      ],
    },
    sections: [
      {
        heading: "Clocks and order: what came first?",
        body: "Each server has its own clock, a small part on the board. It runs a little too fast or too slow. Without correction, it can be wrong by about a second a day. A service called NTP corrects it over the network. After that, servers usually differ by some milliseconds, sometimes by much more. NTP can even set a clock back.\n\nSo a time from server A and a time from server B cannot tell you which event came first. If you keep the change with the later time, you can lose the newer one.\n\nThe answer is to count instead of looking at the clock. If one place decides, it gives out a sequence number: 1, 2, 3. If there is no such place, a logical clock helps. Each server counts its events, sends its number with every message, and the receiver continues above it.",
        code: {
          language: "js",
          title: "clocks.mjs: the newer change is lost",
          code: `// Server B's clock is 200 ms behind.
const clockA = () => Date.now();
const clockB = () => Date.now() - 200;

let saved = { name: "Asha", time: 0 };
const write = (name, time) => {
  if (time > saved.time) saved = { name, time }; // the latest time wins
};

write("Asha Menon", clockA()); // first
await new Promise((done) => setTimeout(done, 50));
write("Asha M. Nair", clockB()); // 50 ms later, but with an earlier time
console.log(saved.name); // Asha Menon: the newer change is lost`,
        },
        table: {
          columns: ["Tool", "Good for", "Not good for"],
          rows: [
            ["Date.now()", "Showing a time to people", "Comparing events on two servers"],
            [
              "performance.now()",
              "Measuring how long something takes. It never goes back.",
              "Anything outside this one process",
            ],
            [
              "Sequence number from one place",
              "A clear order",
              "Works only while this place can be reached",
            ],
            [
              "Logical clock",
              "If A led to B, then A has the smaller number",
              "A smaller number alone does not prove that it came first",
            ],
          ],
        },
        points: [
          "An example of a logical clock: Kochi has counted to 3 and sends a message with the number 3. Delhi was at 0. It takes the larger number and adds one, so receiving the message is event 4.",
          "A sequence in Postgres gives rising numbers, but a transaction with number 1 can finish after the one with number 2. If you read all rows after the last number, you can miss one.",
        ],
      },
      {
        heading: "How Raft elects a leader",
        body: "A server is in one of three roles: follower, candidate or leader. Normally there is one leader, and all others are followers. The leader sends heartbeats, small messages that say: I am here.\n\nEvery election has a number, the term. It only goes up. If a server sees a higher term than its own, it knows that it is behind. A leader that sees a higher term becomes a follower at once.\n\nWhy does each server wait a random time? If all woke up at the same moment, each would vote for itself, and nobody would win. This is a split vote. With random times, one is usually first.",
        numbered: true,
        points: [
          "The heartbeats stop. Each follower waits for a random time, for example between 150 and 300 ms.",
          "The first one to wake up becomes a candidate. It raises the term by one, votes for itself and asks the others.",
          "Each server gives one vote per term, to the first candidate that asks. It says no if the candidate's log is older than its own.",
          "Whoever has more than half of all votes is the leader and sends heartbeats at once.",
          "If nobody has enough votes, they wait a new random time and try again with the next term.",
        ],
        table: {
          columns: [
            "Our small simulation, 5 servers, 1 of them dead",
            "Decided in the first round",
          ],
          rows: [
            ["Random waiting time, 150 to 300 ms", "About 96 of 100 elections"],
            ["The same waiting time for all", "None, not even after 200 rounds"],
          ],
        },
      },
      {
        heading: "The majority and the common log",
        body: "Now there is a leader. A client sends it a change. The leader writes it into its log and sends it to the followers. When more than half of the servers, the leader included, have it on their disk, the entry is committed. Only then does the client hear: saved.\n\nWhy more than half? Two groups that both have more than half always share at least one server. So two leaders cannot be elected in the same term. And every new leader has the vote of at least one server that has the last committed entry. Because of the rule about older logs, no committed entry is lost.\n\nTo survive f broken servers, you need 2f + 1. For one, that is three. For two, that is five.",
        table: {
          columns: ["Servers", "Majority", "How many may fail"],
          rows: [
            ["2", "2", "0"],
            ["3", "2", "1"],
            ["4", "3", "1"],
            ["5", "3", "2"],
            ["6", "4", "2"],
            ["7", "4", "3"],
          ],
        },
        points: [
          "Four servers are not better than three. They also survive only one failure, and each write must wait for three servers instead of two.",
          "If the network cuts five servers into two and three, the side with three goes on. An old leader on the side with two can still write into its own log, but nothing there is committed. Later these entries are removed.",
          "Raft expects that servers can be slow or dead. It does not protect against a server that lies.",
        ],
      },
      {
        heading: "Fencing tokens: the old leader who wakes up",
        body: "Raft protects its own log. But a leader often works with something outside, for example a table or a file store. There is a gap there.\n\nServer A is the leader and wants to save a report. Then A stops for 20 seconds, perhaps because it cleans up its memory. The others elect B, and B saves the report. Now A wakes up. It does not know that time has passed, and it writes over the work of B. Checking first does not help, because A can fall asleep between the check and the write.\n\nThe cure is a number that goes up with each new leader. This is the fencing token. Every write brings it along, and the store remembers the highest one it has seen. A smaller one is refused.",
        code: {
          language: "sql",
          title: "The store checks the number",
          code: `-- reports has the column last_token bigint NOT NULL DEFAULT 0.
-- $1 = text, $2 = token of the writer, $3 = id of the report
UPDATE reports
SET body = $1, last_token = $2
WHERE id = $3 AND last_token <= $2;

-- 1 row changed: saved.
-- 0 rows changed: a newer leader has already been here. Stop working.`,
        },
        points: [
          "Why <= and not <? The leader must be able to write many times with the same number. With <, already its second write would be refused. We tested it.",
          "We also tried both at the same moment: B had changed the row but not yet committed, and A tried with the old number. A had to wait for the row, and then it changed 0 rows.",
          "The check must be in the store, in the same step as the write. The sleeping server cannot check itself.",
        ],
      },
    ],
    realWork: [
      {
        situation: "A job runs every night, and you now have three app servers",
        notice: "Customers get the same mail three times.",
        think: "Exactly one server should do it. This is a small leader election.",
        act: "Look in the logs to see which servers started the job. Then let them ask for one row in Postgres with a time limit. Whoever gets it checks if tonight's run is already marked as done, does the work, and marks it. Without this mark, a server that comes after the time limit starts the job again. You do not need Raft for this.",
      },
      {
        situation: "A lock ends after 30 seconds, but sometimes the job takes 40",
        notice: "Now and then, a report has mixed content from two workers.",
        think: "The first worker still writes after its lock has ended.",
        act: "Log the start, the end and the worker for each run to confirm it. Then give each lock a rising number, and let the UPDATE check it.",
      },
      {
        situation: "In a chat, answers sometimes appear above the question",
        notice: "Each phone sends its own time, and you sort by it.",
        think: "The clocks of two phones are not equal.",
        act: "Compare the sent time with the time of arrival in some cases. Then let the server give each message a number per chat, and sort by that. Show the time only as information.",
      },
      {
        situation: "Your team runs etcd on two servers to be safe",
        notice: "One server breaks, and nothing can be written any more.",
        think:
          "The majority of two is two. So the group stops when either of the two fails. That happens more often than with one server.",
        act: "Check the number of members. Use three. Use five only if two may fail at the same time, not because it feels better.",
      },
      {
        situation: "The log says that a request took minus 180 ms",
        notice: "It happens rarely, on only one server.",
        think: "The clock was set back between the two calls of Date.now().",
        act: "Measure durations with performance.now(). Nothing else is broken.",
      },
      {
        situation: "Somebody proposes to write a small voting system for your app",
        notice: "Two weeks later, there are two leaders after a network problem.",
        think: "Voting looks easy, and the rare cases are very hard.",
        act: "Use etcd, Consul or a lock row in the database you already have. If a double run hurts nobody, do nothing at all.",
      },
    ],
    thinkFirst: [
      {
        question: "Do you compare times from two different servers?",
        ifYes: "Stop. Use a sequence number, a version or a logical clock.",
        ifNo: "For showing a time or measuring on one server, clocks are fine.",
      },
      {
        question: "Must exactly one server do a job?",
        ifYes: "Use a lock with a time limit, or a leader, plus a fencing token.",
        ifNo: "Make the job safe to run twice. Then you need no leader.",
      },
      {
        question: "Must the system go on when two servers are down?",
        ifYes: "Five servers.",
        ifNo: "Three servers are enough for one failure.",
      },
      {
        question: "Do you already have one Postgres that all servers use?",
        ifYes: "A row with an end time and a number is usually enough.",
        ifNo: "Then a service such as etcd can make sense.",
      },
    ],
    howItWorks: [
      "All servers begin as followers and wait for heartbeats.",
      "When no heartbeat comes, one of them wakes up first and starts an election with a new term.",
      "With more than half of the votes, it becomes the leader.",
      "Clients send changes to the leader. It writes them into its log and sends them to the followers.",
      "When more than half have stored an entry, it is committed, and the client gets the answer.",
      "If the leader breaks, everything starts again with a higher term. Committed entries stay.",
    ],
    wordsToKnow: [
      {
        term: "Consensus",
        plain: "Several servers agree on one answer, even if some of them fail.",
      },
      {
        term: "Raft",
        plain: "A set of rules: elect a leader, and count only what a majority has stored.",
      },
      { term: "Leader", plain: "The one server that decides what comes next." },
      { term: "Follower", plain: "A server that copies the log of the leader and votes." },
      { term: "Candidate", plain: "A server that is asking for votes at this moment." },
      { term: "Term", plain: "The number of an election. It only goes up." },
      { term: "Majority", plain: "More than half of all servers, also counting the broken ones." },
      { term: "Log", plain: "A list of entries in a fixed order. New ones are added at the end." },
      { term: "Committed", plain: "More than half have stored the entry, so it will not be lost." },
      { term: "Split vote", plain: "Nobody gets more than half of the votes. They try again." },
      {
        term: "Logical clock",
        plain: "A counter instead of a time. It is sent with each message.",
      },
      {
        term: "Fencing token",
        plain: "A number that goes up with each new leader. The store refuses older ones.",
      },
    ],
    realWorldUse:
      "Kubernetes, a system that runs containers on many servers, keeps its whole state in etcd: which programs should run, and on which server. etcd usually has three or five members and uses Raft. If one member breaks, you hardly notice it. If the majority is gone, the running programs continue, but nothing can be changed.\n\nPatroni takes care of failover for Postgres. It often uses etcd as the judge. The Postgres server that holds the leader entry in etcd is the primary. The entry has an end time and must be renewed. If the primary cannot renew it, it must step down, and a replica can take over.\n\nA MongoDB replica set works with similar ideas: numbered terms, votes, and a primary that needs a majority. If the primary is silent for ten seconds, by default, an election begins.",
    edgeCases: [
      "Four instead of three: a team adds a fourth server for more safety. Then two break, and the group stands still, exactly as with three. Fix: use odd numbers, three or five.",
      "The two who ask at the same time: two servers wake up together and get two votes each. Nobody has three. Fix: nothing for you to do. Raft waits a new random time and tries again.",
      "The clock that jumped: a server's clock is one minute ahead. Each of its changes wins against all others for one minute. Fix: do not decide by time. Watch the clocks too, because logs and certificates need them.",
      "The mail that cannot be taken back: an old leader wakes up and sends a mail. A mail server does not check a fencing token. Fix: first write into your database, with the token, that this mail will be sent. Send only if this worked, and accept that a rare double mail is possible.",
    ],
    seniorEdgeCases: [
      "The old leader answers reads: it is cut off and does not know about the new one. Its data can be old. For a fresh read, it must first ask a majority if it is still the leader. etcd does this by default. A faster read without the question is possible, but may be old.",
      "The first write decides: the store knows only the tokens that it has seen. If the new leader has the number 34 but has not written yet, a late write with 33 is still accepted. So a new leader should first put its number into the row, then read, then work.",
      "Two data centres are not enough: with three servers here and two there, you survive the loss of the small side only. If the large side is lost, there is no majority. You need a third place, even if only one small server stands there.",
      "One leader is a limit: all writes of a group go through it. Large databases such as CockroachDB divide the data into many parts, and each part has its own Raft group with its own leader.",
    ],
    codeExample: {
      language: "js",
      title: "A leader for a job, with one row in Postgres",
      code: `// CREATE TABLE leases (
//   name text PRIMARY KEY,
//   holder text NOT NULL,
//   token bigint NOT NULL,
//   expires_at timestamptz NOT NULL
// );
// pool is a connection pool from the pg package.

async function takeLease(name, holder) {
  const result = await pool.query(
    \`INSERT INTO leases (name, holder, token, expires_at)
     VALUES ($1, $2, 1, now() + interval '30 seconds')
     ON CONFLICT (name) DO UPDATE
       SET holder = EXCLUDED.holder,
           token = leases.token + 1,
           expires_at = EXCLUDED.expires_at
       WHERE leases.expires_at < now()
     RETURNING token\`,
    [name, holder],
  );
  return result.rows[0]?.token ?? null; // null: the lease is still taken
}

const token = await takeLease("send-invoices", "server-a");
if (token !== null) {
  // 1. Look if tonight's run is already marked as done. If yes, stop.
  // 2. Do the work. Send the token with every write.
  // 3. Mark tonight's run as done. Otherwise a late server starts it again.
}
// Only the clock of the database decides when the time is over.
// Our test: 20 callers at the same moment, exactly one got a token.
// After the end time, 20 callers again: one got it, and the token was 2.`,
    },
    fadedCode: {
      title: "Refuse the leader who overslept",
      prompt:
        "The current leader has the token 34 and saves many times. An old leader wakes up with 33. Which condition is right?",
      codeBefore: `UPDATE reports
SET body = $1, last_token = $2
WHERE id = $3
`,
      codeAfter: `
-- $2 is the token of the writer`,
      options: [
        {
          label: "  AND last_token < $2;",
          isCorrect: false,
          feedback:
            "The old leader is refused. But the current leader could save only once with its number.",
        },
        {
          label: "  AND last_token <= $2;",
          isCorrect: true,
          feedback:
            "Right. The same number or a higher one may write. 33 changes 0 rows, because the row already has 34.",
        },
        {
          label: "  AND last_token >= $2;",
          isCorrect: false,
          feedback:
            "The wrong way round. This lets the old leader in and refuses the next new one.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "Two servers save the same profile. You keep the change with the later Date.now(). Sometimes the newer change is lost.",
        choices: ["The clocks differ", "The disk is full", "The index is missing"],
        answer: "The clocks differ",
        why: "The older change came from a server whose clock was ahead. Use a version number.",
      },
      {
        scenario: "Your group must go on working when two servers are broken.",
        choices: ["Three servers", "Four servers", "Five servers"],
        answer: "Five servers",
        why: "The majority of five is three, and three are left. With four, two would be left, but three are needed.",
      },
      {
        scenario:
          "Five servers are cut into two and three. The old leader is on the side with two.",
        choices: ["Both sides can save", "Only the side with three can save", "Nobody can save"],
        answer: "Only the side with three can save",
        why: "Only three of five are a majority. The old leader cannot get anything committed.",
      },
      {
        scenario: "A worker sleeps for a minute, loses its lock, wakes up and writes.",
        choices: ["A longer lock time", "A faster network", "A fencing token"],
        answer: "A fencing token",
        why: "A longer time makes it rarer. Only a check in the store prevents it.",
      },
      {
        scenario: "All servers wait exactly the same time before they ask for votes.",
        choices: ["Split votes again and again", "A faster election", "Lost entries"],
        answer: "Split votes again and again",
        why: "All wake up together, and each votes for itself. The random time solves this.",
      },
      {
        scenario: "You want to know how long a function takes.",
        choices: ["A logical clock", "performance.now()", "A Raft group"],
        answer: "performance.now()",
        why: "One process, one duration. This clock never goes back.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Why can you not use timestamps to order events on different servers?",
        "How does Raft elect a leader?",
        "What is a split vote, and how does Raft solve it?",
        "Why three or five servers, and not four?",
        "What happens to the old leader when the network is cut?",
        "What is a fencing token, and why is a lock with a time limit not enough?",
      ],
      qa: [
        {
          question: "Why not order events by Date.now()?",
          sampleAnswer:
            "Each server has its own clock, and they are never exactly equal. NTP brings them close, but some milliseconds remain, and a clock can even be set back. So the older event can have the later time.\n\nIf one place can decide, I use a sequence or a version number. Without such a place, I use a logical clock: a counter that is sent with every message. I use normal time only to show it to people.",
        },
        {
          question: "Explain the leader election in Raft.",
          sampleAnswer:
            "Each follower waits a random time for the next heartbeat. The first one whose time runs out raises the term, votes for itself and asks the others. Each server has one vote per term and refuses a candidate with an older log.\n\nWith more than half of the votes, it is the leader. If the votes are split, nobody wins. Then they wait again for a random time, and a new term begins.",
        },
        {
          question: "Why are four servers not better than three?",
          sampleAnswer:
            "The majority of four is three, so only one may fail. With three, the majority is two, and also one may fail. The fourth server costs money, and each write needs one more confirmation.\n\nThe rule is 2f + 1. For two failures, I need five.",
        },
        {
          question: "When is an entry in Raft safe?",
          sampleAnswer:
            "When more than half of the servers have it on their disk, and the leader has marked it as committed. The client gets its answer only then. One detail: the leader counts like this only for entries of its own term. Older entries become safe together with the first new one.\n\nIt stays safe because a new leader also needs more than half of the votes. At least one voter has the entry, and voters refuse a candidate whose log is older than their own. So the new leader has it too.",
        },
        {
          question: "A lock has a time limit. Why do I still need a fencing token?",
          sampleAnswer:
            "The holder can be paused, for example by garbage collection. The lock ends, another worker gets it, and then the first one wakes up and writes. It cannot notice this itself.\n\nSo each new holder gets a higher number, and the store refuses writes with a lower one. The same number is allowed, because the holder writes more than once.",
        },
      ],
    },
    quiz: {
      question: "A group of five servers uses Raft. Two servers break. What happens?",
      options: [
        {
          label: "Everything stops until all five are back",
          isCorrect: false,
          feedback: "Not all are needed, only more than half. Three are left.",
        },
        {
          label: "The other three go on",
          isCorrect: true,
          feedback: "Right. Three of five are a majority. If one more breaks, writing stops.",
        },
        {
          label: "The two broken servers elect their own leader",
          isCorrect: false,
          feedback: "Even if they were only cut off, two of five votes are not enough.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: പല servers ഒരൊറ്റ ഉത്തരത്തിൽ എങ്ങനെ യോജിക്കുന്നു",
        oneLiner:
          "ചിലപ്പോൾ പല servers ഒരു കാര്യത്തിൽ യോജിക്കണം, ഉദാഹരണത്തിന് തങ്ങളിൽ ആരാണ് ബോസ് എന്ന്. ഇതിനെ consensus എന്ന് പറയും. അതിനുള്ള ഒരു കൂട്ടം നിയമങ്ങളാണ് Raft: servers വോട്ട് ചെയ്യും, പകുതിയിലധികം പേർ സ്വീകരിച്ചത് മാത്രമേ കണക്കാക്കൂ. Clocks കൊണ്ട് ഈ ജോലി നടക്കില്ല, കാരണം രണ്ട് servers-ൽ ഒരിക്കലും കൃത്യമായി ഒരേ സമയം ഉണ്ടാകില്ല.",
        analogy:
          "നമ്മുടെ ഷോപ്പിന് ഇപ്പോൾ തുല്യ അധികാരമുള്ള അഞ്ച് branches ഉണ്ട്. ഓരോന്നിലും record book-ന്റെ പകർപ്പുണ്ട്. അവർ ഫോണിലൂടെ സംസാരിക്കും, ലൈൻ മുറിയാം.\n\nഎല്ലാ entries-ന്റെയും ക്രമം തീരുമാനിക്കാൻ ഒരു head branch വേണം. അതുകൊണ്ട് അവർ വോട്ട് ചെയ്യുന്നു. വോട്ടിംഗിന്റെ ഓരോ റൗണ്ടിനും ഒരു നമ്പറുണ്ട്: റൗണ്ട് 1, റൗണ്ട് 2, റൗണ്ട് 3. ഒരു റൗണ്ടിൽ ഓരോ branch-നും ഒരു വോട്ട്. അഞ്ചിൽ മൂന്ന് വോട്ട് കിട്ടിയ branch ആണ് head.\n\nBook-ൽ എന്തെങ്കിലും എഴുതണമെങ്കിൽ head branch മറ്റുള്ളവരെ വിളിക്കും. താനടക്കം മൂന്ന് branches എഴുതിക്കഴിഞ്ഞാൽ ആ entry കണക്കാക്കും.\n\nWarehouse-ലേക്കുള്ള ഓരോ order-ലും head branch തന്റെ റൗണ്ടിന്റെ നമ്പർ എഴുതും. മുൻപത്തെ head ഉറങ്ങിപ്പോയി, പഴയ നമ്പറുമായി ഒരു order അയച്ചാൽ warehouse അത് നിരസിക്കും.",
        whenToUse:
          "ചെറുതും പ്രധാനവുമായ കാര്യങ്ങൾക്ക് consensus ഉള്ള system ഉപയോഗിക്കുക: ആരാണ് leader, lock ആരുടെ കയ്യിൽ, ഗ്രൂപ്പിൽ ഏതൊക്കെ servers, പ്രധാനപ്പെട്ട settings.\n\nRaft സ്വന്തമായി ഉണ്ടാക്കരുത്. etcd, Consul, അല്ലെങ്കിൽ അത് ഉള്ളിലുള്ള ഒരു database ഉപയോഗിക്കുക. പലപ്പോഴും നിങ്ങളുടെ ഒരൊറ്റ Postgres-ലെ ഒരു row മതി.\n\nLikes, logs, images എന്നിവ ഇതിലൂടെ അയക്കരുത്. ഓരോ write-ഉം പകുതിയിലധികം servers-നായി കാത്തിരിക്കും.",
        complexityOrCost:
          "മൂന്ന് servers ഉണ്ടെങ്കിൽ ഒന്ന് പോയാലും ഓടും, അഞ്ചെണ്ണം ഉണ്ടെങ്കിൽ രണ്ട് പോയാലും. ഓരോ write-നും പകുതിയിലധികം servers-ലേക്ക് ഒരു round trip-ഉം അവയുടെ disk-ൽ എഴുതാനുള്ള സമയവും വേണം.\n\nപുതിയ leader-നെ തിരഞ്ഞെടുക്കുമ്പോൾ writes അല്പനേരം നിൽക്കും, പലപ്പോഴും ഒരു സെക്കൻഡിന്റെ ചെറിയ ഭാഗം മുതൽ കുറച്ച് സെക്കൻഡ് വരെ.",
        commonTrap:
          "ഏത് മാറ്റമാണ് പുതിയതെന്ന് തീരുമാനിക്കാൻ രണ്ട് servers-ലെ Date.now() ഉപയോഗിക്കുന്നത്.\n\nClocks ഒരിക്കലും കൃത്യമായി ഒരുപോലെയല്ല. പഴയ മാറ്റത്തിന് പിന്നീടുള്ള സമയം കിട്ടാം, അപ്പോൾ പുതിയ മാറ്റം error ഇല്ലാതെ നഷ്ടപ്പെടും.",
        whatIsIt:
          "ഒരേ ചെറിയ പ്രോഗ്രാം ഓടുന്ന അഞ്ച് servers ഓർക്കുക. ഓരോന്നിനും സ്വന്തം disk ഉണ്ട്, അതിൽ entries-ന്റെ ഒരു list ഉണ്ട്, അതിനെ log എന്ന് പറയും. അവയെ ബന്ധിപ്പിക്കുന്നത് network മാത്രം. ലക്ഷ്യം: ചില servers കേടായാലും messages നഷ്ടപ്പെട്ടാലും എല്ലാവർക്കും ഒരേ entries ഒരേ ക്രമത്തിൽ.\n\nഇങ്ങനെ ഒരു യോജിപ്പിലെത്തുന്നതിനെ consensus എന്ന് പറയും. അറിയപ്പെടുന്ന ഒരു വഴിയാണ് Raft. അത് ഒരു product അല്ല, ഒരു പ്രോഗ്രാം പാലിക്കുന്ന നിയമങ്ങളാണ്. ഉദാഹരണത്തിന് etcd എന്ന പ്രോഗ്രാം Raft ഉപയോഗിക്കുന്നു.\n\nRaft പ്രശ്നം ചെറുതാക്കുന്നു. ആദ്യം servers ഒരു leader-നെ തിരഞ്ഞെടുക്കും. പിന്നെ log-ൽ അടുത്തത് എന്താണെന്ന് leader മാത്രം തീരുമാനിക്കും. Leader പോയാൽ പുതിയ ഒരാളെ തിരഞ്ഞെടുക്കും.\n\nRaft ചെയ്യാത്തത്: അത് ഒന്നും വേഗത്തിലാക്കില്ല. സത്യം ഒന്നേയുള്ളൂ എന്ന് ഉറപ്പാക്കും, അതിന് സമയം വേണം.",
        whyItMatters:
          "നിങ്ങൾക്ക് മൂന്ന് app servers ഉണ്ടെന്ന് കരുതുക, invoices അയക്കുന്ന job ഓരോന്നും പാതിരാത്രി തുടങ്ങുന്നു. ഓരോ customer-നും മൂന്ന് invoices കിട്ടും. ഒരൊറ്റ server മാത്രം അത് ചെയ്യണം.\n\nഅതുകൊണ്ട് നിങ്ങൾ server A-യെ തിരഞ്ഞെടുക്കുന്നു. പക്ഷേ പാതിരാത്രി A കേടാണ്, ആരും ഒന്നും അയക്കുന്നില്ല. രാത്രി ആരും എഴുന്നേൽക്കാതെ തന്നെ പുതിയ ഒന്നിനെ തിരഞ്ഞെടുക്കണം. A പതുക്കെയായത് മാത്രമായിരുന്നു, പിന്നെ തിരികെ വന്നു എങ്കിൽ, രണ്ടെണ്ണം ഉണ്ടാകാനും പാടില്ല.\n\nഇതാണ് leader പ്രശ്നം. Primary ഉള്ള എല്ലാ database-ലും job systems-ലും Kubernetes-ലും ഇതുണ്ട്. നിങ്ങൾ ഒരിക്കലും Raft എഴുതിയില്ലെങ്കിലും, അത് എന്ത് ഉറപ്പുതരുന്നു, നിങ്ങളുടെ കോഡ് എവിടെ ശ്രദ്ധിക്കണം എന്ന് അറിയണം.",
        analogyTable: {
          columns: ["ഷോപ്പിൽ", "System-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു branch", "Node (server)", "Log സൂക്ഷിക്കും, വോട്ട് ചെയ്യും"],
            ["Record book", "Log", "എല്ലാ entries-ഉം ഒരൊറ്റ ക്രമത്തിൽ"],
            ["Head branch", "Leader", "അടുത്തത് എന്താണെന്ന് തീരുമാനിക്കും"],
            ["വോട്ടിംഗ് റൗണ്ടിന്റെ നമ്പർ", "Term", "ഏത് leader ആണ് പുതിയതെന്ന് കാണിക്കും"],
            ["അഞ്ചിൽ മൂന്ന് branches", "Majority", "തീരുമാനിക്കാൻ ഇത്ര മതി"],
            ["Head വീണ്ടും വീണ്ടും വിളിക്കുന്നു: ഞാനിവിടെയുണ്ട്", "Heartbeat", "അത് നിന്നാൽ പുതിയ വോട്ട് തുടങ്ങും"],
            [
              "Warehouse-ലേക്കുള്ള ഓരോ order-ലെയും റൗണ്ട് നമ്പർ",
              "Fencing token",
              "പഴയ നമ്പറുള്ള orders നിരസിക്കും",
            ],
          ],
        },
        sections: [
          {
            heading: "Clocks, ക്രമം: ഏതാണ് ആദ്യം വന്നത്?",
            body: "ഓരോ server-നും സ്വന്തം clock ഉണ്ട്, board-ലെ ഒരു ചെറിയ ഭാഗം. അത് അല്പം വേഗത്തിലോ പതുക്കെയോ ഓടും. തിരുത്തിയില്ലെങ്കിൽ ദിവസം ഏകദേശം ഒരു സെക്കൻഡ് തെറ്റാം. NTP എന്ന സേവനം network വഴി അത് തിരുത്തും. അതിന് ശേഷവും servers തമ്മിൽ സാധാരണ കുറച്ച് milliseconds വ്യത്യാസമുണ്ടാകും, ചിലപ്പോൾ വളരെ കൂടുതൽ. Clock പിന്നോട്ട് വെക്കാൻ പോലും NTP-ക്ക് കഴിയും.\n\nഅതുകൊണ്ട് server A-യിലെ സമയവും server B-യിലെ സമയവും നോക്കി ഏതാണ് ആദ്യം നടന്നതെന്ന് പറയാൻ കഴിയില്ല. പിന്നീടുള്ള സമയമുള്ള മാറ്റം സൂക്ഷിച്ചാൽ പുതിയത് നഷ്ടപ്പെടാം.\n\nClock നോക്കുന്നതിന് പകരം എണ്ണുക എന്നതാണ് ഉത്തരം. ഒരൊറ്റ സ്ഥലമാണ് തീരുമാനിക്കുന്നതെങ്കിൽ അത് sequence number കൊടുക്കും: 1, 2, 3. അങ്ങനെയൊരു സ്ഥലമില്ലെങ്കിൽ logical clock സഹായിക്കും. ഓരോ server-ഉം സ്വന്തം events എണ്ണും, ഓരോ message-ന്റെ കൂടെയും ആ നമ്പർ അയക്കും, കിട്ടുന്നയാൾ അതിന് മുകളിൽ നിന്ന് തുടരും.",
            code: {
              language: "js",
              title: "clocks.mjs: the newer change is lost",
              code: `// Server B's clock is 200 ms behind.
const clockA = () => Date.now();
const clockB = () => Date.now() - 200;

let saved = { name: "Asha", time: 0 };
const write = (name, time) => {
  if (time > saved.time) saved = { name, time }; // the latest time wins
};

write("Asha Menon", clockA()); // first
await new Promise((done) => setTimeout(done, 50));
write("Asha M. Nair", clockB()); // 50 ms later, but with an earlier time
console.log(saved.name); // Asha Menon: the newer change is lost`,
            },
            table: {
              columns: ["ഉപകരണം", "എന്തിന് നല്ലത്", "എന്തിന് പറ്റില്ല"],
              rows: [
                ["Date.now()", "ആളുകൾക്ക് സമയം കാണിക്കാൻ", "രണ്ട് servers-ലെ events താരതമ്യം ചെയ്യാൻ"],
                [
                  "performance.now()",
                  "ഒരു കാര്യത്തിന് എത്ര സമയമെടുത്തെന്ന് അളക്കാൻ. അത് ഒരിക്കലും പിന്നോട്ട് പോകില്ല.",
                  "ഈ ഒരു process-ന് പുറത്തുള്ള എന്തിനും",
                ],
                [
                  "ഒരൊറ്റ സ്ഥലത്ത് നിന്നുള്ള sequence number",
                  "വ്യക്തമായ ക്രമം",
                  "ആ സ്ഥലത്ത് എത്താൻ കഴിയുമ്പോൾ മാത്രമേ നടക്കൂ",
                ],
                [
                  "Logical clock",
                  "A കാരണം B ഉണ്ടായെങ്കിൽ A-യ്ക്ക് ചെറിയ നമ്പർ",
                  "ചെറിയ നമ്പർ കണ്ടതുകൊണ്ട് മാത്രം അത് ആദ്യം വന്നെന്ന് പറയാൻ കഴിയില്ല",
                ],
              ],
            },
            points: [
              "Logical clock-ന് ഒരു ഉദാഹരണം: കൊച്ചി 3 വരെ എണ്ണി, 3 എന്ന നമ്പറുമായി ഒരു message അയക്കുന്നു. ഡൽഹി 0-ൽ ആയിരുന്നു. അത് വലിയ നമ്പർ എടുത്ത് ഒന്ന് കൂട്ടും, അതുകൊണ്ട് message കിട്ടിയത് event 4 ആണ്.",
              "Postgres-ലെ sequence കൂടിവരുന്ന നമ്പറുകൾ തരും, പക്ഷേ നമ്പർ 1 ഉള്ള transaction നമ്പർ 2 ഉള്ളതിന് ശേഷം തീരാം. അവസാനത്തെ നമ്പറിന് ശേഷമുള്ള rows മാത്രം വായിച്ചാൽ ഒന്ന് വിട്ടുപോകാം.",
            ],
          },
          {
            heading: "Raft leader-നെ തിരഞ്ഞെടുക്കുന്നത് എങ്ങനെ",
            body: "ഒരു server മൂന്നിൽ ഒരു വേഷത്തിലാണ്: follower, candidate, leader. സാധാരണ ഒരു leader, ബാക്കി എല്ലാവരും followers. Leader heartbeats അയക്കും, ഞാനിവിടെയുണ്ട് എന്ന് പറയുന്ന ചെറിയ messages.\n\nഓരോ election-നും ഒരു നമ്പറുണ്ട്, അതാണ് term. അത് മുകളിലേക്ക് മാത്രമേ പോകൂ. തന്റേതിനേക്കാൾ വലിയ term കണ്ടാൽ താൻ പിന്നിലാണെന്ന് server-ന് മനസ്സിലാകും. വലിയ term കാണുന്ന leader ഉടൻ follower ആകും.\n\nഓരോ server-ഉം random സമയം കാത്തിരിക്കുന്നത് എന്തിന്? എല്ലാവരും ഒരേ നിമിഷം ഉണർന്നാൽ ഓരോരുത്തരും സ്വയം വോട്ട് ചെയ്യും, ആരും ജയിക്കില്ല. ഇതിനെ split vote എന്ന് പറയും. Random സമയം ആണെങ്കിൽ സാധാരണ ഒരാൾ മുന്നിലെത്തും.",
            table: {
              columns: [
                "ഞങ്ങളുടെ ചെറിയ simulation, 5 servers, അതിൽ 1 പോയി",
                "ആദ്യ റൗണ്ടിൽ തന്നെ തീർന്നത്",
              ],
              rows: [
                ["Random കാത്തിരിപ്പ്, 150 മുതൽ 300 ms വരെ", "100 elections-ൽ ഏകദേശം 96"],
                ["എല്ലാവർക്കും ഒരേ കാത്തിരിപ്പ്", "ഒന്നുമില്ല, 200 റൗണ്ട് കഴിഞ്ഞിട്ടും"],
              ],
            },
            numbered: true,
            points: [
              "Heartbeats നിൽക്കുന്നു. ഓരോ follower-ഉം random സമയം കാത്തിരിക്കുന്നു, ഉദാഹരണത്തിന് 150-നും 300 ms-നും ഇടയിൽ.",
              "ആദ്യം ഉണരുന്നയാൾ candidate ആകുന്നു. Term ഒന്ന് കൂട്ടി, സ്വയം വോട്ട് ചെയ്ത്, മറ്റുള്ളവരോട് ചോദിക്കുന്നു.",
              "ഓരോ server-ഉം ഒരു term-ൽ ഒരു വോട്ട് കൊടുക്കും, ആദ്യം ചോദിക്കുന്ന candidate-ന്. Candidate-ന്റെ log തന്റേതിനേക്കാൾ പഴയതാണെങ്കിൽ ഇല്ലെന്ന് പറയും.",
              "ആകെ വോട്ടിന്റെ പകുതിയിലധികം കിട്ടിയയാൾ leader ആണ്, ഉടൻ heartbeats അയക്കും.",
              "ആർക്കും വേണ്ടത്ര വോട്ടില്ലെങ്കിൽ വീണ്ടും random സമയം കാത്തിരുന്ന് അടുത്ത term-ൽ ശ്രമിക്കും.",
            ],
          },
          {
            heading: "Majority-യും പൊതുവായ log-ഉം",
            body: "ഇപ്പോൾ ഒരു leader ഉണ്ട്. ഒരു client അതിന് ഒരു മാറ്റം അയക്കുന്നു. Leader അത് സ്വന്തം log-ൽ എഴുതി followers-ന് അയക്കും. Leader അടക്കം പകുതിയിലധികം servers-ന്റെ disk-ൽ എത്തിയാൽ ആ entry committed ആണ്. അപ്പോൾ മാത്രമേ save ചെയ്തു എന്ന് client കേൾക്കൂ.\n\nഎന്തിന് പകുതിയിലധികം? പകുതിയിലധികം പേരുള്ള ഏത് രണ്ട് ഗ്രൂപ്പ് എടുത്താലും ഒരു server എങ്കിലും രണ്ടിലും ഉണ്ടാകും. അതുകൊണ്ട് ഒരേ term-ൽ രണ്ട് leaders ഉണ്ടാകില്ല. അവസാനത്തെ committed entry കയ്യിലുള്ള ഒരു server-ന്റെയെങ്കിലും വോട്ട് ഓരോ പുതിയ leader-നും കിട്ടിയിട്ടുണ്ട്. പഴയ logs-നെക്കുറിച്ചുള്ള നിയമം കാരണം committed entry ഒന്നും നഷ്ടപ്പെടില്ല.\n\nf servers കേടായാലും ഓടണമെങ്കിൽ 2f + 1 എണ്ണം വേണം. ഒന്നിന് മൂന്ന്. രണ്ടിന് അഞ്ച്.",
            table: {
              columns: ["Servers", "Majority", "എത്രയെണ്ണം പോകാം"],
              rows: [
                ["2", "2", "0"],
                ["3", "2", "1"],
                ["4", "3", "1"],
                ["5", "3", "2"],
                ["6", "4", "2"],
                ["7", "4", "3"],
              ],
            },
            points: [
              "നാല് servers മൂന്നിനേക്കാൾ നല്ലതല്ല. അതും ഒന്ന് പോകുന്നത് വരെ മാത്രമേ താങ്ങൂ, ഓരോ write-ഉം രണ്ടിന് പകരം മൂന്ന് servers-നായി കാത്തിരിക്കുകയും വേണം.",
              "Network അഞ്ച് servers-നെ രണ്ടും മൂന്നുമായി മുറിച്ചാൽ മൂന്നുള്ള വശം തുടരും. രണ്ടുള്ള വശത്തെ പഴയ leader-ന് സ്വന്തം log-ൽ എഴുതാം, പക്ഷേ അവിടെ ഒന്നും committed ആകില്ല. പിന്നീട് ആ entries നീക്കം ചെയ്യും.",
              "Servers പതുക്കെയാകാം, പോകാം എന്ന് Raft കണക്കാക്കുന്നു. കള്ളം പറയുന്ന server-ൽ നിന്ന് അത് സംരക്ഷിക്കില്ല.",
            ],
          },
          {
            heading: "Fencing tokens: ഉണർന്നുവരുന്ന പഴയ leader",
            body: "Raft സ്വന്തം log സംരക്ഷിക്കും. പക്ഷേ leader പലപ്പോഴും പുറത്തുള്ള എന്തിലെങ്കിലും ജോലി ചെയ്യും, ഉദാഹരണത്തിന് ഒരു table, അല്ലെങ്കിൽ ഒരു file store. അവിടെ ഒരു വിടവുണ്ട്.\n\nServer A ആണ് leader, അതിന് ഒരു report save ചെയ്യണം. അപ്പോൾ A 20 സെക്കൻഡ് നിന്നുപോകുന്നു, ഒരുപക്ഷേ memory വൃത്തിയാക്കുകയാകാം. മറ്റുള്ളവർ B-യെ തിരഞ്ഞെടുക്കുന്നു, B report save ചെയ്യുന്നു. ഇപ്പോൾ A ഉണരുന്നു. സമയം പോയത് അതിന് അറിയില്ല, B-യുടെ ജോലിയുടെ മുകളിൽ എഴുതുന്നു. ആദ്യം പരിശോധിച്ചാലും രക്ഷയില്ല, കാരണം പരിശോധനയ്ക്കും write-നും ഇടയിൽ A ഉറങ്ങിപ്പോകാം.\n\nഓരോ പുതിയ leader വരുമ്പോഴും കൂടുന്ന ഒരു നമ്പറാണ് പരിഹാരം. ഇതാണ് fencing token. ഓരോ write-ഉം അത് കൂടെ കൊണ്ടുവരും, കണ്ടതിൽ ഏറ്റവും വലുത് store ഓർത്തുവെക്കും. ചെറിയത് നിരസിക്കും.",
            code: {
              language: "sql",
              title: "The store checks the number",
              code: `-- reports has the column last_token bigint NOT NULL DEFAULT 0.
-- $1 = text, $2 = token of the writer, $3 = id of the report
UPDATE reports
SET body = $1, last_token = $2
WHERE id = $3 AND last_token <= $2;

-- 1 row changed: saved.
-- 0 rows changed: a newer leader has already been here. Stop working.`,
            },
            points: [
              "എന്തുകൊണ്ട് < അല്ല, <= ? ഒരേ നമ്പർ കൊണ്ട് leader-ന് പല തവണ എഴുതാൻ കഴിയണം. < ആണെങ്കിൽ രണ്ടാമത്തെ write തന്നെ നിരസിക്കും. ഞങ്ങൾ അത് ടെസ്റ്റ് ചെയ്തു.",
              "രണ്ടും ഒരേ നിമിഷത്തിലും ഞങ്ങൾ പരീക്ഷിച്ചു: B row മാറ്റി, പക്ഷേ commit ചെയ്തിട്ടില്ല, അപ്പോൾ A പഴയ നമ്പർ കൊണ്ട് ശ്രമിച്ചു. A-യ്ക്ക് row-നായി കാത്തിരിക്കേണ്ടിവന്നു, പിന്നെ അത് 0 rows മാറ്റി.",
              "പരിശോധന store-ൽ തന്നെ വേണം, write-ന്റെ അതേ ഘട്ടത്തിൽ. ഉറങ്ങിപ്പോയ server-ന് സ്വയം പരിശോധിക്കാൻ കഴിയില്ല.",
            ],
          },
        ],
        realWork: [
          {
            situation: "എല്ലാ രാത്രിയും ഒരു job ഓടുന്നു, ഇപ്പോൾ മൂന്ന് app servers ഉണ്ട്",
            notice: "Customers-ന് ഒരേ mail മൂന്ന് തവണ കിട്ടുന്നു.",
            think: "ഒരൊറ്റ server അത് ചെയ്യണം. ഇതൊരു ചെറിയ leader election ആണ്.",
            act: "ഏതൊക്കെ servers ആണ് job തുടങ്ങിയതെന്ന് logs-ൽ നോക്കുക. പിന്നെ സമയപരിധിയുള്ള ഒരു row അവർ Postgres-നോട് ചോദിക്കട്ടെ. അത് കിട്ടിയയാൾ ഇന്നത്തെ ജോലി തീർന്നെന്ന് രേഖപ്പെടുത്തിയിട്ടുണ്ടോ എന്ന് നോക്കും, ഇല്ലെങ്കിൽ ജോലി ചെയ്ത് അത് രേഖപ്പെടുത്തും. ഈ രേഖ ഇല്ലെങ്കിൽ, സമയപരിധി കഴിഞ്ഞ് വരുന്ന server job വീണ്ടും തുടങ്ങും. ഇതിന് Raft വേണ്ട.",
          },
          {
            situation: "ഒരു lock 30 സെക്കൻഡ് കഴിഞ്ഞ് തീരും, പക്ഷേ job-ന് ചിലപ്പോൾ 40 വേണം",
            notice: "ഇടയ്ക്കിടെ ഒരു report-ൽ രണ്ട് workers-ന്റെ ഉള്ളടക്കം കലർന്നിരിക്കുന്നു.",
            think: "Lock തീർന്ന ശേഷവും ആദ്യത്തെ worker എഴുതുന്നു.",
            act: "ഉറപ്പാക്കാൻ ഓരോ തവണയും തുടക്കം, അവസാനം, worker എന്നിവ log ചെയ്യുക. പിന്നെ ഓരോ lock-നും കൂടിവരുന്ന നമ്പർ കൊടുക്കുക, UPDATE അത് പരിശോധിക്കട്ടെ.",
          },
          {
            situation: "ഒരു chat-ൽ ചിലപ്പോൾ ചോദ്യത്തിന് മുകളിൽ ഉത്തരം കാണുന്നു",
            notice: "ഓരോ ഫോണും സ്വന്തം സമയം അയക്കുന്നു, നിങ്ങൾ അത് അനുസരിച്ച് ക്രമീകരിക്കുന്നു.",
            think: "രണ്ട് ഫോണുകളുടെ clocks ഒരുപോലെയല്ല.",
            act: "അയച്ച സമയവും എത്തിയ സമയവും ചില messages-ൽ താരതമ്യം ചെയ്യുക. പിന്നെ ഓരോ chat-ലും server ഓരോ message-നും നമ്പർ കൊടുക്കട്ടെ, അത് അനുസരിച്ച് ക്രമീകരിക്കുക. സമയം വിവരമായി മാത്രം കാണിക്കുക.",
          },
          {
            situation: "സുരക്ഷയ്ക്കായി ടീം രണ്ട് servers-ൽ etcd ഓടിക്കുന്നു",
            notice: "ഒരു server കേടാകുന്നു, പിന്നെ ഒന്നും എഴുതാൻ കഴിയുന്നില്ല.",
            think:
              "രണ്ടിന്റെ majority രണ്ടാണ്. അതുകൊണ്ട് രണ്ടിൽ ഏത് കേടായാലും ഗ്രൂപ്പ് നിൽക്കും. ഒരൊറ്റ server-നേക്കാൾ കൂടുതൽ തവണ അത് സംഭവിക്കും.",
            act: "എത്ര members ഉണ്ടെന്ന് നോക്കുക. മൂന്ന് ഉപയോഗിക്കുക. ഒരേസമയം രണ്ടെണ്ണം പോകാൻ സാധ്യതയുണ്ടെങ്കിൽ മാത്രം അഞ്ച്, നല്ലതായി തോന്നുന്നതുകൊണ്ടല്ല.",
          },
          {
            situation: "ഒരു request-ന് മൈനസ് 180 ms എടുത്തെന്ന് log പറയുന്നു",
            notice: "അപൂർവമായി മാത്രം, ഒരൊറ്റ server-ൽ.",
            think: "Date.now()-ന്റെ രണ്ട് വിളികൾക്കിടയിൽ clock പിന്നോട്ട് വെച്ചു.",
            act: "സമയദൈർഘ്യം performance.now() കൊണ്ട് അളക്കുക. മറ്റൊന്നും കേടല്ല.",
          },
          {
            situation: "ആപ്പിനായി ഒരു ചെറിയ voting system എഴുതാമെന്ന് ആരോ പറയുന്നു",
            notice: "രണ്ടാഴ്ച കഴിഞ്ഞ് ഒരു network പ്രശ്നത്തിന് ശേഷം രണ്ട് leaders ഉണ്ട്.",
            think: "വോട്ടിംഗ് എളുപ്പമായി തോന്നും, പക്ഷേ അപൂർവ സാഹചര്യങ്ങൾ വളരെ പ്രയാസമാണ്.",
            act: "etcd, Consul, അല്ലെങ്കിൽ ഇപ്പോഴുള്ള database-ലെ ഒരു lock row ഉപയോഗിക്കുക. രണ്ട് തവണ ഓടിയാലും ആർക്കും ദോഷമില്ലെങ്കിൽ ഒന്നും ചെയ്യേണ്ട.",
          },
        ],
        thinkFirst: [
          {
            question: "രണ്ട് വ്യത്യസ്ത servers-ലെ സമയം താരതമ്യം ചെയ്യുന്നുണ്ടോ?",
            ifYes: "നിർത്തുക. Sequence number, version, അല്ലെങ്കിൽ logical clock ഉപയോഗിക്കുക.",
            ifNo: "സമയം കാണിക്കാനും ഒരു server-ൽ അളക്കാനും clocks മതി.",
          },
          {
            question: "ഒരൊറ്റ server മാത്രം ഒരു job ചെയ്യണമോ?",
            ifYes: "സമയപരിധിയുള്ള lock, അല്ലെങ്കിൽ ഒരു leader, കൂടെ ഒരു fencing token.",
            ifNo: "രണ്ട് തവണ ഓടിയാലും കുഴപ്പമില്ലാത്ത രീതിയിൽ job എഴുതുക. അപ്പോൾ leader വേണ്ട.",
          },
          {
            question: "രണ്ട് servers പോയാലും system തുടരണമോ?",
            ifYes: "അഞ്ച് servers.",
            ifNo: "ഒന്ന് പോയാൽ താങ്ങാൻ മൂന്ന് servers മതി.",
          },
          {
            question: "എല്ലാ servers-ഉം ഉപയോഗിക്കുന്ന ഒരു Postgres ഇപ്പോൾ തന്നെ ഉണ്ടോ?",
            ifYes: "അവസാനിക്കുന്ന സമയവും നമ്പറുമുള്ള ഒരു row സാധാരണ മതി.",
            ifNo: "അപ്പോൾ etcd പോലുള്ള ഒരു സേവനം ഉചിതമായേക്കാം.",
          },
        ],
        howItWorks: [
          "എല്ലാ servers-ഉം followers ആയി തുടങ്ങി heartbeats-നായി കാത്തിരിക്കുന്നു.",
          "Heartbeat വരാതായാൽ അവരിൽ ഒരാൾ ആദ്യം ഉണർന്ന് പുതിയ term-ൽ election തുടങ്ങുന്നു.",
          "പകുതിയിലധികം വോട്ട് കിട്ടിയാൽ അത് leader ആകുന്നു.",
          "Clients മാറ്റങ്ങൾ leader-ന് അയക്കുന്നു. അത് സ്വന്തം log-ൽ എഴുതി followers-ന് അയക്കുന്നു.",
          "പകുതിയിലധികം പേർ ഒരു entry സൂക്ഷിച്ചാൽ അത് committed ആണ്, client-ന് മറുപടി കിട്ടുന്നു.",
          "Leader കേടായാൽ വലിയ term-ൽ എല്ലാം വീണ്ടും തുടങ്ങും. Committed entries അവിടെത്തന്നെ ഉണ്ടാകും.",
        ],
        wordsToKnow: [
          { term: "Consensus", plain: "ചിലർ പരാജയപ്പെട്ടാലും പല servers ഒരൊറ്റ ഉത്തരത്തിൽ യോജിക്കുന്നത്." },
          {
            term: "Raft",
            plain: "ഒരു കൂട്ടം നിയമങ്ങൾ: leader-നെ തിരഞ്ഞെടുക്കുക, majority സൂക്ഷിച്ചത് മാത്രം കണക്കാക്കുക.",
          },
          { term: "Leader", plain: "അടുത്തത് എന്താണെന്ന് തീരുമാനിക്കുന്ന ഒരേയൊരു server." },
          { term: "Follower", plain: "Leader-ന്റെ log പകർത്തുകയും വോട്ട് ചെയ്യുകയും ചെയ്യുന്ന server." },
          { term: "Candidate", plain: "ഈ നിമിഷം വോട്ട് ചോദിക്കുന്ന server." },
          { term: "Term", plain: "ഒരു election-ന്റെ നമ്പർ. അത് മുകളിലേക്ക് മാത്രമേ പോകൂ." },
          { term: "Majority", plain: "കേടായവയും കൂട്ടി, ആകെ servers-ന്റെ പകുതിയിലധികം." },
          { term: "Log", plain: "നിശ്ചിത ക്രമത്തിലുള്ള entries-ന്റെ list. പുതിയവ അവസാനം ചേർക്കും." },
          { term: "Committed", plain: "പകുതിയിലധികം പേർ entry സൂക്ഷിച്ചു, അതുകൊണ്ട് അത് നഷ്ടപ്പെടില്ല." },
          { term: "Split vote", plain: "ആർക്കും പകുതിയിലധികം വോട്ട് കിട്ടിയില്ല. അവർ വീണ്ടും ശ്രമിക്കും." },
          {
            term: "Logical clock",
            plain: "സമയത്തിന് പകരം ഒരു counter. ഓരോ message-ന്റെ കൂടെയും അത് അയക്കും.",
          },
          {
            term: "Fencing token",
            plain: "ഓരോ പുതിയ leader വരുമ്പോഴും കൂടുന്ന നമ്പർ. പഴയത് store നിരസിക്കും.",
          },
        ],
        realWorldUse:
          "പല servers-ൽ containers ഓടിക്കുന്ന system ആണ് Kubernetes. അതിന്റെ മുഴുവൻ അവസ്ഥയും etcd-യിലാണ്: ഏതൊക്കെ പ്രോഗ്രാമുകൾ ഓടണം, ഏത് server-ൽ. etcd-ക്ക് സാധാരണ മൂന്നോ അഞ്ചോ members ഉണ്ട്, അത് Raft ഉപയോഗിക്കുന്നു. ഒരു member കേടായാൽ നിങ്ങൾ അറിയുകയേയില്ല. Majority പോയാൽ ഓടുന്ന പ്രോഗ്രാമുകൾ തുടരും, പക്ഷേ ഒന്നും മാറ്റാൻ കഴിയില്ല.\n\nPostgres-ന്റെ failover നോക്കുന്നത് Patroni ആണ്. അത് പലപ്പോഴും etcd-യെ വിധികർത്താവായി ഉപയോഗിക്കും. etcd-യിലെ leader entry ആരുടെ കയ്യിലാണോ ആ Postgres server ആണ് primary. ആ entry-ക്ക് അവസാനിക്കുന്ന സമയമുണ്ട്, അത് പുതുക്കിക്കൊണ്ടിരിക്കണം. പുതുക്കാൻ കഴിയാത്ത primary സ്ഥാനം ഒഴിയണം, ഒരു replica-യ്ക്ക് ഏറ്റെടുക്കാം.\n\nMongoDB replica set-ഉം സമാനമായ ആശയങ്ങളിലാണ്: നമ്പറുള്ള terms, വോട്ടുകൾ, majority വേണ്ട ഒരു primary. Primary പത്ത് സെക്കൻഡ് മിണ്ടാതിരുന്നാൽ, നിങ്ങൾ മാറ്റിയിട്ടില്ലെങ്കിൽ, election തുടങ്ങും.",
        edgeCases: [
          "മൂന്നിന് പകരം നാല്: കൂടുതൽ സുരക്ഷയ്ക്കായി ടീം നാലാമതൊരു server ചേർക്കുന്നു. പിന്നെ രണ്ടെണ്ണം കേടാകുന്നു, മൂന്നുള്ളപ്പോഴത്തെ പോലെ തന്നെ ഗ്രൂപ്പ് നിൽക്കുന്നു. പരിഹാരം: ഒറ്റസംഖ്യ ഉപയോഗിക്കുക, മൂന്ന് അല്ലെങ്കിൽ അഞ്ച്.",
          "ഒരേസമയം ചോദിക്കുന്ന രണ്ടുപേർ: രണ്ട് servers ഒരുമിച്ച് ഉണർന്ന് രണ്ട് വോട്ട് വീതം നേടുന്നു. ആർക്കും മൂന്നില്ല. പരിഹാരം: നിങ്ങൾ ഒന്നും ചെയ്യേണ്ട. Raft വീണ്ടും random സമയം കാത്തിരുന്ന് ശ്രമിക്കും.",
          "ചാടിപ്പോയ clock: ഒരു server-ന്റെ clock ഒരു മിനിറ്റ് മുന്നിലാണ്. അതിന്റെ ഓരോ മാറ്റവും ഒരു മിനിറ്റ് നേരം മറ്റെല്ലാത്തിനെയും ജയിക്കും. പരിഹാരം: സമയം നോക്കി തീരുമാനിക്കരുത്. Clocks ശ്രദ്ധിക്കുകയും വേണം, കാരണം logs-നും certificates-നും അവ ആവശ്യമാണ്.",
          "തിരിച്ചെടുക്കാൻ കഴിയാത്ത mail: പഴയ leader ഉണർന്ന് ഒരു mail അയക്കുന്നു. Mail server fencing token പരിശോധിക്കില്ല. പരിഹാരം: ഈ mail അയക്കാൻ പോകുന്നു എന്ന് token-നൊപ്പം ആദ്യം നിങ്ങളുടെ database-ൽ എഴുതുക. അത് നടന്നാൽ മാത്രം അയക്കുക, അപൂർവമായി ഇരട്ട mail വരാമെന്ന് അംഗീകരിക്കുക.",
        ],
        seniorEdgeCases: [
          "പഴയ leader reads-ന് മറുപടി പറയുന്നു: അത് ഒറ്റപ്പെട്ടുപോയി, പുതിയ ആളെ അറിയില്ല. അതിന്റെ ഡാറ്റ പഴയതാകാം. പുതിയ value വേണമെങ്കിൽ താൻ ഇപ്പോഴും leader ആണോ എന്ന് അത് ആദ്യം majority-യോട് ചോദിക്കണം. etcd സാധാരണ ഇത് ചെയ്യും. ചോദിക്കാതെ വേഗം വായിക്കാനും കഴിയും, പക്ഷേ പഴയതാകാം.",
          "ആദ്യത്തെ write ആണ് തീരുമാനിക്കുന്നത്: store-ന് അത് കണ്ട tokens മാത്രമേ അറിയൂ. പുതിയ leader-ന്റെ നമ്പർ 34 ആണ്, പക്ഷേ ഇതുവരെ എഴുതിയിട്ടില്ല എങ്കിൽ, 33 ഉള്ള വൈകിയ write സ്വീകരിക്കപ്പെടും. അതുകൊണ്ട് പുതിയ leader ആദ്യം സ്വന്തം നമ്പർ row-ൽ എഴുതണം, പിന്നെ വായിക്കണം, പിന്നെ ജോലി ചെയ്യണം.",
          "രണ്ട് data centres പോരാ: ഇവിടെ മൂന്ന് servers, അവിടെ രണ്ട് എങ്കിൽ, ചെറിയ വശം പോയാൽ മാത്രമേ താങ്ങൂ. വലിയ വശം പോയാൽ majority ഇല്ല. മൂന്നാമതൊരു സ്ഥലം വേണം, അവിടെ ചെറിയൊരു server മാത്രമായാലും.",
          "ഒരൊറ്റ leader ഒരു പരിധിയാണ്: ഒരു ഗ്രൂപ്പിന്റെ എല്ലാ writes-ഉം അതിലൂടെ പോകും. CockroachDB പോലുള്ള വലിയ databases ഡാറ്റ പല ഭാഗങ്ങളാക്കും, ഓരോ ഭാഗത്തിനും സ്വന്തം leader ഉള്ള സ്വന്തം Raft ഗ്രൂപ്പ് ഉണ്ടാകും.",
        ],
        fadedCode: {
          title: "ഉറങ്ങിപ്പോയ leader-നെ നിരസിക്കുക",
          prompt:
            "ഇപ്പോഴത്തെ leader-ന്റെ token 34 ആണ്, അത് പല തവണ save ചെയ്യുന്നു. പഴയ leader 33-മായി ഉണരുന്നു. ശരിയായ condition ഏത്?",
          codeBefore: `UPDATE reports
SET body = $1, last_token = $2
WHERE id = $3
`,
          codeAfter: `
-- $2 is the token of the writer`,
          options: [
            {
              label: "  AND last_token < $2;",
              isCorrect: false,
              feedback:
                "പഴയ leader-നെ നിരസിക്കും. പക്ഷേ ഇപ്പോഴത്തെ leader-ന് അതിന്റെ നമ്പർ കൊണ്ട് ഒരിക്കൽ മാത്രമേ save ചെയ്യാൻ കഴിയൂ.",
            },
            {
              label: "  AND last_token <= $2;",
              isCorrect: true,
              feedback:
                "ശരി. അതേ നമ്പറിനും വലിയ നമ്പറിനും എഴുതാം. 33, 0 rows മാറ്റും, കാരണം row-ൽ ഇപ്പോൾ തന്നെ 34 ഉണ്ട്.",
            },
            {
              label: "  AND last_token >= $2;",
              isCorrect: false,
              feedback: "നേരെ തിരിച്ചാണ്. ഇത് പഴയ leader-നെ കടത്തിവിടും, അടുത്ത പുതിയ ആളെ നിരസിക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "രണ്ട് servers ഒരേ profile save ചെയ്യുന്നു. പിന്നീടുള്ള Date.now() ഉള്ള മാറ്റം നിങ്ങൾ സൂക്ഷിക്കുന്നു. ചിലപ്പോൾ പുതിയ മാറ്റം നഷ്ടപ്പെടുന്നു.",
            choices: ["The clocks differ", "The disk is full", "The index is missing"],
            answer: "The clocks differ",
            why: "പഴയ മാറ്റം വന്നത് clock മുന്നിലുള്ള ഒരു server-ൽ നിന്നാണ്. Version നമ്പർ ഉപയോഗിക്കുക.",
          },
          {
            scenario: "രണ്ട് servers കേടായാലും ഗ്രൂപ്പ് ജോലി തുടരണം.",
            choices: ["Three servers", "Four servers", "Five servers"],
            answer: "Five servers",
            why: "അഞ്ചിന്റെ majority മൂന്നാണ്, മൂന്നെണ്ണം ബാക്കിയുണ്ട്. നാലാണെങ്കിൽ രണ്ടേ ബാക്കി കാണൂ, പക്ഷേ മൂന്ന് വേണം.",
          },
          {
            scenario: "അഞ്ച് servers രണ്ടും മൂന്നുമായി മുറിഞ്ഞു. പഴയ leader രണ്ടുള്ള വശത്താണ്.",
            choices: [
              "Both sides can save",
              "Only the side with three can save",
              "Nobody can save",
            ],
            answer: "Only the side with three can save",
            why: "അഞ്ചിൽ മൂന്ന് മാത്രമാണ് majority. പഴയ leader-ന് ഒന്നും committed ആക്കാൻ കഴിയില്ല.",
          },
          {
            scenario: "ഒരു worker ഒരു മിനിറ്റ് ഉറങ്ങി, lock നഷ്ടപ്പെട്ടു, ഉണർന്ന് എഴുതുന്നു.",
            choices: ["A longer lock time", "A faster network", "A fencing token"],
            answer: "A fencing token",
            why: "സമയം കൂട്ടിയാൽ ഇത് അപൂർവമാകും എന്ന് മാത്രം. Store-ലെ പരിശോധന മാത്രമേ ഇത് തടയൂ.",
          },
          {
            scenario: "വോട്ട് ചോദിക്കുന്നതിന് മുൻപ് എല്ലാ servers-ഉം കൃത്യമായി ഒരേ സമയം കാത്തിരിക്കുന്നു.",
            choices: ["Split votes again and again", "A faster election", "Lost entries"],
            answer: "Split votes again and again",
            why: "എല്ലാവരും ഒരുമിച്ച് ഉണരും, ഓരോരുത്തരും സ്വയം വോട്ട് ചെയ്യും. Random സമയം ഇത് പരിഹരിക്കും.",
          },
          {
            scenario: "ഒരു function-ന് എത്ര സമയം വേണമെന്ന് അറിയണം.",
            choices: ["A logical clock", "performance.now()", "A Raft group"],
            answer: "performance.now()",
            why: "ഒരു process, ഒരു സമയദൈർഘ്യം. ഈ clock ഒരിക്കലും പിന്നോട്ട് പോകില്ല.",
          },
        ],
        interview: {
          howItIsAsked: [
            "പല servers-ലെ events ക്രമത്തിലാക്കാൻ timestamps ഉപയോഗിക്കാൻ കഴിയാത്തത് എന്തുകൊണ്ട്?",
            "Raft leader-നെ തിരഞ്ഞെടുക്കുന്നത് എങ്ങനെ?",
            "Split vote എന്താണ്, Raft അത് എങ്ങനെ പരിഹരിക്കുന്നു?",
            "എന്തുകൊണ്ട് മൂന്നോ അഞ്ചോ servers, നാല് അല്ല?",
            "Network മുറിഞ്ഞാൽ പഴയ leader-ന് എന്ത് സംഭവിക്കും?",
            "Fencing token എന്താണ്, സമയപരിധിയുള്ള lock മാത്രം പോരാത്തത് എന്തുകൊണ്ട്?",
          ],
          qa: [
            {
              question: "Date.now() കൊണ്ട് events ക്രമത്തിലാക്കാത്തത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "ഓരോ server-നും സ്വന്തം clock ഉണ്ട്, അവ ഒരിക്കലും കൃത്യമായി ഒരുപോലെയല്ല. NTP അവയെ അടുപ്പിക്കും, പക്ഷേ കുറച്ച് milliseconds ബാക്കിയാകും, clock പിന്നോട്ട് വെക്കാനും സാധ്യതയുണ്ട്. അതുകൊണ്ട് പഴയ event-ന് പിന്നീടുള്ള സമയം കിട്ടാം.\n\nഒരൊറ്റ സ്ഥലത്തിന് തീരുമാനിക്കാൻ കഴിയുമെങ്കിൽ ഞാൻ sequence അല്ലെങ്കിൽ version നമ്പർ ഉപയോഗിക്കും. അങ്ങനെയൊരു സ്ഥലമില്ലെങ്കിൽ logical clock: ഓരോ message-ന്റെ കൂടെയും അയക്കുന്ന ഒരു counter. സാധാരണ സമയം ആളുകൾക്ക് കാണിക്കാൻ മാത്രം.",
            },
            {
              question: "Raft-ലെ leader election വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "ഓരോ follower-ഉം അടുത്ത heartbeat-നായി random സമയം കാത്തിരിക്കും. ആദ്യം സമയം തീരുന്നയാൾ term കൂട്ടി, സ്വയം വോട്ട് ചെയ്ത്, മറ്റുള്ളവരോട് ചോദിക്കും. ഓരോ server-നും ഒരു term-ൽ ഒരു വോട്ട്, log പഴയതായ candidate-നെ അത് നിരസിക്കും.\n\nപകുതിയിലധികം വോട്ട് കിട്ടിയാൽ leader ആയി. വോട്ട് വിഭജിച്ചുപോയാൽ ആരും ജയിക്കില്ല. അപ്പോൾ അവർ വീണ്ടും random സമയം കാത്തിരിക്കും, പുതിയ term തുടങ്ങും.",
            },
            {
              question: "നാല് servers മൂന്നിനേക്കാൾ നല്ലതല്ലാത്തത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "നാലിന്റെ majority മൂന്നാണ്, അതുകൊണ്ട് ഒന്ന് മാത്രമേ പോകാൻ പാടുള്ളൂ. മൂന്നാണെങ്കിൽ majority രണ്ട്, അപ്പോഴും ഒന്ന് പോകാം. നാലാമത്തെ server-ന് പണം ചെലവാകും, ഓരോ write-നും ഒരു ഉറപ്പിക്കൽ കൂടി വേണം.\n\n2f + 1 ആണ് നിയമം. രണ്ടെണ്ണം പോയാലും ഓടണമെങ്കിൽ അഞ്ച് വേണം.",
            },
            {
              question: "Raft-ൽ ഒരു entry സുരക്ഷിതമാകുന്നത് എപ്പോൾ?",
              sampleAnswer:
                "പകുതിയിലധികം servers-ന്റെ disk-ൽ അത് എത്തി, leader അത് committed എന്ന് രേഖപ്പെടുത്തിയപ്പോൾ. അപ്പോൾ മാത്രമേ client-ന് മറുപടി കിട്ടൂ. ഒരു സൂക്ഷ്മകാര്യം: സ്വന്തം term-ലെ entries മാത്രമേ leader ഇങ്ങനെ എണ്ണൂ. പഴയ entries ആദ്യത്തെ പുതിയ entry-യോടൊപ്പം സുരക്ഷിതമാകും.\n\nപുതിയ leader-നും പകുതിയിലധികം വോട്ട് വേണം, അതുകൊണ്ട് അത് സുരക്ഷിതമായി തുടരും. വോട്ട് ചെയ്യുന്ന ഒരാളുടെ കയ്യിലെങ്കിലും ആ entry ഉണ്ട്, തങ്ങളുടേതിനേക്കാൾ പഴയ log ഉള്ള candidate-നെ അവർ നിരസിക്കും. അതുകൊണ്ട് പുതിയ leader-ന്റെ കയ്യിലും അതുണ്ട്.",
            },
            {
              question: "Lock-ന് സമയപരിധിയുണ്ട്. എന്നിട്ടും fencing token എന്തിന്?",
              sampleAnswer:
                "Lock കയ്യിലുള്ളയാൾ നിന്നുപോകാം, ഉദാഹരണത്തിന് garbage collection കാരണം. Lock തീരും, മറ്റൊരു worker-ന് അത് കിട്ടും, അപ്പോൾ ആദ്യത്തെയാൾ ഉണർന്ന് എഴുതും. അതിന് ഇത് സ്വയം അറിയാൻ കഴിയില്ല.\n\nഅതുകൊണ്ട് പുതിയ ഓരോരുത്തർക്കും വലിയ നമ്പർ കിട്ടും, ചെറിയ നമ്പറുള്ള writes store നിരസിക്കും. അതേ നമ്പർ അനുവദിക്കും, കാരണം lock ഉള്ളയാൾ ഒന്നിലധികം തവണ എഴുതും.",
            },
          ],
        },
        quiz: {
          question: "അഞ്ച് servers ഉള്ള ഒരു ഗ്രൂപ്പ് Raft ഉപയോഗിക്കുന്നു. രണ്ട് servers കേടാകുന്നു. എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "അഞ്ചും തിരികെ വരുന്നത് വരെ എല്ലാം നിൽക്കും",
              isCorrect: false,
              feedback: "എല്ലാവരും വേണ്ട, പകുതിയിലധികം മതി. മൂന്നെണ്ണം ബാക്കിയുണ്ട്.",
            },
            {
              label: "മറ്റ് മൂന്നെണ്ണം തുടരും",
              isCorrect: true,
              feedback: "ശരി. അഞ്ചിൽ മൂന്ന് majority ആണ്. ഒന്ന് കൂടി കേടായാൽ എഴുത്ത് നിൽക്കും.",
            },
            {
              label: "കേടായ രണ്ട് servers സ്വന്തം leader-നെ തിരഞ്ഞെടുക്കും",
              isCorrect: false,
              feedback: "അവ ഒറ്റപ്പെട്ടുപോയത് മാത്രമാണെങ്കിലും അഞ്ചിൽ രണ്ട് വോട്ട് പോരാ.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Five servers, one truth",
    goal: "See why clocks cannot decide what came first, how servers vote for a leader, and how an old leader is stopped.",
    durationSeconds: 57,
    steps: [
      {
        sceneId: "raft-clocks",
        label: "1 · Clocks",
        badge: "Which change is newer?",
        caption:
          "Server A saves first, server B 50 ms later. B's clock is 200 ms behind. By time, the newer change looks older and is lost.",
        mlCaption:
          "Server A ആദ്യം save ചെയ്യുന്നു, B 50 ms കഴിഞ്ഞ്. പക്ഷേ B-യുടെ clock 200 ms പിന്നിലാണ്. സമയം നോക്കിയാൽ പുതിയ മാറ്റം പഴയതായി തോന്നും, അത് നഷ്ടപ്പെടും.",
        durationMs: 12000,
        predict: {
          prompt:
            "Five servers have lost their leader. Each waits a random time. Who becomes the new leader?",
          options: [
            {
              label: "The one with the fastest clock",
              isCorrect: false,
              feedback: "The clock does not matter. Votes do. Press Next.",
            },
            {
              label: "One that gets three of five votes",
              isCorrect: true,
              feedback: "More than half of all servers must agree.",
            },
          ],
        },
      },
      {
        sceneId: "raft-election",
        label: "2 · Election",
        badge: "Who is the boss now?",
        caption:
          "The leader is silent. C wakes up first, starts term 2 and asks for votes. With its own vote, it has three of five.",
        mlCaption:
          "Leader മിണ്ടുന്നില്ല. C ആദ്യം ഉണർന്ന് term 2 തുടങ്ങി വോട്ട് ചോദിക്കുന്നു. സ്വന്തം വോട്ട് കൂടി ചേർത്ത് അഞ്ചിൽ മൂന്നായി.",
        durationMs: 11000,
      },
      {
        sceneId: "raft-majority",
        label: "3 · Majority",
        badge: "When is an entry safe?",
        caption:
          "The leader sends the entry to the others. When three of five have it on disk, it is committed, and the client hears: saved.",
        mlCaption:
          "Leader entry മറ്റുള്ളവർക്ക് അയക്കുന്നു. അഞ്ചിൽ മൂന്നുപേരുടെ disk-ൽ എത്തിയാൽ അത് committed ആയി, client-ന് മറുപടി കിട്ടും: save ചെയ്തു.",
        durationMs: 11000,
        predict: {
          prompt:
            "The network cuts the five servers into two and three. The leader is on the side with two. Who can go on saving?",
          options: [
            {
              label: "The side with the leader",
              isCorrect: false,
              feedback: "It can only reach two of five. Press Next.",
            },
            {
              label: "The side with three",
              isCorrect: true,
              feedback: "It has a majority and can elect a new leader.",
            },
          ],
        },
      },
      {
        sceneId: "raft-split",
        label: "4 · Cut in two",
        badge: "Can there be two bosses?",
        caption:
          "Three servers elect a new leader and go on. The old leader reaches only two of five, so nothing that it writes is committed.",
        mlCaption:
          "മൂന്ന് servers പുതിയ leader-നെ തിരഞ്ഞെടുത്ത് തുടരുന്നു. പഴയ leader-ന് അഞ്ചിൽ രണ്ടിലേ എത്താൻ കഴിയൂ, അതുകൊണ്ട് അത് എഴുതുന്നതൊന്നും committed ആകില്ല.",
        durationMs: 11000,
        predict: {
          prompt:
            "An old leader was asleep and now writes to the store with number 33. The store has already seen 34. What should the store do?",
          options: [
            {
              label: "Save it, because it was a leader",
              isCorrect: false,
              feedback: "Then it would write over newer work. Press Next.",
            },
            {
              label: "Refuse it",
              isCorrect: true,
              feedback: "A smaller number comes from an older leader.",
            },
          ],
        },
      },
      {
        sceneId: "raft-fencing",
        label: "5 · Old number",
        badge: "What if an old leader wakes up?",
        caption:
          "The old leader wakes up and writes with number 33. The store has seen 34 and refuses. Writing again with 34 is fine.",
        mlCaption:
          "പഴയ leader ഉണർന്ന് 33 എന്ന നമ്പറുമായി എഴുതുന്നു. Store 34 കണ്ടിട്ടുണ്ട്, അതുകൊണ്ട് നിരസിക്കുന്നു. 34 കൊണ്ട് വീണ്ടും എഴുതുന്നതിൽ കുഴപ്പമില്ല.",
        durationMs: 12000,
      },
    ],
  },
};
