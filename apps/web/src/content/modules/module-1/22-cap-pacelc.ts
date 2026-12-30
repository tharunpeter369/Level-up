import type { StudyCard } from "@skillforge/shared";

export const CAP_PACELC_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "cap-theorem-and-pacelc-consistency-models-strong-eventual-read-your-writes",
  title: "CAP theorem, PACELC & consistency",
  category: "Type: A choice you make when data has several copies",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "transactions-and-acid-isolation-levels-and-their-anomalies-dirty-reads-phantom-reads-etc",
      label: "Transactions, ACID & isolation",
    },
    {
      moduleNumber: 1,
      slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
      label: "TCP vs UDP & the 3-way handshake",
    },
  ],
  oneLiner:
    "When the same data is kept on two servers and the network between them is cut, a server has two choices: refuse to answer, or answer with data that may be old. This choice is called CAP. On a normal day there is a smaller choice: wait for the other server, or be fast. That is PACELC.",
  analogy:
    "Our online shop has grown. It now has a branch in Kochi and a branch in Delhi. Each has its own copy of the record book. After every change, they call each other, so that both books say the same.\n\nOne day the phone line is cut. The shop also sells concert tickets, and one seat is left. Ravi stands in the Delhi branch and wants it. Delhi cannot ask Kochi if the seat is still free.\n\nDelhi can say: please come back later. Then nothing goes wrong, but Ravi is unhappy. Or Delhi can sell the seat. Then Ravi is happy, but perhaps Kochi has sold the same seat to Asha.\n\nNo clever clerk can avoid this choice. The information is on the other side of the cut line.",
  whenToUse:
    "Refuse when a wrong answer costs more than no answer: the last seat, a money transfer, a unique user name.\n\nAnswer from the copy when an old answer hurts nobody: likes, view counts, product reviews, a news list.\n\nDecide this for each feature, not once for the whole app. If all your data is on one database server, you do not have this choice yet.",
  complexityOrCost:
    "Waiting for a second copy costs one round trip for every write. In our small simulation, a message needs 80 ms to the copy and back. A write took a little more than 80 ms with waiting, and a few ms without.\n\nNot waiting costs something else: for a moment, the copies differ.",
  commonTrap:
    "Saying: CAP means pick any two of three.\n\nYou cannot choose to have no network failures. They happen. The real question is what your system does while the network is cut.",
  guide: {
    whatIsIt:
      "A database can run on more than one server. The same rows are then kept on each of them. We call each server a node, and each copy of the data a replica. People do this so that the app survives a broken server, and so that users far away get quick answers.\n\nThe nodes are separate computers. They share no memory and no disk. The only thing between them is the network, and a change travels over it as a message.\n\nMessages can be late or get lost. So for some time, one node knows something that the other does not. Everything in this lesson comes from that fact.\n\nConsistency describes what a reader may see during that time. Must it be the newest value, or may it be an old one? The database does not know what your feature needs. You decide, with settings and with your code.",
    whyItMatters:
      "Imagine that you add a second database server to make the app faster. The next day a user writes: I changed my name, but the page still shows the old one. The change was saved. The page was read from the other copy, which was one second behind.\n\nThe opposite mistake costs more. A server that has lost contact goes on selling, and two people arrive with a ticket for the same seat.\n\nBoth problems come from the same place: several copies and a network between them. If you know the choices, you can plan them for each feature before the first complaint.",
    analogyTable: {
      columns: ["In the shop", "In the system", "What it does"],
      rows: [
        ["A branch", "Node (one server)", "Answers people and keeps its own data"],
        [
          "The record book of a branch",
          "Replica (a copy of the data)",
          "The same content, sometimes a little behind",
        ],
        [
          "Kochi, where changes are written first",
          "Primary",
          "Takes all writes and passes them on",
        ],
        ["The phone line", "Network", "The only way to hear about changes"],
        ["The line is cut", "Network partition", "Both sides live, but cannot talk"],
        ["Please come back later", "C is chosen", "No wrong answer, but no service"],
        ["Selling from its own book", "A is chosen", "Service, but perhaps a wrong answer"],
      ],
    },
    sections: [
      {
        heading: "CAP: the choice while the network is cut",
        body: "CAP is three letters. Two of them have a very exact meaning, so read them slowly.\n\nThe theorem says: while the nodes cannot reach each other, you cannot have both C and A. When the line works, you can have both.",
        table: {
          columns: ["Letter", "What it means here"],
          rows: [
            [
              "C · Consistency",
              "All nodes together behave like one single copy. When a write is finished, every later read sees it, on any node.",
            ],
            [
              "A · Availability",
              "Every node that is running gives a real answer. An error or try again later does not count.",
            ],
            [
              "P · Partition tolerance",
              "The network between the nodes may lose messages, and the system must live with it.",
            ],
          ],
        },
        points: [
          "CP means: keep C and give up A while the line is cut. Usually one side can go on, and the other side refuses.",
          "AP means: every side goes on answering. The copies may differ, and somebody must repair that later.",
          "CA would mean: the network never fails. With several servers, nobody can promise that.",
          "The C in CAP is not the C in ACID. In ACID it means that the rules of the database hold, for example stock is never below 0. In CAP it means that every reader sees the newest value.",
        ],
      },
      {
        heading: "PACELC: the choice on a normal day",
        body: "Network cuts are rare. But there is a price on every other day too, and PACELC describes it. Read it as a sentence: if there is a Partition, choose A or C. Else, choose L or C.\n\nL is latency, the time until the answer comes. When a write arrives, the primary can wait until the other node has it. Then the copy is up to date, but the user waits. Or it answers at once and sends the change afterwards. Then the user is happy, but the copy is behind for a moment.",
        table: {
          columns: [
            "Our small simulation: 80 ms to the copy and back",
            "Time for one write",
            "The copy after the last answer",
          ],
          rows: [
            ["Wait for the copy", "A little more than 80 ms", "Has everything"],
            ["Do not wait", "A few ms", "Behind, and complete a moment later"],
          ],
        },
        points: [
          "You can often choose this for each request. In MongoDB, you do it with writeConcern and readConcern. In Postgres, with synchronous_commit, if a second server is set up for it.",
          "A detail for Postgres: with the setting on, the primary waits until the other server has stored the change on its disk. A read there can still be a little old. The setting remote_apply waits until the change can also be read there.",
        ],
      },
      {
        heading: "Consistency models: what may a reader see?",
        body: "A consistency model is a promise about reads. A strong promise is easy to program with, but it costs time. A weak promise is fast, but your code must live with old values.\n\nHere are the four that you should know, from strong to weak. The example is always the same: Asha changes her name.",
        table: {
          columns: ["Model", "The promise", "Asha changes her name"],
          rows: [
            [
              "Strong (linearizable)",
              "Like one single copy. After a write is finished, everyone sees it.",
              "Ravi reloads one second later and surely sees the new name",
            ],
            [
              "Sequential",
              "Everyone sees the changes in the same order, but perhaps late.",
              "Ravi may see it late, but nobody sees two changes in the wrong order",
            ],
            [
              "Read-your-writes",
              "You always see your own changes. Others may see them later.",
              "Asha sees the new name at once, Ravi perhaps later",
            ],
            [
              "Eventual",
              "If nobody writes any more, all copies become the same at some time.",
              "For a moment, even Asha may see her old name",
            ],
          ],
        },
        points: [
          "Eventual does not say when. Usually it takes less than a second. In a bad hour, it can take minutes.",
          "Linearizable is the exact word for the C in CAP. In an interview, saying it shows that you know the difference from ACID.",
          "Different parts of one app can use different models.",
        ],
      },
      {
        heading: "Read-your-writes in practice",
        body: "This is the model that you will build most often. Users forgive an old like count. They do not forgive that their own change has disappeared.\n\nThe easy way: after a write, send all reads of this user to the primary for a few seconds. A cookie with a short life is enough to remember it. The other users still read from the replica.\n\nThe exact way: each write gives back a version number. The next read brings this number along. If the replica has not reached it yet, we ask the primary.",
        code: {
          language: "js",
          title: "The exact way: read with a version number",
          code: `// primary and replica are two connection pools from the pg package.
// users also has the column version integer NOT NULL DEFAULT 1.
async function saveName(userId, name) {
  const result = await primary.query(
    "UPDATE users SET name = $1, version = version + 1 WHERE id = $2 RETURNING version",
    [name, userId],
  );
  return result.rows[0].version; // the browser keeps this number
}

async function readUser(userId, seenVersion = 0) {
  const sql = "SELECT id, name, version FROM users WHERE id = $1";
  const copy = (await replica.query(sql, [userId])).rows[0];
  if (copy && copy.version >= seenVersion) return copy; // new enough
  return (await primary.query(sql, [userId])).rows[0]; // the copy is behind
}
// We made the copy 1 second late on purpose:
// readUser(1)    gives Asha        (old)
// readUser(1, 2) gives Asha Menon  (new)`,
        },
        table: {
          columns: ["Way", "Good", "Weak point"],
          rows: [
            [
              "Primary for a few seconds",
              "A few lines of code",
              "Wrong if the replica is further behind than that",
            ],
            [
              "Version number",
              "Exact, and the primary is asked only when needed",
              "Every write and read must carry the number",
            ],
          ],
        },
      },
      {
        heading: "Split brain: two servers think they are the boss",
        body: "While the line is cut, Delhi hears nothing from Kochi. It may think: Kochi is dead, so now I am the primary. But Kochi is alive and thinks the same about itself.\n\nNow both accept writes. When the line is back, there are two different books, and nobody knows which one is right. This is called split brain.\n\nThe usual protection is a vote. A node may be primary only if more than half of all nodes agree. Two groups can never both have more than half. With only two nodes this does not work after a cut, so people use three.",
        points: [
          "After a split brain, some systems keep only the write with the latest time. The other write is lost without any error.",
          "Some data can be merged safely. If each branch counts its own likes separately, you add the counts afterwards, and nothing is lost.",
          "The last seat cannot be merged. One of two people must be sent home.",
        ],
      },
    ],
    realWork: [
      {
        situation: "After saving the profile, users sometimes see their old name",
        notice:
          "It happens only in production, where a read replica exists. A second reload repairs it.",
        think: "The write went to the primary, and the page was read from a copy that is behind.",
        act: "Measure how far the replica is behind. Then send this user's reads to the primary for a few seconds. Do not send all reads there, or the replica is useless.",
      },
      {
        situation: "You add a second region so that users in Europe get faster pages",
        notice:
          "Reads take 20 ms instead of 150 ms. But writes that must wait for both regions are now slow.",
        think: "This is the L or C of PACELC. A message to the other region needs its time.",
        act: "Measure the write time with and without waiting. Wait only for writes that you must not lose, such as orders. For likes, do not wait.",
      },
      {
        situation: "Tickets are sold in two regions, and each one checks the stock in its own copy",
        notice: "After a short network problem, two people have seat 12A.",
        think: "Both sides chose to answer. For a last seat, that is the wrong choice.",
        act: "Find the double bookings first. Then let one place decide about each seat, and show please try again if it cannot be reached.",
      },
      {
        situation: "Your team wants to make every read strong, to be safe",
        notice: "The product page becomes slower, and it fails when one server is down.",
        think: "Not every piece of data needs the strongest promise.",
        act: "Go through the features one by one. Ask what happens if this value is two seconds old. If the answer is nothing, leave it on the replica.",
      },
      {
        situation: "A user pays on the laptop and then opens the app on the phone",
        notice: "The phone still says: not paid.",
        think: "The cookie that says read from the primary is only on the laptop.",
        act: "Check first if both devices read from the same place. Then keep the version number on the server for each user, or read payment pages always from the primary.",
      },
      {
        situation: "Your app has one database server and no replica",
        notice: "Somebody asks in a meeting if you are CP or AP.",
        think: "There is no second copy, so there is nothing to choose.",
        act: "Do nothing. Take care of backups first. The question comes back when you add a replica.",
      },
    ],
    thinkFirst: [
      {
        question: "Would an old or double answer cost money or break a rule?",
        ifYes: "Choose C: ask the primary, and refuse if you cannot reach it.",
        ifNo: "Choose A: answer from the nearest copy, and let the copies become the same later.",
      },
      {
        question: "Will the user look at their own change right after saving?",
        ifYes: "Give them read-your-writes: the primary for a few seconds, or a version number.",
        ifNo: "Reading from a replica is fine.",
      },
      {
        question: "Can two changes from both sides be merged without losing one?",
        ifYes: "Both sides may accept writes, for example separate counters for likes.",
        ifNo: "Let one place decide, for example for the last seat.",
      },
      {
        question: "Do you have only one database server?",
        ifYes: "CAP is not your problem today. Think about backups.",
        ifNo: "Write down for each feature what happens if the servers cannot talk.",
      },
    ],
    howItWorks: [
      "A write arrives at the primary and is stored there.",
      "The primary sends the change over the network to the replicas.",
      "It answers the user either after the replicas have confirmed, or at once. This is the choice of PACELC.",
      "If the network is cut, the side that cannot reach the primary must choose: refuse, or answer from its own copy. This is the choice of CAP.",
      "When the network is back, the copies are compared, and the missing changes are sent.",
      "If both sides have accepted writes, the differences must be merged, or one of them is lost.",
    ],
    wordsToKnow: [
      { term: "Node", plain: "One server in a group of servers that work together." },
      { term: "Replica", plain: "A copy of the data on another server." },
      {
        term: "Primary",
        plain: "The server that takes the writes and passes them on to the replicas.",
      },
      {
        term: "Network partition",
        plain: "The servers are running, but they cannot reach each other.",
      },
      {
        term: "CAP",
        plain:
          "While the network is cut, you can keep correct answers or keep answering, but not both.",
      },
      {
        term: "PACELC",
        plain: "CAP, plus the choice on a normal day: a fast answer or a fresh one.",
      },
      { term: "Latency", plain: "The time from the question to the answer." },
      {
        term: "Linearizable",
        plain: "Many copies behave like one: after a write, every later read sees it.",
      },
      {
        term: "Eventual consistency",
        plain: "The copies may differ for a while, but become the same later.",
      },
      { term: "Read-your-writes", plain: "You always see your own changes." },
      {
        term: "Split brain",
        plain: "Two servers both think that they are the primary, and both accept writes.",
      },
    ],
    realWorldUse:
      "MongoDB lets you see all of this in one product. A replica set usually has three nodes, and one of them is the primary. Normal reads and writes go to the primary.\n\nIf the network is cut, the side with two of the three nodes keeps or elects a primary. The single node on the other side cannot confirm a write with the usual setting, majority. If it was the primary, it steps down after about ten seconds. A write that it took alone before that can be removed later. For writes, this is the choice C.\n\nYou can also allow reads from the other nodes with readPreference. Then you get fast answers that may be old. If a user must see their own change, MongoDB offers sessions with causal consistency, used together with majority reads and writes.\n\nA well-known example is often told wrongly: the cash machine. Many banks let a machine without a connection give out a small, limited amount. They choose A and accept a small risk.",
    edgeCases: [
      "The old name: Asha saves her profile, and the page reads from a replica that is one second behind. She thinks that nothing was saved and does it again. Fix: her own reads go to the primary for a few seconds.",
      "The lost paragraph: two people change the same note while the network is cut. The system keeps the one with the later time. The other text is gone, without an error. Fix: keep both versions and ask the user, or let only one side write.",
      "Going back in time: a page reads from replica 1 and shows a new comment. The next reload reads from replica 2, which is further behind, and the comment is gone. Fix: let one user always read from the same replica, or use the version number.",
      "The cookie was too short: after a big import, the replica is 40 seconds behind, but your cookie lives for 5 seconds. Fix: watch how far the replica is behind, and stop using it if it is too far.",
    ],
    seniorEdgeCases: [
      "A slow node looks like a cut line: you only see that no answer has come. After your time limit, you must choose between refusing and answering, although nothing is really cut. So the time limit is also a CAP choice.",
      "One value or a whole transaction: linearizable is about single values in real time. Serializable is about transactions that behave as if they ran one after the other. A database can have one without the other. When both are true, people say strict serializable.",
      "The old primary answers reads: it was cut off and does not know yet that there is a new primary. A read from it can be old, although it came from a primary. For a strong read, the node must first check with more than half of the nodes that it is still the primary.",
      "Merging needs the right data type: a CRDT is a data type that can be changed on both sides and merged without a conflict, for example one counter per branch. It cannot protect a rule such as never sell more than one.",
    ],
    codeExample: {
      language: "js",
      title: "cap.mjs: the last seat while the line is cut",
      code: `// Kochi keeps the main book. Delhi has a copy. One seat is left.
let lineWorks = true;
const kochi = { seats: 1 };
const delhi = { seats: 1 };

function sellInKochi() {
  if (kochi.seats === 0) return "sold out";
  kochi.seats -= 1;
  if (lineWorks) delhi.seats = kochi.seats;
  return "sold";
}

// Choice 1: ask Kochi, or refuse. The seat can never be sold twice.
function sellInDelhiSafely() {
  if (!lineWorks) return "please try again later";
  return sellInKochi();
}

// Choice 2: always answer, from the copy in Delhi.
function sellInDelhiAlways() {
  if (lineWorks) return sellInKochi();
  if (delhi.seats === 0) return "sold out";
  delhi.seats -= 1;
  return "sold";
}

lineWorks = false; // the line is cut
console.log("Asha in Kochi:", sellInKochi());
console.log("Ravi in Delhi, choice 1:", sellInDelhiSafely());
console.log("Ravi in Delhi, choice 2:", sellInDelhiAlways());
// Asha in Kochi: sold
// Ravi in Delhi, choice 1: please try again later
// Ravi in Delhi, choice 2: sold   (the same seat, a second time)`,
    },
    fadedCode: {
      title: "Show users their own change",
      prompt:
        "After saving, the server sets the cookie fresh=1 for five seconds. The replica may be one second behind. Which line shows users their own change and keeps the replica useful?",
      codeBefore: `app.get("/profile", async (request) => {
`,
      codeAfter: `
  const sql = "SELECT id, name FROM users WHERE id = $1";
  const result = await db.query(sql, [request.userId]);
  return result.rows[0];
});`,
      options: [
        {
          label: "  const db = replica;",
          isCorrect: false,
          feedback: "Then a user who has saved a moment ago may still see the old name.",
        },
        {
          label: '  const db = request.cookies.fresh === "1" ? primary : replica;',
          isCorrect: true,
          feedback: "Right. Only users who have changed something a moment ago ask the primary.",
        },
        {
          label: "  const db = primary;",
          isCorrect: false,
          feedback:
            "Correct data, but now the primary does all the work, and the replica helps nobody.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "The network between two regions is cut. A bank transfer arrives on the side that cannot reach the primary.",
        choices: ["Refuse and ask to try again", "Save it on this side only", "Send it to a CDN"],
        answer: "Refuse and ask to try again",
        why: "A wrong balance is worse than a short wait. This is the choice C.",
      },
      {
        scenario: "The same cut, but a user likes a photo.",
        choices: ["Refuse the like", "Count it here and merge later", "Shut the app down"],
        answer: "Count it here and merge later",
        why: "A like can be added up later. Nobody is hurt by an old number.",
      },
      {
        scenario:
          "No failure today. Orders wait 80 ms for a server in another region before the user gets an answer.",
        choices: ["A CAP choice", "Split brain", "A PACELC choice: C over L"],
        answer: "A PACELC choice: C over L",
        why: "The network works, so it is the choice of a normal day: fresh and safe copies, but slower.",
      },
      {
        scenario:
          "A user changes the address, reloads and sees the old one. Ten seconds later it is right.",
        choices: [
          "The write was lost",
          "Read-your-writes is missing",
          "The transaction was rolled back",
        ],
        answer: "Read-your-writes is missing",
        why: "The change was saved, but the page was read from a copy that is behind.",
      },
      {
        scenario: "Two servers cannot see each other. Both accept orders as the primary.",
        choices: ["Split brain", "Eventual consistency", "Partition by date"],
        answer: "Split brain",
        why: "Two bosses at the same time. A vote with more than half of the nodes prevents it.",
      },
      {
        scenario: "What does the C in CAP promise?",
        choices: [
          "No row breaks a rule of the table",
          "All data is encrypted",
          "Every later read sees a finished write",
        ],
        answer: "Every later read sees a finished write",
        why: "It is about many copies that behave like one. The rules of a table belong to the C in ACID.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain the CAP theorem. Can you pick any two?",
        "What does PACELC add to CAP?",
        "Is the C in CAP the same as the C in ACID?",
        "What is the difference between strong and eventual consistency?",
        "A user saves the profile and sees the old data. What do you do?",
        "What is split brain, and how do you prevent it?",
      ],
      qa: [
        {
          question: "What does the CAP theorem say, and why is pick two misleading?",
          sampleAnswer:
            "If data has several copies and the network between them is cut, a node cannot give both guarantees: always the newest value, and always an answer. It must refuse or risk an old answer.\n\nPick two is misleading because I cannot decide that networks never fail. So P is given, and the choice is between C and A while the cut lasts. When the network works, I can have both.",
        },
        {
          question: "What does PACELC add?",
          sampleAnswer:
            "It looks at the normal day. Even without a failure, I must choose between latency and consistency. If a write waits for a second region, the copy is up to date, but the user pays a round trip. If it does not wait, it is fast, but the copy is behind for a moment.\n\nIn practice this matters more often than CAP, because it concerns every single write.",
        },
        {
          question: "Which consistency models do you know?",
          sampleAnswer:
            "Strong, or linearizable: after a write is finished, everyone sees it, as if there were one copy. Sequential: everyone sees the same order, but perhaps late. Read-your-writes: I see my own changes at once. Eventual: the copies become the same at some time.\n\nI choose per feature. For the last seat I want strong. For my own profile, read-your-writes. For likes, eventual is enough.",
        },
        {
          question: "A user edits the profile and still sees the old name. How do you fix it?",
          sampleAnswer:
            "First I check that the page really reads from a replica, and how far that replica is behind. Then I send this user's reads to the primary for a few seconds after a write, for example with a short cookie.\n\nIf it must be exact, I return a version number with the write. The read compares it with the version on the replica, and goes to the primary if the replica is older.",
        },
        {
          question: "What is split brain?",
          sampleAnswer:
            "The network is cut, and both sides have a server that thinks it is the primary. Both accept writes, and later the data does not fit together.\n\nI prevent it with a majority: only a side with more than half of the nodes may have a primary. That is why such systems use three or five nodes. An old primary that was only paused must be stopped too, for example with a fencing token.",
        },
      ],
    },
    quiz: {
      question:
        "The network between Kochi (primary) and Delhi (replica) is cut. Delhi must give only correct, newest data. What should Delhi do when someone asks for the stock?",
      options: [
        {
          label: "Answer with the stock from its own copy",
          isCorrect: false,
          feedback: "The copy may be old. Kochi could have sold the last piece a moment ago.",
        },
        {
          label: "Wait until midnight and then answer from its own copy",
          isCorrect: false,
          feedback: "Waiting does not make the copy newer while the line is cut.",
        },
        {
          label: "Say that it cannot answer now",
          isCorrect: true,
          feedback: "Right. Delhi cannot know the newest value, so it gives up A to keep C.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഡാറ്റയ്ക്ക് പല പകർപ്പുകൾ ഉള്ളപ്പോൾ എടുക്കേണ്ട തീരുമാനം",
        oneLiner:
          "ഒരേ ഡാറ്റ രണ്ട് servers-ൽ വെച്ചിട്ടുണ്ട്, അവയ്ക്കിടയിലെ network മുറിഞ്ഞു. അപ്പോൾ ഒരു server-ന് രണ്ട് വഴിയുണ്ട്: മറുപടി പറയാതിരിക്കുക, അല്ലെങ്കിൽ പഴയതാകാവുന്ന ഡാറ്റ വെച്ച് മറുപടി പറയുക. ഇതാണ് CAP. സാധാരണ ദിവസം ഒരു ചെറിയ തീരുമാനം കൂടിയുണ്ട്: മറ്റേ server-നായി കാത്തിരിക്കണോ, അതോ വേഗം മറുപടി പറയണോ. അതാണ് PACELC.",
        analogy:
          "നമ്മുടെ online shop വളർന്നു. ഇപ്പോൾ കൊച്ചിയിൽ ഒരു branch, ഡൽഹിയിൽ ഒരു branch. രണ്ടിടത്തും record book-ന്റെ സ്വന്തം പകർപ്പുണ്ട്. ഓരോ മാറ്റത്തിന് ശേഷവും അവർ ഫോണിൽ വിളിക്കും, രണ്ട് book-ലും ഒരേ കാര്യം ഉണ്ടാകാൻ.\n\nഒരു ദിവസം ഫോൺ ലൈൻ മുറിഞ്ഞു. ഷോപ്പ് concert tickets-ഉം വിൽക്കുന്നുണ്ട്, ഒരു സീറ്റ് മാത്രം ബാക്കി. ഡൽഹിയിലെ branch-ൽ രവി അത് ചോദിക്കുന്നു. സീറ്റ് ഇപ്പോഴും ഉണ്ടോ എന്ന് കൊച്ചിയോട് ചോദിക്കാൻ ഡൽഹിക്ക് കഴിയില്ല.\n\nഡൽഹിക്ക് പറയാം: പിന്നെ വരൂ. അപ്പോൾ ഒന്നും തെറ്റില്ല, പക്ഷേ രവിക്ക് വിഷമമാകും. അല്ലെങ്കിൽ സീറ്റ് വിൽക്കാം. രവിക്ക് സന്തോഷം, പക്ഷേ കൊച്ചി അതേ സീറ്റ് ആശയ്ക്ക് വിറ്റിട്ടുണ്ടാകാം.\n\nഎത്ര മിടുക്കനായ clerk ആയാലും ഈ തീരുമാനം ഒഴിവാക്കാൻ കഴിയില്ല. വേണ്ട വിവരം മുറിഞ്ഞ ലൈനിന്റെ അപ്പുറത്താണ്.",
        whenToUse:
          "മറുപടി ഇല്ലാത്തതിനേക്കാൾ നഷ്ടം തെറ്റായ മറുപടിക്കാണെങ്കിൽ നിരസിക്കുക: അവസാനത്തെ സീറ്റ്, പണം അയക്കൽ, ഒരാൾക്ക് മാത്രം കിട്ടേണ്ട user name.\n\nപഴയ മറുപടി ആർക്കും ദോഷം ചെയ്യില്ലെങ്കിൽ പകർപ്പിൽ നിന്ന് മറുപടി പറയുക: likes, view counts, product reviews, വാർത്തകളുടെ list.\n\nഇത് ഓരോ feature-നും പ്രത്യേകം തീരുമാനിക്കുക, ആപ്പിന് മുഴുവനായി ഒരിക്കലല്ല. ഡാറ്റ മുഴുവൻ ഒരൊറ്റ database server-ൽ ആണെങ്കിൽ ഈ തീരുമാനം ഇപ്പോൾ നിങ്ങൾക്കില്ല.",
        complexityOrCost:
          "രണ്ടാമത്തെ പകർപ്പിനായി കാത്തിരുന്നാൽ ഓരോ write-നും ഒരു round trip ചെലവാകും. ഞങ്ങളുടെ ചെറിയ simulation-ൽ ഒരു message പകർപ്പിലേക്ക് പോയി വരാൻ 80 ms വേണം. കാത്തിരുന്നപ്പോൾ ഒരു write-ന് 80 ms-ൽ അല്പം കൂടുതൽ, കാത്തിരിക്കാതെ ഏതാനും ms മാത്രം.\n\nകാത്തിരിക്കാത്തതിനും വിലയുണ്ട്: കുറച്ചുനേരം പകർപ്പുകൾ തമ്മിൽ വ്യത്യാസമുണ്ടാകും.",
        commonTrap:
          "CAP എന്നാൽ മൂന്നിൽ ഏതെങ്കിലും രണ്ടെണ്ണം എടുക്കാം എന്ന് പറയുന്നത്.\n\nNetwork തകരാർ വേണ്ടെന്ന് തീരുമാനിക്കാൻ നിങ്ങൾക്ക് കഴിയില്ല. അത് സംഭവിക്കും. ശരിക്കുള്ള ചോദ്യം ഇതാണ്: network മുറിഞ്ഞിരിക്കുമ്പോൾ നിങ്ങളുടെ system എന്ത് ചെയ്യും?",
        whatIsIt:
          "ഒരു database-ന് ഒന്നിലധികം servers-ൽ ഓടാൻ കഴിയും. അപ്പോൾ ഒരേ rows ഓരോന്നിലും ഉണ്ടാകും. ഓരോ server-നെയും node എന്നും ഡാറ്റയുടെ ഓരോ പകർപ്പിനെയും replica എന്നും വിളിക്കും. ഒരു server കേടായാലും ആപ്പ് നിൽക്കാതിരിക്കാനും, ദൂരെയുള്ള users-ന് വേഗം മറുപടി കിട്ടാനുമാണ് ഇങ്ങനെ ചെയ്യുന്നത്.\n\nNodes വേറെ വേറെ കമ്പ്യൂട്ടറുകളാണ്. അവ memory-യോ disk-ഓ പങ്കിടുന്നില്ല. ഇടയിലുള്ളത് network മാത്രം. ഒരു മാറ്റം അതിലൂടെ message ആയി പോകും.\n\nMessages വൈകാം, നഷ്ടപ്പെടാം. അതുകൊണ്ട് കുറച്ചുനേരം ഒരു node-ന് അറിയാവുന്ന കാര്യം മറ്റേതിന് അറിയില്ല. ഈ പാഠത്തിലുള്ളതെല്ലാം വരുന്നത് ഈ ഒരു കാര്യത്തിൽ നിന്നാണ്.\n\nആ സമയത്ത് വായിക്കുന്നയാൾക്ക് എന്ത് കാണാം എന്നതാണ് consistency. ഏറ്റവും പുതിയ value തന്നെ വേണോ, അതോ പഴയതായാലും മതിയോ? നിങ്ങളുടെ feature-ന് എന്ത് വേണമെന്ന് database-ന് അറിയില്ല. Settings കൊണ്ടും കോഡ് കൊണ്ടും നിങ്ങളാണ് തീരുമാനിക്കുന്നത്.",
        whyItMatters:
          "ആപ്പ് വേഗത്തിലാക്കാൻ നിങ്ങൾ രണ്ടാമതൊരു database server ചേർത്തു എന്ന് കരുതുക. അടുത്ത ദിവസം ഒരു user എഴുതുന്നു: ഞാൻ പേര് മാറ്റി, പക്ഷേ page-ൽ ഇപ്പോഴും പഴയതാണ്. മാറ്റം save ആയിരുന്നു. Page വായിച്ചത് ഒരു സെക്കൻഡ് പിന്നിലുള്ള മറ്റേ പകർപ്പിൽ നിന്നാണ്.\n\nഇതിന്റെ മറുവശത്തെ തെറ്റിന് വില കൂടും. ബന്ധം നഷ്ടപ്പെട്ട ഒരു server വിൽപ്പന തുടരുന്നു, ഒരേ സീറ്റിന്റെ ticket-മായി രണ്ടുപേർ വരുന്നു.\n\nരണ്ട് പ്രശ്നവും വരുന്നത് ഒരേ സ്ഥലത്ത് നിന്നാണ്: പല പകർപ്പുകളും ഇടയിൽ ഒരു network-ഉം. വഴികൾ അറിയാമെങ്കിൽ ആദ്യത്തെ പരാതി വരുന്നതിന് മുൻപ് ഓരോ feature-നും പ്ലാൻ ചെയ്യാം.",
        analogyTable: {
          columns: ["ഷോപ്പിൽ", "System-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു branch", "Node (ഒരു server)", "ആളുകൾക്ക് മറുപടി പറയും, സ്വന്തം ഡാറ്റ സൂക്ഷിക്കും"],
            [
              "ഒരു branch-ലെ record book",
              "Replica (ഡാറ്റയുടെ പകർപ്പ്)",
              "ഒരേ ഉള്ളടക്കം, ചിലപ്പോൾ അല്പം പിന്നിൽ",
            ],
            ["കൊച്ചി, മാറ്റങ്ങൾ ആദ്യം എഴുതുന്ന സ്ഥലം", "Primary", "എല്ലാ writes-ഉം എടുത്ത് മറ്റുള്ളവർക്ക് കൈമാറും"],
            ["ഫോൺ ലൈൻ", "Network", "മാറ്റങ്ങൾ അറിയാനുള്ള ഒരേയൊരു വഴി"],
            ["ലൈൻ മുറിഞ്ഞു", "Network partition", "രണ്ടുവശവും ജീവനോടെയുണ്ട്, പക്ഷേ സംസാരിക്കാൻ കഴിയില്ല"],
            ["പിന്നെ വരൂ", "C തിരഞ്ഞെടുത്തു", "തെറ്റായ മറുപടിയില്ല, പക്ഷേ സേവനവുമില്ല"],
            ["സ്വന്തം book നോക്കി വിൽക്കൽ", "A തിരഞ്ഞെടുത്തു", "സേവനമുണ്ട്, പക്ഷേ മറുപടി തെറ്റാകാം"],
          ],
        },
        sections: [
          {
            heading: "CAP: network മുറിഞ്ഞിരിക്കുമ്പോഴുള്ള തീരുമാനം",
            body: "CAP മൂന്ന് അക്ഷരങ്ങളാണ്. അതിൽ രണ്ടെണ്ണത്തിന് വളരെ കൃത്യമായ അർത്ഥമുണ്ട്, അതുകൊണ്ട് പതുക്കെ വായിക്കുക.\n\nTheorem പറയുന്നത് ഇതാണ്: nodes-ന് പരസ്പരം എത്താൻ കഴിയാത്ത സമയത്ത് C-യും A-യും ഒരുമിച്ച് കിട്ടില്ല. ലൈൻ ശരിയായിരിക്കുമ്പോൾ രണ്ടും കിട്ടും.",
            table: {
              columns: ["അക്ഷരം", "ഇവിടെ അതിന്റെ അർത്ഥം"],
              rows: [
                [
                  "C · Consistency",
                  "എല്ലാ nodes-ഉം ചേർന്ന് ഒരൊറ്റ പകർപ്പ് പോലെ പെരുമാറും. ഒരു write തീർന്നാൽ പിന്നീടുള്ള എല്ലാ read-ഉം അത് കാണും, ഏത് node-ൽ ആയാലും.",
                ],
                [
                  "A · Availability",
                  "ഓടുന്ന ഓരോ node-ഉം ശരിക്കുള്ള മറുപടി തരും. Error-ഓ പിന്നെ ശ്രമിക്കൂ എന്നതോ മറുപടിയായി കണക്കാക്കില്ല.",
                ],
                [
                  "P · Partition tolerance",
                  "Nodes-നിടയിലെ network-ൽ messages നഷ്ടപ്പെടാം, system അതുമായി ജീവിക്കണം.",
                ],
              ],
            },
            points: [
              "CP എന്നാൽ: ലൈൻ മുറിഞ്ഞിരിക്കുമ്പോൾ C നിലനിർത്തും, A വിട്ടുകൊടുക്കും. സാധാരണ ഒരു വശത്തിന് തുടരാം, മറ്റേ വശം നിരസിക്കും.",
              "AP എന്നാൽ: എല്ലാ വശവും മറുപടി പറഞ്ഞുകൊണ്ടിരിക്കും. പകർപ്പുകൾ വ്യത്യസ്തമാകാം, പിന്നീട് ആരെങ്കിലും അത് ശരിയാക്കണം.",
              "CA എന്നാൽ: network ഒരിക്കലും തകരാറിലാകില്ല. പല servers ഉള്ളപ്പോൾ ആർക്കും അത് ഉറപ്പുതരാൻ കഴിയില്ല.",
              "CAP-ലെ C അല്ല ACID-ലെ C. ACID-ൽ അതിന്റെ അർത്ഥം database-ന്റെ നിയമങ്ങൾ പാലിക്കപ്പെടും എന്നാണ്, ഉദാഹരണത്തിന് stock ഒരിക്കലും 0-ൽ താഴെയാകില്ല. CAP-ൽ അതിന്റെ അർത്ഥം വായിക്കുന്ന എല്ലാവരും ഏറ്റവും പുതിയ value കാണും എന്നാണ്.",
            ],
          },
          {
            heading: "PACELC: സാധാരണ ദിവസത്തെ തീരുമാനം",
            body: "Network മുറിയുന്നത് അപൂർവമാണ്. പക്ഷേ മറ്റെല്ലാ ദിവസവും ഒരു വിലയുണ്ട്, അതാണ് PACELC പറയുന്നത്. ഒരു വാചകം പോലെ വായിക്കുക: Partition ഉണ്ടെങ്കിൽ A അല്ലെങ്കിൽ C. ഇല്ലെങ്കിൽ (Else) L അല്ലെങ്കിൽ C.\n\nL എന്നാൽ latency, മറുപടി വരാനെടുക്കുന്ന സമയം. ഒരു write വരുമ്പോൾ, മറ്റേ node-ന് അത് കിട്ടുന്നത് വരെ primary-ക്ക് കാത്തിരിക്കാം. അപ്പോൾ പകർപ്പ് പുതിയതാണ്, പക്ഷേ user കാത്തിരിക്കണം. അല്ലെങ്കിൽ ഉടൻ മറുപടി പറഞ്ഞ് മാറ്റം പിന്നീട് അയക്കാം. User-ന് സന്തോഷം, പക്ഷേ പകർപ്പ് കുറച്ചുനേരം പിന്നിലാണ്.",
            table: {
              columns: [
                "ഞങ്ങളുടെ ചെറിയ simulation: പകർപ്പിലേക്ക് പോയി വരാൻ 80 ms",
                "ഒരു write-ന്റെ സമയം",
                "അവസാനത്തെ മറുപടിക്ക് ശേഷം പകർപ്പ്",
              ],
              rows: [
                ["പകർപ്പിനായി കാത്തിരിക്കുന്നു", "80 ms-ൽ അല്പം കൂടുതൽ", "എല്ലാം ഉണ്ട്"],
                ["കാത്തിരിക്കുന്നില്ല", "ഏതാനും ms", "പിന്നിലാണ്, അല്പം കഴിഞ്ഞ് പൂർത്തിയാകും"],
              ],
            },
            points: [
              "പലപ്പോഴും ഓരോ request-നും ഇത് തിരഞ്ഞെടുക്കാം. MongoDB-യിൽ writeConcern, readConcern എന്നിവ കൊണ്ട്. Postgres-ൽ രണ്ടാമത്തെ server അതിനായി ഒരുക്കിയിട്ടുണ്ടെങ്കിൽ synchronous_commit കൊണ്ട്.",
              "Postgres-ലെ ഒരു സൂക്ഷ്മകാര്യം: ഈ setting on ആണെങ്കിൽ മറ്റേ server മാറ്റം disk-ൽ എഴുതുന്നത് വരെ primary കാത്തിരിക്കും. അവിടെ വായിച്ചാൽ എന്നിട്ടും അല്പം പഴയതാകാം. മാറ്റം അവിടെ വായിക്കാൻ കഴിയുന്നത് വരെ കാത്തിരിക്കുന്നത് remote_apply ആണ്.",
            ],
          },
          {
            heading: "Consistency models: വായിക്കുന്നയാൾക്ക് എന്ത് കാണാം?",
            body: "Reads-നെക്കുറിച്ചുള്ള ഒരു വാഗ്ദാനമാണ് consistency model. ശക്തമായ വാഗ്ദാനം ഉണ്ടെങ്കിൽ കോഡ് എഴുതാൻ എളുപ്പമാണ്, പക്ഷേ സമയം ചെലവാകും. ദുർബലമായ വാഗ്ദാനം വേഗമാണ്, പക്ഷേ പഴയ values വരാമെന്ന് നിങ്ങളുടെ കോഡ് കണക്കാക്കണം.\n\nഅറിഞ്ഞിരിക്കേണ്ട നാലെണ്ണം ഇതാ, ശക്തമായതിൽ നിന്ന് ദുർബലമായതിലേക്ക്. ഉദാഹരണം എപ്പോഴും ഒന്നുതന്നെ: ആശ പേര് മാറ്റുന്നു.",
            table: {
              columns: ["Model", "വാഗ്ദാനം", "ആശ പേര് മാറ്റുന്നു"],
              rows: [
                [
                  "Strong (linearizable)",
                  "ഒരൊറ്റ പകർപ്പ് പോലെ. ഒരു write തീർന്നാൽ എല്ലാവരും അത് കാണും.",
                  "ഒരു സെക്കൻഡ് കഴിഞ്ഞ് രവി reload ചെയ്താൽ ഉറപ്പായും പുതിയ പേര് കാണും",
                ],
                [
                  "Sequential",
                  "എല്ലാവരും മാറ്റങ്ങൾ ഒരേ ക്രമത്തിൽ കാണും, പക്ഷേ വൈകിയേക്കാം.",
                  "രവി വൈകി കണ്ടേക്കാം, പക്ഷേ രണ്ട് മാറ്റങ്ങൾ തെറ്റായ ക്രമത്തിൽ ആരും കാണില്ല",
                ],
                [
                  "Read-your-writes",
                  "സ്വന്തം മാറ്റങ്ങൾ നിങ്ങൾ എപ്പോഴും കാണും. മറ്റുള്ളവർ പിന്നീട് കണ്ടേക്കാം.",
                  "ആശ പുതിയ പേര് ഉടൻ കാണും, രവി ഒരുപക്ഷേ പിന്നീട്",
                ],
                [
                  "Eventual",
                  "ആരും ഇനി എഴുതുന്നില്ലെങ്കിൽ എപ്പോഴെങ്കിലും എല്ലാ പകർപ്പും ഒരുപോലെയാകും.",
                  "കുറച്ചുനേരം ആശ പോലും പഴയ പേര് കണ്ടേക്കാം",
                ],
              ],
            },
            points: [
              "എപ്പോൾ എന്ന് eventual പറയുന്നില്ല. സാധാരണ ഒരു സെക്കൻഡിൽ താഴെ മതി. മോശം സമയത്ത് മിനിറ്റുകൾ എടുക്കാം.",
              "CAP-ലെ C-യുടെ കൃത്യമായ വാക്കാണ് linearizable. Interview-ൽ അത് പറഞ്ഞാൽ ACID-മായുള്ള വ്യത്യാസം അറിയാമെന്ന് മനസ്സിലാകും.",
              "ഒരേ ആപ്പിന്റെ പല ഭാഗങ്ങൾക്ക് പല models ഉപയോഗിക്കാം.",
            ],
          },
          {
            heading: "Read-your-writes പ്രായോഗികമായി",
            body: "നിങ്ങൾ ഏറ്റവും കൂടുതൽ ഉണ്ടാക്കാൻ പോകുന്ന model ഇതാണ്. Likes-ന്റെ എണ്ണം പഴയതായാൽ users ക്ഷമിക്കും. സ്വന്തം മാറ്റം കാണാതായാൽ ക്ഷമിക്കില്ല.\n\nഎളുപ്പവഴി: ഒരു write-ന് ശേഷം കുറച്ച് സെക്കൻഡ് ഈ user-ന്റെ എല്ലാ reads-ഉം primary-ലേക്ക് അയക്കുക. ഇത് ഓർക്കാൻ കുറച്ചുനേരം മാത്രം ജീവിക്കുന്ന ഒരു cookie മതി. മറ്റ് users replica-യിൽ നിന്നുതന്നെ വായിക്കും.\n\nകൃത്യമായ വഴി: ഓരോ write-ഉം ഒരു version നമ്പർ തിരികെ തരും. അടുത്ത read ആ നമ്പർ കൂടെ കൊണ്ടുവരും. Replica അവിടെ എത്തിയിട്ടില്ലെങ്കിൽ നമ്മൾ primary-യോട് ചോദിക്കും.",
            code: {
              language: "js",
              title: "The exact way: read with a version number",
              code: `// primary and replica are two connection pools from the pg package.
// users also has the column version integer NOT NULL DEFAULT 1.
async function saveName(userId, name) {
  const result = await primary.query(
    "UPDATE users SET name = $1, version = version + 1 WHERE id = $2 RETURNING version",
    [name, userId],
  );
  return result.rows[0].version; // the browser keeps this number
}

async function readUser(userId, seenVersion = 0) {
  const sql = "SELECT id, name, version FROM users WHERE id = $1";
  const copy = (await replica.query(sql, [userId])).rows[0];
  if (copy && copy.version >= seenVersion) return copy; // new enough
  return (await primary.query(sql, [userId])).rows[0]; // the copy is behind
}
// We made the copy 1 second late on purpose:
// readUser(1)    gives Asha        (old)
// readUser(1, 2) gives Asha Menon  (new)`,
            },
            table: {
              columns: ["വഴി", "ഗുണം", "ദൗർബല്യം"],
              rows: [
                [
                  "കുറച്ച് സെക്കൻഡ് primary",
                  "കുറച്ച് വരി കോഡ് മതി",
                  "Replica അതിലും കൂടുതൽ പിന്നിലാണെങ്കിൽ തെറ്റും",
                ],
                [
                  "Version നമ്പർ",
                  "കൃത്യമാണ്, വേണ്ടപ്പോൾ മാത്രമേ primary-യോട് ചോദിക്കൂ",
                  "എല്ലാ write-ഉം read-ഉം നമ്പർ കൊണ്ടുനടക്കണം",
                ],
              ],
            },
          },
          {
            heading: "Split brain: രണ്ട് servers-ഉം താനാണ് ബോസ് എന്ന് കരുതുന്നു",
            body: "ലൈൻ മുറിഞ്ഞിരിക്കുമ്പോൾ ഡൽഹി കൊച്ചിയിൽ നിന്ന് ഒന്നും കേൾക്കുന്നില്ല. ഡൽഹി ഇങ്ങനെ കരുതാം: കൊച്ചി പോയി, ഇനി ഞാനാണ് primary. പക്ഷേ കൊച്ചി ജീവനോടെയുണ്ട്, അതും താനാണ് primary എന്ന് കരുതുന്നു.\n\nഇപ്പോൾ രണ്ടും writes എടുക്കും. ലൈൻ തിരികെ വരുമ്പോൾ രണ്ട് വ്യത്യസ്ത books ഉണ്ടാകും, ഏതാണ് ശരിയെന്ന് ആർക്കും അറിയില്ല. ഇതിനെ split brain എന്ന് പറയും.\n\nസാധാരണ സംരക്ഷണം വോട്ടാണ്. ആകെ nodes-ന്റെ പകുതിയിൽ കൂടുതൽ സമ്മതിച്ചാലേ ഒരു node-ന് primary ആകാൻ കഴിയൂ. രണ്ട് ഗ്രൂപ്പുകൾക്ക് ഒരേസമയം പകുതിയിൽ കൂടുതൽ കിട്ടില്ല. രണ്ട് nodes മാത്രമാണെങ്കിൽ ലൈൻ മുറിഞ്ഞാൽ ഇത് നടക്കില്ല, അതുകൊണ്ട് മൂന്നെണ്ണം ഉപയോഗിക്കും.",
            points: [
              "Split brain-ന് ശേഷം ചില systems ഏറ്റവും അവസാനത്തെ സമയമുള്ള write മാത്രം സൂക്ഷിക്കും. മറ്റേ write ഒരു error-ഉം ഇല്ലാതെ നഷ്ടപ്പെടും.",
              "ചില ഡാറ്റ സുരക്ഷിതമായി കൂട്ടിച്ചേർക്കാം. ഓരോ branch-ഉം സ്വന്തം likes പ്രത്യേകം എണ്ണിയാൽ പിന്നീട് കൂട്ടിയാൽ മതി, ഒന്നും നഷ്ടപ്പെടില്ല.",
              "അവസാനത്തെ സീറ്റ് കൂട്ടിച്ചേർക്കാൻ കഴിയില്ല. രണ്ടുപേരിൽ ഒരാളെ തിരികെ അയക്കേണ്ടിവരും.",
            ],
          },
        ],
        realWork: [
          {
            situation: "Profile save ചെയ്ത ശേഷം users ചിലപ്പോൾ പഴയ പേര് കാണുന്നു",
            notice: "Read replica ഉള്ള production-ൽ മാത്രം സംഭവിക്കുന്നു. രണ്ടാമത് reload ചെയ്താൽ ശരിയാകും.",
            think: "Write പോയത് primary-ലേക്കാണ്, page വായിച്ചത് പിന്നിലുള്ള പകർപ്പിൽ നിന്നും.",
            act: "Replica എത്ര പിന്നിലാണെന്ന് അളക്കുക. എന്നിട്ട് ഈ user-ന്റെ reads കുറച്ച് സെക്കൻഡ് primary-ലേക്ക് അയക്കുക. എല്ലാ reads-ഉം അങ്ങോട്ട് അയക്കരുത്, അല്ലെങ്കിൽ replica കൊണ്ട് കാര്യമില്ല.",
          },
          {
            situation: "യൂറോപ്പിലെ users-ന് pages വേഗത്തിലാക്കാൻ രണ്ടാമതൊരു region ചേർക്കുന്നു",
            notice:
              "Reads-ന് 150 ms-ന് പകരം 20 ms. പക്ഷേ രണ്ട് regions-നും കാത്തിരിക്കേണ്ട writes ഇപ്പോൾ പതുക്കെയാണ്.",
            think: "ഇത് PACELC-ലെ L അല്ലെങ്കിൽ C ആണ്. മറ്റേ region-ലേക്കുള്ള message-ന് അതിന്റെ സമയം വേണം.",
            act: "കാത്തിരുന്നും കാത്തിരിക്കാതെയും write സമയം അളക്കുക. നഷ്ടപ്പെടാൻ പാടില്ലാത്ത writes-ന് മാത്രം കാത്തിരിക്കുക, ഉദാഹരണത്തിന് orders. Likes-ന് കാത്തിരിക്കേണ്ട.",
          },
          {
            situation: "രണ്ട് regions-ൽ tickets വിൽക്കുന്നു, ഓരോന്നും സ്വന്തം പകർപ്പിലെ stock നോക്കുന്നു",
            notice: "ചെറിയൊരു network പ്രശ്നത്തിന് ശേഷം സീറ്റ് 12A രണ്ടുപേർക്കുണ്ട്.",
            think: "രണ്ട് വശവും മറുപടി പറയാൻ തീരുമാനിച്ചു. അവസാനത്തെ സീറ്റിന് അത് തെറ്റായ തീരുമാനമാണ്.",
            act: "ആദ്യം ഇരട്ട bookings കണ്ടെത്തുക. പിന്നെ ഓരോ സീറ്റിന്റെയും കാര്യം ഒരൊറ്റ സ്ഥലം തീരുമാനിക്കട്ടെ. അവിടെ എത്താൻ കഴിയുന്നില്ലെങ്കിൽ വീണ്ടും ശ്രമിക്കൂ എന്ന് കാണിക്കുക.",
          },
          {
            situation: "സുരക്ഷയ്ക്കായി എല്ലാ reads-ഉം strong ആക്കണമെന്ന് ടീം പറയുന്നു",
            notice: "Product page പതുക്കെയാകുന്നു, ഒരു server പോയാൽ അത് പരാജയപ്പെടുന്നു.",
            think: "എല്ലാ ഡാറ്റയ്ക്കും ഏറ്റവും ശക്തമായ വാഗ്ദാനം വേണ്ട.",
            act: "Features ഓരോന്നായി നോക്കുക. ഈ value രണ്ട് സെക്കൻഡ് പഴയതായാൽ എന്ത് സംഭവിക്കും എന്ന് ചോദിക്കുക. ഒന്നുമില്ല എന്നാണ് ഉത്തരമെങ്കിൽ replica-യിൽ തന്നെ വിടുക.",
          },
          {
            situation: "User laptop-ൽ പണമടച്ചു, പിന്നെ ഫോണിൽ ആപ്പ് തുറന്നു",
            notice: "ഫോൺ ഇപ്പോഴും പറയുന്നു: പണം അടച്ചിട്ടില്ല.",
            think: "Primary-യിൽ നിന്ന് വായിക്കാൻ പറയുന്ന cookie laptop-ൽ മാത്രമേയുള്ളൂ.",
            act: "രണ്ട് devices-ഉം ഒരേ സ്ഥലത്ത് നിന്നാണോ വായിക്കുന്നതെന്ന് ആദ്യം നോക്കുക. പിന്നെ ഓരോ user-ന്റെയും version നമ്പർ server-ൽ വെക്കുക, അല്ലെങ്കിൽ payment pages എപ്പോഴും primary-യിൽ നിന്ന് വായിക്കുക.",
          },
          {
            situation: "ആപ്പിന് ഒരു database server മാത്രം, replica ഇല്ല",
            notice: "നിങ്ങൾ CP ആണോ AP ആണോ എന്ന് മീറ്റിംഗിൽ ആരോ ചോദിക്കുന്നു.",
            think: "രണ്ടാമത്തെ പകർപ്പില്ല, അതുകൊണ്ട് തിരഞ്ഞെടുക്കാൻ ഒന്നുമില്ല.",
            act: "ഒന്നും ചെയ്യേണ്ട. ആദ്യം backups ശരിയാക്കുക. Replica ചേർക്കുമ്പോൾ ഈ ചോദ്യം തിരികെ വരും.",
          },
        ],
        thinkFirst: [
          {
            question: "പഴയതോ ഇരട്ടിയായതോ ആയ മറുപടി പണം നഷ്ടപ്പെടുത്തുമോ, നിയമം തെറ്റിക്കുമോ?",
            ifYes: "C തിരഞ്ഞെടുക്കുക: primary-യോട് ചോദിക്കുക, എത്താൻ കഴിയുന്നില്ലെങ്കിൽ നിരസിക്കുക.",
            ifNo: "A തിരഞ്ഞെടുക്കുക: ഏറ്റവും അടുത്ത പകർപ്പിൽ നിന്ന് മറുപടി പറയുക, പകർപ്പുകൾ പിന്നീട് ഒരുപോലെയാകട്ടെ.",
          },
          {
            question: "Save ചെയ്ത ഉടൻ user സ്വന്തം മാറ്റം നോക്കുമോ?",
            ifYes: "Read-your-writes കൊടുക്കുക: കുറച്ച് സെക്കൻഡ് primary, അല്ലെങ്കിൽ version നമ്പർ.",
            ifNo: "Replica-യിൽ നിന്ന് വായിച്ചാൽ മതി.",
          },
          {
            question: "രണ്ടുവശത്തെയും മാറ്റങ്ങൾ ഒന്നും നഷ്ടപ്പെടാതെ കൂട്ടിച്ചേർക്കാൻ കഴിയുമോ?",
            ifYes: "രണ്ടുവശത്തും writes എടുക്കാം, ഉദാഹരണത്തിന് likes-ന് വേറെ വേറെ counters.",
            ifNo: "ഒരൊറ്റ സ്ഥലം തീരുമാനിക്കട്ടെ, ഉദാഹരണത്തിന് അവസാനത്തെ സീറ്റ്.",
          },
          {
            question: "Database server ഒന്ന് മാത്രമാണോ?",
            ifYes: "CAP ഇന്ന് നിങ്ങളുടെ പ്രശ്നമല്ല. Backups-നെക്കുറിച്ച് ചിന്തിക്കുക.",
            ifNo: "Servers-ന് സംസാരിക്കാൻ കഴിയാതായാൽ എന്ത് സംഭവിക്കണമെന്ന് ഓരോ feature-നും എഴുതിവെക്കുക.",
          },
        ],
        howItWorks: [
          "ഒരു write primary-യിൽ എത്തുന്നു, അവിടെ സൂക്ഷിക്കുന്നു.",
          "Primary ആ മാറ്റം network വഴി replicas-ലേക്ക് അയക്കുന്നു.",
          "Replicas കിട്ടിയെന്ന് പറഞ്ഞ ശേഷം, അല്ലെങ്കിൽ ഉടൻ തന്നെ, user-ന് മറുപടി കൊടുക്കുന്നു. ഇതാണ് PACELC-ലെ തീരുമാനം.",
          "Network മുറിഞ്ഞാൽ primary-യിൽ എത്താൻ കഴിയാത്ത വശം തീരുമാനിക്കണം: നിരസിക്കുക, അല്ലെങ്കിൽ സ്വന്തം പകർപ്പിൽ നിന്ന് മറുപടി പറയുക. ഇതാണ് CAP-ലെ തീരുമാനം.",
          "Network തിരികെ വരുമ്പോൾ പകർപ്പുകൾ താരതമ്യം ചെയ്യുന്നു, ഇല്ലാത്ത മാറ്റങ്ങൾ അയക്കുന്നു.",
          "രണ്ടുവശവും writes എടുത്തിട്ടുണ്ടെങ്കിൽ വ്യത്യാസങ്ങൾ കൂട്ടിച്ചേർക്കണം, അല്ലെങ്കിൽ ഒന്ന് നഷ്ടപ്പെടും.",
        ],
        wordsToKnow: [
          { term: "Node", plain: "ഒരുമിച്ച് ജോലി ചെയ്യുന്ന servers-ലെ ഒരു server." },
          { term: "Replica", plain: "മറ്റൊരു server-ലുള്ള ഡാറ്റയുടെ പകർപ്പ്." },
          { term: "Primary", plain: "Writes എടുത്ത് replicas-ലേക്ക് കൈമാറുന്ന server." },
          { term: "Network partition", plain: "Servers ഓടുന്നുണ്ട്, പക്ഷേ പരസ്പരം എത്താൻ കഴിയുന്നില്ല." },
          {
            term: "CAP",
            plain:
              "Network മുറിഞ്ഞിരിക്കുമ്പോൾ ശരിയായ മറുപടി നിലനിർത്താം, അല്ലെങ്കിൽ മറുപടി തുടരാം, രണ്ടും ഒരുമിച്ച് പറ്റില്ല.",
          },
          {
            term: "PACELC",
            plain: "CAP-ഉം, കൂടെ സാധാരണ ദിവസത്തെ തീരുമാനവും: വേഗമുള്ള മറുപടിയോ പുതിയ മറുപടിയോ.",
          },
          { term: "Latency", plain: "ചോദ്യം മുതൽ മറുപടി വരെയുള്ള സമയം." },
          {
            term: "Linearizable",
            plain: "പല പകർപ്പുകൾ ഒന്നുപോലെ പെരുമാറും: ഒരു write-ന് ശേഷമുള്ള എല്ലാ read-ഉം അത് കാണും.",
          },
          {
            term: "Eventual consistency",
            plain: "പകർപ്പുകൾ കുറച്ചുനേരം വ്യത്യസ്തമാകാം, പക്ഷേ പിന്നീട് ഒരുപോലെയാകും.",
          },
          { term: "Read-your-writes", plain: "സ്വന്തം മാറ്റങ്ങൾ നിങ്ങൾ എപ്പോഴും കാണും." },
          { term: "Split brain", plain: "രണ്ട് servers-ഉം താനാണ് primary എന്ന് കരുതി writes എടുക്കുന്നു." },
        ],
        realWorldUse:
          "ഇതെല്ലാം ഒരൊറ്റ product-ൽ കാണാൻ MongoDB നോക്കിയാൽ മതി. ഒരു replica set-ൽ സാധാരണ മൂന്ന് nodes ഉണ്ട്, അതിൽ ഒന്നാണ് primary. സാധാരണ reads-ഉം writes-ഉം primary-ലേക്കാണ് പോകുന്നത്.\n\nNetwork മുറിഞ്ഞാൽ മൂന്നിൽ രണ്ട് nodes ഉള്ള വശത്ത് primary തുടരും, അല്ലെങ്കിൽ പുതിയതിനെ തിരഞ്ഞെടുക്കും. മറുവശത്തെ ഒറ്റ node-ന് majority എന്ന സാധാരണ setting-ൽ ഒരു write ഉറപ്പിക്കാൻ കഴിയില്ല. അതായിരുന്നു primary എങ്കിൽ ഏകദേശം പത്ത് സെക്കൻഡിനുള്ളിൽ അത് സ്ഥാനം ഒഴിയും. അതിന് മുൻപ് അത് ഒറ്റയ്ക്ക് എടുത്ത write പിന്നീട് നീക്കം ചെയ്യപ്പെടാം. Writes-ന്റെ കാര്യത്തിൽ ഇത് C എന്ന തീരുമാനമാണ്.\n\nreadPreference ഉപയോഗിച്ച് മറ്റ് nodes-ൽ നിന്നും reads അനുവദിക്കാം. അപ്പോൾ വേഗം മറുപടി കിട്ടും, പക്ഷേ പഴയതാകാം. User സ്വന്തം മാറ്റം കാണണമെങ്കിൽ causal consistency ഉള്ള sessions MongoDB തരുന്നുണ്ട്, majority reads, writes എന്നിവയോടൊപ്പം ഉപയോഗിക്കണം.\n\nപലപ്പോഴും തെറ്റായി പറയുന്ന ഒരു ഉദാഹരണമുണ്ട്: ATM. Connection ഇല്ലാത്തപ്പോഴും ചെറിയ, പരിധിയുള്ള ഒരു തുക കൊടുക്കാൻ പല banks-ഉം ATM-നെ അനുവദിക്കും. അവർ A തിരഞ്ഞെടുത്ത് ചെറിയൊരു risk എടുക്കുന്നു.",
        edgeCases: [
          "പഴയ പേര്: ആശ profile save ചെയ്യുന്നു, page വായിക്കുന്നത് ഒരു സെക്കൻഡ് പിന്നിലുള്ള replica-യിൽ നിന്നാണ്. ഒന്നും save ആയില്ലെന്ന് കരുതി അവൾ വീണ്ടും ചെയ്യുന്നു. പരിഹാരം: അവളുടെ reads കുറച്ച് സെക്കൻഡ് primary-ലേക്ക് പോകട്ടെ.",
          "കാണാതായ ഖണ്ഡിക: network മുറിഞ്ഞിരിക്കുമ്പോൾ രണ്ടുപേർ ഒരേ note മാറ്റുന്നു. System പിന്നീടുള്ള സമയമുള്ളത് സൂക്ഷിക്കുന്നു. മറ്റേ എഴുത്ത് error ഇല്ലാതെ പോയി. പരിഹാരം: രണ്ട് versions-ഉം സൂക്ഷിച്ച് user-നോട് ചോദിക്കുക, അല്ലെങ്കിൽ ഒരു വശം മാത്രം എഴുതട്ടെ.",
          "സമയം പിന്നോട്ട് പോകുന്നത്: page replica 1-ൽ നിന്ന് വായിച്ച് പുതിയ comment കാണിക്കുന്നു. അടുത്ത reload കൂടുതൽ പിന്നിലുള്ള replica 2-ൽ നിന്നാണ്, comment കാണാനില്ല. പരിഹാരം: ഒരു user എപ്പോഴും ഒരേ replica-യിൽ നിന്ന് വായിക്കട്ടെ, അല്ലെങ്കിൽ version നമ്പർ ഉപയോഗിക്കുക.",
          "Cookie-യുടെ സമയം പോരാ: വലിയൊരു import കഴിഞ്ഞ് replica 40 സെക്കൻഡ് പിന്നിലാണ്, പക്ഷേ cookie ജീവിക്കുന്നത് 5 സെക്കൻഡ്. പരിഹാരം: replica എത്ര പിന്നിലാണെന്ന് ശ്രദ്ധിക്കുക, വളരെ പിന്നിലായാൽ അത് ഉപയോഗിക്കുന്നത് നിർത്തുക.",
        ],
        seniorEdgeCases: [
          "പതുക്കെയായ node മുറിഞ്ഞ ലൈൻ പോലെ തോന്നും: മറുപടി വന്നില്ല എന്ന് മാത്രമേ നിങ്ങൾക്ക് അറിയൂ. സമയപരിധി കഴിഞ്ഞാൽ നിരസിക്കണോ മറുപടി പറയണോ എന്ന് തീരുമാനിക്കണം, ശരിക്കും ഒന്നും മുറിഞ്ഞിട്ടില്ലെങ്കിലും. അതായത് സമയപരിധിയും ഒരു CAP തീരുമാനമാണ്.",
          "ഒരു value-യോ മുഴുവൻ transaction-ഓ: linearizable എന്നത് ഒറ്റ values-നെയും യഥാർത്ഥ സമയത്തെയും കുറിച്ചാണ്. Serializable എന്നത് ഒന്നിനുപുറകെ ഒന്നായി ഓടിയത് പോലെ പെരുമാറുന്ന transactions-നെക്കുറിച്ചാണ്. ഒന്ന് മാത്രമുള്ള databases ഉണ്ടാകാം. രണ്ടും ഉണ്ടെങ്കിൽ strict serializable എന്ന് പറയും.",
          "പഴയ primary reads-ന് മറുപടി പറയുന്നു: അത് ഒറ്റപ്പെട്ടുപോയി, പുതിയ primary വന്നത് അറിഞ്ഞിട്ടില്ല. Primary-യിൽ നിന്നാണെങ്കിലും ആ read പഴയതാകാം. Strong read വേണമെങ്കിൽ താൻ ഇപ്പോഴും primary ആണോ എന്ന് node ആദ്യം പകുതിയിലധികം nodes-നോട് ചോദിച്ച് ഉറപ്പാക്കണം.",
          "കൂട്ടിച്ചേർക്കാൻ ശരിയായ data type വേണം: രണ്ടുവശത്തും മാറ്റാനും തർക്കമില്ലാതെ കൂട്ടിച്ചേർക്കാനും കഴിയുന്ന data type ആണ് CRDT, ഉദാഹരണത്തിന് ഓരോ branch-നും ഒരു counter. ഒന്നിൽ കൂടുതൽ വിൽക്കരുത് പോലുള്ള ഒരു നിയമം കാക്കാൻ അതിന് കഴിയില്ല.",
        ],
        fadedCode: {
          title: "Users-ന് സ്വന്തം മാറ്റം കാണിക്കുക",
          prompt:
            "Save ചെയ്ത ശേഷം server അഞ്ച് സെക്കൻഡിലേക്ക് fresh=1 എന്ന cookie വെക്കുന്നു. Replica ഒരു സെക്കൻഡ് പിന്നിലാകാം. Users-ന് സ്വന്തം മാറ്റം കാണിക്കുകയും replica ഉപയോഗപ്രദമായി നിലനിർത്തുകയും ചെയ്യുന്ന വരി ഏത്?",
          codeBefore: `app.get("/profile", async (request) => {
`,
          codeAfter: `
  const sql = "SELECT id, name FROM users WHERE id = $1";
  const result = await db.query(sql, [request.userId]);
  return result.rows[0];
});`,
          options: [
            {
              label: "  const db = replica;",
              isCorrect: false,
              feedback: "അപ്പോൾ ഇപ്പോൾ save ചെയ്ത user പഴയ പേര് തന്നെ കണ്ടേക്കാം.",
            },
            {
              label: '  const db = request.cookies.fresh === "1" ? primary : replica;',
              isCorrect: true,
              feedback: "ശരി. അല്പം മുൻപ് മാറ്റം വരുത്തിയ users മാത്രം primary-യോട് ചോദിക്കും.",
            },
            {
              label: "  const db = primary;",
              isCorrect: false,
              feedback:
                "ഡാറ്റ ശരിയാണ്, പക്ഷേ ഇപ്പോൾ എല്ലാ ജോലിയും primary ചെയ്യുന്നു, replica കൊണ്ട് ആർക്കും ഉപകാരമില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "രണ്ട് regions-നിടയിലെ network മുറിഞ്ഞു. Primary-യിൽ എത്താൻ കഴിയാത്ത വശത്ത് ഒരു bank transfer വരുന്നു.",
            choices: [
              "Refuse and ask to try again",
              "Save it on this side only",
              "Send it to a CDN",
            ],
            answer: "Refuse and ask to try again",
            why: "തെറ്റായ balance-നേക്കാൾ നല്ലത് അല്പനേരത്തെ കാത്തിരിപ്പാണ്. ഇത് C എന്ന തീരുമാനമാണ്.",
          },
          {
            scenario: "അതേ മുറിവ്, പക്ഷേ ഒരു user ഒരു photo-യ്ക്ക് like കൊടുക്കുന്നു.",
            choices: ["Refuse the like", "Count it here and merge later", "Shut the app down"],
            answer: "Count it here and merge later",
            why: "Like പിന്നീട് കൂട്ടിച്ചേർക്കാം. പഴയ നമ്പർ കൊണ്ട് ആർക്കും ദോഷമില്ല.",
          },
          {
            scenario:
              "ഇന്ന് തകരാറൊന്നുമില്ല. User-ന് മറുപടി കിട്ടുന്നതിന് മുൻപ് orders മറ്റൊരു region-ലെ server-നായി 80 ms കാത്തിരിക്കുന്നു.",
            choices: ["A CAP choice", "Split brain", "A PACELC choice: C over L"],
            answer: "A PACELC choice: C over L",
            why: "Network ശരിയാണ്, അതുകൊണ്ട് ഇത് സാധാരണ ദിവസത്തെ തീരുമാനമാണ്: പകർപ്പുകൾ പുതിയതും സുരക്ഷിതവും, പക്ഷേ പതുക്കെ.",
          },
          {
            scenario: "ഒരു user address മാറ്റി reload ചെയ്യുന്നു, പഴയത് കാണുന്നു. പത്ത് സെക്കൻഡ് കഴിഞ്ഞ് ശരിയാണ്.",
            choices: [
              "The write was lost",
              "Read-your-writes is missing",
              "The transaction was rolled back",
            ],
            answer: "Read-your-writes is missing",
            why: "മാറ്റം save ആയിരുന്നു, പക്ഷേ page വായിച്ചത് പിന്നിലുള്ള പകർപ്പിൽ നിന്നാണ്.",
          },
          {
            scenario: "രണ്ട് servers-ന് പരസ്പരം കാണാൻ കഴിയുന്നില്ല. രണ്ടും primary ആയി orders എടുക്കുന്നു.",
            choices: ["Split brain", "Eventual consistency", "Partition by date"],
            answer: "Split brain",
            why: "ഒരേസമയം രണ്ട് ബോസുമാർ. പകുതിയിലധികം nodes-ന്റെ വോട്ട് ഇത് തടയും.",
          },
          {
            scenario: "CAP-ലെ C എന്ത് വാഗ്ദാനമാണ് തരുന്നത്?",
            choices: [
              "No row breaks a rule of the table",
              "All data is encrypted",
              "Every later read sees a finished write",
            ],
            answer: "Every later read sees a finished write",
            why: "ഒന്നുപോലെ പെരുമാറുന്ന പല പകർപ്പുകളെക്കുറിച്ചാണ് അത്. Table-ന്റെ നിയമങ്ങൾ ACID-ലെ C-യുടേതാണ്.",
          },
        ],
        interview: {
          howItIsAsked: [
            "CAP theorem വിശദീകരിക്കാമോ? ഏതെങ്കിലും രണ്ടെണ്ണം എടുക്കാമോ?",
            "PACELC CAP-നോട് എന്താണ് കൂട്ടിച്ചേർക്കുന്നത്?",
            "CAP-ലെ C-യും ACID-ലെ C-യും ഒന്നാണോ?",
            "Strong consistency-യും eventual consistency-യും തമ്മിലുള്ള വ്യത്യാസം?",
            "User profile save ചെയ്തിട്ടും പഴയ ഡാറ്റ കാണുന്നു. എന്ത് ചെയ്യും?",
            "Split brain എന്താണ്, എങ്ങനെ തടയും?",
          ],
          qa: [
            {
              question: "CAP theorem എന്താണ് പറയുന്നത്, രണ്ടെണ്ണം എടുക്കാം എന്നത് തെറ്റിദ്ധരിപ്പിക്കുന്നത് എന്തുകൊണ്ട്?",
              sampleAnswer:
                "ഡാറ്റയ്ക്ക് പല പകർപ്പുകളുണ്ട്, ഇടയിലെ network മുറിഞ്ഞു. അപ്പോൾ ഒരു node-ന് രണ്ട് ഉറപ്പും തരാൻ കഴിയില്ല: എപ്പോഴും ഏറ്റവും പുതിയ value, എപ്പോഴും ഒരു മറുപടി. അത് നിരസിക്കണം, അല്ലെങ്കിൽ പഴയ മറുപടിയുടെ risk എടുക്കണം.\n\nNetwork ഒരിക്കലും തകരില്ലെന്ന് എനിക്ക് തീരുമാനിക്കാൻ കഴിയില്ല, അതുകൊണ്ടാണ് രണ്ടെണ്ണം എടുക്കാം എന്നത് തെറ്റിദ്ധരിപ്പിക്കുന്നത്. P ഉറപ്പാണ്, മുറിവ് നീണ്ടുനിൽക്കുമ്പോൾ C-യോ A-യോ എന്നതാണ് തീരുമാനം. Network ശരിയായിരിക്കുമ്പോൾ രണ്ടും കിട്ടും.",
            },
            {
              question: "PACELC എന്താണ് കൂട്ടിച്ചേർക്കുന്നത്?",
              sampleAnswer:
                "അത് സാധാരണ ദിവസം നോക്കുന്നു. തകരാറൊന്നും ഇല്ലെങ്കിലും latency-യോ consistency-യോ എന്ന് തീരുമാനിക്കണം. ഒരു write രണ്ടാമത്തെ region-നായി കാത്തിരുന്നാൽ പകർപ്പ് പുതിയതാണ്, പക്ഷേ user ഒരു round trip കാത്തിരിക്കണം. കാത്തിരുന്നില്ലെങ്കിൽ വേഗമാണ്, പക്ഷേ പകർപ്പ് കുറച്ചുനേരം പിന്നിലാണ്.\n\nപ്രായോഗികമായി ഇതാണ് CAP-നേക്കാൾ കൂടുതൽ തവണ പ്രധാനമാകുന്നത്, കാരണം ഇത് ഓരോ write-നെയും ബാധിക്കും.",
            },
            {
              question: "ഏതൊക്കെ consistency models അറിയാം?",
              sampleAnswer:
                "Strong, അതായത് linearizable: ഒരു write തീർന്നാൽ എല്ലാവരും അത് കാണും, ഒരൊറ്റ പകർപ്പ് പോലെ. Sequential: എല്ലാവരും ഒരേ ക്രമം കാണും, പക്ഷേ വൈകിയേക്കാം. Read-your-writes: എന്റെ മാറ്റങ്ങൾ ഞാൻ ഉടൻ കാണും. Eventual: എപ്പോഴെങ്കിലും പകർപ്പുകൾ ഒരുപോലെയാകും.\n\nഓരോ feature-നും ഞാൻ പ്രത്യേകം തിരഞ്ഞെടുക്കും. അവസാനത്തെ സീറ്റിന് strong. എന്റെ profile-ന് read-your-writes. Likes-ന് eventual മതി.",
            },
            {
              question: "User profile മാറ്റിയിട്ടും പഴയ പേര് കാണുന്നു. എങ്ങനെ ശരിയാക്കും?",
              sampleAnswer:
                "Page ശരിക്കും replica-യിൽ നിന്നാണോ വായിക്കുന്നത്, ആ replica എത്ര പിന്നിലാണ് എന്ന് ആദ്യം നോക്കും. പിന്നെ ഒരു write-ന് ശേഷം കുറച്ച് സെക്കൻഡ് ഈ user-ന്റെ reads primary-ലേക്ക് അയക്കും, ഉദാഹരണത്തിന് ചെറിയ ആയുസ്സുള്ള ഒരു cookie കൊണ്ട്.\n\nകൃത്യത വേണമെങ്കിൽ write-ന്റെ കൂടെ ഒരു version നമ്പർ തിരികെ കൊടുക്കും. Read അത് replica-യിലെ version-മായി താരതമ്യം ചെയ്യും, replica പഴയതാണെങ്കിൽ primary-ലേക്ക് പോകും.",
            },
            {
              question: "Split brain എന്താണ്?",
              sampleAnswer:
                "Network മുറിഞ്ഞു, രണ്ടുവശത്തും താനാണ് primary എന്ന് കരുതുന്ന ഒരു server ഉണ്ട്. രണ്ടും writes എടുക്കും, പിന്നീട് ഡാറ്റ തമ്മിൽ ചേരില്ല.\n\nഭൂരിപക്ഷം കൊണ്ടാണ് ഞാൻ ഇത് തടയുക: പകുതിയിലധികം nodes ഉള്ള വശത്തിന് മാത്രമേ primary ഉണ്ടാകാൻ പാടുള്ളൂ. അതുകൊണ്ടാണ് ഇത്തരം systems മൂന്നോ അഞ്ചോ nodes ഉപയോഗിക്കുന്നത്. കുറച്ചുനേരം നിന്നുപോയ പഴയ primary-യെയും തടയണം, ഉദാഹരണത്തിന് fencing token കൊണ്ട്.",
            },
          ],
        },
        quiz: {
          question:
            "കൊച്ചിയും (primary) ഡൽഹിയും (replica) തമ്മിലുള്ള network മുറിഞ്ഞു. ഡൽഹി ശരിയായ, ഏറ്റവും പുതിയ ഡാറ്റ മാത്രമേ കൊടുക്കാവൂ. ആരെങ്കിലും stock ചോദിച്ചാൽ ഡൽഹി എന്ത് ചെയ്യണം?",
          options: [
            {
              label: "സ്വന്തം പകർപ്പിലെ stock പറയുക",
              isCorrect: false,
              feedback: "പകർപ്പ് പഴയതാകാം. അവസാനത്തേത് കൊച്ചി അല്പം മുൻപ് വിറ്റിട്ടുണ്ടാകാം.",
            },
            {
              label: "പാതിരാത്രി വരെ കാത്തിരുന്ന് സ്വന്തം പകർപ്പിൽ നിന്ന് പറയുക",
              isCorrect: false,
              feedback: "ലൈൻ മുറിഞ്ഞിരിക്കുമ്പോൾ കാത്തിരുന്നാലും പകർപ്പ് പുതിയതാകില്ല.",
            },
            {
              label: "ഇപ്പോൾ മറുപടി പറയാൻ കഴിയില്ലെന്ന് പറയുക",
              isCorrect: true,
              feedback:
                "ശരി. ഏറ്റവും പുതിയ value ഡൽഹിക്ക് അറിയാൻ കഴിയില്ല, അതുകൊണ്ട് C നിലനിർത്താൻ A വിട്ടുകൊടുക്കുന്നു.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "The last seat and the cut line",
    goal: "See why a cut network forces a choice, why there is a smaller choice on every normal day, and how a user can always see their own change.",
    durationSeconds: 54,
    steps: [
      {
        sceneId: "cap-split",
        label: "1 · The cut",
        badge: "What if the servers cannot talk?",
        caption:
          "Kochi keeps the main book, and Delhi has a copy. One seat is left. Then the line between them is cut.",
        mlCaption:
          "പ്രധാന book കൊച്ചിയിലാണ്, ഡൽഹിയിൽ ഒരു പകർപ്പുണ്ട്. ഒരു സീറ്റ് ബാക്കി. അപ്പോൾ അവർക്കിടയിലെ ലൈൻ മുറിയുന്നു.",
        durationMs: 10000,
        predict: {
          prompt:
            "Ravi wants the last seat in Delhi. Delhi cannot ask Kochi. Which answer can never sell the seat twice?",
          options: [
            {
              label: "Sell it from the copy in Delhi",
              isCorrect: false,
              feedback: "Kochi may sell the same seat at this moment. Press Next.",
            },
            {
              label: "Please try again later",
              isCorrect: true,
              feedback: "Ravi must wait, but the seat is sold only once.",
            },
          ],
        },
      },
      {
        sceneId: "cap-refuse",
        label: "2 · Refuse",
        badge: "What does C cost?",
        caption:
          "Choice one: Delhi refuses. Ravi has to wait, but the seat is sold only once. Correct data was more important than an answer.",
        mlCaption:
          "ആദ്യത്തെ വഴി: ഡൽഹി നിരസിക്കുന്നു. രവി കാത്തിരിക്കണം, പക്ഷേ സീറ്റ് ഒരിക്കലേ വിൽക്കൂ. മറുപടിയേക്കാൾ പ്രധാനം ശരിയായ data ആയിരുന്നു.",
        durationMs: 11000,
        predict: {
          prompt: "The line is still cut. Now somebody in Delhi likes a photo. What fits better?",
          options: [
            {
              label: "Count it now, compare later",
              isCorrect: true,
              feedback: "Likes can be added up later.",
            },
            {
              label: "Refuse the like",
              isCorrect: false,
              feedback: "That would be correct, but nobody needs exact likes. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "cap-answer",
        label: "3 · Answer",
        badge: "When is an old number fine?",
        caption:
          "Choice two: both sides go on counting likes. The numbers differ for a while. When the line is back, they are added up.",
        mlCaption:
          "രണ്ടാമത്തെ വഴി: രണ്ടിടത്തും likes എണ്ണിക്കൊണ്ടിരിക്കും. കുറച്ചുനേരം എണ്ണം വ്യത്യസ്തമാകും. ലൈൻ തിരികെ വരുമ്പോൾ അവ കൂട്ടിച്ചേർക്കും.",
        durationMs: 11000,
      },
      {
        sceneId: "cap-normal-day",
        label: "4 · A normal day",
        badge: "Is there a choice without a failure?",
        caption:
          "The line works. Still, a write can wait for the copy, which is slow, or answer at once, and the copy is behind.",
        mlCaption:
          "ലൈൻ ശരിയാണ്. എന്നാലും ഒരു write-ന് പകർപ്പിനായി കാത്തിരിക്കാം, അത് പതുക്കെയാണ്. അല്ലെങ്കിൽ ഉടൻ മറുപടി പറയാം, അപ്പോൾ പകർപ്പ് പിന്നിലാകും.",
        durationMs: 11000,
        predict: {
          prompt:
            "Asha saves a new name. The copy is one second behind. Where should her next page be read from?",
          options: [
            {
              label: "From the main book",
              isCorrect: true,
              feedback: "There her change is already saved.",
            },
            {
              label: "From the copy",
              isCorrect: false,
              feedback: "There she would see her old name. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "cap-read-your-writes",
        label: "5 · Your own change",
        badge: "Why do I see my old name?",
        caption:
          "The copy still has the old name. For a few seconds, Asha reads from the main book. Everyone else reads from the copy.",
        mlCaption:
          "പകർപ്പിൽ ഇപ്പോഴും പഴയ പേരാണ്. കുറച്ച് സെക്കൻഡ് ആശ പ്രധാന book-ൽ നിന്ന് വായിക്കും. ബാക്കിയുള്ളവർ പകർപ്പിൽ നിന്ന് വായിക്കും.",
        durationMs: 11000,
      },
    ],
  },
};
