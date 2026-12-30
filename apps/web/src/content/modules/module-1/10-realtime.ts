import type { StudyCard } from "@skillforge/shared";

export const REALTIME_PROTOCOLS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "websockets-vs-server-sent-events-vs-long-polling",
  title: "WebSockets vs SSE vs long polling",
  category: "Type: How news reaches the browser",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "http-1-1-vs-http-2-vs-http-3-status-codes-headers-caching-headers",
      label: "HTTP/1.1 vs 2 vs 3, status & cache",
    },
  ],
  oneLiner:
    "In normal HTTP, only the browser can start. So how does a new chat message arrive? There are three ways. Long polling: the server waits with its answer. SSE: one answer that never ends. WebSocket: an open line on which both sides can talk at any time.",
  analogy:
    "You want to know when your table at the restaurant is free. But the restaurant does not have your number, so it cannot call you.\n\nYou could ask by letter again and again. That is a lot of letters for nothing. With long polling, you ask once, and they answer only when a table is free. Then you ask again.\n\nSSE is like a radio: you switch it on, and they announce every free table. You can only listen. A WebSocket is an open phone line: both of you can speak whenever you like.",
  whenToUse:
    "Is it enough to ask every 30 seconds? Then do that. It is the simplest way.\n\nDoes only the server have news? Use SSE: notifications, live scores, progress, AI answers.\n\nDo both sides talk all the time? Use WebSocket: chat, games, editing together.\n\nLong polling is mostly the second choice for networks that block the others.",
  complexityOrCost:
    "One open line costs little: some memory and one file descriptor. Ten thousand lines on one Node.js server are normal.\n\nThe real cost comes with the second server, with broken lines, and with thousands of users who come back at the same moment.",
  commonTrap:
    "Taking WebSocket for everything that is live.\n\nMost features only need news from the server. SSE does this over normal HTTP and connects again by itself.",
  guide: {
    whatIsIt:
      "HTTP works like this: the browser asks, the server answers, finished. The server cannot start. Most browsers sit behind a home router and have no address that you could call.\n\nSo the browser must open the line, and the server keeps it open. The three ways differ in what happens on this line.\n\nLong polling and SSE are normal HTTP requests that take a long time. A WebSocket begins as an HTTP request and then changes to its own rules.\n\nIn the browser, you use fetch, EventSource or WebSocket. On the server, each open line is one connection that your app must remember and clean up.",
    whyItMatters:
      "Users expect that things appear by themselves: a message, a comment, the driver on the map, the words of an AI. Nobody wants to press reload.\n\nThe choice matters because it stays with you. An open line changes how you do logins, how you release a new version, and how you add a second server.\n\nIf you choose too much, you maintain a complicated system for a small number in the corner. If you choose too little, your chat feels slow, or your server drowns in empty questions.",
    analogyTable: {
      columns: ["At the restaurant", "On the web", "What it does"],
      rows: [
        ["Asking every minute", "Short polling", "Simple, but most answers are: nothing new"],
        [
          "Asking once, they answer when there is news",
          "Long polling",
          "One request for each piece of news",
        ],
        ["Listening to the radio", "SSE", "Many pieces of news over one reply"],
        ["An open phone line", "WebSocket", "Both sides speak at any time"],
        ["Are you still there?", "Heartbeat", "Finds dead lines"],
        ["Loudspeaker in all branches", "Redis pub/sub", "News reaches users on every server"],
      ],
    },
    sections: [
      {
        heading: "Short polling and long polling",
        body: "Short polling is a timer: ask every few seconds. It is not a bad solution. If a value may be 30 seconds old, this is the right choice, and you can build it in five minutes.\n\nLong polling is the clever version. The server does not answer at once. It holds the request until there is news, or until about 30 seconds have passed. Then the browser asks again immediately.",
        points: [
          "Good: it is plain HTTP and works in every network.",
          "Bad: each piece of news needs a complete new request, with all headers and the login check.",
          "Careful: between two requests, news can get lost. So the browser must say what it saw last, for example ?after=41.",
        ],
      },
      {
        heading: "Server-Sent Events (SSE)",
        body: "The browser sends one GET. The server answers with the type text/event-stream and does not finish the answer. Whenever there is news, it writes another small piece of text.\n\nThe format is very simple: the word data, a colon, your text, and an empty line at the end.\n\nIn the browser, you need three lines. If the line breaks, EventSource connects again by itself. It also sends the number of the last event, so that the server can continue at the right place.",
        code: {
          language: "js",
          title: "sse.mjs: a server that writes one word at a time",
          code: `import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  let n = 0;
  const timer = setInterval(() => {
    n += 1;
    res.write("id: " + n + "\\ndata: word " + n + "\\n\\n"); // the empty line ends one event
  }, 200);
  res.on("close", () => {
    clearInterval(timer); // without this line, the timer runs for ever
    console.log("reader left, timer stopped");
    server.close();
  });
});

// In the browser, reading is this short:
//   const news = new EventSource("/stream");
//   news.onmessage = (event) => show(event.data);

server.listen(4002, "127.0.0.1", async () => {
  const stop = new AbortController();
  const reply = await fetch("http://127.0.0.1:4002/", { signal: stop.signal });
  let seen = 0;
  try {
    for await (const piece of reply.body) {
      console.log(new TextDecoder().decode(piece).trim());
      seen += 1;
      if (seen === 3) stop.abort(); // like closing the tab
    }
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  }
});`,
        },
        points: [
          "One direction only. If the user wants to say something, send a normal POST. For most apps this is perfect.",
          "Text only. For pictures or sound, send an address.",
          "With HTTP/1.1, a browser opens only about six connections to one site, for all tabs together. The seventh tab hangs. With HTTP/2, this problem is gone.",
          "EventSource can only do GET and cannot send your own headers. AI chats therefore often read the same format with fetch.",
        ],
      },
      {
        heading: "WebSocket",
        body: "The browser sends an HTTP request with the header Upgrade: websocket. The server answers 101. From this moment, the same connection carries small messages in both directions.\n\nA message has only a few extra bytes, and the borders between messages stay, unlike with plain TCP. It can carry text and binary data.\n\nBut the rules of HTTP are gone: no status codes, no caching, no automatic new connection. You build the rest yourself, or take a library such as Socket.IO.",
        code: {
          language: "js",
          title: "In the browser: connect again, but not all at the same time",
          code: `let tries = 0;

function connect() {
  const socket = new WebSocket("wss://shop.com/chat");

  socket.onopen = () => {
    tries = 0;
    socket.send(JSON.stringify({ type: "give-me-everything-after", id: lastSeenId }));
  };
  socket.onmessage = (event) => show(JSON.parse(event.data));
  socket.onclose = () => {
    const longest = Math.min(30_000, 1000 * 2 ** tries); // 1 s, 2 s, 4 s ... 30 s
    tries += 1;
    setTimeout(connect, Math.random() * longest); // a random moment within this time
  };
}
connect();`,
        },
      },
      {
        heading: "Which one? A table for the decision",
        table: {
          columns: ["Compare", "Long polling", "SSE", "WebSocket"],
          rows: [
            ["Direction", "Server to browser", "Server to browser", "Both"],
            ["Built on", "Normal HTTP", "Normal HTTP", "Starts as HTTP, then its own rules"],
            ["Connects again", "You ask again anyway", "By itself", "You write it"],
            ["Data", "Anything", "Text", "Text and binary"],
            ["Login with cookie", "Yes", "Yes", "Yes, but check the Origin"],
            [
              "Good for",
              "Old or strict networks",
              "Notifications, progress, AI text",
              "Chat, games, editing together",
            ],
          ],
        },
        body: "Start at the top of this list and stop at the first yes. Is asking every 30 seconds enough? Polling. Does only the server talk? SSE. Do both sides talk many times per minute? WebSocket.",
      },
      {
        heading: "When you have more than one server",
        body: "This is the part that surprises most teams. Asha is connected to server 1, Ravi to server 2. Asha writes. Server 1 looks at its list of open lines and does not find Ravi.\n\nEach server knows only its own lines. So they need a common place for news. Often this is Redis with publish and subscribe: server 1 publishes the message, all servers hear it, and each one passes it on to its own users.",
        points: [
          "Save the message in the database first, then publish it. Redis publish and subscribe forgets everything. If a server is not listening at that moment, the message is gone for it.",
          "After a break, the browser says which message it saw last and gets the missing ones from the database.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "May the value be 30 seconds old?",
        ifYes: "Ask with a timer. No open lines needed.",
        ifNo: "Then go to the next question.",
      },
      {
        question: "Does the browser also need to send something many times per minute?",
        ifYes: "WebSocket.",
        ifNo: "SSE, and a normal POST when the user does something.",
      },
      {
        question: "Will there be more than one server?",
        ifYes: "Plan a common place for news from the start, for example Redis.",
        ifNo: "A list in memory is enough. Remember that a restart cuts all lines.",
      },
    ],
    howItWorks: [
      "The page loads the current state with a normal request.",
      "Then the browser opens the line: EventSource or WebSocket.",
      "The server checks who it is and remembers the line.",
      "When something happens, the server saves it and writes it to all lines that need it.",
      "Every 15 to 30 seconds, a small sign of life goes over the line, so that nobody on the way closes it.",
      "If the line breaks, the browser waits a random moment, connects again and asks for what it missed.",
    ],
    wordsToKnow: [
      { term: "Polling", plain: "Asking again and again." },
      {
        term: "Long polling",
        plain: "Asking once, and the server answers only when there is news.",
      },
      { term: "SSE", plain: "Server-Sent Events: one HTTP reply that goes on and on." },
      {
        term: "EventSource",
        plain: "The tool in the browser that reads SSE and connects again by itself.",
      },
      { term: "WebSocket", plain: "An open line for messages in both directions." },
      {
        term: "Upgrade",
        plain: "The request that changes HTTP into WebSocket. The server says yes with 101.",
      },
      { term: "Heartbeat", plain: "A small message that shows: I am still here." },
      { term: "Backoff", plain: "Waiting longer after each failed try." },
      {
        term: "Jitter",
        plain: "A random part in the waiting time, so that not everybody comes at once.",
      },
      {
        term: "Pub/sub",
        plain: "Publish and subscribe: one says it, and all who are listening hear it.",
      },
    ],
    realWork: [
      {
        situation: "You want to show the words of an AI answer one by one",
        notice: "Waiting 20 seconds for the full answer feels broken.",
        think: "Only the server talks. This is SSE.",
        act: "Send text/event-stream and write each piece at once. If the user presses stop, also stop the request to the AI, or you pay for text that nobody reads.",
      },
      {
        situation: "It works on your computer, but online the words come all at once at the end",
        notice: "Between browser and app there is Nginx.",
        think: "The proxy collects the answer before it passes it on.",
        act: "Send the header X-Accel-Buffering: no for this address, or set proxy_buffering off. Also check that no compression collects the text.",
      },
      {
        situation: "Users say that the chat stops after a minute of silence",
        notice: "Exactly 60 seconds, each time.",
        think: "A proxy closes lines on which nothing moves.",
        act: "Send a heartbeat every 25 seconds. Then raise the limit in the proxy if you need to.",
      },
      {
        situation: "You add a second server, and half of the messages do not arrive",
        notice: "With one server, everything was fine.",
        think: "Each server knows only its own lines.",
        act: "Put Redis publish and subscribe between them. Save first, publish second.",
      },
      {
        situation: "After each release, the server is overloaded for some minutes",
        notice: "The CPU goes to 100% right after the restart.",
        think: "All 20,000 lines broke at the same time, and all come back in the same second.",
        act: "Backoff with jitter in the browser. On the server, close the lines in small groups before the restart.",
      },
      {
        situation: "The product manager wants a live number of open tickets",
        notice: "Somebody has already said WebSocket.",
        think: "How old may the number be? One minute is fine.",
        act: "A request every 30 seconds, and only while the tab is visible. Finished in five minutes, nothing to maintain.",
      },
    ],
    realWorldUse:
      "ChatGPT and Claude: the answer comes as a stream of small events over HTTP, so you can read while it is being written.\n\nSlack and Discord: WebSocket. Messages, typing signs and who is online go back and forth all day.\n\nFigma: WebSocket. Each move of the mouse and each change goes to all the others.\n\nThe progress bar of a build or an upload: SSE or a simple question every two seconds. Both are good.",
    edgeCases: [
      "The closed laptop: the user opens it after an hour. The line is dead, but the browser may not know it yet. Fix: heartbeats, and load the state again when the tab becomes visible.",
      "The forgotten timer: the user closes the tab, but your server keeps writing to nobody. After some days, the memory is full. Fix: clean up in the close event, for SSE and for WebSocket.",
      "Twice the same message: after a break, the browser gets message 41 again. Fix: give each message an id, and ignore ids that are already there.",
      "Seven tabs: with HTTP/1.1, the seventh tab with SSE does not load at all. Fix: use HTTP/2, or share one line between the tabs.",
      "The slow reader: a phone with a bad signal cannot keep up, and the server collects megabytes for it. Fix: look at how much is waiting (bufferedAmount) and skip old updates or close the line.",
    ],
    seniorEdgeCases: [
      "Login for WebSocket: in the browser, you cannot add an Authorization header. Use the normal session cookie, or fetch a ticket that is good for a few seconds and only once. Do not put a long-lived token in the address, because addresses end up in logs.",
      "Other sites can open your WebSocket: the same-origin rule does not stop them, and cookies may be sent along. Check the Origin header during the upgrade.",
      "The login ends, the line lives: the user is blocked at 10:00, but the line from 9:00 is still open. Check the rights again now and then, and close all lines of a user when they are blocked.",
      "Load is not even: a new server gets only new lines. The old ones keep their thousands. After you add servers, close some old lines slowly, so that they spread out.",
      "Order across servers: two messages can arrive in a different order on two servers. Let the database give out the numbers, and let the browser sort by them.",
      "Serverless: functions that live for only a few seconds cannot hold a line for hours. Use a service that holds the lines for you, or a small server of your own.",
    ],
    codeExample: {
      language: "js",
      title: "rooms.mjs: many readers, one piece of news, clean goodbye",
      code: `import http from "node:http";

const readers = new Set(); // all open lines on THIS server
let lastId = 0;

function tellEverybody(text) {
  lastId += 1;
  for (const res of readers) res.write(\`id: \${lastId}\\ndata: \${JSON.stringify({ text })}\\n\\n\`);
}

// a line that starts with a colon is a comment: the browser ignores it, proxies see life
const heartbeat = setInterval(() => {
  for (const res of readers) res.write(": still here\\n\\n");
}, 25_000);

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  res.write(": hello\\n\\n");
  readers.add(res);
  res.on("close", () => readers.delete(res)); // the most important line
});

server.listen(4002, "127.0.0.1", async () => {
  const stop = new AbortController();
  const lines = await Promise.all(
    ["Asha", "Ravi"].map(() => fetch("http://127.0.0.1:4002/", { signal: stop.signal })),
  );
  console.log("open lines:", readers.size); // 2
  tellEverybody("table 4 is free");
  const reader = lines[1].body.getReader();
  let text = "";
  while (!text.includes("free")) text += new TextDecoder().decode((await reader.read()).value);
  console.log("Ravi hears:", text.split("data: ")[1].trim());
  stop.abort(); // both tabs are closed
  setTimeout(() => {
    console.log("open lines:", readers.size); // 0
    clearInterval(heartbeat);
    server.close();
  }, 100);
});`,
    },
    fadedCode: {
      title: "Say goodbye properly",
      prompt: "Each visitor gets a timer that sends the price every second. What is missing?",
      codeBefore: `app.get("/prices", (request, reply) => {
  const res = reply.hijack().raw;
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  const timer = setInterval(() => res.write(priceEvent()), 1000);
`,
      codeAfter: `
});`,
      options: [
        {
          label: "  setTimeout(() => clearInterval(timer), 60_000);",
          isCorrect: false,
          feedback: "This also stops the timer for visitors who are still there.",
        },
        {
          label: "  res.end();",
          isCorrect: false,
          feedback: "This finishes the reply at once. The visitor gets nothing.",
        },
        {
          label: '  res.on("close", () => clearInterval(timer));',
          isCorrect: true,
          feedback:
            "When the visitor leaves, the timer stops. Without it, you collect dead timers all day.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "A bell icon shows new notifications within a second or two.",
        choices: ["WebSocket", "SSE", "Long polling"],
        answer: "SSE",
        why: "Only the server has news. SSE is normal HTTP and connects again by itself.",
      },
      {
        scenario: "Five people draw on the same board at the same time.",
        choices: ["WebSocket", "SSE", "A request every 30 seconds"],
        answer: "WebSocket",
        why: "All of them send and receive many times per second.",
      },
      {
        scenario: "A dashboard shows sales. Five minutes old is fine.",
        choices: ["WebSocket", "SSE", "Ask with a timer"],
        answer: "Ask with a timer",
        why: "Choose the simplest thing that is good enough.",
      },
      {
        scenario: "The line always breaks after 60 quiet seconds.",
        choices: ["A heartbeat every 25 seconds", "A bigger server", "HTTP/3"],
        answer: "A heartbeat every 25 seconds",
        why: "A proxy on the way closes lines on which nothing moves.",
      },
      {
        scenario: "Asha is on server 1, Ravi on server 2. Ravi gets no messages from Asha.",
        choices: ["Ravi must reload", "Use publish and subscribe", "Use long polling"],
        answer: "Use publish and subscribe",
        why: "Each server knows only its own open lines.",
      },
      {
        scenario: "After a restart, 20,000 browsers come back in the same second.",
        choices: ["More RAM", "A shorter waiting time", "Backoff with jitter"],
        answer: "Backoff with jitter",
        why: "Random waiting times spread the visitors out.",
      },
    ],
    interview: {
      howItIsAsked: [
        "Compare long polling, SSE and WebSocket.",
        "When would you choose SSE instead of WebSocket?",
        "How does a WebSocket connection begin?",
        "How do you scale WebSockets to several servers?",
        "What happens when the connection breaks? How do you avoid losing messages?",
        "How do you check the login on a WebSocket?",
      ],
      qa: [
        {
          question: "How would you choose between polling, SSE and WebSocket?",
          sampleAnswer:
            "First I ask how fresh the data must be. If 30 seconds are fine, I use a timer. If it must be faster, I ask who talks. Only the server: SSE. Both sides, often: WebSocket.\n\nI prefer SSE when it fits, because it is normal HTTP, works with cookies and connects again by itself. WebSocket can do more, but I must build new connections, heartbeats and missed messages myself.",
        },
        {
          question: "How do you run a chat on several servers?",
          sampleAnswer:
            "Each server knows only its own open lines. So a message goes to the database first, and then to a common channel, for example Redis publish and subscribe. Each server listens and passes it on to its own users.\n\nThe database is important because the channel forgets. When a browser comes back, it says which message it saw last and gets the rest from the database.",
        },
        {
          question: "Your server restarts, and 20,000 users come back at once. What do you do?",
          sampleAnswer:
            "In the browser, I wait before I connect again: longer after each try, and with a random part, so that they do not all come in the same second.\n\nOn the server, I close the lines in small groups before the restart, and I limit how many new ones it accepts per second. Loading the missed messages must also be cheap.",
        },
        {
          question: "How do you secure a WebSocket?",
          sampleAnswer:
            "It must be wss, so TLS. I check the login during the upgrade, with the session cookie or a ticket that works once and only for some seconds. I also check the Origin header, because other sites can try to open the line with the user's cookies.\n\nAfter that, I check the rights for each message, not only at the start, and I limit size and number of messages.",
        },
      ],
    },
    quiz: {
      question:
        "You build a page that shows the progress of an import, from 0 to 100%. What fits best?",
      options: [
        {
          label: "WebSocket, because it is live",
          isCorrect: false,
          feedback: "It works, but it is more than you need. The browser has nothing to say here.",
        },
        {
          label: "SSE, or a simple question every two seconds",
          isCorrect: true,
          feedback: "Right. Only the server has news, and it is over after some minutes.",
        },
        {
          label: "The server calls the browser when it is finished",
          isCorrect: false,
          feedback: "The server cannot start. The browser must open the line first.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: പുതിയ വിവരം browser-ൽ എത്തുന്നത് എങ്ങനെ",
        oneLiner:
          "സാധാരണ HTTP-യിൽ browser-ന് മാത്രമേ തുടങ്ങാൻ കഴിയൂ. അപ്പോൾ പുതിയ chat message എങ്ങനെ എത്തും? മൂന്ന് വഴികളുണ്ട്. Long polling: server മറുപടി വൈകിക്കുന്നു. SSE: തീരാത്ത ഒരു മറുപടി. WebSocket: രണ്ടുപേർക്കും എപ്പോൾ വേണമെങ്കിലും സംസാരിക്കാവുന്ന തുറന്ന ലൈൻ.",
        whatIsIt:
          "HTTP ഇങ്ങനെയാണ്: browser ചോദിക്കും, server മറുപടി പറയും, തീർന്നു. Server-ന് തുടങ്ങാൻ കഴിയില്ല. മിക്ക browsers-ഉം വീട്ടിലെ router-ന്റെ പിന്നിലാണ്, പുറത്തുനിന്ന് വിളിക്കാവുന്ന address ഇല്ല.\n\nഅതുകൊണ്ട് browser ലൈൻ തുറക്കണം, server അത് തുറന്നുവെക്കണം. ഈ ലൈനിൽ എന്ത് നടക്കുന്നു എന്നതിലാണ് മൂന്ന് വഴികളുടെയും വ്യത്യാസം.\n\nLong polling-ഉം SSE-യും ഒരുപാട് നേരം നീളുന്ന സാധാരണ HTTP requests ആണ്. WebSocket ഒരു HTTP request ആയി തുടങ്ങി സ്വന്തം നിയമങ്ങളിലേക്ക് മാറും.\n\nBrowser-ൽ നിങ്ങൾ fetch, EventSource, അല്ലെങ്കിൽ WebSocket ഉപയോഗിക്കും. Server-ൽ ഓരോ തുറന്ന ലൈനും ആപ്പ് ഓർക്കുകയും വൃത്തിയാക്കുകയും ചെയ്യേണ്ട ഒരു connection ആണ്.",
        whyItMatters:
          "കാര്യങ്ങൾ തനിയെ വരണമെന്ന് users പ്രതീക്ഷിക്കുന്നു: message, comment, map-ലെ driver, AI-യുടെ വാക്കുകൾ. Reload അമർത്താൻ ആർക്കും ഇഷ്ടമില്ല.\n\nഈ തീരുമാനം പ്രധാനമാണ്, കാരണം അത് നിങ്ങളുടെ കൂടെ നിൽക്കും. Login, പുതിയ release, രണ്ടാമത്തെ server എന്നിവ എങ്ങനെ ചെയ്യുമെന്ന് തുറന്ന ലൈൻ മാറ്റും.\n\nകൂടുതൽ വലുത് എടുത്താൽ മൂലയിലെ ഒരു ചെറിയ നമ്പറിനായി സങ്കീർണ്ണമായ system പരിപാലിക്കണം. വളരെ ചെറുത് എടുത്താൽ chat പതുക്കെയാകും, അല്ലെങ്കിൽ ശൂന്യമായ ചോദ്യങ്ങളിൽ server മുങ്ങും.",
        analogy:
          "റെസ്റ്റോറന്റിൽ നിങ്ങളുടെ മേശ എപ്പോൾ ഒഴിയുമെന്ന് അറിയണം. പക്ഷേ അവരുടെ കൈയിൽ നിങ്ങളുടെ നമ്പറില്ല, വിളിക്കാൻ കഴിയില്ല.\n\nവീണ്ടും വീണ്ടും കത്തെഴുതി ചോദിക്കാം. വെറുതെ ഒരുപാട് കത്തുകൾ. Long polling-ൽ ഒരിക്കൽ ചോദിക്കും, മേശ ഒഴിയുമ്പോൾ മാത്രം അവർ മറുപടി പറയും. പിന്നെ വീണ്ടും ചോദിക്കും.\n\nSSE റേഡിയോ പോലെയാണ്: ഓൺ ചെയ്താൽ ഒഴിയുന്ന ഓരോ മേശയും അവർ വിളിച്ചുപറയും. നിങ്ങൾക്ക് കേൾക്കാൻ മാത്രം കഴിയും. WebSocket തുറന്ന ഫോൺ ലൈനാണ്: രണ്ടുപേർക്കും ഇഷ്ടമുള്ളപ്പോൾ സംസാരിക്കാം.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "Web-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            [
              "ഓരോ മിനിറ്റിലും ചോദിക്കുന്നത്",
              "Short polling",
              "ലളിതം, പക്ഷേ മിക്ക മറുപടിയും: പുതുതായി ഒന്നുമില്ല",
            ],
            ["ഒരിക്കൽ ചോദിക്കും, വിവരമുള്ളപ്പോൾ മറുപടി", "Long polling", "ഓരോ വിവരത്തിനും ഒരു request"],
            ["റേഡിയോ കേൾക്കുന്നത്", "SSE", "ഒരു മറുപടിയിലൂടെ പല വിവരങ്ങൾ"],
            ["തുറന്ന ഫോൺ ലൈൻ", "WebSocket", "രണ്ടുപേരും എപ്പോൾ വേണമെങ്കിലും സംസാരിക്കും"],
            ["ഇപ്പോഴും ഉണ്ടോ?", "Heartbeat", "ജീവനില്ലാത്ത ലൈനുകൾ കണ്ടെത്തുന്നു"],
            ["എല്ലാ ശാഖകളിലെയും ഉച്ചഭാഷിണി", "Redis pub/sub", "എല്ലാ server-ലെയും users-ന് വിവരം എത്തുന്നു"],
          ],
        },
        sections: [
          {
            heading: "Short polling, long polling",
            body: "Short polling ഒരു timer ആണ്: ഏതാനും സെക്കൻഡ് കൂടുമ്പോൾ ചോദിക്കുക. ഇത് മോശം പരിഹാരമല്ല. ഒരു value-ക്ക് 30 സെക്കൻഡ് പഴക്കം ആകാമെങ്കിൽ ഇതാണ് ശരി, അഞ്ച് മിനിറ്റിൽ ഉണ്ടാക്കാം.\n\nLong polling ബുദ്ധിയുള്ള പതിപ്പാണ്. Server ഉടനെ മറുപടി പറയില്ല. വിവരം വരുന്നത് വരെ, അല്ലെങ്കിൽ ഏകദേശം 30 സെക്കൻഡ് വരെ request പിടിച്ചുവെക്കും. പിന്നെ browser ഉടനെ വീണ്ടും ചോദിക്കും.",
            points: [
              "നല്ലത്: സാധാരണ HTTP ആണ്, എല്ലാ network-ലും പ്രവർത്തിക്കും.",
              "മോശം: ഓരോ വിവരത്തിനും എല്ലാ headers-ഉം login പരിശോധനയും ഉള്ള പുതിയ request വേണം.",
              "ശ്രദ്ധിക്കുക: രണ്ട് requests-നിടയിൽ വിവരം നഷ്ടപ്പെടാം. അതുകൊണ്ട് അവസാനം കണ്ടത് എന്തെന്ന് browser പറയണം, ഉദാഹരണത്തിന് ?after=41.",
            ],
          },
          {
            heading: "Server-Sent Events (SSE)",
            body: "Browser ഒരു GET അയക്കും. Server text/event-stream എന്ന തരത്തിൽ മറുപടി തുടങ്ങും, പക്ഷേ അത് അവസാനിപ്പിക്കില്ല. പുതിയ വിവരം വരുമ്പോഴെല്ലാം ഒരു ചെറിയ കഷണം text കൂടി എഴുതും.\n\nരൂപം വളരെ ലളിതം: data എന്ന വാക്ക്, colon, നിങ്ങളുടെ text, അവസാനം ഒരു ശൂന്യ വരി.\n\nBrowser-ൽ മൂന്ന് വരി മതി. ലൈൻ മുറിഞ്ഞാൽ EventSource സ്വയം വീണ്ടും connect ചെയ്യും. അവസാനത്തെ event-ന്റെ നമ്പറും അയക്കും, server-ന് ശരിയായ സ്ഥലത്തുനിന്ന് തുടരാം.",
            code: {
              language: "js",
              title: "sse.mjs: a server that writes one word at a time",
              code: `import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  let n = 0;
  const timer = setInterval(() => {
    n += 1;
    res.write("id: " + n + "\\ndata: word " + n + "\\n\\n"); // the empty line ends one event
  }, 200);
  res.on("close", () => {
    clearInterval(timer); // without this line, the timer runs for ever
    console.log("reader left, timer stopped");
    server.close();
  });
});

// In the browser, reading is this short:
//   const news = new EventSource("/stream");
//   news.onmessage = (event) => show(event.data);

server.listen(4002, "127.0.0.1", async () => {
  const stop = new AbortController();
  const reply = await fetch("http://127.0.0.1:4002/", { signal: stop.signal });
  let seen = 0;
  try {
    for await (const piece of reply.body) {
      console.log(new TextDecoder().decode(piece).trim());
      seen += 1;
      if (seen === 3) stop.abort(); // like closing the tab
    }
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  }
});`,
            },
            points: [
              "ഒരു ദിശ മാത്രം. User-ന് എന്തെങ്കിലും പറയണമെങ്കിൽ സാധാരണ POST അയക്കുക. മിക്ക ആപ്പുകൾക്കും ഇത് ധാരാളം.",
              "Text മാത്രം. ചിത്രമോ ശബ്ദമോ ആണെങ്കിൽ ഒരു address അയക്കുക.",
              "HTTP/1.1-ൽ browser ഒരു site-ലേക്ക് ഏകദേശം ആറ് connections മാത്രമേ തുറക്കൂ, എല്ലാ tabs-നും കൂടി. ഏഴാമത്തെ tab നിൽക്കും. HTTP/2-ൽ ഈ പ്രശ്നമില്ല.",
              "EventSource-ന് GET മാത്രമേ കഴിയൂ, സ്വന്തം headers അയക്കാൻ കഴിയില്ല. അതുകൊണ്ട് AI chats പലപ്പോഴും ഇതേ രൂപം fetch കൊണ്ട് വായിക്കുന്നു.",
            ],
          },
          {
            heading: "WebSocket",
            body: "Upgrade: websocket എന്ന header-ഓടെ browser ഒരു HTTP request അയക്കും. Server 101 എന്ന് മറുപടി പറയും. ഈ നിമിഷം മുതൽ അതേ connection രണ്ട് ദിശയിലേക്കും ചെറിയ messages കൊണ്ടുപോകും.\n\nഒരു message-ന് ഏതാനും bytes മാത്രമേ അധികമുള്ളൂ. വെറും TCP-യിൽ നിന്ന് വ്യത്യസ്തമായി messages-നിടയിലെ അതിരുകൾ നിലനിൽക്കും. Text-ഉം binary-യും കൊണ്ടുപോകാം.\n\nപക്ഷേ HTTP-യുടെ നിയമങ്ങൾ പോയി: status codes ഇല്ല, caching ഇല്ല, സ്വയം വീണ്ടും connect ചെയ്യില്ല. ബാക്കി നിങ്ങൾ ഉണ്ടാക്കണം, അല്ലെങ്കിൽ Socket.IO പോലുള്ള library എടുക്കണം.",
            code: {
              language: "js",
              title: "In the browser: connect again, but not all at the same time",
              code: `let tries = 0;

function connect() {
  const socket = new WebSocket("wss://shop.com/chat");

  socket.onopen = () => {
    tries = 0;
    socket.send(JSON.stringify({ type: "give-me-everything-after", id: lastSeenId }));
  };
  socket.onmessage = (event) => show(JSON.parse(event.data));
  socket.onclose = () => {
    const longest = Math.min(30_000, 1000 * 2 ** tries); // 1 s, 2 s, 4 s ... 30 s
    tries += 1;
    setTimeout(connect, Math.random() * longest); // a random moment within this time
  };
}
connect();`,
            },
          },
          {
            heading: "ഏത് വേണം? തീരുമാനിക്കാനുള്ള പട്ടിക",
            body: "ഈ ക്രമത്തിൽ ചോദിച്ച് ആദ്യത്തെ അതെ-യിൽ നിർത്തുക. 30 സെക്കൻഡിൽ ഒരിക്കൽ ചോദിച്ചാൽ മതിയോ? Polling. Server മാത്രമാണോ സംസാരിക്കുന്നത്? SSE. രണ്ടുപേരും മിനിറ്റിൽ പല തവണ സംസാരിക്കുമോ? WebSocket.",
            table: {
              columns: ["താരതമ്യം", "Long polling", "SSE", "WebSocket"],
              rows: [
                ["ദിശ", "Server-ൽ നിന്ന് browser-ലേക്ക്", "Server-ൽ നിന്ന് browser-ലേക്ക്", "രണ്ടും"],
                ["എന്തിന്റെ മുകളിൽ", "സാധാരണ HTTP", "സാധാരണ HTTP", "HTTP ആയി തുടങ്ങി സ്വന്തം നിയമങ്ങൾ"],
                ["വീണ്ടും connect", "എന്തായാലും വീണ്ടും ചോദിക്കും", "സ്വയം", "നിങ്ങൾ എഴുതണം"],
                ["ഡാറ്റ", "എന്തും", "Text", "Text, binary"],
                ["Cookie വഴി login", "ഉണ്ട്", "ഉണ്ട്", "ഉണ്ട്, പക്ഷേ Origin പരിശോധിക്കുക"],
                [
                  "എന്തിന് നല്ലത്",
                  "പഴയതോ കർശനമായതോ ആയ networks",
                  "Notifications, progress, AI text",
                  "Chat, games, ഒരുമിച്ചുള്ള editing",
                ],
              ],
            },
          },
          {
            heading: "ഒന്നിലധികം servers ഉള്ളപ്പോൾ",
            body: "മിക്ക teams-നെയും അത്ഭുതപ്പെടുത്തുന്ന ഭാഗമാണിത്. Asha server 1-ലും Ravi server 2-ലും connect ചെയ്തിരിക്കുന്നു. Asha എഴുതുന്നു. Server 1 അതിന്റെ തുറന്ന ലൈനുകളുടെ പട്ടിക നോക്കുന്നു, Ravi അതിലില്ല.\n\nഓരോ server-നും സ്വന്തം ലൈനുകളേ അറിയൂ. അതുകൊണ്ട് വിവരങ്ങൾക്കായി ഒരു പൊതുസ്ഥലം വേണം. പലപ്പോഴും അത് Redis-ന്റെ publish, subscribe ആണ്: server 1 message publish ചെയ്യും, എല്ലാ servers-ഉം കേൾക്കും, ഓരോന്നും സ്വന്തം users-ന് കൈമാറും.",
            points: [
              "ആദ്യം message database-ൽ സൂക്ഷിക്കുക, പിന്നെ publish ചെയ്യുക. Redis publish, subscribe ഒന്നും ഓർക്കില്ല. ആ നിമിഷം ഒരു server കേൾക്കുന്നില്ലെങ്കിൽ അതിന് message നഷ്ടപ്പെട്ടു.",
              "ലൈൻ മുറിഞ്ഞശേഷം, അവസാനം കണ്ട message ഏതെന്ന് browser പറയും, കിട്ടാത്തത് database-ൽ നിന്ന് കിട്ടും.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "Value-ക്ക് 30 സെക്കൻഡ് പഴക്കം ആകാമോ?",
            ifYes: "Timer വെച്ച് ചോദിക്കുക. തുറന്ന ലൈനുകൾ വേണ്ട.",
            ifNo: "എങ്കിൽ അടുത്ത ചോദ്യത്തിലേക്ക്.",
          },
          {
            question: "Browser-നും മിനിറ്റിൽ പല തവണ എന്തെങ്കിലും അയക്കേണ്ടതുണ്ടോ?",
            ifYes: "WebSocket.",
            ifNo: "SSE, user എന്തെങ്കിലും ചെയ്യുമ്പോൾ സാധാരണ POST.",
          },
          {
            question: "ഒന്നിലധികം servers ഉണ്ടാകുമോ?",
            ifYes: "വിവരങ്ങൾക്കുള്ള പൊതുസ്ഥലം തുടക്കം മുതൽ plan ചെയ്യുക, ഉദാഹരണത്തിന് Redis.",
            ifNo: "മെമ്മറിയിലെ ഒരു പട്ടിക മതി. Restart ചെയ്താൽ എല്ലാ ലൈനുകളും മുറിയുമെന്ന് ഓർക്കുക.",
          },
        ],
        howItWorks: [
          "Page ഇപ്പോഴത്തെ അവസ്ഥ സാധാരണ request വഴി load ചെയ്യുന്നു.",
          "പിന്നെ browser ലൈൻ തുറക്കുന്നു: EventSource അല്ലെങ്കിൽ WebSocket.",
          "ആരാണെന്ന് server പരിശോധിച്ച് ആ ലൈൻ ഓർത്തുവെക്കുന്നു.",
          "എന്തെങ്കിലും സംഭവിക്കുമ്പോൾ server അത് സൂക്ഷിച്ച് വേണ്ട എല്ലാ ലൈനുകളിലേക്കും എഴുതുന്നു.",
          "15 മുതൽ 30 വരെ സെക്കൻഡ് കൂടുമ്പോൾ ജീവനുണ്ടെന്ന ചെറിയ അടയാളം പോകും, അതുകൊണ്ട് വഴിയിൽ ആരും ലൈൻ അടയ്ക്കില്ല.",
          "ലൈൻ മുറിഞ്ഞാൽ browser ഒരു random സമയം കാത്തിരുന്ന് വീണ്ടും connect ചെയ്ത് നഷ്ടപ്പെട്ടത് ചോദിക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "Polling", plain: "വീണ്ടും വീണ്ടും ചോദിക്കുന്നത്." },
          { term: "Long polling", plain: "ഒരിക്കൽ ചോദിക്കും, വിവരമുള്ളപ്പോൾ മാത്രം server മറുപടി പറയും." },
          { term: "SSE", plain: "Server-Sent Events: തുടർന്നുകൊണ്ടേയിരിക്കുന്ന ഒരു HTTP മറുപടി." },
          {
            term: "EventSource",
            plain: "SSE വായിക്കുകയും സ്വയം വീണ്ടും connect ചെയ്യുകയും ചെയ്യുന്ന browser tool.",
          },
          { term: "WebSocket", plain: "രണ്ട് ദിശയിലേക്കും messages പോകുന്ന തുറന്ന ലൈൻ." },
          { term: "Upgrade", plain: "HTTP-യെ WebSocket ആക്കുന്ന request. Server 101 കൊണ്ട് സമ്മതിക്കും." },
          { term: "Heartbeat", plain: "ഞാൻ ഇപ്പോഴും ഇവിടെയുണ്ട് എന്ന് കാണിക്കുന്ന ചെറിയ message." },
          { term: "Backoff", plain: "ഓരോ പരാജയത്തിന് ശേഷവും കൂടുതൽ നേരം കാത്തിരിക്കുന്നത്." },
          {
            term: "Jitter",
            plain: "എല്ലാവരും ഒരുമിച്ച് വരാതിരിക്കാൻ കാത്തിരിപ്പ് സമയത്തിൽ ചേർക്കുന്ന random ഭാഗം.",
          },
          { term: "Pub/sub", plain: "Publish, subscribe: ഒരാൾ പറയും, കേൾക്കുന്ന എല്ലാവർക്കും കിട്ടും." },
        ],
        whenToUse:
          "30 സെക്കൻഡിൽ ഒരിക്കൽ ചോദിച്ചാൽ മതിയോ? എങ്കിൽ അത് ചെയ്യുക. അതാണ് ഏറ്റവും ലളിതം.\n\nServer-ന് മാത്രമാണോ പറയാനുള്ളത്? SSE: notifications, live scores, progress, AI മറുപടികൾ.\n\nരണ്ടുപേരും എപ്പോഴും സംസാരിക്കുന്നുണ്ടോ? WebSocket: chat, games, ഒരുമിച്ചുള്ള editing.\n\nമറ്റുള്ളവ തടയുന്ന networks-ന് മാത്രമുള്ള രണ്ടാം വഴിയാണ് മിക്കപ്പോഴും long polling.",
        complexityOrCost:
          "ഒരു തുറന്ന ലൈനിന് ചെലവ് കുറവാണ്: അല്പം മെമ്മറിയും ഒരു file descriptor-ഉം. ഒരു Node.js server-ൽ പതിനായിരം ലൈനുകൾ സാധാരണം.\n\nയഥാർത്ഥ ചെലവ് വരുന്നത് രണ്ടാമത്തെ server വരുമ്പോഴും, ലൈനുകൾ മുറിയുമ്പോഴും, ആയിരക്കണക്കിന് users ഒരേ നിമിഷം തിരിച്ചുവരുമ്പോഴുമാണ്.",
        commonTrap:
          "Live ആയ എല്ലാത്തിനും WebSocket എടുക്കുന്നത്.\n\nമിക്ക features-നും server-ൽ നിന്നുള്ള വിവരം മാത്രം മതി. SSE ഇത് സാധാരണ HTTP വഴി ചെയ്യും, സ്വയം വീണ്ടും connect ചെയ്യും.",
        realWork: [
          {
            situation: "AI മറുപടിയിലെ വാക്കുകൾ ഓരോന്നായി കാണിക്കണം",
            notice: "മുഴുവൻ മറുപടിക്കായി 20 സെക്കൻഡ് കാത്തിരുന്നാൽ ആപ്പ് കേടായതുപോലെ തോന്നും.",
            think: "Server മാത്രമാണ് സംസാരിക്കുന്നത്. ഇത് SSE ആണ്.",
            act: "text/event-stream അയക്കുക, ഓരോ കഷണവും ഉടനെ എഴുതുക. User stop അമർത്തിയാൽ AI-യിലേക്കുള്ള request-ഉം നിർത്തുക, അല്ലെങ്കിൽ ആരും വായിക്കാത്ത text-ന് പണം കൊടുക്കണം.",
          },
          {
            situation: "നിങ്ങളുടെ കമ്പ്യൂട്ടറിൽ ശരി, online-ൽ വാക്കുകളെല്ലാം അവസാനം ഒരുമിച്ച് വരുന്നു",
            notice: "Browser-നും ആപ്പിനും ഇടയിൽ Nginx ഉണ്ട്.",
            think: "Proxy മറുപടി ശേഖരിച്ചശേഷമാണ് കൈമാറുന്നത്.",
            act: "ഈ address-ന് X-Accel-Buffering: no എന്ന header അയക്കുക, അല്ലെങ്കിൽ proxy_buffering off. Compression text ശേഖരിക്കുന്നില്ലെന്നും ഉറപ്പാക്കുക.",
          },
          {
            situation: "ഒരു മിനിറ്റ് മിണ്ടാതിരുന്നാൽ chat നിൽക്കുന്നെന്ന് users പറയുന്നു",
            notice: "ഓരോ തവണയും കൃത്യം 60 സെക്കൻഡ്.",
            think: "ഒന്നും അനങ്ങാത്ത ലൈനുകൾ ഒരു proxy അടയ്ക്കുന്നു.",
            act: "ഓരോ 25 സെക്കൻഡിലും heartbeat അയക്കുക. വേണമെങ്കിൽ proxy-യിലെ പരിധിയും കൂട്ടുക.",
          },
          {
            situation: "രണ്ടാമത്തെ server ചേർത്തപ്പോൾ പകുതി messages എത്തുന്നില്ല",
            notice: "ഒരു server ഉള്ളപ്പോൾ എല്ലാം ശരിയായിരുന്നു.",
            think: "ഓരോ server-നും സ്വന്തം ലൈനുകളേ അറിയൂ.",
            act: "ഇടയിൽ Redis publish, subscribe വെക്കുക. ആദ്യം സൂക്ഷിക്കുക, പിന്നെ publish.",
          },
          {
            situation: "ഓരോ release-ന് ശേഷവും server കുറച്ച് മിനിറ്റ് താങ്ങാനാവാത്ത ഭാരത്തിലാകുന്നു",
            notice: "Restart കഴിഞ്ഞ ഉടനെ CPU 100%.",
            think: "20,000 ലൈനുകളും ഒരേ സമയം മുറിഞ്ഞു, എല്ലാം ഒരേ സെക്കൻഡിൽ തിരിച്ചുവരുന്നു.",
            act: "Browser-ൽ jitter ഉള്ള backoff. Server-ൽ restart-ന് മുൻപ് ലൈനുകൾ ചെറിയ കൂട്ടങ്ങളായി അടയ്ക്കുക.",
          },
          {
            situation: "തുറന്ന tickets-ന്റെ live എണ്ണം വേണമെന്ന് product manager പറയുന്നു",
            notice: "ആരോ WebSocket എന്ന് പറഞ്ഞുകഴിഞ്ഞു.",
            think: "എണ്ണത്തിന് എത്ര പഴക്കം ആകാം? ഒരു മിനിറ്റ് കുഴപ്പമില്ല.",
            act: "30 സെക്കൻഡിൽ ഒരു request, tab കാണുന്ന സമയത്ത് മാത്രം. അഞ്ച് മിനിറ്റിൽ തീരും, പരിപാലിക്കാൻ ഒന്നുമില്ല.",
          },
        ],
        realWorldUse:
          "ChatGPT, Claude: മറുപടി HTTP വഴി ചെറിയ events-ന്റെ ഒഴുക്കായി വരും, എഴുതുന്നതിനൊപ്പം വായിക്കാം.\n\nSlack, Discord: WebSocket. Messages, typing അടയാളങ്ങൾ, ആരൊക്കെ online എന്നിവ ദിവസം മുഴുവൻ അങ്ങോട്ടുമിങ്ങോട്ടും പോകും.\n\nFigma: WebSocket. Mouse-ന്റെ ഓരോ നീക്കവും ഓരോ മാറ്റവും മറ്റെല്ലാവർക്കും പോകും.\n\nBuild-ന്റെയോ upload-ന്റെയോ progress bar: SSE, അല്ലെങ്കിൽ രണ്ട് സെക്കൻഡിൽ ഒരു ചെറിയ ചോദ്യം. രണ്ടും നല്ലത്.",
        edgeCases: [
          "അടച്ച laptop: ഒരു മണിക്കൂർ കഴിഞ്ഞ് user തുറക്കുന്നു. ലൈൻ മരിച്ചു, പക്ഷേ browser-ന് അറിയില്ലായിരിക്കാം. പരിഹാരം: heartbeats, tab വീണ്ടും കാണുമ്പോൾ അവസ്ഥ വീണ്ടും load ചെയ്യുക.",
          "മറന്ന timer: user tab അടച്ചു, പക്ഷേ server ആർക്കുമല്ലാതെ എഴുതിക്കൊണ്ടിരിക്കുന്നു. കുറച്ച് ദിവസം കഴിഞ്ഞാൽ മെമ്മറി നിറയും. പരിഹാരം: close event-ൽ വൃത്തിയാക്കുക, SSE-ക്കും WebSocket-നും.",
          "ഒരേ message രണ്ടുതവണ: ലൈൻ മുറിഞ്ഞശേഷം message 41 വീണ്ടും കിട്ടുന്നു. പരിഹാരം: ഓരോ message-നും id കൊടുക്കുക, നേരത്തെയുള്ള ids അവഗണിക്കുക.",
          "ഏഴ് tabs: HTTP/1.1-ൽ SSE ഉള്ള ഏഴാമത്തെ tab load ആകുകയേയില്ല. പരിഹാരം: HTTP/2 ഉപയോഗിക്കുക, അല്ലെങ്കിൽ tabs ഒരു ലൈൻ പങ്കിടട്ടെ.",
          "പതുക്കെയുള്ള വായനക്കാരൻ: signal മോശമായ ഫോണിന് ഒപ്പമെത്താൻ കഴിയില്ല, server അതിനായി megabytes ശേഖരിക്കുന്നു. പരിഹാരം: എത്ര കാത്തിരിക്കുന്നു എന്ന് (bufferedAmount) നോക്കി പഴയ updates വിടുക, അല്ലെങ്കിൽ ലൈൻ അടയ്ക്കുക.",
        ],
        seniorEdgeCases: [
          "WebSocket-ലെ login: browser-ൽ Authorization header ചേർക്കാൻ കഴിയില്ല. സാധാരണ session cookie, അല്ലെങ്കിൽ ഏതാനും സെക്കൻഡ് മാത്രം ഒരിക്കൽ മാത്രം ഉപയോഗിക്കാവുന്ന ticket. നീണ്ട കാലാവധിയുള്ള token address-ൽ വെക്കരുത്, addresses logs-ൽ എത്തും.",
          "മറ്റ് sites-ന് നിങ്ങളുടെ WebSocket തുറക്കാം: same-origin നിയമം അവരെ തടയില്ല, cookies കൂടെ പോകുകയും ചെയ്യാം. Upgrade സമയത്ത് Origin header പരിശോധിക്കുക.",
          "Login തീർന്നു, ലൈൻ ജീവിക്കുന്നു: 10:00-ന് user-നെ തടഞ്ഞു, പക്ഷേ 9:00-ന് തുറന്ന ലൈൻ ഇപ്പോഴും ഉണ്ട്. അവകാശങ്ങൾ ഇടയ്ക്കിടെ വീണ്ടും പരിശോധിക്കുക, തടഞ്ഞ user-ന്റെ എല്ലാ ലൈനുകളും അടയ്ക്കുക.",
          "ഭാരം തുല്യമല്ല: പുതിയ server-ന് പുതിയ ലൈനുകൾ മാത്രം കിട്ടും. പഴയവയുടെ കൈയിൽ ആയിരങ്ങൾ. Servers ചേർത്തശേഷം പഴയ ലൈനുകൾ പതുക്കെ കുറച്ച് അടയ്ക്കുക, അവ പരന്നുകൊള്ളും.",
          "പല servers-ലെ ക്രമം: രണ്ട് messages രണ്ട് servers-ൽ വേറെ ക്രമത്തിൽ എത്താം. നമ്പറുകൾ database കൊടുക്കട്ടെ, browser അതനുസരിച്ച് ക്രമപ്പെടുത്തട്ടെ.",
          "Serverless: ഏതാനും സെക്കൻഡ് മാത്രം ജീവിക്കുന്ന functions-ന് മണിക്കൂറുകളോളം ലൈൻ പിടിക്കാൻ കഴിയില്ല. ലൈനുകൾ പിടിച്ചുതരുന്ന ഒരു service, അല്ലെങ്കിൽ സ്വന്തമായി ഒരു ചെറിയ server ഉപയോഗിക്കുക.",
        ],
        fadedCode: {
          title: "ശരിയായി വിടപറയുക",
          prompt: "ഓരോ visitor-നും ഓരോ സെക്കൻഡിലും വില അയക്കുന്ന ഒരു timer കിട്ടുന്നു. എന്താണ് ഇല്ലാത്തത്?",
          codeBefore: `app.get("/prices", (request, reply) => {
  const res = reply.hijack().raw;
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  const timer = setInterval(() => res.write(priceEvent()), 1000);
`,
          codeAfter: `
});`,
          options: [
            {
              label: "  setTimeout(() => clearInterval(timer), 60_000);",
              isCorrect: false,
              feedback: "ഇപ്പോഴും അവിടെയുള്ള visitors-ന്റെ timer-ഉം ഇത് നിർത്തും.",
            },
            {
              label: "  res.end();",
              isCorrect: false,
              feedback: "ഇത് മറുപടി ഉടനെ അവസാനിപ്പിക്കും. Visitor-ന് ഒന്നും കിട്ടില്ല.",
            },
            {
              label: '  res.on("close", () => clearInterval(timer));',
              isCorrect: true,
              feedback:
                "Visitor പോകുമ്പോൾ timer നിൽക്കും. ഇതില്ലെങ്കിൽ ദിവസം മുഴുവൻ ജീവനില്ലാത്ത timers കൂടിക്കൊണ്ടിരിക്കും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു bell icon പുതിയ notifications ഒന്നോ രണ്ടോ സെക്കൻഡിൽ കാണിക്കണം.",
            choices: ["WebSocket", "SSE", "Long polling"],
            answer: "SSE",
            why: "Server-ന് മാത്രമാണ് പറയാനുള്ളത്. SSE സാധാരണ HTTP ആണ്, സ്വയം വീണ്ടും connect ചെയ്യും.",
          },
          {
            scenario: "അഞ്ച് പേർ ഒരേ സമയം ഒരേ board-ൽ വരയ്ക്കുന്നു.",
            choices: ["WebSocket", "SSE", "A request every 30 seconds"],
            answer: "WebSocket",
            why: "എല്ലാവരും സെക്കൻഡിൽ പല തവണ അയക്കുകയും സ്വീകരിക്കുകയും ചെയ്യുന്നു.",
          },
          {
            scenario: "ഒരു dashboard വിൽപ്പന കാണിക്കുന്നു. അഞ്ച് മിനിറ്റ് പഴക്കം കുഴപ്പമില്ല.",
            choices: ["WebSocket", "SSE", "Ask with a timer"],
            answer: "Ask with a timer",
            why: "മതിയാകുന്നതിൽ ഏറ്റവും ലളിതമായത് തിരഞ്ഞെടുക്കുക.",
          },
          {
            scenario: "60 സെക്കൻഡ് അനക്കമില്ലെങ്കിൽ ലൈൻ എപ്പോഴും മുറിയുന്നു.",
            choices: ["A heartbeat every 25 seconds", "A bigger server", "HTTP/3"],
            answer: "A heartbeat every 25 seconds",
            why: "ഒന്നും അനങ്ങാത്ത ലൈനുകൾ വഴിയിലെ ഒരു proxy അടയ്ക്കുന്നു.",
          },
          {
            scenario: "Asha server 1-ൽ, Ravi server 2-ൽ. Asha-യുടെ messages Ravi-ക്ക് കിട്ടുന്നില്ല.",
            choices: ["Ravi must reload", "Use publish and subscribe", "Use long polling"],
            answer: "Use publish and subscribe",
            why: "ഓരോ server-നും സ്വന്തം തുറന്ന ലൈനുകളേ അറിയൂ.",
          },
          {
            scenario: "Restart കഴിഞ്ഞ് 20,000 browsers ഒരേ സെക്കൻഡിൽ തിരിച്ചുവരുന്നു.",
            choices: ["More RAM", "A shorter waiting time", "Backoff with jitter"],
            answer: "Backoff with jitter",
            why: "Random കാത്തിരിപ്പ് സമയം visitors-നെ പരത്തിവിടും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Long polling, SSE, WebSocket താരതമ്യം ചെയ്യാമോ?",
            "WebSocket-ന് പകരം എപ്പോൾ SSE തിരഞ്ഞെടുക്കും?",
            "WebSocket connection എങ്ങനെ തുടങ്ങുന്നു?",
            "WebSockets പല servers-ലേക്ക് എങ്ങനെ വളർത്തും?",
            "Connection മുറിഞ്ഞാൽ എന്ത് സംഭവിക്കും? Messages നഷ്ടപ്പെടാതിരിക്കാൻ എന്ത് ചെയ്യും?",
            "WebSocket-ൽ login എങ്ങനെ പരിശോധിക്കും?",
          ],
          qa: [
            {
              question: "Polling, SSE, WebSocket എന്നിവയിൽ നിന്ന് എങ്ങനെ തിരഞ്ഞെടുക്കും?",
              sampleAnswer:
                "ആദ്യം ഡാറ്റ എത്ര പുതുമയുള്ളതാകണം എന്ന് ചോദിക്കും. 30 സെക്കൻഡ് മതിയെങ്കിൽ timer. അതിലും വേഗം വേണമെങ്കിൽ ആര് സംസാരിക്കുന്നു എന്ന് ചോദിക്കും. Server മാത്രം: SSE. രണ്ടുപേരും പതിവായി: WebSocket.\n\nയോജിക്കുമെങ്കിൽ എനിക്ക് ഇഷ്ടം SSE ആണ്, കാരണം സാധാരണ HTTP ആണ്, cookies പ്രവർത്തിക്കും, സ്വയം വീണ്ടും connect ചെയ്യും. WebSocket-ന് കൂടുതൽ കഴിയും, പക്ഷേ വീണ്ടും connect ചെയ്യൽ, heartbeats, നഷ്ടപ്പെട്ട messages എന്നിവ ഞാൻ ഉണ്ടാക്കണം.",
            },
            {
              question: "പല servers-ൽ ഒരു chat എങ്ങനെ നടത്തും?",
              sampleAnswer:
                "ഓരോ server-നും സ്വന്തം തുറന്ന ലൈനുകളേ അറിയൂ. അതുകൊണ്ട് message ആദ്യം database-ലേക്ക്, പിന്നെ ഒരു പൊതു channel-ലേക്ക്, ഉദാഹരണത്തിന് Redis publish, subscribe. ഓരോ server-ഉം കേട്ട് സ്വന്തം users-ന് കൈമാറും.\n\nChannel ഒന്നും ഓർക്കാത്തതുകൊണ്ട് database പ്രധാനമാണ്. തിരിച്ചുവരുന്ന browser അവസാനം കണ്ട message പറയും, ബാക്കി database-ൽ നിന്ന് കിട്ടും.",
            },
            {
              question: "Server restart ചെയ്തു, 20,000 users ഒരുമിച്ച് തിരിച്ചുവരുന്നു. എന്ത് ചെയ്യും?",
              sampleAnswer:
                "Browser-ൽ വീണ്ടും connect ചെയ്യുന്നതിന് മുൻപ് കാത്തിരിക്കും: ഓരോ ശ്രമത്തിന് ശേഷവും കൂടുതൽ, ഒപ്പം ഒരു random ഭാഗവും, അതുകൊണ്ട് എല്ലാവരും ഒരേ സെക്കൻഡിൽ വരില്ല.\n\nServer-ൽ restart-ന് മുൻപ് ലൈനുകൾ ചെറിയ കൂട്ടങ്ങളായി അടയ്ക്കും, സെക്കൻഡിൽ എത്ര പുതിയവ സ്വീകരിക്കാം എന്നതിന് പരിധി വെക്കും. നഷ്ടപ്പെട്ട messages load ചെയ്യുന്നതും ചെലവ് കുറഞ്ഞതാകണം.",
            },
            {
              question: "WebSocket എങ്ങനെ സുരക്ഷിതമാക്കും?",
              sampleAnswer:
                "അത് wss ആകണം, അതായത് TLS. Upgrade സമയത്ത് login പരിശോധിക്കും, session cookie വഴിയോ ഏതാനും സെക്കൻഡ് മാത്രമുള്ള ഒറ്റത്തവണ ticket വഴിയോ. Origin header-ഉം പരിശോധിക്കും, കാരണം user-ന്റെ cookies-ഓടെ ലൈൻ തുറക്കാൻ മറ്റ് sites ശ്രമിക്കാം.\n\nപിന്നെ തുടക്കത്തിൽ മാത്രമല്ല, ഓരോ message-നും അവകാശം പരിശോധിക്കും. Messages-ന്റെ വലുപ്പത്തിനും എണ്ണത്തിനും പരിധി വെക്കും.",
            },
          ],
        },
        quiz: {
          question:
            "ഒരു import-ന്റെ progress 0 മുതൽ 100% വരെ കാണിക്കുന്ന page ഉണ്ടാക്കുന്നു. ഏതാണ് ഏറ്റവും യോജിക്കുന്നത്?",
          options: [
            {
              label: "WebSocket, കാരണം ഇത് live ആണ്",
              isCorrect: false,
              feedback: "പ്രവർത്തിക്കും, പക്ഷേ വേണ്ടതിലും കൂടുതലാണ്. Browser-ന് ഇവിടെ ഒന്നും പറയാനില്ല.",
            },
            {
              label: "SSE, അല്ലെങ്കിൽ രണ്ട് സെക്കൻഡിൽ ഒരു ചെറിയ ചോദ്യം",
              isCorrect: true,
              feedback: "ശരി. Server-ന് മാത്രമാണ് പറയാനുള്ളത്, കുറച്ച് മിനിറ്റിൽ തീരുകയും ചെയ്യും.",
            },
            {
              label: "തീരുമ്പോൾ server browser-നെ വിളിക്കും",
              isCorrect: false,
              feedback: "Server-ന് തുടങ്ങാൻ കഴിയില്ല. ആദ്യം browser ലൈൻ തുറക്കണം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How news gets into an open page",
    goal: "See why the server cannot simply call the browser, compare three ways around it, and find out what changes with a second server.",
    durationSeconds: 54,
    steps: [
      {
        sceneId: "live-problem",
        label: "1 · The problem",
        badge: "Why does the page not know the news?",
        caption:
          "In HTTP, only the browser can start. The server has a new message, but it must wait until somebody asks.",
        mlCaption:
          "HTTP-യിൽ browser-ന് മാത്രമേ തുടങ്ങാൻ കഴിയൂ. Server-ന്റെ കൈയിൽ പുതിയ message ഉണ്ട്, പക്ഷേ ആരെങ്കിലും ചോദിക്കുന്നത് വരെ കാത്തിരിക്കണം.",
        durationMs: 10000,
      },
      {
        sceneId: "live-long-polling",
        label: "2 · Long polling",
        badge: "What if the server waits with its answer?",
        caption:
          "The browser asks. The server answers only when there is news. Then the browser asks again, with a completely new request.",
        mlCaption:
          "Browser ചോദിക്കുന്നു. വിവരം വരുമ്പോൾ മാത്രം server മറുപടി പറയുന്നു. പിന്നെ browser പുതിയൊരു request-ഓടെ വീണ്ടും ചോദിക്കുന്നു.",
        durationMs: 11000,
      },
      {
        sceneId: "live-sse",
        label: "3 · SSE",
        badge: "Can one answer go on and on?",
        caption:
          "Yes. The server keeps the reply open and writes each piece of news into it. This is how the words of an AI answer arrive.",
        mlCaption:
          "കഴിയും. Server മറുപടി തുറന്നുവെച്ച് ഓരോ വിവരവും അതിലേക്ക് എഴുതുന്നു. AI മറുപടിയിലെ വാക്കുകൾ വരുന്നത് ഇങ്ങനെയാണ്.",
        durationMs: 11000,
        predict: {
          prompt: "In a chat, both sides write all the time. Is SSE enough on its own?",
          options: [
            {
              label: "Yes, it goes both ways",
              isCorrect: false,
              feedback: "SSE goes only from the server to the browser. Press Next.",
            },
            {
              label: "No, the browser needs another way to send",
              isCorrect: true,
              feedback: "One open line for both directions is easier here.",
            },
          ],
        },
      },
      {
        sceneId: "live-websocket",
        label: "4 · WebSocket",
        badge: "What if both want to talk?",
        caption:
          "The browser asks to change the rules, and the server says 101. Now both can send small messages at any time on the same line.",
        mlCaption:
          "നിയമം മാറ്റാൻ browser ചോദിക്കുന്നു, server 101 പറയുന്നു. ഇനി ഒരേ ലൈനിൽ രണ്ടുപേർക്കും എപ്പോൾ വേണമെങ്കിലും ചെറിയ messages അയക്കാം.",
        durationMs: 12000,
        predict: {
          prompt:
            "Asha is connected to server 1, Ravi to server 2. Asha writes a message. Does Ravi get it?",
          options: [
            {
              label: "Yes, both use the same app",
              isCorrect: false,
              feedback: "Each server knows only its own open lines. Press Next.",
            },
            {
              label: "Only if the servers tell each other",
              isCorrect: true,
              feedback: "They need a common place for news.",
            },
          ],
        },
      },
      {
        sceneId: "live-two-servers",
        label: "5 · Two servers",
        badge: "How does it work with more servers?",
        caption:
          "Server 1 gives the message to Redis. Redis tells all servers, and server 2 passes it on to Ravi.",
        mlCaption:
          "Server 1 message Redis-ന് കൊടുക്കുന്നു. Redis എല്ലാ servers-നോടും പറയുന്നു, server 2 അത് Ravi-ക്ക് കൈമാറുന്നു.",
        durationMs: 10000,
      },
    ],
  },
};
