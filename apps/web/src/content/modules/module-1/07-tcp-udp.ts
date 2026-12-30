import type { StudyCard } from "@skillforge/shared";

export const TCP_UDP_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
  title: "TCP vs UDP & the 3-way handshake",
  category: "Type: How data travels between two computers",
  prerequisites: [
    { moduleNumber: 1, slug: "dns-resolution-step-by-step", label: "DNS resolution step by step" },
  ],
  oneLiner:
    "The internet carries small packets, and any of them can get lost. TCP makes this reliable: it says hello first, numbers every piece and sends lost pieces again. UDP does none of this. It just sends, which is better when only the newest data matters.",
  analogy:
    "You send a long book to the restaurant in the other city, but the post only takes small envelopes. So you cut the book into pages. Some envelopes arrive late, some never.\n\nThe careful way is TCP. First you ask: are you there? Then you number every envelope. The restaurant tells you what has arrived, and you send the missing ones again.\n\nThe quick way is UDP. You throw postcards into the box and do not look back. If one is lost, the next one is already on its way.",
  whenToUse:
    "TCP when every byte must arrive: web pages, APIs, databases, files, mail.\n\nUDP when an old piece is worthless: video calls, live games, short questions such as DNS.\n\nIn normal web work you do not choose. HTTP and your database driver have chosen for you. But you must know what it costs.",
  complexityOrCost:
    "A new TCP connection costs one round trip before the first byte of data. HTTPS adds one more.\n\nIn our test, five requests with new connections took 379 ms. The same five over one open connection took 144 ms.",
  commonTrap:
    "Thinking that one write on one side is one message on the other side.\n\nTCP delivers bytes in the right order. It does not remember where your messages began and ended.",
  guide: {
    whatIsIt:
      "Data does not travel through the internet in one piece. It is cut into packets of about 1,400 bytes. Each packet has the address of the receiver on it and finds its own way through many machines called routers.\n\nRouters try their best, but they promise nothing. A busy router throws packets away. Two packets can take different roads and arrive in the wrong order.\n\nTCP and UDP are two sets of rules for living with this. They are part of the operating system, on your computer and on the server. The routers in between do not know them.\n\nYour code only says: open a connection, send this, read that. The OS does the rest.",
    whyItMatters:
      "Why TCP? Imagine a bank transfer in which one packet is missing. The amount 5000 could become 500. TCP makes sure that your app gets everything, in order, or an error.\n\nWhy UDP? Imagine a video call. If a packet from two seconds ago is missing, nobody wants to wait for it. It is better to show the newest picture.\n\nWhy should a web developer care? Because every new connection costs time. Many slow apps are not slow because of the code. They open a new connection for every small thing.",
    analogyTable: {
      columns: ["With the letters", "On the network", "What it does"],
      rows: [
        ["One envelope", "Packet", "A small piece of your data"],
        ["Street address", "IP address", "Which computer"],
        ["Number of the door in the building", "Port", "Which program on that computer"],
        ["Post offices on the way", "Routers", "Pass the envelope on, and promise nothing"],
        ["Are you there? Yes. Good", "Handshake", "Both sides are ready"],
        [
          "Numbers on the envelopes",
          "Sequence numbers",
          "The right order, and seeing what is missing",
        ],
        ["I have everything up to 7", "ACK", "The other side knows what has arrived"],
        ["Postcards without numbers", "UDP", "Quick, but nobody checks"],
      ],
    },
    sections: [
      {
        heading: "The TCP/IP model: four layers",
        body: "Network work is divided into four layers. Each one has a single job and uses the layer below it. This is why you can write fetch without knowing if the user has wifi or a cable.\n\nWhen you send, each layer puts its own label on the data, like an envelope inside a bigger envelope. On the other side, they are opened one by one.",
        table: {
          columns: ["Layer", "Its job", "Examples", "Who takes care of it"],
          rows: [
            [
              "4 · Application",
              "What the data means",
              "HTTP, DNS, the Postgres protocol",
              "Your app and its libraries",
            ],
            [
              "3 · Transport",
              "Which program, and is it complete?",
              "TCP, UDP",
              "The operating system",
            ],
            [
              "2 · Internet",
              "Which computer in the world?",
              "IP",
              "The operating system and routers",
            ],
            ["1 · Link", "The next few metres", "Wifi, cable", "Network card and driver"],
          ],
        },
        points: [
          "In interviews, you will also hear of the OSI model with seven layers. It is the same idea, cut into smaller parts. When people say layer 4, they mean TCP and UDP. Layer 7 means HTTP.",
          "An address and a port together name one program: 203.0.113.7:443. Web servers use 443 for https and 80 for http. Postgres uses 5432, and your dev server uses 3000.",
        ],
      },
      {
        heading: "The TCP handshake: three short messages",
        body: "Before any data moves, both sides must know three things: the other one is there, it can hear me, and at which number do we start counting. Three messages are enough.",
        numbered: true,
        points: [
          "SYN. You say: I want to talk. My numbers start at 100.",
          "SYN-ACK. The server says: I heard you, the next one should be 101. My own numbers start at 500.",
          "ACK. You say: I heard you too, the next one should be 501. Now both sides are sure.",
        ],
        table: {
          columns: ["Where is the server?", "One round trip", "What the handshake costs"],
          rows: [
            ["In the same data centre", "Less than 1 ms", "Nothing you can feel"],
            ["In the same country", "About 20 ms", "20 ms"],
            ["On another continent", "About 200 ms", "200 ms, before your request has even left"],
          ],
        },
      },
      {
        heading: "How TCP makes sure that nothing is missing",
        body: "TCP gives every byte a number. The receiver keeps telling the sender how far it has got. If the sender hears nothing for a while, or hears the same number again and again, it sends the missing piece once more.\n\nAll of this happens in the OS. Your program only sees the finished result.",
        points: [
          "Order has a price: if piece 2 is missing, pieces 3 and 4 must wait in the OS, although they have arrived. Your app gets them after piece 2.",
          "TCP is also polite: the receiver says how much space it has left, so that a fast sender does not flood a slow one.",
          "And it is careful with the road: it starts slowly and gets faster as long as nothing is lost. The lesson about proxies and CDNs shows this.",
        ],
        code: {
          language: "js",
          title: "tcp.mjs: three messages go in, one comes out",
          code: `import net from "node:net";

const server = net.createServer((socket) => {
  socket.on("data", (bytes) => console.log("server got:", bytes.toString()));
  socket.on("end", () => server.close());
});

server.listen(4000, "127.0.0.1", () => {
  const client = net.connect(4000, "127.0.0.1", () => {
    console.log("connected: the handshake is done");
    client.write("one ");
    client.write("two ");
    client.write("three");
    client.end();
  });
});
// On our computer: server got: one two three
// The bytes are right, but the borders between the messages are gone.`,
        },
      },
      {
        heading: "TCP vs UDP",
        body: "Ask one question: if a piece is lost, do I still want it later? If yes, use TCP. If something newer has replaced it, UDP is better.",
        table: {
          columns: ["Compare", "TCP", "UDP"],
          rows: [
            ["Before the first data", "A handshake, one round trip", "Nothing"],
            ["A lost piece", "Is sent again", "Stays lost"],
            ["Order", "Always right", "As it happens to arrive"],
            ["Messages", "One long row of bytes", "Each packet is one message"],
            ["Good for", "Web, APIs, databases, files", "Calls, games, DNS"],
          ],
        },
        points: [
          "UDP does not tell you about losses. In our test, we sent a packet to a port where nobody listens, and Node said: no error.",
          "UDP does not make your internet faster. It only does not wait.",
          "HTTP/3 uses UDP and adds its own rules on top for lost packets. So UDP can also be the ground for something reliable.",
        ],
      },
      {
        heading: "Do not hang up after every sentence",
        body: "If you open a new connection for each request, you pay for the handshake every time. The cure is simple: leave the connection open and use it again. This is called keep-alive for HTTP, and a connection pool for databases.",
        table: {
          columns: ["Our test: 5 requests to example.com", "Time"],
          rows: [
            ["A new connection for each one", "379 ms"],
            ["One open connection for all of them", "144 ms"],
          ],
        },
        points: [
          "In Node.js, fetch does this for you. So does http since Node 19. In older code, you had to switch it on.",
          "For Postgres, create one pool when the app starts. Do not create a new client inside each request.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "If a piece gets lost, do you still need it a second later?",
        ifYes: "TCP, or something built on it, such as HTTP.",
        ifNo: "UDP can be better: live voice, live video, positions in a game.",
      },
      {
        question: "Does your code call the same server again and again?",
        ifYes: "Keep the connection open: keep-alive or a pool.",
        ifNo: "One new connection now and then is fine.",
      },
      {
        question: "Could the other side disappear without saying goodbye?",
        ifYes: "Set a time limit, and send a small sign of life now and then.",
        ifNo: "You still need a time limit. Every network call needs one.",
      },
    ],
    howItWorks: [
      "Your app asks the OS for a connection to an address and a port.",
      "The two sides do the handshake: SYN, SYN-ACK, ACK.",
      "Your data is cut into packets, and every byte has a number.",
      "The receiver reports what has arrived. Lost pieces are sent again.",
      "The OS puts everything in order and gives it to the program.",
      "At the end, each side says that it is finished (FIN), and the connection is closed.",
    ],
    wordsToKnow: [
      { term: "Packet", plain: "A small piece of data that travels alone, about 1,400 bytes." },
      { term: "Router", plain: "A machine that passes packets on in the right direction." },
      { term: "Port", plain: "A number that says which program on a computer is meant." },
      {
        term: "TCP",
        plain: "Rules for a reliable connection: hello first, numbers, sending again.",
      },
      { term: "UDP", plain: "Rules for sending a packet without any check." },
      { term: "Handshake", plain: "The three short messages that open a TCP connection." },
      { term: "SYN", plain: "The message that says: I want to start." },
      { term: "ACK", plain: "The message that says: I have received this." },
      {
        term: "Round trip",
        plain:
          "The time for a message to go there and for the answer to come back. Short form: RTT.",
      },
      { term: "Keep-alive", plain: "Leaving a connection open so that it can be used again." },
    ],
    realWork: [
      {
        situation: "Each request to your API is fast, but the page is slow for users in the USA",
        notice: "The server needs 10 ms. The users wait 700 ms.",
        think: "How many round trips does the page need, and how long is one?",
        act: "Ask for less, less often: put several small requests into one, keep connections open, and put a CDN or a server closer to the users.",
      },
      {
        situation: "At busy times, Postgres says: too many clients",
        notice: "It works with ten users and breaks with a few hundred.",
        think: "Does every request open its own connection?",
        act: "Create one pool with about 10 connections when the app starts, and let all requests share it.",
      },
      {
        situation: "A request hangs for minutes, and then the whole app hangs",
        notice: "There is no error and no log line. It simply waits.",
        think: "The other side disappeared, and TCP can wait for a very long time.",
        act: "Give every call a limit: fetch(url, { signal: AbortSignal.timeout(5000) }). Do the same for the database.",
      },
      {
        situation: "You build a video call",
        notice: "With the first version, the picture freezes and then runs too fast.",
        think: "TCP waits for old pictures that nobody needs any more.",
        act: "Do not build it yourself. Use WebRTC. It is in every browser and uses UDP where it can.",
      },
      {
        situation: "The app starts with: connect ECONNREFUSED",
        notice: "It worked yesterday.",
        think: "The computer answered, but nobody listens at this port.",
        act: "Is the program running? On the same port? Inside a container, it must listen on 0.0.0.0, not only on 127.0.0.1.",
      },
      {
        situation:
          "You read data from a device or a chat over plain TCP, and sometimes JSON.parse fails",
        notice: "On your computer it always works. With real users, it fails now and then.",
        think: "TCP has no borders between messages. You got half a message, or two at once.",
        act: "Send one message per line and split at the line end, or use WebSocket, which keeps messages apart.",
      },
    ],
    realWorldUse:
      "WhatsApp: a text message must arrive completely, so it goes over TCP. In a call, the sound uses UDP where possible. A tiny gap is better than a long pause.\n\nPostgres and Redis: both use TCP. Your app keeps a few connections open and shares them.\n\nOnline games: the position of a player is sent many times per second over UDP. If one is lost, the next one comes 30 ms later.\n\nHTTP/3: browsers use it for Google, YouTube and many other sites. It runs over UDP, but takes care of lost packets by itself.",
    edgeCases: [
      "Half a message: you send 5 KB of JSON, and the other side gets it in two pieces. Fix: collect the pieces until the message is complete. HTTP and WebSocket do this for you.",
      "The dead line: the user goes into a lift, and the phone is gone. Your server still thinks that the connection is open. Fix: send a small sign of life every 30 seconds, and close the connection if no answer comes.",
      "Works here, blocked there: a hotel or company network often lets only web traffic through. UDP may be blocked. Fix: have a second way over TCP, port 443.",
      "Port already in use (EADDRINUSE): your old dev server is still running. Fix: stop it, or choose another port.",
      "Thinking that TCP protects your data: it does not encrypt anything. Anyone on the way can read it. Fix: use TLS, which is the next lesson.",
    ],
    seniorEdgeCases: [
      "Running out of ports: the side that closes a connection first keeps it in a waiting state, TIME_WAIT, for about a minute. A server that opens thousands of short connections per second to the same target can use up its roughly 28,000 free ports on Linux. The cure is to use connections again.",
      "SYN flood: an attacker sends many first messages and never the third one. The server would have to remember all of them. With SYN cookies, Linux puts what it must remember into its answer, so it needs no memory until the third message arrives.",
      "The 40 ms pause: Nagle's algorithm waits a moment to collect small writes, and the other side waits a moment before it confirms. Together this can cost about 40 ms. HTTP in Node.js switches the first one off. For your own sockets, use socket.setNoDelay(true).",
      "Fast start, slow end: each new connection starts with only about 10 packets and doubles from there. So a new connection is slow for large files, even on a fast line.",
      "An app timeout shorter than the server's: the load balancer closes a quiet connection after 60 seconds, and your app uses it in the same moment. You get ECONNRESET. Let the side that sends requests close quiet connections a little earlier than the other side.",
      "Keep-alive has two meanings: for HTTP, it means using a connection again. For TCP, it is a small test packet to see if the other side still lives. On Linux, the first one is sent only after two hours unless you change it.",
    ],
    codeExample: {
      language: "js",
      title: "lines.mjs: put the borders back, one message per line",
      code: `import net from "node:net";
import { createInterface } from "node:readline";

const server = net.createServer((socket) => {
  socket.setTimeout(30_000, () => socket.destroy()); // silent for 30 s: close it
  socket.on("error", () => {}); // the other side may vanish at any time

  // readline collects the bytes and gives us one full line at a time.
  const lines = createInterface({ input: socket });
  lines.on("line", (line) => {
    const order = JSON.parse(line);
    console.log("order", order.id, order.dish);
  });
  lines.on("close", () => server.close());
});

server.listen(4000, "127.0.0.1", () => {
  const client = net.connect(4000, "127.0.0.1");
  const text = '{"id":1,"dish":"soup"}\\n{"id":2,"dish":"rice"}\\n';
  client.write(text.slice(0, 30)); // cut in the middle, on purpose
  setTimeout(() => client.end(text.slice(30)), 50);
});
// order 1 soup
// order 2 rice`,
    },
    fadedCode: {
      title: "One connection pool for the whole app",
      prompt:
        "Every request needs the database. Which line keeps the app from opening a new connection each time?",
      codeBefore: `import { Pool } from "pg";

`,
      codeAfter: `

app.get("/orders", async () => {
  const result = await pool.query("SELECT * FROM orders LIMIT 20");
  return result.rows;
});`,
      options: [
        {
          label: "const pool = () => new Pool({ max: 10 });",
          isCorrect: false,
          feedback:
            "This makes a function that creates a new pool each time. The connections are not shared.",
        },
        {
          label: "const pool = new Pool({ max: 10000 });",
          isCorrect: false,
          feedback: "Shared, but far too many. Postgres allows about 100 connections by default.",
        },
        {
          label: "const pool = new Pool({ max: 10 });",
          isCorrect: true,
          feedback:
            "Created once, when the app starts. All requests share up to 10 open connections.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "A live quiz game sends the mouse position 30 times per second. Only the newest one matters.",
        choices: ["UDP fits", "TCP fits", "DNS fits"],
        answer: "UDP fits",
        why: "A lost position is replaced by the next one after about 30 ms. Waiting would be worse.",
      },
      {
        scenario: "You download an invoice as a PDF.",
        choices: ["UDP", "TCP", "It does not matter"],
        answer: "TCP",
        why: "One missing byte can make the file useless.",
      },
      {
        scenario:
          "A request takes 200 ms, although the server needs only 5 ms. The user is far away.",
        choices: ["A faster CPU", "More RAM", "Fewer round trips"],
        answer: "Fewer round trips",
        why: "The time is lost on the road. Open connections and fewer requests help.",
      },
      {
        scenario: 'Your server receives {"id":1}{"id":2} in one data event.',
        choices: ["Normal: TCP has no message borders", "A bug in Node.js", "A lost packet"],
        answer: "Normal: TCP has no message borders",
        why: "You need a border of your own, for example a line end.",
      },
      {
        scenario: "What does the third message of the handshake prove?",
        choices: [
          "The data is encrypted",
          "The client heard the server",
          "The server has enough RAM",
        ],
        answer: "The client heard the server",
        why: "After two messages, the server does not know yet if its answer arrived.",
      },
      {
        scenario:
          "Your app opens a new database connection for each request and becomes slow at 200 users.",
        choices: ["Switch to UDP", "A longer timeout", "A connection pool"],
        answer: "A connection pool",
        why: "A few open connections are shared, so the handshakes disappear.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Explain the TCP three-way handshake. Why three messages, not two?",
        "TCP or UDP: how do you choose?",
        "What are the layers of the TCP/IP model?",
        "How does TCP deal with lost packets?",
        "Why do we use connection pools and keep-alive?",
        "What is TIME_WAIT, and when does it cause problems?",
      ],
      qa: [
        {
          question: "Explain the TCP handshake. Why are there three messages?",
          sampleAnswer:
            "The client sends SYN with its first number. The server answers with SYN-ACK: it confirms that number and sends its own. The client confirms with ACK.\n\nTwo messages would not be enough. After the second one, the client knows that both directions work, but the server does not know if its answer arrived. The third message tells it. The price is one round trip before any data.",
        },
        {
          question: "When would you choose UDP?",
          sampleAnswer:
            "When new data makes old data worthless, for example in calls, live video and games. TCP would stop everything to get one lost packet again, and the user would see a pause.\n\nWith UDP, my app must handle losses itself. For most work, such as APIs, files and databases, I want TCP. And in the browser, I would use WebRTC or HTTP/3 and not work with UDP directly.",
        },
        {
          question: "Why does a connection pool make an app faster?",
          sampleAnswer:
            "Opening a connection costs a TCP handshake, often a TLS handshake, and for a database also a login. With a pool, I pay for this once and use the connection many times.\n\nIt also protects the database, because the number of connections is limited. If all are busy, the next request waits a moment instead of opening connection number 500.",
        },
        {
          question:
            "A user far away says the site is slow, but your server is fast. What do you check?",
          sampleAnswer:
            "I look at the number of round trips. TCP, TLS and the request itself need about three before the first byte, plus a short DNS lookup. With 200 ms each, that is more than half a second.\n\nThen I check if connections are used again, if many small requests follow each other, and if a CDN close to the user could answer. A faster server would change almost nothing.",
        },
      ],
    },
    quiz: {
      question:
        "Packets 1, 3 and 4 have arrived. Packet 2 is lost. What does your program get from TCP right now?",
      options: [
        {
          label: "Packets 1, 3 and 4",
          isCorrect: false,
          feedback: "TCP never gives your program data with a hole in it.",
        },
        {
          label: "Only packet 1",
          isCorrect: true,
          feedback: "Right. 3 and 4 wait inside the OS until packet 2 has been sent again.",
        },
        {
          label: "Nothing, and an error",
          isCorrect: false,
          feedback: "One lost packet is normal. TCP repairs it, and your program does not notice.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: രണ്ട് കമ്പ്യൂട്ടറുകൾക്കിടയിൽ ഡാറ്റ എങ്ങനെ പോകുന്നു",
        oneLiner:
          "Internet കൊണ്ടുപോകുന്നത് ചെറിയ packets ആണ്, അതിൽ ഏതും നഷ്ടപ്പെടാം. TCP ഇത് വിശ്വസനീയമാക്കും: ആദ്യം hello പറയും, ഓരോ കഷണത്തിനും നമ്പറിടും, നഷ്ടപ്പെട്ടത് വീണ്ടും അയക്കും. UDP ഇതൊന്നും ചെയ്യില്ല. വെറുതെ അയക്കും. ഏറ്റവും പുതിയ ഡാറ്റ മാത്രം മതിയെങ്കിൽ അതാണ് നല്ലത്.",
        whatIsIt:
          "ഡാറ്റ internet-ലൂടെ ഒറ്റ കഷണമായല്ല പോകുന്നത്. ഏകദേശം 1,400 bytes വീതമുള്ള packets ആയി മുറിക്കും. ഓരോ packet-ലും സ്വീകരിക്കേണ്ടയാളുടെ address ഉണ്ട്. Routers എന്ന പല machines-ലൂടെ അത് സ്വന്തം വഴി കണ്ടെത്തും.\n\nRouters പരമാവധി ശ്രമിക്കും, പക്ഷേ ഒന്നും ഉറപ്പുതരില്ല. തിരക്കുള്ള router packets കളയും. രണ്ട് packets വേറെ വഴികളിലൂടെ പോയി തെറ്റായ ക്രമത്തിൽ എത്താം.\n\nഇതിനെ നേരിടാനുള്ള രണ്ട് കൂട്ടം നിയമങ്ങളാണ് TCP-യും UDP-യും. അവ operating system-ന്റെ ഭാഗമാണ്, നിങ്ങളുടെ കമ്പ്യൂട്ടറിലും server-ലും. ഇടയിലുള്ള routers-ന് അവയെക്കുറിച്ച് അറിയില്ല.\n\nനിങ്ങളുടെ കോഡ് ഇത്രയേ പറയൂ: ഒരു connection തുറക്കുക, ഇത് അയക്കുക, അത് വായിക്കുക. ബാക്കി OS ചെയ്യും.",
        whyItMatters:
          "എന്തിന് TCP? ഒരു ബാങ്ക് ഇടപാടിൽ ഒരു packet കാണാതായെന്ന് കരുതുക. 5000 എന്നത് 500 ആകാം. ആപ്പിന് എല്ലാം ക്രമത്തിൽ കിട്ടുമെന്ന്, അല്ലെങ്കിൽ error കിട്ടുമെന്ന് TCP ഉറപ്പാക്കും.\n\nഎന്തിന് UDP? ഒരു video call ചിന്തിക്കുക. രണ്ട് സെക്കൻഡ് മുൻപത്തെ ഒരു packet കിട്ടിയില്ലെങ്കിൽ അതിനായി കാത്തിരിക്കാൻ ആർക്കും താല്പര്യമില്ല. ഏറ്റവും പുതിയ ചിത്രം കാണിക്കുന്നതാണ് നല്ലത്.\n\nWeb developer എന്തിന് ഇത് അറിയണം? ഓരോ പുതിയ connection-നും സമയച്ചെലവുണ്ട്. പതുക്കെയായ പല ആപ്പുകളുടെയും പ്രശ്നം കോഡല്ല. ഓരോ ചെറിയ കാര്യത്തിനും പുതിയ connection തുറക്കുന്നതാണ്.",
        analogy:
          "മറ്റേ നഗരത്തിലെ റെസ്റ്റോറന്റിലേക്ക് ഒരു വലിയ പുസ്തകം അയക്കണം, പക്ഷേ പോസ്റ്റ് ഓഫീസ് ചെറിയ കവറുകളേ എടുക്കൂ. അതുകൊണ്ട് നിങ്ങൾ പുസ്തകം പേജുകളായി മുറിക്കുന്നു. ചില കവറുകൾ വൈകും, ചിലത് എത്തുകയേയില്ല.\n\nശ്രദ്ധയുള്ള വഴിയാണ് TCP. ആദ്യം ചോദിക്കും: അവിടെയുണ്ടോ? പിന്നെ ഓരോ കവറിനും നമ്പറിടും. എന്തൊക്കെ കിട്ടിയെന്ന് റെസ്റ്റോറന്റ് പറയും, കിട്ടാത്തത് നിങ്ങൾ വീണ്ടും അയക്കും.\n\nവേഗമുള്ള വഴിയാണ് UDP. പോസ്റ്റ് കാർഡുകൾ പെട്ടിയിലിട്ട് തിരിഞ്ഞുനോക്കാതെ പോകും. ഒന്ന് നഷ്ടപ്പെട്ടാൽ അടുത്തത് വഴിയിലുണ്ട്.",
        analogyTable: {
          columns: ["കത്തുകളിൽ", "Network-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["ഒരു കവർ", "Packet", "ഡാറ്റയുടെ ഒരു ചെറിയ കഷണം"],
            ["തെരുവിന്റെ വിലാസം", "IP address", "ഏത് കമ്പ്യൂട്ടർ"],
            ["കെട്ടിടത്തിലെ വാതിലിന്റെ നമ്പർ", "Port", "ആ കമ്പ്യൂട്ടറിലെ ഏത് പ്രോഗ്രാം"],
            ["വഴിയിലെ പോസ്റ്റ് ഓഫീസുകൾ", "Routers", "കവർ കൈമാറും, ഒന്നും ഉറപ്പുതരില്ല"],
            ["അവിടെയുണ്ടോ? ഉണ്ട്. ശരി", "Handshake", "രണ്ടുപേരും തയ്യാർ"],
            ["കവറുകളിലെ നമ്പറുകൾ", "Sequence numbers", "ശരിയായ ക്രമം, എന്താണ് കിട്ടാത്തതെന്ന് അറിയാൻ"],
            ["7 വരെ എല്ലാം കിട്ടി", "ACK", "എന്തൊക്കെ എത്തിയെന്ന് മറുവശം അറിയും"],
            ["നമ്പറില്ലാത്ത പോസ്റ്റ് കാർഡുകൾ", "UDP", "വേഗം, പക്ഷേ ആരും പരിശോധിക്കില്ല"],
          ],
        },
        sections: [
          {
            heading: "TCP/IP model: നാല് പാളികൾ",
            body: "Network ജോലി നാല് പാളികളായി (layers) വിഭജിച്ചിരിക്കുന്നു. ഓരോന്നിനും ഒരൊറ്റ ജോലി, താഴെയുള്ള പാളിയെ ഉപയോഗിക്കും. അതുകൊണ്ടാണ് user-ന് wifi ആണോ cable ആണോ എന്നറിയാതെ നിങ്ങൾക്ക് fetch എഴുതാൻ കഴിയുന്നത്.\n\nഅയക്കുമ്പോൾ ഓരോ പാളിയും സ്വന്തം ലേബൽ ഒട്ടിക്കും, ഒരു കവർ വലിയ കവറിനുള്ളിൽ വെക്കുന്നത് പോലെ. മറുവശത്ത് അവ ഓരോന്നായി തുറക്കും.",
            table: {
              columns: ["പാളി", "ജോലി", "ഉദാഹരണങ്ങൾ", "ആര് നോക്കുന്നു"],
              rows: [
                [
                  "4 · Application",
                  "ഡാറ്റയുടെ അർത്ഥം",
                  "HTTP, DNS, Postgres protocol",
                  "നിങ്ങളുടെ ആപ്പും libraries-ഉം",
                ],
                ["3 · Transport", "ഏത് പ്രോഗ്രാം, മുഴുവനും ഉണ്ടോ?", "TCP, UDP", "Operating system"],
                ["2 · Internet", "ലോകത്തിലെ ഏത് കമ്പ്യൂട്ടർ?", "IP", "Operating system, routers"],
                ["1 · Link", "അടുത്ത ഏതാനും മീറ്റർ", "Wifi, cable", "Network card, driver"],
              ],
            },
            points: [
              "Interview-ൽ ഏഴ് പാളികളുള്ള OSI model-നെക്കുറിച്ചും കേൾക്കും. ആശയം ഒന്നുതന്നെ, കൂടുതൽ കഷണങ്ങളായി മുറിച്ചു എന്ന് മാത്രം. Layer 4 എന്നാൽ TCP, UDP. Layer 7 എന്നാൽ HTTP.",
              "Address-ഉം port-ഉം ചേർന്നാൽ ഒരു പ്രോഗ്രാം ആയി: 203.0.113.7:443. Web servers https-ന് 443, http-ക്ക് 80 ഉപയോഗിക്കും. Postgres 5432, നിങ്ങളുടെ dev server 3000.",
            ],
          },
          {
            heading: "TCP handshake: മൂന്ന് ചെറിയ messages",
            body: "ഡാറ്റ പോകുന്നതിന് മുൻപ് രണ്ടുപേർക്കും മൂന്ന് കാര്യം അറിയണം: മറ്റേയാൾ അവിടെയുണ്ട്, ഞാൻ പറയുന്നത് കേൾക്കാം, ഏത് നമ്പറിൽ നിന്ന് എണ്ണിത്തുടങ്ങും. അതിന് മൂന്ന് messages മതി.",
            table: {
              columns: ["Server എവിടെ?", "ഒരു round trip", "Handshake-ന്റെ ചെലവ്"],
              rows: [
                ["അതേ data centre-ൽ", "1 ms-ൽ താഴെ", "അറിയുകയേയില്ല"],
                ["അതേ രാജ്യത്ത്", "ഏകദേശം 20 ms", "20 ms"],
                ["മറ്റൊരു ഭൂഖണ്ഡത്തിൽ", "ഏകദേശം 200 ms", "200 ms, നിങ്ങളുടെ request പുറപ്പെടുന്നതിന് മുൻപേ"],
              ],
            },
            numbered: true,
            points: [
              "SYN. നിങ്ങൾ പറയുന്നു: എനിക്ക് സംസാരിക്കണം. എന്റെ നമ്പറുകൾ 100-ൽ തുടങ്ങും.",
              "SYN-ACK. Server പറയുന്നു: കേട്ടു, അടുത്തത് 101 ആകണം. എന്റെ നമ്പറുകൾ 500-ൽ തുടങ്ങും.",
              "ACK. നിങ്ങൾ പറയുന്നു: ഞാനും കേട്ടു, അടുത്തത് 501 ആകണം. ഇപ്പോൾ രണ്ടുപേർക്കും ഉറപ്പായി.",
            ],
          },
          {
            heading: "ഒന്നും നഷ്ടപ്പെടുന്നില്ലെന്ന് TCP ഉറപ്പാക്കുന്നത് എങ്ങനെ",
            body: "TCP ഓരോ byte-നും ഒരു നമ്പർ കൊടുക്കും. എവിടെ വരെ കിട്ടിയെന്ന് സ്വീകരിക്കുന്നയാൾ പറഞ്ഞുകൊണ്ടിരിക്കും. കുറച്ചുനേരം ഒന്നും കേട്ടില്ലെങ്കിലോ ഒരേ നമ്പർ വീണ്ടും വീണ്ടും കേട്ടാലോ, അയക്കുന്നയാൾ കിട്ടാത്ത കഷണം വീണ്ടും അയക്കും.\n\nഇതെല്ലാം OS-ലാണ് നടക്കുന്നത്. നിങ്ങളുടെ പ്രോഗ്രാം കാണുന്നത് പൂർത്തിയായ ഫലം മാത്രം.",
            code: {
              language: "js",
              title: "tcp.mjs: three messages go in, one comes out",
              code: `import net from "node:net";

const server = net.createServer((socket) => {
  socket.on("data", (bytes) => console.log("server got:", bytes.toString()));
  socket.on("end", () => server.close());
});

server.listen(4000, "127.0.0.1", () => {
  const client = net.connect(4000, "127.0.0.1", () => {
    console.log("connected: the handshake is done");
    client.write("one ");
    client.write("two ");
    client.write("three");
    client.end();
  });
});
// On our computer: server got: one two three
// The bytes are right, but the borders between the messages are gone.`,
            },
            points: [
              "ക്രമത്തിന് ഒരു വിലയുണ്ട്: കഷണം 2 കിട്ടിയില്ലെങ്കിൽ, എത്തിക്കഴിഞ്ഞ 3-ഉം 4-ഉം OS-ൽ കാത്തിരിക്കണം. 2 കിട്ടിയശേഷമേ ആപ്പിന് അവ കിട്ടൂ.",
              "TCP മര്യാദയുള്ളതാണ്: എത്ര സ്ഥലം ബാക്കിയുണ്ടെന്ന് സ്വീകരിക്കുന്നയാൾ പറയും, അതുകൊണ്ട് വേഗമുള്ളയാൾ പതുക്കെയുള്ളയാളെ മുക്കിക്കളയില്ല.",
              "വഴിയുടെ കാര്യത്തിലും ശ്രദ്ധയുണ്ട്: പതുക്കെ തുടങ്ങും, ഒന്നും നഷ്ടപ്പെടാത്തിടത്തോളം വേഗം കൂട്ടും. Proxies, CDNs എന്നിവയുടെ പാഠത്തിൽ ഇത് കാണാം.",
            ],
          },
          {
            heading: "TCP vs UDP",
            body: "ഒരു ചോദ്യം ചോദിക്കുക: ഒരു കഷണം നഷ്ടപ്പെട്ടാൽ പിന്നീട് എനിക്കത് വേണോ? വേണമെങ്കിൽ TCP. പുതിയത് അതിന്റെ സ്ഥാനം എടുത്തെങ്കിൽ UDP ആണ് നല്ലത്.",
            table: {
              columns: ["താരതമ്യം", "TCP", "UDP"],
              rows: [
                ["ആദ്യ ഡാറ്റയ്ക്ക് മുൻപ്", "Handshake, ഒരു round trip", "ഒന്നുമില്ല"],
                ["നഷ്ടപ്പെട്ട കഷണം", "വീണ്ടും അയക്കും", "നഷ്ടപ്പെട്ടുതന്നെ"],
                ["ക്രമം", "എപ്പോഴും ശരി", "എത്തുന്നത് പോലെ"],
                ["Messages", "Bytes-ന്റെ ഒരു നീണ്ട നിര", "ഓരോ packet-ഉം ഒരു message"],
                ["എന്തിന് നല്ലത്", "Web, APIs, databases, ഫയലുകൾ", "Calls, games, DNS"],
              ],
            },
            points: [
              "നഷ്ടങ്ങളെക്കുറിച്ച് UDP പറയില്ല. ആരും കേൾക്കാത്ത ഒരു port-ലേക്ക് ഞങ്ങൾ ഒരു packet അയച്ചു, Node പറഞ്ഞു: error ഇല്ല.",
              "UDP നിങ്ങളുടെ internet വേഗത്തിലാക്കില്ല. കാത്തിരിക്കുന്നില്ല എന്ന് മാത്രം.",
              "HTTP/3 UDP ഉപയോഗിക്കുന്നു, നഷ്ടപ്പെട്ട packets-നായി സ്വന്തം നിയമങ്ങൾ അതിന് മുകളിൽ ചേർക്കുന്നു. അതായത് വിശ്വസനീയമായ ഒന്നിന്റെ അടിത്തറയാകാനും UDP-ക്ക് കഴിയും.",
            ],
          },
          {
            heading: "ഓരോ വാചകത്തിന് ശേഷവും ഫോൺ വെക്കരുത്",
            body: "ഓരോ request-നും പുതിയ connection തുറന്നാൽ ഓരോ തവണയും handshake-ന്റെ ചെലവ് വരും. പരിഹാരം ലളിതമാണ്: connection തുറന്നുവെക്കുക, വീണ്ടും ഉപയോഗിക്കുക. HTTP-യിൽ ഇതിന് keep-alive എന്നും databases-ൽ connection pool എന്നും പറയും.",
            table: {
              columns: ["ഞങ്ങളുടെ ടെസ്റ്റ്: example.com-ലേക്ക് 5 requests", "സമയം"],
              rows: [
                ["ഓരോന്നിനും പുതിയ connection", "379 ms"],
                ["എല്ലാത്തിനും തുറന്നിരിക്കുന്ന ഒരു connection", "144 ms"],
              ],
            },
            points: [
              "Node.js-ൽ fetch ഇത് നിങ്ങൾക്കായി ചെയ്യും. Node 19 മുതൽ http-യും. പഴയ കോഡിൽ ഇത് ഓണാക്കേണ്ടിയിരുന്നു.",
              "Postgres-ന് ആപ്പ് തുടങ്ങുമ്പോൾ ഒരു pool ഉണ്ടാക്കുക. ഓരോ request-നുള്ളിലും പുതിയ client ഉണ്ടാക്കരുത്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഒരു കഷണം നഷ്ടപ്പെട്ടാൽ ഒരു സെക്കൻഡ് കഴിഞ്ഞും അത് വേണോ?",
            ifYes: "TCP, അല്ലെങ്കിൽ HTTP പോലെ അതിന് മുകളിലുള്ള ഒന്ന്.",
            ifNo: "UDP നന്നായേക്കാം: live ശബ്ദം, live video, game-ലെ സ്ഥാനങ്ങൾ.",
          },
          {
            question: "കോഡ് ഒരേ server-നെ വീണ്ടും വീണ്ടും വിളിക്കുന്നുണ്ടോ?",
            ifYes: "Connection തുറന്നുവെക്കുക: keep-alive അല്ലെങ്കിൽ pool.",
            ifNo: "ഇടയ്ക്ക് ഒരു പുതിയ connection കുഴപ്പമില്ല.",
          },
          {
            question: "പറയാതെ മറുവശം അപ്രത്യക്ഷമാകാൻ സാധ്യതയുണ്ടോ?",
            ifYes: "സമയപരിധി വെക്കുക, ഇടയ്ക്കിടെ ജീവനുണ്ടെന്ന ചെറിയ അടയാളം അയക്കുക.",
            ifNo: "എന്നാലും സമയപരിധി വേണം. എല്ലാ network call-നും അത് വേണം.",
          },
        ],
        howItWorks: [
          "ഒരു address-ലേക്കും port-ലേക്കും connection വേണമെന്ന് ആപ്പ് OS-നോട് പറയുന്നു.",
          "രണ്ടുപേരും handshake ചെയ്യുന്നു: SYN, SYN-ACK, ACK.",
          "ഡാറ്റ packets ആയി മുറിക്കുന്നു, ഓരോ byte-നും നമ്പറുണ്ട്.",
          "എന്ത് കിട്ടിയെന്ന് സ്വീകരിക്കുന്നയാൾ അറിയിക്കുന്നു. നഷ്ടപ്പെട്ടത് വീണ്ടും അയക്കുന്നു.",
          "OS എല്ലാം ക്രമത്തിലാക്കി പ്രോഗ്രാമിന് കൊടുക്കുന്നു.",
          "അവസാനം ഓരോ വശവും തീർന്നെന്ന് പറയുന്നു (FIN), connection അടയുന്നു.",
        ],
        wordsToKnow: [
          { term: "Packet", plain: "ഒറ്റയ്ക്ക് യാത്ര ചെയ്യുന്ന ഡാറ്റയുടെ ചെറിയ കഷണം, ഏകദേശം 1,400 bytes." },
          { term: "Router", plain: "Packets ശരിയായ ദിശയിലേക്ക് കൈമാറുന്ന machine." },
          { term: "Port", plain: "കമ്പ്യൂട്ടറിലെ ഏത് പ്രോഗ്രാം എന്ന് പറയുന്ന നമ്പർ." },
          {
            term: "TCP",
            plain: "വിശ്വസനീയമായ connection-നുള്ള നിയമങ്ങൾ: ആദ്യം hello, നമ്പറുകൾ, വീണ്ടും അയക്കൽ.",
          },
          { term: "UDP", plain: "പരിശോധനയില്ലാതെ packet അയക്കാനുള്ള നിയമങ്ങൾ." },
          { term: "Handshake", plain: "TCP connection തുറക്കുന്ന മൂന്ന് ചെറിയ messages." },
          { term: "SYN", plain: "തുടങ്ങണം എന്ന് പറയുന്ന message." },
          { term: "ACK", plain: "ഇത് കിട്ടി എന്ന് പറയുന്ന message." },
          {
            term: "Round trip",
            plain: "ഒരു message അവിടെ എത്തി മറുപടി തിരികെ വരാനുള്ള സമയം. ചുരുക്കം: RTT.",
          },
          { term: "Keep-alive", plain: "വീണ്ടും ഉപയോഗിക്കാൻ connection തുറന്നുവെക്കുന്നത്." },
        ],
        whenToUse:
          "ഓരോ byte-ഉം എത്തണമെങ്കിൽ TCP: web pages, APIs, databases, ഫയലുകൾ, mail.\n\nപഴയ കഷണത്തിന് വിലയില്ലെങ്കിൽ UDP: video calls, live games, DNS പോലുള്ള ചെറിയ ചോദ്യങ്ങൾ.\n\nസാധാരണ web ജോലിയിൽ നിങ്ങൾ തിരഞ്ഞെടുക്കേണ്ടിവരില്ല. HTTP-യും database driver-ഉം അത് ചെയ്തിട്ടുണ്ട്. പക്ഷേ അതിന്റെ ചെലവ് അറിയണം.",
        complexityOrCost:
          "പുതിയ TCP connection-ന് ആദ്യ byte ഡാറ്റയ്ക്ക് മുൻപ് ഒരു round trip വേണം. HTTPS ഒന്ന് കൂടി ചേർക്കും.\n\nഞങ്ങളുടെ ടെസ്റ്റിൽ പുതിയ connections-ൽ അഞ്ച് requests-ന് 379 ms. തുറന്നിരിക്കുന്ന ഒരൊറ്റ connection-ൽ അതേ അഞ്ചിന് 144 ms.",
        commonTrap:
          "ഒരു വശത്തെ ഒരു write മറുവശത്ത് ഒരു message ആണെന്ന് കരുതുന്നത്.\n\nTCP bytes ശരിയായ ക്രമത്തിൽ എത്തിക്കും. നിങ്ങളുടെ messages എവിടെ തുടങ്ങി, എവിടെ തീർന്നു എന്ന് അത് ഓർക്കില്ല.",
        realWork: [
          {
            situation: "API-യിലെ ഓരോ request-ഉം വേഗമാണ്, പക്ഷേ അമേരിക്കയിലെ users-ന് page പതുക്കെ",
            notice: "Server-ന് 10 ms മതി. Users 700 ms കാത്തിരിക്കുന്നു.",
            think: "Page-ന് എത്ര round trips വേണം, ഒന്നിന് എത്ര സമയം?",
            act: "കുറച്ച് ചോദിക്കുക, കുറച്ച് തവണ മാത്രം: ചെറിയ requests ഒന്നാക്കുക, connections തുറന്നുവെക്കുക, users-ന് അടുത്ത് ഒരു CDN-ഓ server-ഓ വെക്കുക.",
          },
          {
            situation: "തിരക്കുള്ളപ്പോൾ Postgres പറയുന്നു: too many clients",
            notice: "പത്ത് users ഉള്ളപ്പോൾ ശരിയാണ്, നൂറുകണക്കിന് ആകുമ്പോൾ തകരുന്നു.",
            think: "ഓരോ request-ഉം സ്വന്തം connection തുറക്കുന്നുണ്ടോ?",
            act: "ആപ്പ് തുടങ്ങുമ്പോൾ ഏകദേശം 10 connections ഉള്ള ഒരു pool ഉണ്ടാക്കുക, എല്ലാ requests-ഉം അത് പങ്കിടട്ടെ.",
          },
          {
            situation: "ഒരു request മിനിറ്റുകളോളം നിൽക്കുന്നു, പിന്നെ ആപ്പ് മുഴുവൻ നിൽക്കുന്നു",
            notice: "Error ഇല്ല, log ഇല്ല. വെറുതെ കാത്തിരിക്കുന്നു.",
            think: "മറുവശം അപ്രത്യക്ഷമായി, TCP-ക്ക് വളരെ നേരം കാത്തിരിക്കാൻ കഴിയും.",
            act: "എല്ലാ call-നും പരിധി വെക്കുക: fetch(url, { signal: AbortSignal.timeout(5000) }). Database-നും ഇതുതന്നെ.",
          },
          {
            situation: "നിങ്ങൾ ഒരു video call ഉണ്ടാക്കുന്നു",
            notice: "ആദ്യത്തെ പതിപ്പിൽ ചിത്രം നിൽക്കുന്നു, പിന്നെ വളരെ വേഗത്തിൽ ഓടുന്നു.",
            think: "ആർക്കും വേണ്ടാത്ത പഴയ ചിത്രങ്ങൾക്കായി TCP കാത്തിരിക്കുന്നു.",
            act: "സ്വന്തമായി ഉണ്ടാക്കരുത്. WebRTC ഉപയോഗിക്കുക. എല്ലാ browser-ലും ഉണ്ട്, പറ്റുന്നിടത്ത് UDP ഉപയോഗിക്കും.",
          },
          {
            situation: "ആപ്പ് തുടങ്ങുമ്പോൾ: connect ECONNREFUSED",
            notice: "ഇന്നലെ ശരിയായിരുന്നു.",
            think: "കമ്പ്യൂട്ടർ മറുപടി തന്നു, പക്ഷേ ഈ port-ൽ ആരും കേൾക്കുന്നില്ല.",
            act: "പ്രോഗ്രാം ഓടുന്നുണ്ടോ? അതേ port-ൽ ആണോ? Container-നുള്ളിൽ അത് 0.0.0.0-ൽ കേൾക്കണം, 127.0.0.1-ൽ മാത്രം പോരാ.",
          },
          {
            situation:
              "ഒരു device-ൽ നിന്നോ chat-ൽ നിന്നോ നേരിട്ട് TCP വഴി വായിക്കുന്നു, ചിലപ്പോൾ JSON.parse പരാജയപ്പെടുന്നു",
            notice: "നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ എപ്പോഴും ശരി. യഥാർത്ഥ users-ന് ഇടയ്ക്കിടെ തെറ്റുന്നു.",
            think: "TCP-യിൽ messages-ന് അതിരുകളില്ല. പകുതി message കിട്ടി, അല്ലെങ്കിൽ രണ്ടെണ്ണം ഒരുമിച്ച്.",
            act: "ഓരോ വരിയിലും ഒരു message അയച്ച് വരിയുടെ അവസാനത്തിൽ മുറിക്കുക, അല്ലെങ്കിൽ messages വേർതിരിക്കുന്ന WebSocket ഉപയോഗിക്കുക.",
          },
        ],
        realWorldUse:
          "WhatsApp: text message മുഴുവനായി എത്തണം, അതുകൊണ്ട് TCP. Call-ൽ ശബ്ദം പറ്റുന്നിടത്ത് UDP ഉപയോഗിക്കും. നീണ്ട നിർത്തലിനേക്കാൾ നല്ലത് ചെറിയൊരു വിടവാണ്.\n\nPostgres, Redis: രണ്ടും TCP ഉപയോഗിക്കുന്നു. ആപ്പ് കുറച്ച് connections തുറന്നുവെച്ച് പങ്കിടും.\n\nOnline games: കളിക്കാരന്റെ സ്ഥാനം സെക്കൻഡിൽ പല തവണ UDP വഴി അയക്കും. ഒന്ന് നഷ്ടപ്പെട്ടാൽ 30 ms കഴിഞ്ഞ് അടുത്തത് വരും.\n\nHTTP/3: Google, YouTube തുടങ്ങി പല sites-നും browsers ഇത് ഉപയോഗിക്കുന്നു. UDP-യുടെ മുകളിലാണ്, പക്ഷേ നഷ്ടപ്പെട്ട packets സ്വയം നോക്കിക്കോളും.",
        edgeCases: [
          "പകുതി message: നിങ്ങൾ 5 KB JSON അയക്കുന്നു, മറുവശത്ത് അത് രണ്ട് കഷണമായി കിട്ടുന്നു. പരിഹാരം: message പൂർത്തിയാകുന്നത് വരെ കഷണങ്ങൾ ശേഖരിക്കുക. HTTP-യും WebSocket-ഉം ഇത് നിങ്ങൾക്കായി ചെയ്യും.",
          "ജീവനില്ലാത്ത ലൈൻ: user ലിഫ്റ്റിൽ കയറി, ഫോൺ പോയി. Connection തുറന്നിരിക്കുന്നു എന്ന് server ഇപ്പോഴും കരുതുന്നു. പരിഹാരം: ഓരോ 30 സെക്കൻഡിലും ചെറിയ അടയാളം അയക്കുക, മറുപടി ഇല്ലെങ്കിൽ അടയ്ക്കുക.",
          "ഇവിടെ കിട്ടും, അവിടെ തടയും: ഹോട്ടലിലെയോ കമ്പനിയിലെയോ network പലപ്പോഴും web traffic മാത്രമേ കടത്തിവിടൂ. UDP തടയാം. പരിഹാരം: TCP port 443 വഴി രണ്ടാമതൊരു മാർഗം.",
          "Port ഉപയോഗത്തിലാണ് (EADDRINUSE): നിങ്ങളുടെ പഴയ dev server ഇപ്പോഴും ഓടുന്നു. പരിഹാരം: അത് നിർത്തുക, അല്ലെങ്കിൽ മറ്റൊരു port.",
          "TCP ഡാറ്റ സംരക്ഷിക്കുമെന്ന് കരുതുന്നത്: അത് ഒന്നും പൂട്ടുന്നില്ല. വഴിയിലുള്ള ആർക്കും വായിക്കാം. പരിഹാരം: TLS, അതാണ് അടുത്ത പാഠം.",
        ],
        seniorEdgeCases: [
          "Ports തീർന്നുപോകുന്നത്: ആദ്യം അടയ്ക്കുന്ന വശം ആ connection ഏകദേശം ഒരു മിനിറ്റ് TIME_WAIT എന്ന അവസ്ഥയിൽ വെക്കും. ഒരേ ലക്ഷ്യത്തിലേക്ക് സെക്കൻഡിൽ ആയിരക്കണക്കിന് ചെറിയ connections തുറക്കുന്ന server-ന് Linux-ലെ ഏകദേശം 28,000 ports തീർന്നേക്കാം. പരിഹാരം connections വീണ്ടും ഉപയോഗിക്കുന്നതാണ്.",
          "SYN flood: ആക്രമിക്കുന്നയാൾ ഒന്നാമത്തെ message ഒരുപാട് അയക്കും, മൂന്നാമത്തേത് ഒരിക്കലും അയക്കില്ല. Server എല്ലാം ഓർക്കേണ്ടിവരും. SYN cookies ഉപയോഗിച്ചാൽ ഓർക്കേണ്ടത് Linux സ്വന്തം മറുപടിയിൽ തന്നെ വെക്കും, മൂന്നാമത്തെ message വരുന്നത് വരെ മെമ്മറി വേണ്ട.",
          "40 ms നിർത്തൽ: ചെറിയ writes ശേഖരിക്കാൻ Nagle's algorithm അല്പം കാത്തിരിക്കും, കിട്ടിയെന്ന് പറയുന്നതിന് മുൻപ് മറുവശവും അല്പം കാത്തിരിക്കും. രണ്ടും ചേർന്നാൽ ഏകദേശം 40 ms പോകാം. Node.js-ലെ HTTP ആദ്യത്തേത് ഓഫാക്കും. സ്വന്തം sockets-ന് socket.setNoDelay(true) ഉപയോഗിക്കുക.",
          "തുടക്കം പതുക്കെ: ഓരോ പുതിയ connection-ഉം ഏകദേശം 10 packets-ൽ തുടങ്ങി ഇരട്ടിയാകും. അതുകൊണ്ട് വേഗമുള്ള ലൈനിൽ പോലും വലിയ ഫയലുകൾക്ക് പുതിയ connection പതുക്കെയാണ്.",
          "രണ്ട് വശത്തും വേറെ സമയപരിധി: 60 സെക്കൻഡ് അനക്കമില്ലാത്ത connection load balancer അടയ്ക്കുന്നു, അതേ നിമിഷം ആപ്പ് അത് ഉപയോഗിക്കുന്നു. കിട്ടുന്നത് ECONNRESET. Requests അയക്കുന്ന വശം മറുവശത്തേക്കാൾ അല്പം നേരത്തെ അനക്കമില്ലാത്തവ അടയ്ക്കട്ടെ.",
          "Keep-alive-ന് രണ്ട് അർത്ഥം: HTTP-യിൽ connection വീണ്ടും ഉപയോഗിക്കുന്നത്. TCP-യിൽ മറുവശം ജീവനോടെയുണ്ടോ എന്നറിയാനുള്ള ചെറിയ packet. Linux-ൽ നിങ്ങൾ മാറ്റിയില്ലെങ്കിൽ ആദ്യത്തേത് അയക്കുന്നത് രണ്ട് മണിക്കൂർ കഴിഞ്ഞാണ്.",
        ],
        fadedCode: {
          title: "ആപ്പിന് മുഴുവൻ ഒരൊറ്റ connection pool",
          prompt: "എല്ലാ request-നും database വേണം. ഓരോ തവണയും പുതിയ connection തുറക്കുന്നത് തടയുന്ന വരി ഏത്?",
          codeBefore: `import { Pool } from "pg";

`,
          codeAfter: `

app.get("/orders", async () => {
  const result = await pool.query("SELECT * FROM orders LIMIT 20");
  return result.rows;
});`,
          options: [
            {
              label: "const pool = () => new Pool({ max: 10 });",
              isCorrect: false,
              feedback: "ഇത് ഓരോ തവണയും പുതിയ pool ഉണ്ടാക്കുന്ന ഒരു function ആണ്. Connections പങ്കിടുന്നില്ല.",
            },
            {
              label: "const pool = new Pool({ max: 10000 });",
              isCorrect: false,
              feedback:
                "പങ്കിടുന്നുണ്ട്, പക്ഷേ വളരെ കൂടുതൽ. Postgres സാധാരണ ഏകദേശം 100 connections മാത്രമേ അനുവദിക്കൂ.",
            },
            {
              label: "const pool = new Pool({ max: 10 });",
              isCorrect: true,
              feedback:
                "ആപ്പ് തുടങ്ങുമ്പോൾ ഒരിക്കൽ മാത്രം. എല്ലാ requests-ഉം പരമാവധി 10 connections പങ്കിടും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "ഒരു live quiz game mouse-ന്റെ സ്ഥാനം സെക്കൻഡിൽ 30 തവണ അയക്കുന്നു. ഏറ്റവും പുതിയത് മാത്രം മതി.",
            choices: ["UDP fits", "TCP fits", "DNS fits"],
            answer: "UDP fits",
            why: "നഷ്ടപ്പെട്ട സ്ഥാനത്തിന് പകരം ഏകദേശം 30 ms-ൽ അടുത്തത് വരും. കാത്തിരിക്കുന്നതാണ് മോശം.",
          },
          {
            scenario: "നിങ്ങൾ ഒരു invoice PDF ആയി download ചെയ്യുന്നു.",
            choices: ["UDP", "TCP", "It does not matter"],
            answer: "TCP",
            why: "ഒരു byte നഷ്ടപ്പെട്ടാൽ ഫയൽ ഉപയോഗശൂന്യമാകാം.",
          },
          {
            scenario: "Server-ന് 5 ms മതി, എന്നിട്ടും request-ന് 200 ms. User വളരെ ദൂരെയാണ്.",
            choices: ["A faster CPU", "More RAM", "Fewer round trips"],
            answer: "Fewer round trips",
            why: "സമയം പോകുന്നത് വഴിയിലാണ്. തുറന്ന connections-ഉം കുറച്ച് requests-ഉം സഹായിക്കും.",
          },
          {
            scenario: 'Server-ന് {"id":1}{"id":2} ഒരൊറ്റ data event-ൽ കിട്ടുന്നു.',
            choices: ["Normal: TCP has no message borders", "A bug in Node.js", "A lost packet"],
            answer: "Normal: TCP has no message borders",
            why: "നിങ്ങളുടെ സ്വന്തം അതിര് വേണം, ഉദാഹരണത്തിന് വരിയുടെ അവസാനം.",
          },
          {
            scenario: "Handshake-ലെ മൂന്നാമത്തെ message എന്താണ് തെളിയിക്കുന്നത്?",
            choices: [
              "The data is encrypted",
              "The client heard the server",
              "The server has enough RAM",
            ],
            answer: "The client heard the server",
            why: "രണ്ട് messages കഴിഞ്ഞാലും തന്റെ മറുപടി എത്തിയോ എന്ന് server-ന് അറിയില്ല.",
          },
          {
            scenario:
              "ആപ്പ് ഓരോ request-നും പുതിയ database connection തുറക്കുന്നു, 200 users ആയപ്പോൾ പതുക്കെയായി.",
            choices: ["Switch to UDP", "A longer timeout", "A connection pool"],
            answer: "A connection pool",
            why: "തുറന്ന കുറച്ച് connections പങ്കിടും, അതുകൊണ്ട് handshakes ഇല്ലാതാകും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "TCP three-way handshake വിശദീകരിക്കാമോ? എന്തുകൊണ്ട് രണ്ടല്ല, മൂന്ന് messages?",
            "TCP-യോ UDP-യോ: എങ്ങനെ തിരഞ്ഞെടുക്കും?",
            "TCP/IP model-ലെ പാളികൾ ഏതൊക്കെ?",
            "നഷ്ടപ്പെട്ട packets TCP എങ്ങനെ കൈകാര്യം ചെയ്യുന്നു?",
            "Connection pools-ഉം keep-alive-ഉം എന്തിന്?",
            "TIME_WAIT എന്താണ്, എപ്പോൾ പ്രശ്നമാകും?",
          ],
          qa: [
            {
              question: "TCP handshake വിശദീകരിക്കാമോ? എന്തുകൊണ്ട് മൂന്ന് messages?",
              sampleAnswer:
                "Client അതിന്റെ ആദ്യ നമ്പറുമായി SYN അയക്കും. Server SYN-ACK കൊണ്ട് മറുപടി പറയും: ആ നമ്പർ കിട്ടിയെന്ന് പറയും, സ്വന്തം നമ്പർ തരും. Client ACK കൊണ്ട് ഉറപ്പിക്കും.\n\nരണ്ട് messages പോരാ. രണ്ടാമത്തേത് കഴിഞ്ഞാൽ രണ്ട് ദിശയും ശരിയാണെന്ന് client-ന് അറിയാം, പക്ഷേ തന്റെ മറുപടി എത്തിയോ എന്ന് server-ന് അറിയില്ല. മൂന്നാമത്തേത് അത് പറയും. ചെലവ്: ഡാറ്റയ്ക്ക് മുൻപ് ഒരു round trip.",
            },
            {
              question: "എപ്പോഴാണ് UDP തിരഞ്ഞെടുക്കുക?",
              sampleAnswer:
                "പുതിയ ഡാറ്റ വന്നാൽ പഴയതിന് വിലയില്ലാത്തപ്പോൾ, ഉദാഹരണത്തിന് calls, live video, games. നഷ്ടപ്പെട്ട ഒരു packet വീണ്ടും കിട്ടാൻ TCP എല്ലാം നിർത്തും, user ഒരു നിർത്തൽ കാണും.\n\nUDP-യിൽ നഷ്ടങ്ങൾ എന്റെ ആപ്പ് തന്നെ നോക്കണം. APIs, ഫയലുകൾ, databases പോലുള്ള മിക്ക ജോലികൾക്കും എനിക്ക് TCP മതി. Browser-ൽ ഞാൻ WebRTC അല്ലെങ്കിൽ HTTP/3 ഉപയോഗിക്കും, നേരിട്ട് UDP അല്ല.",
            },
            {
              question: "Connection pool ആപ്പിനെ വേഗത്തിലാക്കുന്നത് എങ്ങനെ?",
              sampleAnswer:
                "Connection തുറക്കാൻ TCP handshake വേണം, പലപ്പോഴും TLS handshake-ഉം, database ആണെങ്കിൽ login-ഉം. Pool ഉണ്ടെങ്കിൽ ഈ ചെലവ് ഒരിക്കൽ മാത്രം, പിന്നെ പല തവണ ഉപയോഗിക്കാം.\n\nDatabase-നെ സംരക്ഷിക്കുകയും ചെയ്യും, കാരണം connections-ന്റെ എണ്ണത്തിന് പരിധിയുണ്ട്. എല്ലാം തിരക്കിലാണെങ്കിൽ അടുത്ത request അല്പം കാത്തിരിക്കും, 500-ാമത്തെ connection തുറക്കില്ല.",
            },
            {
              question: "ദൂരെയുള്ള user പറയുന്നു site പതുക്കെയാണെന്ന്, പക്ഷേ server വേഗമാണ്. എന്ത് നോക്കും?",
              sampleAnswer:
                "Round trips-ന്റെ എണ്ണം നോക്കും. ആദ്യ byte-ന് മുൻപ് TCP, TLS, request എന്നിവയ്ക്ക് ഏകദേശം മൂന്നെണ്ണം വേണം, കൂടെ ചെറിയൊരു DNS lookup-ഉം. ഓരോന്നിനും 200 ms ആണെങ്കിൽ അര സെക്കൻഡിൽ കൂടുതലായി.\n\nപിന്നെ connections വീണ്ടും ഉപയോഗിക്കുന്നുണ്ടോ, ചെറിയ പല requests ഒന്നിനുപുറകെ ഒന്നായി പോകുന്നുണ്ടോ, user-ന് അടുത്തുള്ള CDN-ന് മറുപടി പറയാൻ കഴിയുമോ എന്ന് നോക്കും. Server വേഗം കൂട്ടിയാൽ മിക്കവാറും ഒന്നും മാറില്ല.",
            },
          ],
        },
        quiz: {
          question:
            "Packets 1, 3, 4 എത്തി. Packet 2 നഷ്ടപ്പെട്ടു. ഇപ്പോൾ TCP നിങ്ങളുടെ പ്രോഗ്രാമിന് എന്ത് കൊടുക്കും?",
          options: [
            {
              label: "Packets 1, 3, 4",
              isCorrect: false,
              feedback: "ഇടയിൽ വിടവുള്ള ഡാറ്റ TCP ഒരിക്കലും പ്രോഗ്രാമിന് കൊടുക്കില്ല.",
            },
            {
              label: "Packet 1 മാത്രം",
              isCorrect: true,
              feedback: "ശരി. Packet 2 വീണ്ടും അയക്കുന്നത് വരെ 3-ഉം 4-ഉം OS-നുള്ളിൽ കാത്തിരിക്കും.",
            },
            {
              label: "ഒന്നുമില്ല, ഒപ്പം ഒരു error",
              isCorrect: false,
              feedback: "ഒരു packet നഷ്ടപ്പെടുന്നത് സാധാരണമാണ്. TCP അത് ശരിയാക്കും, പ്രോഗ്രാം അറിയുകയേയില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How TCP makes a bad road reliable",
    goal: "See why packets need rules, watch the handshake and a lost piece, and find out why a connection should stay open.",
    durationSeconds: 54,
    steps: [
      {
        sceneId: "tcp-packets",
        label: "1 · Packets",
        badge: "What does the network really carry?",
        caption:
          "Your data is cut into small packets. Each one travels alone. Some arrive late, some in the wrong order, and some never arrive.",
        mlCaption:
          "ഡാറ്റ ചെറിയ packets ആയി മുറിക്കും. ഓരോന്നും ഒറ്റയ്ക്ക് യാത്ര ചെയ്യും. ചിലത് വൈകും, ചിലത് തെറ്റായ ക്രമത്തിൽ, ചിലത് എത്തുകയേയില്ല.",
        durationMs: 10000,
      },
      {
        sceneId: "tcp-handshake",
        label: "2 · Handshake",
        badge: "How does TCP begin?",
        caption:
          "Before any data, both sides check that they can hear each other. Three short messages: SYN, SYN-ACK, ACK. This costs one round trip.",
        mlCaption:
          "ഡാറ്റയ്ക്ക് മുൻപ്, പരസ്പരം കേൾക്കാമെന്ന് രണ്ടുപേരും ഉറപ്പാക്കും. മൂന്ന് ചെറിയ messages: SYN, SYN-ACK, ACK. ഇതിന് ഒരു round trip വേണം.",
        durationMs: 12000,
        predict: {
          prompt: "Pieces 1, 2 and 3 are sent. Piece 2 gets lost. What does TCP do with piece 3?",
          options: [
            {
              label: "Gives it to the app at once",
              isCorrect: false,
              feedback: "Then the app would see a hole. Press Next.",
            },
            {
              label: "Keeps it and waits for piece 2",
              isCorrect: true,
              feedback: "The app always gets everything in order.",
            },
          ],
        },
      },
      {
        sceneId: "tcp-resend",
        label: "3 · A lost piece",
        badge: "What if a packet gets lost?",
        caption:
          "Piece 2 is lost. The server says that it is missing, and it is sent again. Piece 3 waits, so the app gets everything in order.",
        mlCaption:
          "കഷണം 2 നഷ്ടപ്പെട്ടു. അത് കിട്ടിയില്ലെന്ന് server പറയും, വീണ്ടും അയക്കും. കഷണം 3 കാത്തിരിക്കും, അതുകൊണ്ട് ആപ്പിന് എല്ലാം ക്രമത്തിൽ കിട്ടും.",
        durationMs: 12000,
      },
      {
        sceneId: "tcp-vs-udp",
        label: "4 · TCP or UDP",
        badge: "Which one do you need?",
        caption:
          "TCP is for data that must be complete, such as a web page. UDP is for data that must be new, such as a video call.",
        mlCaption:
          "മുഴുവനായി വേണ്ട ഡാറ്റയ്ക്ക് TCP, ഉദാഹരണത്തിന് web page. പുതിയതായി വേണ്ട ഡാറ്റയ്ക്ക് UDP, ഉദാഹരണത്തിന് video call.",
        durationMs: 10000,
        predict: {
          prompt: "Your app sends 5 requests to the same server. What is faster?",
          options: [
            {
              label: "A new connection for each request",
              isCorrect: false,
              feedback: "Then you pay for five handshakes. Press Next to see the times.",
            },
            {
              label: "One connection for all five",
              isCorrect: true,
              feedback: "You pay for the handshake only once.",
            },
          ],
        },
      },
      {
        sceneId: "tcp-reuse-connection",
        label: "5 · Keep it open",
        badge: "Why are so many apps slow?",
        caption:
          "Each new connection starts with a handshake. In our test, using one open connection for all requests was more than twice as fast.",
        mlCaption:
          "ഓരോ പുതിയ connection-ഉം handshake-ൽ തുടങ്ങും. ഞങ്ങളുടെ ടെസ്റ്റിൽ, തുറന്ന ഒരു connection എല്ലാ requests-നും ഉപയോഗിച്ചപ്പോൾ ഇരട്ടിയിലധികം വേഗം.",
        durationMs: 10000,
      },
    ],
  },
};
