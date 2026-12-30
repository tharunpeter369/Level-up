import type { StudyCard } from "@skillforge/shared";

export const URL_ENTER_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "what-happens-when-you-type-a-url-and-press-enter-end-to-end",
  title: "What happens when you type a URL",
  category: "Type: The whole journey, from Enter to the picture",
  prerequisites: [
    { moduleNumber: 1, slug: "dns-resolution-step-by-step", label: "DNS resolution step by step" },
    {
      moduleNumber: 1,
      slug: "https-and-the-tls-handshake-certificates",
      label: "HTTPS, TLS handshake & certs",
    },
  ],
  oneLiner:
    "You press Enter. The browser reads the address, looks for the IP address (DNS), opens a connection (TCP), locks it (TLS), asks for the page (HTTP), and turns the text that comes back into a picture. This lesson puts all the earlier ones together.",
  analogy:
    "You tell your assistant: get me the menu of Shop restaurant.\n\nThe assistant reads your note and looks up the street address. Then a first short letter: are you there? Then the ID check and the locked box. Only now does the real order go out: the menu, please.\n\nWhat comes back is not a picture. It is a building plan: a heading here, a photo there, blue colour. Your assistant builds the page at your home. If photos are missing, the assistant orders them too.",
  whenToUse:
    "Use this journey as a map whenever a page is slow or does not load. Go through the steps and ask at each one: does it work, and how long does it take?\n\nIt is also one of the most popular interview questions, because it touches everything.",
  complexityOrCost:
    "In our test with example.com, the page text was there after 89 ms. 61 of them were gone before the first request was even sent.\n\nFor a server far away, these steps cost much more, because each one is a round trip.",
  commonTrap:
    "Learning the steps by heart, but not knowing how to look at them.\n\nOpen the Network tab in your browser, click on the first line and look at Timing. All steps of this lesson are there, with their times.",
  guide: {
    whatIsIt:
      "Between Enter and the finished page, there are two big parts. The first is getting the text: find the server, connect, ask, receive. The second is making a picture from the text. This happens on your own computer.\n\nMany programs take part. Your browser, your operating system, a DNS server, routers, perhaps a CDN, a proxy, your app and a database.\n\nThe clever thing is that each one knows only its own job. Your app does not know how the packets travel. The router does not know that it carries a page.",
    whyItMatters:
      "Because of this map, you can find problems. If the page does not load, you ask: is there an address? A connection? A valid certificate? An answer? What is its number? Each question takes one command.\n\nIt also shows where time is lost. People often start to improve the database, although the time is lost in five redirects or in a script that blocks the page.\n\nIn an interview, this question shows how you think. A good answer starts short and complete. Then you go deeper where the other person wants.",
    analogyTable: {
      columns: ["The assistant", "The browser", "Lesson"],
      rows: [
        ["Reads your note", "Splits the URL into parts", "This one"],
        ["Looks up the street", "DNS", "DNS resolution"],
        ["Are you there?", "TCP handshake", "TCP vs UDP"],
        ["ID check and locked box", "TLS handshake", "HTTPS and TLS"],
        ["The order and the reply", "HTTP request and response", "HTTP"],
        ["Branch in your city", "CDN", "Proxies and CDNs"],
        ["Builds the page from the plan", "Rendering", "This one"],
      ],
    },
    sections: [
      {
        heading: "The answer in one minute",
        body: "Say this first in an interview. It is complete and easy to follow. Then ask: where should I go deeper?",
        numbered: true,
        points: [
          "The browser reads the URL. If it still has a fresh copy of the page, it uses it.",
          "It needs an IP address. It asks its own memory, then the OS, then a DNS server.",
          "It opens a TCP connection to this address and does the TLS handshake for https.",
          "It sends GET with the path, some headers and the cookies.",
          "A CDN or proxy answers, or passes it on to the app, which may ask a database.",
          "The answer comes back: status 200 and HTML.",
          "The browser reads the HTML, loads CSS, scripts and pictures, and draws the page.",
        ],
      },
      {
        heading: "Step 1: read the address",
        body: "A URL has several parts, and each part is for somebody else. If you type only words, the browser sends them to a search engine instead.",
        table: {
          columns: [
            "Part of https://shop.com:443/products?color=red#reviews",
            "Name",
            "Who uses it",
          ],
          rows: [
            ["https", "Scheme", "The browser: use TLS"],
            ["shop.com", "Host", "DNS, to find the IP address"],
            [":443", "Port", "TCP: which program. You can leave it out, 443 is normal for https"],
            ["/products", "Path", "The server: which page"],
            ["?color=red", "Query", "The server: more details"],
            ["#reviews", "Fragment", "Only the browser. It is never sent to the server"],
          ],
        },
        points: [
          "If you type shop.com without https, the browser may try http first and gets a redirect. If the site has said use only https (HSTS), the browser changes it by itself, before anything is sent.",
        ],
      },
      {
        heading: "Steps 2 to 4: address, connection, encryption",
        body: "These are the three lessons before this one, one after the other. Each costs about one round trip, and nothing of the page has been sent yet.\n\nIn our test, the DNS answer came from close by. The rest went to a server close to us. This is why the numbers are small.",
        table: {
          columns: ["Step", "Our test with example.com", "With a server 200 ms away (example)"],
          rows: [
            ["DNS", "11 ms", "about 20 ms"],
            ["TCP handshake", "21 ms", "200 ms"],
            ["TLS handshake", "29 ms", "200 ms"],
            ["Wait for the first byte", "27 ms", "200 ms and the time of your app"],
            ["Download", "1 ms", "depends on the size"],
          ],
        },
        code: {
          language: "js",
          title: "timing.mjs: a stopwatch for each step",
          code: `import https from "node:https";

const url = process.argv[2] ?? "https://example.com";
const start = performance.now();
const since = () => Math.round(performance.now() - start) + " ms";

const request = https.get(url, (reply) => {
  console.log("first byte  ", since(), "status", reply.statusCode);
  reply.on("data", () => {}); // read it, or it never ends
  reply.on("end", () => console.log("all here    ", since()));
});
request.on("socket", (socket) => {
  socket.once("lookup", () => console.log("DNS done    ", since()));
  socket.once("connect", () => console.log("TCP done    ", since()));
  socket.once("secureConnect", () => console.log("TLS done    ", since()));
});
request.on("error", (error) => console.log("stopped at", since(), error.code));
// Our test: DNS 11, TCP 32, TLS 61, first byte 88, all here 89 ms`,
        },
      },
      {
        heading: "Step 5: the request on the server side",
        body: "The request arrives at the front door: a CDN or a reverse proxy. If the CDN has a copy, it answers at once, and your app never hears about it.\n\nIf not, the request goes on to one of your apps. It checks the cookie, asks the database, builds the HTML or JSON and sends it back.\n\nThe time from the start until the first byte of the answer is called TTFB. DNS, TCP and TLS are part of it. The Network tab also shows a bar for the waiting alone, from the request to the first byte. If only that bar is long, the problem is on the server side or on the road to it.",
        points: [
          "Status 301 or 308: the browser starts again with another address. Each redirect costs at least one round trip, and to a new host, also new DNS, TCP and TLS.",
          "Status 304: your copy is still good, no content is sent.",
          "Status 5xx: the front door or the app has a problem. Now look into the server logs.",
        ],
      },
      {
        heading: "Step 6: from text to picture",
        body: "HTML is only text. The browser turns it into a tree of elements, the DOM. CSS becomes a second tree. Both together tell what is visible and how it looks. Then the browser calculates where each box goes, and paints.\n\nTwo things can stop this. CSS: the browser waits for it, because otherwise you would see an ugly page for a moment. And a normal script in the head: the browser stops reading the HTML until the script is loaded and has run.",
        table: {
          columns: ["In your HTML", "What the browser does"],
          rows: [
            ['<link rel="stylesheet">', "Reads on, but does not paint before it is loaded"],
            ["<script src>", "Stops reading until it has run"],
            ["<script src defer>", "Reads on. The script runs at the end, in the right order"],
            [
              "<script src async>",
              "Reads on. The script runs as soon as it is there, in any order",
            ],
            [
              "<img>",
              "Reads on. The picture appears later. Give width and height, or the page jumps",
            ],
          ],
        },
        points: [
          "With React, one more step follows. The page is visible, but clicks work only after JavaScript is loaded and has connected itself to the page (hydration).",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Does the page not appear at all?",
        ifYes: "Go from the front to the back: DNS, connection, certificate, status code.",
        ifNo: "It appears, but slowly? Then look at the Timing tab first.",
      },
      {
        question: "Is the time until the first byte the biggest part?",
        ifYes: "Look at the server, at redirects and at the distance.",
        ifNo: "Then the browser is busy: large scripts, CSS, pictures.",
      },
      {
        question: "Is only the first visit slow?",
        ifYes: "Connections and downloads. A CDN and smaller files help.",
        ifNo: "Is every visit slow? Then check the caching headers and the app.",
      },
    ],
    howItWorks: [
      "Read the URL and look for a fresh copy.",
      "DNS: from the name to the IP address.",
      "TCP and TLS: a connection, then encryption.",
      "HTTP: the request goes out, and the CDN or your app answers.",
      "The browser builds the DOM and loads CSS, scripts and pictures.",
      "Layout and paint: the page is visible. Then JavaScript makes it react.",
    ],
    wordsToKnow: [
      { term: "URL", plain: "The full address of one thing on the web." },
      {
        term: "TTFB",
        plain: "Time to first byte: from the start until the first piece of the answer.",
      },
      { term: "Redirect", plain: "An answer that says: go to another address." },
      { term: "DOM", plain: "The tree of elements that the browser builds from HTML." },
      { term: "CSSOM", plain: "The same for the CSS rules." },
      {
        term: "Render-blocking",
        plain: "Something the browser must wait for before it can paint.",
      },
      { term: "Layout", plain: "Calculating size and place of each box." },
      { term: "Paint", plain: "Filling the pixels with colour." },
      { term: "Hydration", plain: "JavaScript connects itself to HTML that is already visible." },
      { term: "HSTS", plain: "A header that says: use only https for this site from now on." },
    ],
    realWork: [
      {
        situation: "A customer writes: your site does not work",
        notice: "For you, everything is fine.",
        think: "At which step does it stop for them?",
        act: "Ask for the exact message. DNS_PROBE… is step 2, refused or timed out is step 3, a certificate warning is step 4, 502 is step 5, a white page is step 6.",
      },
      {
        situation: "A white page after a release",
        notice: "Status 200, HTML is there, but nothing is visible.",
        think: "The network part worked. The problem is in the browser.",
        act: "Open the console. Mostly, a script has an error, or a file with an old name is no longer there.",
      },
      {
        situation: "The page needs 4 seconds, and the backend team says that they are fast",
        notice: "TTFB is 150 ms.",
        think: "Then the time is lost after the first byte.",
        act: "Look at the waterfall in the Network tab. Large scripts? Then load less, use defer, split the code by page.",
      },
      {
        situation: "Opening http://shop.com is much slower than https://www.shop.com",
        notice: "You see three lines with 301 before the page.",
        think: "http to https, then to www, then to /en. Each one is a trip.",
        act: "Send the user to the final address in one step, and switch on HSTS.",
      },
      {
        situation: "The pictures are the last thing that appears",
        notice: "The big picture at the top starts to load late.",
        think: "The browser finds it late, for example only after the CSS or JavaScript.",
        act: 'Put it as an img into the HTML, with fetchpriority="high". For fonts or an API on another host, use preconnect.',
      },
      {
        situation: "Two people argue: is it the frontend or the backend?",
        notice: "Everybody has an opinion, nobody has a number.",
        think: "The Timing tab shows both parts.",
        act: "Measure once and write down the times of each step. Then improve the largest one.",
      },
    ],
    realWorldUse:
      "Browser tools: the Network tab shows each step as a coloured bar. It is the fastest way to learn this topic.\n\nWikipedia: most readers get the page from a nearby copy. The servers with the database see only a small part of the traffic.\n\nNext.js, also in this app: the server builds the HTML, so you can read before JavaScript has arrived. Then hydration makes the buttons work.\n\nGoogle: it measures how fast the largest part of a page becomes visible, and uses it as one of many signals for search results.",
    edgeCases: [
      "Words, not an address: you type react hooks, and the browser searches. But localhost:3000 is an address. Fix: if in doubt, write http:// in front.",
      "The old page: you changed something, but the browser shows the copy. Fix: reload with the Shift key, and check Cache-Control on the server.",
      "No www: www.shop.com works, shop.com does not. These are two different names in DNS. Fix: create both and redirect one to the other.",
      "The part after # is missing on the server: it is never sent. Fix: if the server needs it, use ?query.",
      "Works here, not at the customer's office: a company proxy checks or blocks the traffic. Fix: ask for the certificate they see. If the issuer is their own company, you have found it.",
    ],
    seniorEdgeCases: [
      "The browser does not wait nicely: while you type, it may already ask DNS, open the connection, or even load the page in the background. Your numbers look better than those of a new visitor. Measure in a private window.",
      "Several addresses: DNS often gives IPv6 and IPv4. The browser tries IPv6 first and starts IPv4 a moment later if nothing comes. This is called Happy Eyeballs.",
      "HTTP/3 comes second: the first visit mostly uses HTTP/2. The answer then says that HTTP/3 is possible, or DNS says it. So the first test does not always show it.",
      "A service worker can stand in front of everything: it answers before DNS is even needed. Good for offline, but an old one can keep an old version of your page alive.",
      "Streaming: the server can send the top of the page before the rest is ready. The browser starts with it at once. TTFB is then small, although the full page needs longer.",
      "Average times hide the pain: look at the slowest 5% of the users, too. They often have a phone and a weak network, and for them each round trip counts three times.",
    ],
    codeExample: {
      language: "js",
      title: "where-does-it-stop.mjs: check the steps one after the other",
      code: `import { lookup } from "node:dns/promises";
import net from "node:net";
import tls from "node:tls";

const host = process.argv[2] ?? "example.com";

// waits for one event of a connection, or fails with its error
const ready = (socket, event) =>
  new Promise((resolve, reject) => {
    socket.once(event, resolve).once("error", reject);
    socket.setTimeout(5000, () => socket.destroy(new Error("no answer for 5 s")));
  });

const steps = {
  "DNS: is there an address?": async () => (await lookup(host)).address,
  "TCP: does somebody listen?": async () => {
    const socket = net.connect(443, host);
    await ready(socket, "connect");
    socket.destroy();
    return "connected";
  },
  "TLS: is the certificate fine?": async () => {
    const socket = tls.connect({ host, port: 443, servername: host });
    await ready(socket, "secureConnect");
    socket.destroy();
    return "trusted";
  },
  "HTTP: what does it answer?": async () => {
    const reply = await fetch("https://" + host, { signal: AbortSignal.timeout(5000) });
    return "status " + reply.status;
  },
};

for (const [question, check] of Object.entries(steps)) {
  try {
    console.log("ok  ", question, await check());
  } catch (error) {
    console.log("STOP", question, error.code ?? error.message);
    break; // the later steps cannot work either
  }
}`,
    },
    fadedCode: {
      title: "Let the page appear first",
      prompt:
        "A large script in the head keeps the page white. Both scripts must run in this order. Which line fits?",
      codeBefore: `<head>
  <link rel="stylesheet" href="/app.css" />
`,
      codeAfter: `
</head>`,
      options: [
        {
          label: '  <script defer src="/lib.js"></script><script defer src="/app.js"></script>',
          isCorrect: true,
          feedback: "The browser reads on and paints. Both scripts run at the end, in this order.",
        },
        {
          label: '  <script async src="/lib.js"></script><script async src="/app.js"></script>',
          isCorrect: false,
          feedback: "They do not block, but app.js could run before lib.js and fail.",
        },
        {
          label: '  <script src="/lib.js"></script><script src="/app.js"></script>',
          isCorrect: false,
          feedback: "This is the problem: the browser stops reading for each of them.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "The browser says: DNS_PROBE_FINISHED_NXDOMAIN.",
        choices: ["The certificate is old", "The name has no address", "The app has a bug"],
        answer: "The name has no address",
        why: "It stopped at step 2. Check the spelling and the DNS records.",
      },
      {
        scenario: "TTFB is 100 ms, but the page is visible only after 5 seconds.",
        choices: [
          "Look at the browser: scripts, CSS",
          "Add an index in the database",
          "Change the DNS provider",
        ],
        answer: "Look at the browser: scripts, CSS",
        why: "The server was fast. The time is lost after the first byte.",
      },
      {
        scenario: "Which part of the URL never reaches the server?",
        choices: ["The query", "The path", "The part after #"],
        answer: "The part after #",
        why: "Only the browser uses it, for example to jump to a heading.",
      },
      {
        scenario: "Before the page, the Network tab shows 301, 301, 302.",
        choices: ["Normal, no cost", "One direct redirect", "A bigger server"],
        answer: "One direct redirect",
        why: "Each jump costs at least one round trip, and to a new host even more.",
      },
      {
        scenario: "The page is visible, but for two seconds the buttons do nothing.",
        choices: ["The DNS is slow", "TLS failed", "JavaScript is not ready yet"],
        answer: "JavaScript is not ready yet",
        why: "The HTML came from the server. Hydration needs the scripts.",
      },
      {
        scenario: "The second visit is much faster. Why?",
        choices: [
          "Saved files and an open connection",
          "The server has learned your name",
          "The CPU is warm",
        ],
        answer: "Saved files and an open connection",
        why: "DNS, TCP, TLS and many downloads are skipped.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What happens when you type a URL and press Enter?",
        "Where can caching happen on this way?",
        "What is TTFB, and what does it tell you?",
        "What is the difference between defer and async?",
        "A page is slow. How do you find out why?",
        "How does the browser turn HTML and CSS into a picture?",
      ],
      qa: [
        {
          question: "What happens when you type a URL and press Enter?",
          sampleAnswer:
            "The browser reads the URL and checks its own copies. Then it finds the IP address with DNS, opens a TCP connection and does the TLS handshake. It sends a GET request with headers and cookies.\n\nA CDN or proxy answers, or passes it on to the app and the database. The HTML comes back. The browser builds the DOM, loads CSS, scripts and pictures, calculates the layout and paints. Where should I go deeper?",
        },
        {
          question: "Where can copies be used on this way?",
          sampleAnswer:
            "In many places. The browser keeps files and pages. The DNS answer is kept in the browser, in the OS and at the DNS server. The connection itself can be used again.\n\nA CDN keeps pages close to the user. On the server, there can be Redis, and the database keeps often-used data in memory. The best copy is the one closest to the user, because it saves the whole way behind it.",
        },
        {
          question: "A page is slow. How do you find the reason?",
          sampleAnswer:
            "I measure first. In the Network tab, I look at the first request: DNS, connection, TLS, waiting, download. If waiting is the biggest part, I look at the server and the distance.\n\nIf the first byte is fast, I look at what follows: files that block, very large scripts, pictures. I test in a private window and with a slow network, because my own computer is much faster than most phones.",
        },
        {
          question: "Explain how the browser draws the page.",
          sampleAnswer:
            "HTML becomes the DOM, CSS becomes the CSSOM. Together, they say which elements are visible and how they look. Then the browser calculates the place of each box, that is layout, and fills the pixels, that is paint.\n\nCSS blocks painting, and a normal script blocks reading the HTML. So I keep the CSS small and use defer for scripts.",
        },
      ],
    },
    quiz: {
      question:
        "You open https://shop.com for the first time. What must be finished before the browser can send GET /?",
      options: [
        {
          label: "Only DNS",
          isCorrect: false,
          feedback:
            "With DNS, it knows where to go. But there is no connection yet, and nothing is encrypted.",
        },
        {
          label: "DNS, TCP and TLS",
          isCorrect: true,
          feedback:
            "Right. This is why the first visit to a distant server is slow, even if the server is fast.",
        },
        {
          label: "DNS, TCP, TLS and the CSS",
          isCorrect: false,
          feedback: "The browser learns about the CSS only from the HTML, so after the GET.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Enter മുതൽ ചിത്രം വരെയുള്ള മുഴുവൻ യാത്ര",
        oneLiner:
          "നിങ്ങൾ Enter അമർത്തുന്നു. Browser address വായിക്കുന്നു, IP address കണ്ടെത്തുന്നു (DNS), connection തുറക്കുന്നു (TCP), അത് പൂട്ടുന്നു (TLS), page ചോദിക്കുന്നു (HTTP), തിരികെ കിട്ടിയ text ചിത്രമാക്കുന്നു. മുൻപത്തെ പാഠങ്ങളെല്ലാം ഇവിടെ ഒന്നിക്കുന്നു.",
        whatIsIt:
          "Enter-നും പൂർത്തിയായ page-നും ഇടയിൽ രണ്ട് വലിയ ഭാഗങ്ങളുണ്ട്. ഒന്ന് text കിട്ടുന്നത്: server കണ്ടെത്തുക, connect ചെയ്യുക, ചോദിക്കുക, സ്വീകരിക്കുക. രണ്ട് text-നെ ചിത്രമാക്കുന്നത്. അത് നിങ്ങളുടെ കമ്പ്യൂട്ടറിലാണ് നടക്കുന്നത്.\n\nപല പ്രോഗ്രാമുകൾ പങ്കെടുക്കുന്നു. Browser, operating system, DNS server, routers, ചിലപ്പോൾ CDN, proxy, നിങ്ങളുടെ ആപ്പ്, database.\n\nഓരോന്നിനും സ്വന്തം ജോലി മാത്രമേ അറിയൂ എന്നതാണ് ഇതിലെ ബുദ്ധി. Packets എങ്ങനെ പോകുന്നു എന്ന് ആപ്പിന് അറിയില്ല. താൻ കൊണ്ടുപോകുന്നത് ഒരു page ആണെന്ന് router-ന് അറിയില്ല.",
        whyItMatters:
          "ഈ map ഉള്ളതുകൊണ്ട് പ്രശ്നങ്ങൾ കണ്ടെത്താം. Page തുറക്കുന്നില്ലെങ്കിൽ ചോദിക്കുക: address ഉണ്ടോ? Connection? ശരിയായ certificate? മറുപടി? അതിന്റെ നമ്പർ? ഓരോ ചോദ്യത്തിനും ഒരു command മതി.\n\nസമയം എവിടെ പോകുന്നു എന്നും ഇത് കാണിക്കും. അഞ്ച് redirects-ലോ page തടയുന്ന script-ലോ സമയം പോകുമ്പോഴും ആളുകൾ പലപ്പോഴും database നന്നാക്കാൻ തുടങ്ങും.\n\nInterview-ൽ നിങ്ങൾ എങ്ങനെ ചിന്തിക്കുന്നു എന്ന് ഈ ചോദ്യം കാണിക്കും. നല്ല ഉത്തരം ചെറുതും പൂർണ്ണവുമായി തുടങ്ങും. പിന്നെ മറ്റേയാൾക്ക് വേണ്ടിടത്ത് ആഴത്തിലേക്ക്.",
        analogy:
          "നിങ്ങൾ സഹായിയോട് പറയുന്നു: Shop റെസ്റ്റോറന്റിന്റെ menu കൊണ്ടുവരൂ.\n\nസഹായി കുറിപ്പ് വായിച്ച് വിലാസം കണ്ടെത്തുന്നു. പിന്നെ ആദ്യത്തെ ചെറിയ കത്ത്: അവിടെയുണ്ടോ? പിന്നെ കാർഡ് പരിശോധനയും പൂട്ടിയ പെട്ടിയും. അതുകഴിഞ്ഞേ യഥാർത്ഥ ഓർഡർ പോകൂ: menu തരൂ.\n\nതിരികെ വരുന്നത് ചിത്രമല്ല. ഒരു plan ആണ്: ഇവിടെ തലക്കെട്ട്, അവിടെ photo, നിറം നീല. സഹായി നിങ്ങളുടെ വീട്ടിൽ വെച്ച് page പണിയുന്നു. Photos ഇല്ലെങ്കിൽ അതും വരുത്തും.",
        analogyTable: {
          columns: ["സഹായി", "Browser", "പാഠം"],
          rows: [
            ["കുറിപ്പ് വായിക്കുന്നു", "URL ഭാഗങ്ങളാക്കുന്നു", "ഇത്"],
            ["വിലാസം കണ്ടെത്തുന്നു", "DNS", "DNS resolution"],
            ["അവിടെയുണ്ടോ?", "TCP handshake", "TCP vs UDP"],
            ["കാർഡ് പരിശോധന, പൂട്ടിയ പെട്ടി", "TLS handshake", "HTTPS, TLS"],
            ["ഓർഡറും മറുപടിയും", "HTTP request, response", "HTTP"],
            ["നിങ്ങളുടെ നഗരത്തിലെ ശാഖ", "CDN", "Proxies, CDNs"],
            ["Plan നോക്കി page പണിയുന്നു", "Rendering", "ഇത്"],
          ],
        },
        sections: [
          {
            heading: "ഒരു മിനിറ്റിലുള്ള ഉത്തരം",
            body: "Interview-ൽ ആദ്യം ഇത് പറയുക. പൂർണ്ണമാണ്, പിന്തുടരാൻ എളുപ്പം. പിന്നെ ചോദിക്കുക: എവിടെ കൂടുതൽ ആഴത്തിൽ പറയണം?",
            numbered: true,
            points: [
              "Browser URL വായിക്കുന്നു. Page-ന്റെ പുതുമയുള്ള പകർപ്പ് ഉണ്ടെങ്കിൽ അത് ഉപയോഗിക്കുന്നു.",
              "IP address വേണം. സ്വന്തം ഓർമ്മ, പിന്നെ OS, പിന്നെ DNS server എന്ന ക്രമത്തിൽ ചോദിക്കുന്നു.",
              "ആ address-ലേക്ക് TCP connection തുറന്ന്, https-നായി TLS handshake ചെയ്യുന്നു.",
              "Path, കുറച്ച് headers, cookies എന്നിവയോടെ GET അയക്കുന്നു.",
              "CDN-ഓ proxy-യോ മറുപടി തരുന്നു, അല്ലെങ്കിൽ ആപ്പിലേക്ക് കൈമാറുന്നു, ആപ്പ് database-നോട് ചോദിച്ചേക്കാം.",
              "മറുപടി തിരികെ വരുന്നു: status 200-ഉം HTML-ഉം.",
              "Browser HTML വായിച്ച് CSS, scripts, ചിത്രങ്ങൾ load ചെയ്ത് page വരയ്ക്കുന്നു.",
            ],
          },
          {
            heading: "ഘട്ടം 1: address വായിക്കുക",
            body: "URL-ന് പല ഭാഗങ്ങളുണ്ട്, ഓരോന്നും ഓരോരുത്തർക്കുള്ളതാണ്. വെറും വാക്കുകൾ type ചെയ്താൽ browser അത് search engine-ലേക്ക് അയക്കും.",
            table: {
              columns: [
                "https://shop.com:443/products?color=red#reviews-ന്റെ ഭാഗം",
                "പേര്",
                "ആര് ഉപയോഗിക്കുന്നു",
              ],
              rows: [
                ["https", "Scheme", "Browser: TLS ഉപയോഗിക്കുക"],
                ["shop.com", "Host", "DNS, IP address കണ്ടെത്താൻ"],
                [":443", "Port", "TCP: ഏത് പ്രോഗ്രാം. വിട്ടുകളയാം, https-ന് 443 ആണ് പതിവ്"],
                ["/products", "Path", "Server: ഏത് page"],
                ["?color=red", "Query", "Server: കൂടുതൽ വിവരം"],
                ["#reviews", "Fragment", "Browser മാത്രം. Server-ലേക്ക് ഒരിക്കലും അയക്കില്ല"],
              ],
            },
            points: [
              "https ഇല്ലാതെ shop.com എന്ന് type ചെയ്താൽ browser ആദ്യം http ശ്രമിച്ച് redirect കിട്ടാം. https മാത്രം എന്ന് site മുൻപ് പറഞ്ഞിട്ടുണ്ടെങ്കിൽ (HSTS), എന്തെങ്കിലും അയക്കുന്നതിന് മുൻപ് browser സ്വയം മാറ്റും.",
            ],
          },
          {
            heading: "ഘട്ടം 2 മുതൽ 4 വരെ: address, connection, പൂട്ട്",
            body: "ഇതിന് മുൻപുള്ള മൂന്ന് പാഠങ്ങളാണിത്, ഒന്നിനുപുറകെ ഒന്നായി. ഓരോന്നിനും ഏകദേശം ഒരു round trip, page-ന്റെ ഒന്നും ഇതുവരെ അയച്ചിട്ടില്ല.\n\nഞങ്ങളുടെ ടെസ്റ്റിൽ DNS ഉത്തരം അടുത്തുനിന്നാണ് വന്നത്. ബാക്കി പോയതും അടുത്തുള്ള ഒരു server-ലേക്കാണ്. അതുകൊണ്ടാണ് സംഖ്യകൾ ചെറുത്.",
            code: {
              language: "js",
              title: "timing.mjs: a stopwatch for each step",
              code: `import https from "node:https";

const url = process.argv[2] ?? "https://example.com";
const start = performance.now();
const since = () => Math.round(performance.now() - start) + " ms";

const request = https.get(url, (reply) => {
  console.log("first byte  ", since(), "status", reply.statusCode);
  reply.on("data", () => {}); // read it, or it never ends
  reply.on("end", () => console.log("all here    ", since()));
});
request.on("socket", (socket) => {
  socket.once("lookup", () => console.log("DNS done    ", since()));
  socket.once("connect", () => console.log("TCP done    ", since()));
  socket.once("secureConnect", () => console.log("TLS done    ", since()));
});
request.on("error", (error) => console.log("stopped at", since(), error.code));
// Our test: DNS 11, TCP 32, TLS 61, first byte 88, all here 89 ms`,
            },
            table: {
              columns: ["ഘട്ടം", "example.com വെച്ച് ഞങ്ങളുടെ ടെസ്റ്റ്", "200 ms അകലെയുള്ള server (ഉദാഹരണം)"],
              rows: [
                ["DNS", "11 ms", "ഏകദേശം 20 ms"],
                ["TCP handshake", "21 ms", "200 ms"],
                ["TLS handshake", "29 ms", "200 ms"],
                ["ആദ്യ byte-നായുള്ള കാത്തിരിപ്പ്", "27 ms", "200 ms-ഉം നിങ്ങളുടെ ആപ്പിന്റെ സമയവും"],
                ["Download", "1 ms", "വലുപ്പം അനുസരിച്ച്"],
              ],
            },
          },
          {
            heading: "ഘട്ടം 5: server വശത്ത് request",
            body: "Request മുൻവാതിലിൽ എത്തുന്നു: ഒരു CDN അല്ലെങ്കിൽ reverse proxy. CDN-ന്റെ കൈയിൽ പകർപ്പുണ്ടെങ്കിൽ ഉടനെ മറുപടി തരും, ആപ്പ് അറിയുകയേയില്ല.\n\nഇല്ലെങ്കിൽ request നിങ്ങളുടെ ആപ്പുകളിൽ ഒന്നിലേക്ക് പോകും. അത് cookie പരിശോധിച്ച്, database-നോട് ചോദിച്ച്, HTML അല്ലെങ്കിൽ JSON ഉണ്ടാക്കി തിരികെ അയക്കും.\n\nതുടക്കം മുതൽ മറുപടിയുടെ ആദ്യ byte വരെയുള്ള സമയമാണ് TTFB. DNS, TCP, TLS എന്നിവ ഇതിൽ പെടും. Request മുതൽ ആദ്യ byte വരെയുള്ള കാത്തിരിപ്പ് മാത്രം Network tab-ൽ വേറൊരു bar ആയി കാണാം. ആ bar മാത്രം നീണ്ടതാണെങ്കിൽ പ്രശ്നം server വശത്തോ അങ്ങോട്ടുള്ള വഴിയിലോ ആണ്.",
            points: [
              "Status 301 അല്ലെങ്കിൽ 308: browser മറ്റൊരു address-ൽ വീണ്ടും തുടങ്ങുന്നു. ഓരോ redirect-നും കുറഞ്ഞത് ഒരു round trip, പുതിയ host ആണെങ്കിൽ പുതിയ DNS, TCP, TLS എന്നിവയും.",
              "Status 304: നിങ്ങളുടെ പകർപ്പ് ഇപ്പോഴും ശരി, ഉള്ളടക്കം അയക്കുന്നില്ല.",
              "Status 5xx: മുൻവാതിലിനോ ആപ്പിനോ പ്രശ്നമുണ്ട്. ഇപ്പോൾ server logs നോക്കുക.",
            ],
          },
          {
            heading: "ഘട്ടം 6: text-ൽ നിന്ന് ചിത്രത്തിലേക്ക്",
            body: "HTML വെറും text ആണ്. Browser അത് elements-ന്റെ ഒരു മരമാക്കും, അതാണ് DOM. CSS രണ്ടാമതൊരു മരമാകും. രണ്ടും ചേർന്ന് എന്ത് കാണണം, എങ്ങനെ കാണണം എന്ന് പറയും. പിന്നെ ഓരോ പെട്ടിയും എവിടെ വേണമെന്ന് കണക്കാക്കി വരയ്ക്കും.\n\nരണ്ട് കാര്യങ്ങൾ ഇത് തടയാം. CSS: ഒരു നിമിഷം വൃത്തികെട്ട page കാണാതിരിക്കാൻ browser അതിനായി കാത്തിരിക്കും. പിന്നെ head-ലെ സാധാരണ script: അത് load ചെയ്ത് ഓടിത്തീരുന്നത് വരെ browser HTML വായിക്കുന്നത് നിർത്തും.",
            table: {
              columns: ["HTML-ൽ", "Browser എന്ത് ചെയ്യുന്നു"],
              rows: [
                ['<link rel="stylesheet">', "തുടർന്ന് വായിക്കും, പക്ഷേ load ആകുന്നതിന് മുൻപ് വരയ്ക്കില്ല"],
                ["<script src>", "അത് ഓടിത്തീരുന്നത് വരെ വായന നിർത്തും"],
                ["<script src defer>", "തുടർന്ന് വായിക്കും. Script അവസാനം, ശരിയായ ക്രമത്തിൽ ഓടും"],
                ["<script src async>", "തുടർന്ന് വായിക്കും. Script എത്തുന്ന ഉടനെ ഓടും, ക്രമമില്ല"],
                [
                  "<img>",
                  "തുടർന്ന് വായിക്കും. ചിത്രം പിന്നീട് വരും. Width, height കൊടുക്കുക, ഇല്ലെങ്കിൽ page ചാടും",
                ],
              ],
            },
            points: [
              "React ആണെങ്കിൽ ഒരു ഘട്ടം കൂടി. Page കാണാം, പക്ഷേ JavaScript load ചെയ്ത് page-മായി ബന്ധിപ്പിച്ചശേഷമേ clicks പ്രവർത്തിക്കൂ (hydration).",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "Page വരുന്നതേയില്ലേ?",
            ifYes: "മുന്നിൽ നിന്ന് പിന്നിലേക്ക് നോക്കുക: DNS, connection, certificate, status code.",
            ifNo: "വരുന്നുണ്ട്, പക്ഷേ പതുക്കെയോ? എങ്കിൽ ആദ്യം Timing tab നോക്കുക.",
          },
          {
            question: "ആദ്യ byte വരെയുള്ള സമയമാണോ ഏറ്റവും വലിയ ഭാഗം?",
            ifYes: "Server, redirects, ദൂരം എന്നിവ നോക്കുക.",
            ifNo: "എങ്കിൽ browser ആണ് തിരക്കിൽ: വലിയ scripts, CSS, ചിത്രങ്ങൾ.",
          },
          {
            question: "ആദ്യ സന്ദർശനം മാത്രമാണോ പതുക്കെ?",
            ifYes: "Connections-ഉം downloads-ഉം. CDN-ഉം ചെറിയ ഫയലുകളും സഹായിക്കും.",
            ifNo: "എല്ലാ സന്ദർശനവും പതുക്കെയോ? എങ്കിൽ caching headers-ഉം ആപ്പും നോക്കുക.",
          },
        ],
        howItWorks: [
          "URL വായിച്ച് പുതുമയുള്ള പകർപ്പ് ഉണ്ടോ എന്ന് നോക്കുന്നു.",
          "DNS: പേരിൽ നിന്ന് IP address-ലേക്ക്.",
          "TCP, TLS: ആദ്യം connection, പിന്നെ പൂട്ട്.",
          "HTTP: request പോകുന്നു, CDN-ഓ ആപ്പോ മറുപടി തരുന്നു.",
          "Browser DOM പണിയുന്നു, CSS, scripts, ചിത്രങ്ങൾ load ചെയ്യുന്നു.",
          "Layout, paint: page കാണാം. പിന്നെ JavaScript അതിനെ പ്രതികരിക്കുന്നതാക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "URL", plain: "Web-ലെ ഒരു സാധനത്തിന്റെ പൂർണ്ണ address." },
          { term: "TTFB", plain: "Time to first byte: തുടക്കം മുതൽ മറുപടിയുടെ ആദ്യ കഷണം വരെയുള്ള സമയം." },
          { term: "Redirect", plain: "മറ്റൊരു address-ലേക്ക് പോകൂ എന്ന് പറയുന്ന മറുപടി." },
          { term: "DOM", plain: "HTML-ൽ നിന്ന് browser പണിയുന്ന elements-ന്റെ മരം." },
          { term: "CSSOM", plain: "CSS നിയമങ്ങൾക്കുള്ള അതേ മരം." },
          { term: "Render-blocking", plain: "വരയ്ക്കുന്നതിന് മുൻപ് browser കാത്തിരിക്കേണ്ട ഒന്ന്." },
          { term: "Layout", plain: "ഓരോ പെട്ടിയുടെയും വലുപ്പവും സ്ഥാനവും കണക്കാക്കുന്നത്." },
          { term: "Paint", plain: "Pixels-ൽ നിറം നിറയ്ക്കുന്നത്." },
          { term: "Hydration", plain: "നേരത്തെ കാണാവുന്ന HTML-മായി JavaScript സ്വയം ബന്ധിപ്പിക്കുന്നത്." },
          { term: "HSTS", plain: "ഇനി ഈ site-ന് https മാത്രം എന്ന് പറയുന്ന header." },
        ],
        whenToUse:
          "ഒരു page പതുക്കെയാകുമ്പോഴോ തുറക്കാതിരിക്കുമ്പോഴോ ഈ യാത്ര ഒരു map ആയി ഉപയോഗിക്കുക. ഓരോ ഘട്ടത്തിലും ചോദിക്കുക: ഇത് ശരിയാണോ, എത്ര സമയമെടുക്കുന്നു?\n\nഎല്ലാം സ്പർശിക്കുന്നതുകൊണ്ട് ഏറ്റവും പ്രചാരമുള്ള interview ചോദ്യങ്ങളിൽ ഒന്നുമാണിത്.",
        complexityOrCost:
          "example.com വെച്ചുള്ള ഞങ്ങളുടെ ടെസ്റ്റിൽ 89 ms-ൽ page-ന്റെ text കിട്ടി. അതിൽ 61 ms ആദ്യത്തെ request അയക്കുന്നതിന് മുൻപേ പോയി.\n\nദൂരെയുള്ള server ആണെങ്കിൽ ഈ ഘട്ടങ്ങൾക്ക് വളരെ കൂടുതൽ സമയം വേണം, കാരണം ഓരോന്നും ഒരു round trip ആണ്.",
        commonTrap:
          "ഘട്ടങ്ങൾ മനഃപാഠമാക്കും, പക്ഷേ അവ എങ്ങനെ കാണാമെന്ന് അറിയില്ല.\n\nBrowser-ലെ Network tab തുറക്കുക, ആദ്യത്തെ വരി അമർത്തി Timing നോക്കുക. ഈ പാഠത്തിലെ എല്ലാ ഘട്ടങ്ങളും സമയത്തോടെ അവിടെയുണ്ട്.",
        realWork: [
          {
            situation: "ഒരു customer എഴുതുന്നു: നിങ്ങളുടെ site പ്രവർത്തിക്കുന്നില്ല",
            notice: "നിങ്ങൾക്ക് എല്ലാം ശരിയാണ്.",
            think: "അവർക്ക് ഏത് ഘട്ടത്തിലാണ് നിൽക്കുന്നത്?",
            act: "കൃത്യമായ message ചോദിക്കുക. DNS_PROBE… ഘട്ടം 2, refused അല്ലെങ്കിൽ timed out ഘട്ടം 3, certificate മുന്നറിയിപ്പ് ഘട്ടം 4, 502 ഘട്ടം 5, വെളുത്ത page ഘട്ടം 6.",
          },
          {
            situation: "Release കഴിഞ്ഞ് വെളുത്ത page",
            notice: "Status 200, HTML ഉണ്ട്, പക്ഷേ ഒന്നും കാണാനില്ല.",
            think: "Network ഭാഗം ശരിയായിരുന്നു. പ്രശ്നം browser-ലാണ്.",
            act: "Console തുറക്കുക. മിക്കപ്പോഴും ഒരു script-ൽ error, അല്ലെങ്കിൽ പഴയ പേരുള്ള ഫയൽ ഇപ്പോൾ ഇല്ല.",
          },
          {
            situation: "Page-ന് 4 സെക്കൻഡ്, backend team പറയുന്നു തങ്ങൾ വേഗമാണെന്ന്",
            notice: "TTFB 150 ms ആണ്.",
            think: "എങ്കിൽ ആദ്യ byte-ന് ശേഷമാണ് സമയം പോകുന്നത്.",
            act: "Network tab-ലെ waterfall നോക്കുക. വലിയ scripts? എങ്കിൽ കുറച്ച് load ചെയ്യുക, defer ഉപയോഗിക്കുക, കോഡ് page തിരിച്ച് വിഭജിക്കുക.",
          },
          {
            situation: "https://www.shop.com-നേക്കാൾ വളരെ പതുക്കെയാണ് http://shop.com",
            notice: "Page-ന് മുൻപ് 301 ഉള്ള മൂന്ന് വരികൾ കാണാം.",
            think: "http-യിൽ നിന്ന് https-ലേക്ക്, പിന്നെ www-ലേക്ക്, പിന്നെ /en-ലേക്ക്. ഓരോന്നും ഒരു യാത്ര.",
            act: "ഒറ്റ ഘട്ടത്തിൽ അവസാന address-ലേക്ക് അയക്കുക, HSTS ഓണാക്കുക.",
          },
          {
            situation: "ചിത്രങ്ങളാണ് അവസാനം വരുന്നത്",
            notice: "മുകളിലെ വലിയ ചിത്രം വൈകിയാണ് load ചെയ്തുതുടങ്ങുന്നത്.",
            think: "Browser അത് വൈകിയാണ് കണ്ടെത്തുന്നത്, ഉദാഹരണത്തിന് CSS-നോ JavaScript-നോ ശേഷം.",
            act: 'അത് HTML-ൽ img ആയി fetchpriority="high"-ഓടെ വെക്കുക. മറ്റൊരു host-ലെ fonts-നോ API-ക്കോ preconnect ഉപയോഗിക്കുക.',
          },
          {
            situation: "രണ്ടുപേർ തർക്കിക്കുന്നു: frontend ആണോ backend ആണോ?",
            notice: "എല്ലാവർക്കും അഭിപ്രായമുണ്ട്, ആർക്കും സംഖ്യയില്ല.",
            think: "Timing tab രണ്ട് ഭാഗവും കാണിക്കും.",
            act: "ഒരിക്കൽ അളന്ന് ഓരോ ഘട്ടത്തിന്റെയും സമയം എഴുതുക. പിന്നെ ഏറ്റവും വലുത് നന്നാക്കുക.",
          },
        ],
        realWorldUse:
          "Browser tools: Network tab ഓരോ ഘട്ടവും നിറമുള്ള വരയായി കാണിക്കും. ഈ വിഷയം പഠിക്കാൻ ഏറ്റവും വേഗമുള്ള വഴി അതാണ്.\n\nWikipedia: മിക്ക വായനക്കാർക്കും page കിട്ടുന്നത് അടുത്തുള്ള ഒരു പകർപ്പിൽ നിന്നാണ്. Database ഉള്ള servers traffic-ന്റെ ചെറിയൊരു ഭാഗമേ കാണൂ.\n\nNext.js, ഈ ആപ്പിലും: server HTML ഉണ്ടാക്കുന്നു, അതുകൊണ്ട് JavaScript എത്തുന്നതിന് മുൻപേ വായിക്കാം. പിന്നെ hydration buttons പ്രവർത്തിപ്പിക്കും.\n\nGoogle: page-ന്റെ ഏറ്റവും വലിയ ഭാഗം എത്ര വേഗം കാണുന്നു എന്ന് അളക്കും, search ഫലങ്ങൾക്കുള്ള പല സൂചനകളിൽ ഒന്നായി അത് ഉപയോഗിക്കും.",
        edgeCases: [
          "വാക്കുകൾ, address അല്ല: react hooks എന്ന് type ചെയ്താൽ browser തിരയും. പക്ഷേ localhost:3000 ഒരു address ആണ്. പരിഹാരം: സംശയമുണ്ടെങ്കിൽ മുന്നിൽ http:// എഴുതുക.",
          "പഴയ page: നിങ്ങൾ മാറ്റം വരുത്തി, പക്ഷേ browser പകർപ്പ് കാണിക്കുന്നു. പരിഹാരം: Shift key-യോടെ reload ചെയ്യുക, server-ലെ Cache-Control നോക്കുക.",
          "www ഇല്ലാതെ: www.shop.com കിട്ടും, shop.com കിട്ടില്ല. DNS-ൽ ഇവ രണ്ട് വേറെ പേരുകളാണ്. പരിഹാരം: രണ്ടും ഉണ്ടാക്കി ഒന്നിനെ മറ്റേതിലേക്ക് redirect ചെയ്യുക.",
          "#-ന് ശേഷമുള്ള ഭാഗം server-ൽ ഇല്ല: അത് ഒരിക്കലും അയക്കില്ല. പരിഹാരം: server-ന് വേണമെങ്കിൽ ?query ഉപയോഗിക്കുക.",
          "ഇവിടെ കിട്ടും, customer-ന്റെ office-ൽ ഇല്ല: കമ്പനിയുടെ proxy traffic പരിശോധിക്കുകയോ തടയുകയോ ചെയ്യുന്നു. പരിഹാരം: അവർ കാണുന്ന certificate ചോദിക്കുക. അത് കൊടുത്തത് അവരുടെ സ്വന്തം കമ്പനിയാണെങ്കിൽ കാരണം കിട്ടി.",
        ],
        seniorEdgeCases: [
          "Browser കാത്തിരിക്കില്ല: നിങ്ങൾ type ചെയ്യുമ്പോൾ തന്നെ അത് DNS ചോദിക്കാം, connection തുറക്കാം, page പിന്നിൽ load ചെയ്യുക പോലും ചെയ്യാം. നിങ്ങളുടെ സംഖ്യകൾ പുതിയ visitor-ന്റേതിനേക്കാൾ നന്നായി തോന്നും. Private window-ൽ അളക്കുക.",
          "പല addresses: DNS പലപ്പോഴും IPv6-ഉം IPv4-ഉം തരും. Browser ആദ്യം IPv6 ശ്രമിക്കും, ഒന്നും വന്നില്ലെങ്കിൽ അല്പം കഴിഞ്ഞ് IPv4 തുടങ്ങും. ഇതിന് Happy Eyeballs എന്ന് പറയും.",
          "HTTP/3 രണ്ടാമത് വരും: ആദ്യ സന്ദർശനം മിക്കപ്പോഴും HTTP/2 ആണ്. HTTP/3 സാധ്യമാണെന്ന് മറുപടി പറയും, അല്ലെങ്കിൽ DNS പറയും. അതുകൊണ്ട് ആദ്യ ടെസ്റ്റിൽ അത് എപ്പോഴും കാണില്ല.",
          "Service worker എല്ലാത്തിനും മുന്നിൽ നിൽക്കാം: DNS വേണ്ടിവരുന്നതിന് മുൻപേ അത് മറുപടി തരും. Offline-ന് നല്ലത്, പക്ഷേ പഴയ ഒന്ന് page-ന്റെ പഴയ version നിലനിർത്തിയേക്കാം.",
          "Streaming: ബാക്കി തയ്യാറാകുന്നതിന് മുൻപ് server-ന് page-ന്റെ മുകൾഭാഗം അയക്കാം. Browser ഉടനെ അതിൽ തുടങ്ങും. അപ്പോൾ TTFB ചെറുതാണ്, മുഴുവൻ page-ന് കൂടുതൽ സമയം വേണമെങ്കിലും.",
          "ശരാശരി സമയം വേദന മറയ്ക്കും: ഏറ്റവും പതുക്കെയുള്ള 5% users-നെയും നോക്കുക. അവരുടെ കൈയിൽ പലപ്പോഴും ഫോണും മോശം network-ഉം ആണ്, ഓരോ round trip-ഉം അവർക്ക് മൂന്നിരട്ടിയാണ്.",
        ],
        fadedCode: {
          title: "ആദ്യം page വരട്ടെ",
          prompt:
            "Head-ലെ വലിയ script page വെളുത്തതാക്കി നിർത്തുന്നു. രണ്ട് scripts-ഉം ഈ ക്രമത്തിൽ ഓടണം. ഏത് വരി യോജിക്കും?",
          codeBefore: `<head>
  <link rel="stylesheet" href="/app.css" />
`,
          codeAfter: `
</head>`,
          options: [
            {
              label: '  <script defer src="/lib.js"></script><script defer src="/app.js"></script>',
              isCorrect: true,
              feedback: "Browser തുടർന്ന് വായിച്ച് വരയ്ക്കും. രണ്ട് scripts-ഉം അവസാനം, ഈ ക്രമത്തിൽ ഓടും.",
            },
            {
              label: '  <script async src="/lib.js"></script><script async src="/app.js"></script>',
              isCorrect: false,
              feedback: "തടയില്ല, പക്ഷേ lib.js-ന് മുൻപ് app.js ഓടി പരാജയപ്പെടാം.",
            },
            {
              label: '  <script src="/lib.js"></script><script src="/app.js"></script>',
              isCorrect: false,
              feedback: "ഇതാണ് പ്രശ്നം: ഓരോന്നിനും browser വായന നിർത്തും.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Browser പറയുന്നു: DNS_PROBE_FINISHED_NXDOMAIN.",
            choices: ["The certificate is old", "The name has no address", "The app has a bug"],
            answer: "The name has no address",
            why: "ഘട്ടം 2-ൽ നിന്നു. Spelling-ഉം DNS records-ഉം നോക്കുക.",
          },
          {
            scenario: "TTFB 100 ms, പക്ഷേ page കാണുന്നത് 5 സെക്കൻഡ് കഴിഞ്ഞ്.",
            choices: [
              "Look at the browser: scripts, CSS",
              "Add an index in the database",
              "Change the DNS provider",
            ],
            answer: "Look at the browser: scripts, CSS",
            why: "Server വേഗമായിരുന്നു. ആദ്യ byte-ന് ശേഷമാണ് സമയം പോകുന്നത്.",
          },
          {
            scenario: "URL-ന്റെ ഏത് ഭാഗമാണ് server-ൽ ഒരിക്കലും എത്താത്തത്?",
            choices: ["The query", "The path", "The part after #"],
            answer: "The part after #",
            why: "Browser മാത്രം ഉപയോഗിക്കുന്നു, ഉദാഹരണത്തിന് ഒരു തലക്കെട്ടിലേക്ക് ചാടാൻ.",
          },
          {
            scenario: "Page-ന് മുൻപ് Network tab 301, 301, 302 കാണിക്കുന്നു.",
            choices: ["Normal, no cost", "One direct redirect", "A bigger server"],
            answer: "One direct redirect",
            why: "ഓരോ ചാട്ടത്തിനും കുറഞ്ഞത് ഒരു round trip, പുതിയ host ആണെങ്കിൽ അതിലും കൂടുതൽ.",
          },
          {
            scenario: "Page കാണാം, പക്ഷേ രണ്ട് സെക്കൻഡ് buttons ഒന്നും ചെയ്യുന്നില്ല.",
            choices: ["The DNS is slow", "TLS failed", "JavaScript is not ready yet"],
            answer: "JavaScript is not ready yet",
            why: "HTML server-ൽ നിന്ന് വന്നു. Hydration-ന് scripts വേണം.",
          },
          {
            scenario: "രണ്ടാമത്തെ സന്ദർശനം വളരെ വേഗം. എന്തുകൊണ്ട്?",
            choices: [
              "Saved files and an open connection",
              "The server has learned your name",
              "The CPU is warm",
            ],
            answer: "Saved files and an open connection",
            why: "DNS, TCP, TLS, പല downloads എന്നിവ ഒഴിവായി.",
          },
        ],
        interview: {
          howItIsAsked: [
            "URL type ചെയ്ത് Enter അമർത്തുമ്പോൾ എന്ത് സംഭവിക്കുന്നു?",
            "ഈ വഴിയിൽ എവിടെയൊക്കെ caching നടക്കാം?",
            "TTFB എന്താണ്, അത് എന്ത് പറയുന്നു?",
            "defer-ഉം async-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "ഒരു page പതുക്കെയാണ്. കാരണം എങ്ങനെ കണ്ടെത്തും?",
            "Browser HTML-ഉം CSS-ഉം ചിത്രമാക്കുന്നത് എങ്ങനെ?",
          ],
          qa: [
            {
              question: "URL type ചെയ്ത് Enter അമർത്തുമ്പോൾ എന്ത് സംഭവിക്കുന്നു?",
              sampleAnswer:
                "Browser URL വായിച്ച് സ്വന്തം പകർപ്പുകൾ നോക്കും. പിന്നെ DNS വഴി IP address കണ്ടെത്തി, TCP connection തുറന്ന്, TLS handshake ചെയ്യും. Headers-ഉം cookies-ഉം ഉള്ള GET request അയക്കും.\n\nCDN-ഓ proxy-യോ മറുപടി തരും, അല്ലെങ്കിൽ ആപ്പിലേക്കും database-ലേക്കും കൈമാറും. HTML തിരികെ വരും. Browser DOM പണിത്, CSS, scripts, ചിത്രങ്ങൾ load ചെയ്ത്, layout കണക്കാക്കി വരയ്ക്കും. ഏത് ഭാഗം കൂടുതൽ വിശദീകരിക്കണം?",
            },
            {
              question: "ഈ വഴിയിൽ എവിടെയൊക്കെ പകർപ്പുകൾ ഉപയോഗിക്കാം?",
              sampleAnswer:
                "പല സ്ഥലത്തും. Browser ഫയലുകളും pages-ഉം സൂക്ഷിക്കും. DNS ഉത്തരം browser-ലും OS-ലും DNS server-ലും സൂക്ഷിക്കും. Connection തന്നെ വീണ്ടും ഉപയോഗിക്കാം.\n\nCDN pages user-ന് അടുത്ത് സൂക്ഷിക്കും. Server-ൽ Redis ഉണ്ടാകാം, പതിവായി വേണ്ട ഡാറ്റ database മെമ്മറിയിൽ വെക്കും. User-ന് ഏറ്റവും അടുത്തുള്ള പകർപ്പാണ് ഏറ്റവും നല്ലത്, പിന്നിലുള്ള വഴി മുഴുവൻ ലാഭിക്കാം.",
            },
            {
              question: "ഒരു page പതുക്കെയാണ്. കാരണം എങ്ങനെ കണ്ടെത്തും?",
              sampleAnswer:
                "ആദ്യം അളക്കും. Network tab-ൽ ആദ്യത്തെ request നോക്കും: DNS, connection, TLS, കാത്തിരിപ്പ്, download. കാത്തിരിപ്പാണ് വലുതെങ്കിൽ server-ഉം ദൂരവും നോക്കും.\n\nആദ്യ byte വേഗമാണെങ്കിൽ പിന്നെ വരുന്നത് നോക്കും: തടയുന്ന ഫയലുകൾ, വളരെ വലിയ scripts, ചിത്രങ്ങൾ. Private window-ലും പതുക്കെയുള്ള network-ലും test ചെയ്യും, എന്റെ കമ്പ്യൂട്ടർ മിക്ക ഫോണുകളേക്കാളും വളരെ വേഗമാണ്.",
            },
            {
              question: "Browser page വരയ്ക്കുന്നത് എങ്ങനെയെന്ന് വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "HTML DOM ആകും, CSS CSSOM ആകും. ഏതൊക്കെ elements കാണണം, എങ്ങനെ കാണണം എന്ന് രണ്ടും ചേർന്ന് പറയും. പിന്നെ ഓരോ പെട്ടിയുടെയും സ്ഥാനം കണക്കാക്കും, അതാണ് layout. Pixels നിറയ്ക്കും, അതാണ് paint.\n\nCSS വരയ്ക്കുന്നത് തടയും, സാധാരണ script HTML വായിക്കുന്നത് തടയും. അതുകൊണ്ട് CSS ചെറുതാക്കി വെക്കും, scripts-ന് defer ഉപയോഗിക്കും.",
            },
          ],
        },
        quiz: {
          question:
            "നിങ്ങൾ ആദ്യമായി https://shop.com തുറക്കുന്നു. Browser-ന് GET / അയക്കുന്നതിന് മുൻപ് എന്തൊക്കെ കഴിയണം?",
          options: [
            {
              label: "DNS മാത്രം",
              isCorrect: false,
              feedback: "DNS കൊണ്ട് എവിടെ പോകണമെന്ന് അറിയാം. പക്ഷേ connection-ഉം പൂട്ടും ആയിട്ടില്ല.",
            },
            {
              label: "DNS, TCP, TLS",
              isCorrect: true,
              feedback:
                "ശരി. അതുകൊണ്ടാണ് server വേഗമാണെങ്കിലും ദൂരെയുള്ള server-ലേക്കുള്ള ആദ്യ സന്ദർശനം പതുക്കെയാകുന്നത്.",
            },
            {
              label: "DNS, TCP, TLS, CSS",
              isCorrect: false,
              feedback: "CSS-നെക്കുറിച്ച് browser അറിയുന്നത് HTML-ൽ നിന്നാണ്, അതായത് GET-ന് ശേഷം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "From Enter to the finished page",
    goal: "Follow one page from the address to the picture, and see where the time goes.",
    durationSeconds: 58,
    steps: [
      {
        sceneId: "url-parts",
        label: "1 · Read the address",
        badge: "What do the parts of a URL mean?",
        caption:
          "The browser cuts the address into parts. The host is for DNS. The path and the details after the question mark are for the server.",
        mlCaption:
          "Browser address ഭാഗങ്ങളാക്കുന്നു. Host DNS-ന് വേണ്ടിയാണ്. Path-ഉം ചോദ്യചിഹ്നത്തിന് ശേഷമുള്ള വിവരങ്ങളും server-ന് വേണ്ടി.",
        durationMs: 10000,
      },
      {
        sceneId: "url-find-and-connect",
        label: "2 · Find and connect",
        badge: "What happens before the first request?",
        caption:
          "First DNS gives the address. Then TCP opens the connection. Then TLS checks the ID and locks the line.",
        mlCaption:
          "ആദ്യം DNS address തരുന്നു. പിന്നെ TCP connection തുറക്കുന്നു. പിന്നെ TLS കാർഡ് പരിശോധിച്ച് ലൈൻ പൂട്ടുന്നു.",
        durationMs: 10000,
      },
      {
        sceneId: "url-request",
        label: "3 · Ask for the page",
        badge: "Who answers?",
        caption:
          "Now the browser asks. If the CDN has a copy, it answers. If not, your app does the work, perhaps with the database.",
        mlCaption:
          "ഇപ്പോൾ browser ചോദിക്കുന്നു. CDN-ന്റെ കൈയിൽ പകർപ്പുണ്ടെങ്കിൽ അത് മറുപടി തരും. ഇല്ലെങ്കിൽ നിങ്ങളുടെ ആപ്പ്, ചിലപ്പോൾ database-ഉം ചേർന്ന്.",
        durationMs: 10000,
        predict: {
          prompt: "The HTML has arrived. Can the browser paint at once?",
          options: [
            {
              label: "Yes, HTML is enough",
              isCorrect: false,
              feedback: "It waits for the CSS, or you would see an ugly page first. Press Next.",
            },
            {
              label: "No, it first needs the CSS",
              isCorrect: true,
              feedback: "And a normal script in the head stops it too.",
            },
          ],
        },
      },
      {
        sceneId: "url-render",
        label: "4 · Make the picture",
        badge: "How does text become a picture?",
        caption:
          "HTML becomes the DOM, CSS becomes the CSSOM. Then the browser calculates the place of each box and paints it.",
        mlCaption:
          "HTML DOM ആകുന്നു, CSS CSSOM ആകുന്നു. പിന്നെ browser ഓരോ പെട്ടിയുടെയും സ്ഥാനം കണക്കാക്കി വരയ്ക്കുന്നു.",
        durationMs: 10000,
        predict: {
          prompt:
            "In our test, the text was there after 89 ms. How much of this passed before the request was sent?",
          options: [
            {
              label: "Almost nothing",
              isCorrect: false,
              feedback: "It was much more. Press Next to see each step.",
            },
            { label: "More than half", isCorrect: true, feedback: "61 ms for DNS, TCP and TLS." },
          ],
        },
      },
      {
        sceneId: "url-timeline",
        label: "5 · The times",
        badge: "Where does the time go?",
        caption:
          "DNS, TCP and TLS took 61 of 89 ms. With a server far away, each of these trips takes much longer.",
        mlCaption:
          "DNS, TCP, TLS എന്നിവ 89 ms-ൽ 61 എടുത്തു. ദൂരെയുള്ള server ആണെങ്കിൽ ഈ ഓരോ യാത്രയ്ക്കും വളരെ കൂടുതൽ സമയം വേണം.",
        durationMs: 9000,
      },
      {
        sceneId: "url-second-visit",
        label: "6 · The second visit",
        badge: "Why is it so much faster now?",
        caption:
          "The connection is still open, and most files were saved. The browser only asks for the HTML again.",
        mlCaption:
          "Connection ഇപ്പോഴും തുറന്നിരിക്കുന്നു, മിക്ക ഫയലുകളും സൂക്ഷിച്ചിട്ടുണ്ട്. Browser വീണ്ടും ചോദിക്കുന്നത് HTML മാത്രം.",
        durationMs: 9000,
      },
    ],
  },
};
