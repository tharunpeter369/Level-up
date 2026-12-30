import type { StudyCard } from "@skillforge/shared";

export const HTTP_VERSIONS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "http-1-1-vs-http-2-vs-http-3-status-codes-headers-caching-headers",
  title: "HTTP/1.1 vs 2 vs 3, status & cache",
  category: "Type: The language of browsers and servers",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
      label: "TCP vs UDP & 3-way handshake",
    },
    {
      moduleNumber: 1,
      slug: "https-and-the-tls-handshake-certificates",
      label: "HTTPS, TLS handshake & certs",
    },
  ],
  oneLiner:
    "HTTP is a simple talk: the browser sends a request, the server sends one reply. A three-digit number says how it went. Extra lines, called headers, say for example how long the reply may be kept. The versions 1.1, 2 and 3 carry the same talk in faster and faster ways.",
  analogy:
    "You send an order form to the restaurant. On it: what you want, and a few notes, for example your membership number.\n\nA reply form comes back. At the top is a number that says how it went. 200: here is your food. 404: we do not have this dish. 500: the kitchen has a problem.\n\nThere is also a note about keeping it: this menu is good for one day. So tomorrow morning you do not need to ask again. That note is the caching header.",
  whenToUse:
    "You use HTTP in every web app. Think about it carefully in three moments: when you choose the status code for an API, when you decide what may be kept and for how long, and when a page needs many files.",
  complexityOrCost:
    "Every request costs at least one round trip. A reply that is still fresh in the browser costs none.\n\nIn our test, asking again with an ETag cost 0 bytes of content instead of 4,514. The round trip was still needed.",
  commonTrap:
    "Reading no-cache as: do not keep it.\n\nIt means: you may keep it, but ask me every time before you use it. If nothing should be kept, the word is no-store.",
  guide: {
    whatIsIt:
      "HTTP is a set of rules for text messages between a client and a server. The client is mostly a browser, but it can also be a phone app or another server.\n\nA request has a method, such as GET or POST, a path, some headers and sometimes a body. A reply has a status code, headers and mostly a body.\n\nHTTP has no memory. Each request stands alone. If the server should know who you are, the browser must say it each time, for example with a cookie.\n\nIt lives in the browser, in fetch, in your Fastify or Express app, and in every proxy and CDN between them.",
    whyItMatters:
      "The status code is read by machines, not only by people. Browsers, CDNs, monitoring tools and other programs decide with it what to do next. If your API answers 200 with an error inside, all of them think that everything is fine.\n\nCaching is the cheapest way to make an app fast. The fastest request is the one that nobody sends.\n\nBut it is also a way to make a dangerous mistake. With one wrong header, a CDN can show the private page of one user to another.",
    analogyTable: {
      columns: ["With the order form", "In HTTP", "What it does"],
      rows: [
        ["Order form", "Request", "What the client wants"],
        ["Get, order, change, cancel", "GET, POST, PUT or PATCH, DELETE", "The kind of action"],
        ["Reply form", "Response", "What the server answers"],
        ["The number at the top", "Status code", "How it went"],
        ["Notes at the side", "Headers", "Extra information about the message"],
        ["Good for one day", "Cache-Control: max-age", "How long it may be used without asking"],
        ["The print number of the menu", "ETag", "Asking: do you have a newer one?"],
        ["Better vans for the same forms", "HTTP/2 and HTTP/3", "Same content, faster on the road"],
      ],
    },
    sections: [
      {
        heading: "Status codes: the first digit says where to look",
        body: "You do not have to learn sixty numbers. Learn the five groups, and about fifteen codes that you will really meet.",
        table: {
          columns: ["Group", "Means", "The ones you will use"],
          rows: [
            ["1xx", "Wait or switch", "101: we change to WebSocket"],
            ["2xx", "It worked", "200 OK · 201 created · 204 done, nothing to send"],
            [
              "3xx",
              "Look elsewhere",
              "301 and 308 moved for good · 302 and 307 only for now · 304 your copy is still good",
            ],
            [
              "4xx",
              "Something is wrong with the request",
              "400 cannot be read · 401 who are you? · 403 I know you, but no · 404 not here · 409 conflict · 422 values are wrong · 429 too many requests",
            ],
            [
              "5xx",
              "Something is wrong on the server side",
              "500 a bug · 502 bad answer from the app behind · 503 not available now · 504 the app behind took too long",
            ],
          ],
        },
        points: [
          "401 or 403? 401: I do not know who you are, please log in. 403: I know who you are, but you may not do this. Logging in again does not help.",
          "502, 503 and 504 mostly come from a proxy such as Nginx, not from your app. 502: the app is down or answers nonsense. 504: the app is alive but too slow.",
          "301 or 308? After a POST, a browser turns 301 and 302 into a GET and loses the body. With 307 and 308, method and body stay. For API addresses, use 308.",
        ],
      },
      {
        heading: "Headers: small notes with big effects",
        body: "A header is one line: a name, a colon, a value. There are hundreds of them. These are the ones that solve real problems.",
        table: {
          columns: ["Header", "Who sends it", "What it says"],
          rows: [
            ["Content-Type", "Both", "What kind of data the body is, for example application/json"],
            ["Authorization", "Client", "Here is my token"],
            ["Cookie and Set-Cookie", "Client, server", "Here is my card. Please keep this card"],
            ["Location", "Server", "Go to this address instead"],
            ["Cache-Control", "Mostly server", "Who may keep this, and how long"],
            ["ETag", "Server", "The version number of this content"],
            ["Vary", "Server", "The reply is different when this request header is different"],
            ["Retry-After", "Server", "Come back after this many seconds. Goes with 429 and 503"],
          ],
        },
      },
      {
        heading: "Caching headers: who may keep it, and how long?",
        body: "There are two places where copies are kept. One is the browser of one person. The other is shared by all, for example a CDN. This difference is the most important thing in this section.\n\nWhile a copy is fresh, the browser does not ask at all. After that, it can ask with the ETag: I have version a1b2, is there a newer one? If not, the server says 304 and sends no content.",
        table: {
          columns: ["What you send", "Cache-Control", "Why"],
          rows: [
            [
              "app.3f9a1c.js (name changes with the content)",
              "public, max-age=31536000, immutable",
              "It never changes. Keep it for a year",
            ],
            [
              "The HTML page",
              "no-cache",
              "Keep it, but always ask. So users get the new version at once",
            ],
            [
              "Public list of products",
              "public, max-age=60",
              "One minute old is fine, and it takes away most of the load",
            ],
            [
              "My profile, my orders",
              "private, no-cache",
              "Only in my own browser, never in a CDN",
            ],
            ["Bank account, health data", "no-store", "Do not keep it anywhere"],
          ],
        },
        code: {
          language: "js",
          title: "etag.mjs: the second visit costs 0 bytes of content",
          code: `import http from "node:http";
import { createHash } from "node:crypto";

const body = JSON.stringify({ products: Array(500).fill("coffee") });
const etag = '"' + createHash("sha1").update(body).digest("hex").slice(0, 8) + '"';

const server = http.createServer((req, res) => {
  res.setHeader("ETag", etag);
  res.setHeader("Cache-Control", "private, no-cache"); // keep a copy, but always ask first
  if (req.headers["if-none-match"] === etag) {
    res.writeHead(304).end(); // your copy is still good
    return;
  }
  res.end(body);
});

server.listen(4001, "127.0.0.1", async () => {
  const url = "http://127.0.0.1:4001/";
  const first = await fetch(url);
  console.log(first.status, (await first.text()).length, "bytes"); // 200 4514 bytes
  const again = await fetch(url, { headers: { "If-None-Match": first.headers.get("etag") } });
  console.log(again.status, (await again.text()).length, "bytes"); // 304 0 bytes
  server.close();
});`,
        },
        points: [
          "You cannot call back a copy that sits in the browser of a user. So give a long time only to files whose name changes when the content changes. Vite and Next.js do that for you.",
          "If you send no Cache-Control at all, browsers may guess. Always say what you want.",
        ],
      },
      {
        heading: "HTTP/1.1, HTTP/2 and HTTP/3",
        body: "Methods, status codes and headers are the same in all three. Only the transport is different. Each version removes one queue.\n\nHTTP/1.1 has one request at a time per connection. If a big file is first, the others wait. So browsers open up to six connections to one site.\n\nHTTP/2 cuts all replies into pieces and mixes them on one connection. But below it is TCP, and TCP keeps one strict order. If one packet is lost, all replies wait.\n\nHTTP/3 leaves TCP and uses QUIC, which runs over UDP. Each reply has its own order. If a packet of one is lost, only that one waits.",
        table: {
          columns: ["Compare", "HTTP/1.1", "HTTP/2", "HTTP/3"],
          rows: [
            ["Runs on", "TCP", "TCP", "QUIC over UDP"],
            ["At the same time on one connection", "1", "Many", "Many"],
            ["One lost packet stops", "That connection", "All replies on it", "Only one reply"],
            ["Round trips before the first request (with TLS 1.3)", "2", "2", "1"],
            [
              "User changes from wifi to mobile data",
              "New connection",
              "New connection",
              "Can go on",
            ],
          ],
        },
        points: [
          "You mostly do not write code for this. Switch it on in the CDN, in Nginx or at your host. Browser and server agree on the best version by themselves.",
          "Between your proxy and your app, HTTP/1.1 with open connections is normal and fine. The way is short.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Is this reply the same for every user?",
        ifYes: "A CDN may keep it: public, with a time that fits.",
        ifNo: "private or no-store. Check this twice.",
      },
      {
        question: "Does the file name change when the content changes?",
        ifYes: "Keep it for a year.",
        ifNo: "Keep it for a short time, or use no-cache with an ETag.",
      },
      {
        question: "Could the client succeed by sending the same request again later?",
        ifYes: "Use 503 or 429, and add Retry-After.",
        ifNo: "Use the 4xx code that explains what is wrong, so that nobody tries again for nothing.",
      },
    ],
    howItWorks: [
      "The browser looks at its own saved copies. Is one still fresh? Then no request is sent.",
      "If not, it sends the request: method, path, headers and maybe a body.",
      "A CDN on the way may answer from its own copy.",
      "If not, your app does the work and chooses status code and headers.",
      "The reply comes back. Cache-Control decides who keeps it.",
      "The browser reads the status code and uses the body, follows a redirect, or shows an error.",
    ],
    wordsToKnow: [
      { term: "Request", plain: "The message from the client: I want this." },
      { term: "Response", plain: "The answer of the server." },
      {
        term: "Method",
        plain: "The kind of action: GET reads, POST creates, PUT and PATCH change, DELETE removes.",
      },
      { term: "Status code", plain: "Three digits that say how it went." },
      { term: "Header", plain: "One line with extra information about the message." },
      { term: "Body", plain: "The content itself, for example HTML or JSON." },
      {
        term: "Cache-Control",
        plain: "The header that says who may keep the reply and for how long.",
      },
      { term: "ETag", plain: "A short mark for one version of the content." },
      { term: "304", plain: "Not modified: your copy is still good, I send no content." },
      { term: "Multiplexing", plain: "Several replies share one connection at the same time." },
    ],
    realWork: [
      {
        situation: "After a new release, some users see a broken page",
        notice: "It works for you and after a hard reload.",
        think: "They have old HTML that asks for script files which no longer exist.",
        act: "Send the HTML with no-cache and the files with hashed names for a year. Keep the files of the last release on the server for some days.",
      },
      {
        situation: "A user sees the name of another user at the top of the page",
        notice: "It happens now and then, and only behind the CDN.",
        think: "A personal page was saved in a shared place.",
        act: "Switch off the CDN copy for this path at once and clear it. Then send private or no-store for everything that depends on the login.",
      },
      {
        situation: "Your monitoring is green, but customers complain",
        notice: "The API answers 200 with { error: ... } inside.",
        think: "Every tool believes the number, not the text.",
        act: "Send real codes: 400, 401, 404, 409, 500. Then alerts, retries and graphs work without extra code.",
      },
      {
        situation: "Nginx shows 504 for one report",
        notice: "Exactly after 60 seconds, each time.",
        think: "The proxy waited and gave up. The app may still be working on it.",
        act: "Do not only raise the limit. Start the report as a background job, answer 202 at once, and let the page ask for the result.",
      },
      {
        situation: "Another service blocks you with 429",
        notice: "It gets worse, because your code tries again at once.",
        think: "It is telling me to slow down.",
        act: "Read Retry-After and wait. Without it, wait longer after each try, with a bit of chance in it. Save answers that you need often.",
      },
      {
        situation: "Your home page loads 80 small files and is slow on mobile",
        notice: "In the browser tools, you see a staircase: six at a time.",
        think: "Is this still HTTP/1.1?",
        act: "Look at the Protocol column in the Network tab. Switch on HTTP/2 and HTTP/3 at the CDN. Then load less: only what this page needs.",
      },
    ],
    realWorldUse:
      "Next.js: files under /_next/static have a hash in the name and are kept for a year. A new release means new names.\n\nGitHub API: each answer has an ETag. If you ask with it and nothing has changed, you get 304, and it does not count against your main limit.\n\nStripe API: clear codes, such as 402 for a refused card and 429 for too many requests, so that other programs can react.\n\nYouTube and Google: they use HTTP/3, which helps most on phones with a weak signal.",
    edgeCases: [
      "Different versions for one address: the server sends German or English, depending on Accept-Language. The CDN keeps the first one for everybody. Fix: add Vary: Accept-Language, or better, use separate addresses.",
      "A permanent mistake: you send 301 to the wrong address. Browsers can remember it for a very long time. Fix: use 302 or 307 until you are sure.",
      "GET that changes something: a link /delete?id=5 is opened by a preview robot, and the data is gone. Fix: GET must only read. Changes need POST, PUT, PATCH or DELETE.",
      "Pay twice: the reply to a POST is lost, so the app sends it again. Fix: send an extra key with the request, a different one for each order. If the server has seen it before, it gives the same answer and does not pay again.",
      "Missing Content-Type: the server gets JSON but does not know it, and the body is empty in your code. Fix: send Content-Type: application/json with every JSON body.",
    ],
    seniorEdgeCases: [
      'Weak and strong ETags: W/"a1b2" means the same in meaning, but maybe not in each byte. Nginx makes an ETag weak when it compresses the reply. For downloads in parts, you need a strong one.',
      "stale-while-revalidate: with max-age=60, stale-while-revalidate=300, the user gets the old copy at once, and the new one is loaded behind the scenes. Very good for lists that may be a little old.",
      "s-maxage: this time is only for shared places such as a CDN. So you can write: browser one minute, CDN one hour. And you can clear the CDN, but not the browsers.",
      "Moving between networks: a QUIC connection has its own number, so it can go on when the phone changes from wifi to mobile data and gets a new IP address. It does not help if a different server suddenly gets the packets and does not know the connection.",
      "UDP is blocked: some company networks do not let QUIC through. Browsers then use HTTP/2 without a word. So never switch HTTP/2 off.",
      "Nginx settings change: since version 1.25.1, the old form listen 443 ssl http2 is out of date. Write http2 on; as its own line.",
    ],
    codeExample: {
      language: "js",
      title: "replies.mjs: choose the code and the caching for each case",
      code: `import http from "node:http";

const products = new Map([["7", { id: "7", name: "Coffee" }]]);

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  const [, kind, id] = req.url.split("/");
  const user = req.headers.authorization; // only an example, not a real login

  if (kind === "products" && req.method === "GET") {
    const product = products.get(id);
    if (!product) return send(res, 404, { error: "no such product" });
    // the same for everybody: a CDN may keep it for one minute
    return send(res, 200, product, { "Cache-Control": "public, max-age=60" });
  }
  if (kind === "orders") {
    if (!user) return send(res, 401, { error: "please log in" });
    if (user !== "asha") return send(res, 403, { error: "not your orders" });
    // personal: only the browser of this user may keep it
    return send(res, 200, [{ id: 1 }], { "Cache-Control": "private, no-cache" });
  }
  send(res, 404, { error: "unknown address" }, { "Cache-Control": "no-store" });
});

server.listen(4001, "127.0.0.1", async () => {
  const get = (path, headers) => fetch("http://127.0.0.1:4001" + path, { headers });
  console.log((await get("/products/7")).status); // 200
  console.log((await get("/products/99")).status); // 404
  console.log((await get("/orders")).status); // 401
  console.log((await get("/orders", { authorization: "ravi" })).status); // 403
  server.close();
});`,
    },
    fadedCode: {
      title: "The profile page behind a CDN",
      prompt:
        "This page shows the name and orders of the logged-in user. A CDN is in front. Which line is right?",
      codeBefore: `app.get("/profile", async (request, reply) => {
  const user = await loadUser(request);
`,
      codeAfter: `
  return { name: user.name, orders: user.orders };
});`,
      options: [
        {
          label: '  reply.header("Cache-Control", "public, max-age=300");',
          isCorrect: false,
          feedback:
            "Now the CDN keeps the page of the first user and shows it to everybody for five minutes.",
        },
        {
          label: '  reply.header("Cache-Control", "private, no-cache");',
          isCorrect: true,
          feedback: "Only the user's own browser may keep it, and it asks before using it.",
        },
        {
          label: '  reply.header("Cache-Control", "s-maxage=300");',
          isCorrect: false,
          feedback:
            "s-maxage is meant for shared places, and that is exactly where this page must not be.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "A logged-in user opens the admin page, but is not an admin.",
        choices: ["401", "403", "500"],
        answer: "403",
        why: "The server knows who it is. Logging in again would not help.",
      },
      {
        scenario: "You want: keep a copy, but ask each time if it is still good.",
        choices: ["no-cache", "no-store", "max-age=60"],
        answer: "no-cache",
        why: "no-store would keep nothing at all.",
      },
      {
        scenario: "Nginx says 502 right after your release.",
        choices: [
          "The user has no internet",
          "The browser copy is old",
          "The app behind Nginx is not answering",
        ],
        answer: "The app behind Nginx is not answering",
        why: "Check if the app has started and listens on the right port.",
      },
      {
        scenario: "A POST to /v1/orders should go to /v2/orders, with its body.",
        choices: ["301", "308", "304"],
        answer: "308",
        why: "With 301, browsers turn the POST into a GET and lose the body.",
      },
      {
        scenario:
          "A page loads 60 small files. One packet is lost, and all of them stop for a moment.",
        choices: ["HTTP/3", "WebSocket", "HTTP/2 over TCP"],
        answer: "HTTP/2 over TCP",
        why: "TCP keeps one order for everything on this connection. HTTP/3 does not have this problem.",
      },
      {
        scenario: "The file logo.8c1f2a.png gets a new name whenever the picture changes.",
        choices: ["Keep it for a year", "no-store", "Ask each time"],
        answer: "Keep it for a year",
        why: "The old name will never have new content, so the copy cannot become wrong.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between HTTP/1.1, HTTP/2 and HTTP/3?",
        "What is the difference between 401 and 403?",
        "What do 502, 503 and 504 mean?",
        "Explain no-cache and no-store.",
        "How do ETag and 304 work together?",
        "How would you cache a React app so that releases are visible at once?",
      ],
      qa: [
        {
          question: "Compare HTTP/1.1, 2 and 3.",
          sampleAnswer:
            "The meaning is the same: methods, codes and headers. The transport changes. In 1.1, each connection handles one request at a time, so browsers open several. In 2, many replies share one TCP connection, but one lost packet stops all of them.\n\nHTTP/3 runs on QUIC over UDP. A lost packet stops only its own reply, and TLS is part of the first handshake, so it needs one round trip less. This helps most on mobile networks.",
        },
        {
          question: "How do you cache the files of a web app?",
          sampleAnswer:
            "Files with a hash in the name get one year and immutable, because a new version gets a new name. The HTML gets no-cache, so the browser always asks and finds the new names right after a release.\n\nAPI replies depend on the content. Public lists can stay in the CDN for a short time. Anything personal is private or no-store.",
        },
        {
          question: "What happens with ETag and 304?",
          sampleAnswer:
            "The server sends the content together with a mark for this version, the ETag. The browser keeps both. Next time, it sends the mark back in If-None-Match.\n\nIf nothing has changed, the server answers 304 without content, and the browser uses its copy. We save the download, but not the round trip. With max-age, we save both, but the copy may be a little old.",
        },
        {
          question: "Users get 504 errors. What do you do?",
          sampleAnswer:
            "504 means that a proxy waited for my app and gave up. So the app is reachable, but too slow. I look at which address is affected and what it waits for: often a slow database query or another service.\n\nI fix the slow part first. If the work really needs minutes, I move it to a background job and answer at once. Only raising the limit would hide the problem.",
        },
      ],
    },
    quiz: {
      question:
        "A reply has Cache-Control: max-age=60. The user opens the page again after 20 seconds. What happens?",
      options: [
        {
          label: "The browser asks the server and gets 304",
          isCorrect: false,
          feedback:
            "This happens when the copy is no longer fresh, or with no-cache. After 20 seconds, it is still fresh.",
        },
        {
          label: "The browser uses its copy and sends no request",
          isCorrect: true,
          feedback: "Right. For 60 seconds, it does not ask at all. That is the fastest way.",
        },
        {
          label: "The browser loads everything again",
          isCorrect: false,
          feedback: "Only with no-store, or if the user forces a full reload.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Browsers-ഉം servers-ഉം സംസാരിക്കുന്ന ഭാഷ",
        oneLiner:
          "HTTP ഒരു ലളിതമായ സംഭാഷണമാണ്: browser ഒരു request അയക്കും, server ഒരു മറുപടി തരും. എങ്ങനെ പോയെന്ന് മൂന്നക്ക നമ്പർ പറയും. Headers എന്ന അധിക വരികൾ, ഉദാഹരണത്തിന് മറുപടി എത്രനേരം സൂക്ഷിക്കാം എന്ന് പറയും. 1.1, 2, 3 എന്നീ versions ഒരേ സംഭാഷണം കൂടുതൽ വേഗത്തിൽ എത്തിക്കുന്നു.",
        whatIsIt:
          "Client-ഉം server-ഉം തമ്മിലുള്ള messages-ന്റെ നിയമങ്ങളാണ് HTTP. Client മിക്കപ്പോഴും browser ആണ്, പക്ഷേ ഒരു phone app-ഓ മറ്റൊരു server-ഓ ആകാം.\n\nRequest-ൽ GET, POST പോലുള്ള method, path, കുറച്ച് headers, ചിലപ്പോൾ body എന്നിവയുണ്ട്. മറുപടിയിൽ status code, headers, മിക്കപ്പോഴും body.\n\nHTTP-ക്ക് ഓർമ്മയില്ല. ഓരോ request-ഉം ഒറ്റയ്ക്കാണ്. നിങ്ങൾ ആരെന്ന് server അറിയണമെങ്കിൽ browser അത് ഓരോ തവണയും പറയണം, ഉദാഹരണത്തിന് cookie വഴി.\n\nBrowser-ലും fetch-ലും നിങ്ങളുടെ Fastify, Express ആപ്പിലും ഇടയിലുള്ള എല്ലാ proxy-യിലും CDN-ലും ഇത് ജീവിക്കുന്നു.",
        whyItMatters:
          "Status code വായിക്കുന്നത് മനുഷ്യർ മാത്രമല്ല, machines-ഉം ആണ്. Browsers, CDNs, monitoring tools എന്നിവ അടുത്തത് എന്ത് ചെയ്യണമെന്ന് തീരുമാനിക്കുന്നത് അതുവെച്ചാണ്. ഉള്ളിൽ error വെച്ച് API 200 എന്ന് പറഞ്ഞാൽ എല്ലാം ശരിയാണെന്ന് അവ കരുതും.\n\nആപ്പ് വേഗത്തിലാക്കാനുള്ള ഏറ്റവും ചെലവ് കുറഞ്ഞ വഴിയാണ് caching. ആരും അയക്കാത്ത request ആണ് ഏറ്റവും വേഗം.\n\nപക്ഷേ അപകടകരമായ തെറ്റും ഇവിടെ പറ്റാം. ഒരൊറ്റ തെറ്റായ header മതി, ഒരു user-ന്റെ സ്വകാര്യ page CDN മറ്റൊരാൾക്ക് കാണിക്കും.",
        analogy:
          "നിങ്ങൾ റെസ്റ്റോറന്റിലേക്ക് ഒരു order form അയക്കുന്നു. അതിൽ എന്ത് വേണമെന്നും ചില കുറിപ്പുകളും, ഉദാഹരണത്തിന് നിങ്ങളുടെ അംഗത്വ നമ്പർ.\n\nഒരു മറുപടി form തിരികെ വരും. മുകളിലെ നമ്പർ എങ്ങനെ പോയെന്ന് പറയും. 200: ഇതാ ഭക്ഷണം. 404: ഈ വിഭവം ഇവിടെ ഇല്ല. 500: അടുക്കളയിൽ പ്രശ്നമുണ്ട്.\n\nസൂക്ഷിക്കുന്നതിനെക്കുറിച്ചും ഒരു കുറിപ്പുണ്ട്: ഈ menu ഒരു ദിവസത്തേക്ക് ശരിയാണ്. അതുകൊണ്ട് നാളെ രാവിലെ വീണ്ടും ചോദിക്കേണ്ട. ആ കുറിപ്പാണ് caching header.",
        analogyTable: {
          columns: ["Order form-ൽ", "HTTP-യിൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["Order form", "Request", "Client-ന് എന്ത് വേണം"],
            ["തരൂ, order, മാറ്റുക, റദ്ദാക്കുക", "GET, POST, PUT അല്ലെങ്കിൽ PATCH, DELETE", "ഏതുതരം പ്രവൃത്തി"],
            ["മറുപടി form", "Response", "Server-ന്റെ ഉത്തരം"],
            ["മുകളിലെ നമ്പർ", "Status code", "എങ്ങനെ പോയി"],
            ["വശത്തെ കുറിപ്പുകൾ", "Headers", "Message-നെക്കുറിച്ചുള്ള അധിക വിവരം"],
            ["ഒരു ദിവസത്തേക്ക് ശരി", "Cache-Control: max-age", "ചോദിക്കാതെ എത്രനേരം ഉപയോഗിക്കാം"],
            ["Menu-വിന്റെ അച്ചടി നമ്പർ", "ETag", "ചോദ്യം: ഇതിലും പുതിയത് ഉണ്ടോ?"],
            ["അതേ forms-ന് മെച്ചപ്പെട്ട വണ്ടികൾ", "HTTP/2, HTTP/3", "ഉള്ളടക്കം ഒന്നുതന്നെ, വഴിയിൽ വേഗം"],
          ],
        },
        sections: [
          {
            heading: "Status codes: എവിടെ നോക്കണമെന്ന് ആദ്യ അക്കം പറയും",
            body: "അറുപത് നമ്പറുകൾ പഠിക്കേണ്ട. അഞ്ച് കൂട്ടങ്ങളും ശരിക്കും കാണുന്ന ഏകദേശം പതിനഞ്ച് codes-ഉം പഠിച്ചാൽ മതി.",
            table: {
              columns: ["കൂട്ടം", "അർത്ഥം", "ഉപയോഗിക്കുന്നവ"],
              rows: [
                ["1xx", "കാത്തിരിക്കുക, അല്ലെങ്കിൽ മാറുക", "101: WebSocket-ലേക്ക് മാറുന്നു"],
                ["2xx", "ശരിയായി", "200 OK · 201 ഉണ്ടാക്കി · 204 ചെയ്തു, അയക്കാൻ ഒന്നുമില്ല"],
                [
                  "3xx",
                  "മറ്റൊരിടത്ത് നോക്കുക",
                  "301, 308 എന്നേക്കുമായി മാറി · 302, 307 തൽക്കാലം മാത്രം · 304 നിങ്ങളുടെ പകർപ്പ് ഇപ്പോഴും ശരി",
                ],
                [
                  "4xx",
                  "Request-ൽ എന്തോ തെറ്റുണ്ട്",
                  "400 വായിക്കാൻ കഴിയില്ല · 401 നിങ്ങൾ ആരാണ്? · 403 അറിയാം, പക്ഷേ പറ്റില്ല · 404 ഇവിടെ ഇല്ല · 409 പൊരുത്തക്കേട് · 422 values തെറ്റ് · 429 വളരെയധികം requests",
                ],
                [
                  "5xx",
                  "Server വശത്ത് എന്തോ തെറ്റുണ്ട്",
                  "500 ഒരു bug · 502 പിന്നിലെ ആപ്പിന്റെ മറുപടി മോശം · 503 ഇപ്പോൾ ലഭ്യമല്ല · 504 പിന്നിലെ ആപ്പ് വളരെ വൈകി",
                ],
              ],
            },
            points: [
              "401-ഓ 403-ഓ? 401: നിങ്ങൾ ആരെന്ന് അറിയില്ല, login ചെയ്യുക. 403: ആരെന്ന് അറിയാം, പക്ഷേ ഇത് ചെയ്യാൻ അനുവാദമില്ല. വീണ്ടും login ചെയ്തിട്ട് കാര്യമില്ല.",
              "502, 503, 504 മിക്കപ്പോഴും Nginx പോലുള്ള ഒരു proxy-യിൽ നിന്നാണ്, നിങ്ങളുടെ ആപ്പിൽ നിന്നല്ല. 502: ആപ്പ് നിലച്ചു, അല്ലെങ്കിൽ അർത്ഥമില്ലാത്ത മറുപടി. 504: ആപ്പ് ജീവനോടെയുണ്ട്, പക്ഷേ വളരെ പതുക്കെ.",
              "301-ഓ 308-ഓ? POST കഴിഞ്ഞ് 301, 302 കിട്ടിയാൽ browser അത് GET ആക്കും, body നഷ്ടപ്പെടും. 307, 308 ആണെങ്കിൽ method-ഉം body-യും നിലനിൽക്കും. API addresses-ന് 308 ഉപയോഗിക്കുക.",
            ],
          },
          {
            heading: "Headers: വലിയ ഫലമുള്ള ചെറിയ കുറിപ്പുകൾ",
            body: "Header ഒരു വരിയാണ്: ഒരു പേര്, colon, ഒരു value. നൂറുകണക്കിന് ഉണ്ട്. യഥാർത്ഥ പ്രശ്നങ്ങൾ പരിഹരിക്കുന്നവ ഇവയാണ്.",
            table: {
              columns: ["Header", "ആര് അയക്കുന്നു", "എന്ത് പറയുന്നു"],
              rows: [
                ["Content-Type", "രണ്ടുപേരും", "Body ഏതുതരം ഡാറ്റ, ഉദാഹരണത്തിന് application/json"],
                ["Authorization", "Client", "ഇതാ എന്റെ token"],
                ["Cookie, Set-Cookie", "Client, server", "ഇതാ എന്റെ കാർഡ്. ഈ കാർഡ് സൂക്ഷിക്കുക"],
                ["Location", "Server", "പകരം ഈ address-ലേക്ക് പോകുക"],
                ["Cache-Control", "മിക്കപ്പോഴും server", "ആർക്ക് സൂക്ഷിക്കാം, എത്രനേരം"],
                ["ETag", "Server", "ഈ ഉള്ളടക്കത്തിന്റെ version നമ്പർ"],
                ["Vary", "Server", "ഈ request header മാറിയാൽ മറുപടിയും മാറും"],
                ["Retry-After", "Server", "ഇത്ര സെക്കൻഡ് കഴിഞ്ഞ് വരൂ. 429, 503 എന്നിവയ്ക്കൊപ്പം"],
              ],
            },
          },
          {
            heading: "Caching headers: ആർക്ക്, എത്രനേരം സൂക്ഷിക്കാം?",
            body: "പകർപ്പുകൾ സൂക്ഷിക്കുന്ന രണ്ട് സ്ഥലങ്ങളുണ്ട്. ഒന്ന് ഒരാളുടെ സ്വന്തം browser. മറ്റേത് എല്ലാവരും പങ്കിടുന്നത്, ഉദാഹരണത്തിന് CDN. ഈ ഭാഗത്തെ ഏറ്റവും പ്രധാന കാര്യം ഈ വ്യത്യാസമാണ്.\n\nപകർപ്പ് പുതുമയുള്ളിടത്തോളം browser ചോദിക്കുകയേയില്ല. അതുകഴിഞ്ഞാൽ ETag വെച്ച് ചോദിക്കാം: എന്റെ കൈയിൽ a1b2 ഉണ്ട്, പുതിയത് ഉണ്ടോ? ഇല്ലെങ്കിൽ server 304 പറയും, ഉള്ളടക്കം അയക്കില്ല.",
            code: {
              language: "js",
              title: "etag.mjs: the second visit costs 0 bytes of content",
              code: `import http from "node:http";
import { createHash } from "node:crypto";

const body = JSON.stringify({ products: Array(500).fill("coffee") });
const etag = '"' + createHash("sha1").update(body).digest("hex").slice(0, 8) + '"';

const server = http.createServer((req, res) => {
  res.setHeader("ETag", etag);
  res.setHeader("Cache-Control", "private, no-cache"); // keep a copy, but always ask first
  if (req.headers["if-none-match"] === etag) {
    res.writeHead(304).end(); // your copy is still good
    return;
  }
  res.end(body);
});

server.listen(4001, "127.0.0.1", async () => {
  const url = "http://127.0.0.1:4001/";
  const first = await fetch(url);
  console.log(first.status, (await first.text()).length, "bytes"); // 200 4514 bytes
  const again = await fetch(url, { headers: { "If-None-Match": first.headers.get("etag") } });
  console.log(again.status, (await again.text()).length, "bytes"); // 304 0 bytes
  server.close();
});`,
            },
            table: {
              columns: ["എന്ത് അയക്കുന്നു", "Cache-Control", "എന്തുകൊണ്ട്"],
              rows: [
                [
                  "app.3f9a1c.js (ഉള്ളടക്കം മാറിയാൽ പേരും മാറും)",
                  "public, max-age=31536000, immutable",
                  "ഒരിക്കലും മാറില്ല. ഒരു വർഷം സൂക്ഷിക്കുക",
                ],
                [
                  "HTML page",
                  "no-cache",
                  "സൂക്ഷിക്കാം, പക്ഷേ എപ്പോഴും ചോദിക്കുക. Users-ന് പുതിയത് ഉടനെ കിട്ടും",
                ],
                [
                  "എല്ലാവർക്കുമുള്ള products പട്ടിക",
                  "public, max-age=60",
                  "ഒരു മിനിറ്റ് പഴക്കം കുഴപ്പമില്ല, ഭാരം മിക്കവാറും കുറയും",
                ],
                [
                  "എന്റെ profile, എന്റെ orders",
                  "private, no-cache",
                  "എന്റെ browser-ൽ മാത്രം, CDN-ൽ ഒരിക്കലും അരുത്",
                ],
                ["ബാങ്ക് അക്കൗണ്ട്, ആരോഗ്യ വിവരം", "no-store", "എവിടെയും സൂക്ഷിക്കരുത്"],
              ],
            },
            points: [
              "User-ന്റെ browser-ലുള്ള പകർപ്പ് തിരിച്ചുവിളിക്കാൻ കഴിയില്ല. അതുകൊണ്ട് ഉള്ളടക്കം മാറുമ്പോൾ പേര് മാറുന്ന ഫയലുകൾക്ക് മാത്രം നീണ്ട സമയം കൊടുക്കുക. Vite-ഉം Next.js-ഉം ഇത് ചെയ്തുതരും.",
              "Cache-Control അയച്ചില്ലെങ്കിൽ browsers ഊഹിച്ചേക്കാം. വേണ്ടത് എപ്പോഴും പറയുക.",
            ],
          },
          {
            heading: "HTTP/1.1, HTTP/2, HTTP/3",
            body: "Methods, status codes, headers മൂന്നിലും ഒന്നുതന്നെ. മാറുന്നത് കൊണ്ടുപോകുന്ന രീതി മാത്രം. ഓരോ version-ഉം ഒരു ക്യൂ ഒഴിവാക്കുന്നു.\n\nHTTP/1.1-ൽ ഒരു connection-ൽ ഒരു സമയം ഒരു request. വലിയ ഫയൽ ആദ്യം വന്നാൽ മറ്റുള്ളവ കാത്തിരിക്കും. അതുകൊണ്ട് browsers ഒരു site-ലേക്ക് ആറ് connections വരെ തുറക്കും.\n\nHTTP/2 എല്ലാ മറുപടികളും കഷണങ്ങളാക്കി ഒരൊറ്റ connection-ൽ കലർത്തി അയക്കും. പക്ഷേ അടിയിൽ TCP ആണ്, അതിന് ഒരൊറ്റ ക്രമമേയുള്ളൂ. ഒരു packet നഷ്ടപ്പെട്ടാൽ എല്ലാം കാത്തിരിക്കും.\n\nHTTP/3 TCP വിട്ട് UDP-യുടെ മുകളിലുള്ള QUIC ഉപയോഗിക്കുന്നു. ഓരോ മറുപടിക്കും സ്വന്തം ക്രമം. ഒന്നിന്റെ packet നഷ്ടപ്പെട്ടാൽ അത് മാത്രം കാത്തിരിക്കും.",
            table: {
              columns: ["താരതമ്യം", "HTTP/1.1", "HTTP/2", "HTTP/3"],
              rows: [
                ["എന്തിന്റെ മുകളിൽ", "TCP", "TCP", "UDP-യുടെ മുകളിൽ QUIC"],
                ["ഒരു connection-ൽ ഒരേ സമയം", "1", "പലത്", "പലത്"],
                [
                  "ഒരു packet നഷ്ടപ്പെട്ടാൽ നിൽക്കുന്നത്",
                  "ആ connection",
                  "അതിലെ എല്ലാ മറുപടികളും",
                  "ഒരു മറുപടി മാത്രം",
                ],
                ["ആദ്യ request-ന് മുൻപുള്ള round trips (TLS 1.3)", "2", "2", "1"],
                [
                  "User wifi-യിൽ നിന്ന് mobile data-യിലേക്ക്",
                  "പുതിയ connection",
                  "പുതിയ connection",
                  "തുടരാൻ കഴിയും",
                ],
              ],
            },
            points: [
              "ഇതിനായി മിക്കപ്പോഴും കോഡ് എഴുതേണ്ട. CDN-ലോ Nginx-ലോ host-ലോ ഓണാക്കുക. ഏറ്റവും നല്ല version browser-ഉം server-ഉം സ്വയം തീരുമാനിക്കും.",
              "Proxy-ക്കും ആപ്പിനും ഇടയിൽ, തുറന്നിരിക്കുന്ന connections-ഓടെ HTTP/1.1 സാധാരണമാണ്, മതിയാകും. ആ വഴി ചെറുതാണ്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "ഈ മറുപടി എല്ലാ user-നും ഒന്നുതന്നെയാണോ?",
            ifYes: "CDN-ന് സൂക്ഷിക്കാം: public, യോജിച്ച സമയത്തോടെ.",
            ifNo: "private അല്ലെങ്കിൽ no-store. ഇത് രണ്ടുവട്ടം നോക്കുക.",
          },
          {
            question: "ഉള്ളടക്കം മാറുമ്പോൾ ഫയലിന്റെ പേര് മാറുമോ?",
            ifYes: "ഒരു വർഷം സൂക്ഷിക്കുക.",
            ifNo: "കുറച്ചുനേരം മാത്രം, അല്ലെങ്കിൽ ETag-ഓടെ no-cache.",
          },
          {
            question: "അതേ request പിന്നീട് അയച്ചാൽ വിജയിക്കുമോ?",
            ifYes: "503 അല്ലെങ്കിൽ 429 ഉപയോഗിച്ച് Retry-After ചേർക്കുക.",
            ifNo: "എന്താണ് തെറ്റെന്ന് പറയുന്ന 4xx code ഉപയോഗിക്കുക, ആരും വെറുതെ വീണ്ടും ശ്രമിക്കില്ല.",
          },
        ],
        howItWorks: [
          "Browser സ്വന്തം പകർപ്പുകൾ നോക്കുന്നു. പുതുമയുള്ളത് ഉണ്ടോ? എങ്കിൽ request അയക്കില്ല.",
          "ഇല്ലെങ്കിൽ request അയക്കുന്നു: method, path, headers, ചിലപ്പോൾ body.",
          "വഴിയിലെ CDN-ന് സ്വന്തം പകർപ്പിൽ നിന്ന് മറുപടി തരാം.",
          "ഇല്ലെങ്കിൽ നിങ്ങളുടെ ആപ്പ് ജോലി ചെയ്ത് status code-ഉം headers-ഉം തിരഞ്ഞെടുക്കുന്നു.",
          "മറുപടി തിരികെ വരുന്നു. ആര് സൂക്ഷിക്കണമെന്ന് Cache-Control തീരുമാനിക്കുന്നു.",
          "Browser status code വായിച്ച് body ഉപയോഗിക്കുന്നു, redirect പിന്തുടരുന്നു, അല്ലെങ്കിൽ error കാണിക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "Request", plain: "Client-ന്റെ message: എനിക്ക് ഇത് വേണം." },
          { term: "Response", plain: "Server-ന്റെ മറുപടി." },
          {
            term: "Method",
            plain: "ഏതുതരം പ്രവൃത്തി: GET വായിക്കും, POST ഉണ്ടാക്കും, PUT-ഉം PATCH-ഉം മാറ്റും, DELETE കളയും.",
          },
          { term: "Status code", plain: "എങ്ങനെ പോയെന്ന് പറയുന്ന മൂന്ന് അക്കങ്ങൾ." },
          { term: "Header", plain: "Message-നെക്കുറിച്ചുള്ള അധിക വിവരം തരുന്ന ഒരു വരി." },
          { term: "Body", plain: "ഉള്ളടക്കം തന്നെ, ഉദാഹരണത്തിന് HTML അല്ലെങ്കിൽ JSON." },
          { term: "Cache-Control", plain: "മറുപടി ആർക്ക് എത്രനേരം സൂക്ഷിക്കാം എന്ന് പറയുന്ന header." },
          { term: "ETag", plain: "ഉള്ളടക്കത്തിന്റെ ഒരു version-നുള്ള ചെറിയ അടയാളം." },
          { term: "304", plain: "Not modified: നിങ്ങളുടെ പകർപ്പ് ഇപ്പോഴും ശരി, ഉള്ളടക്കം അയക്കുന്നില്ല." },
          { term: "Multiplexing", plain: "പല മറുപടികൾ ഒരേ സമയം ഒരു connection പങ്കിടുന്നത്." },
        ],
        whenToUse:
          "എല്ലാ web app-ലും HTTP ഉണ്ട്. മൂന്ന് സമയത്ത് ശ്രദ്ധിച്ച് ചിന്തിക്കുക: API-ക്ക് status code തിരഞ്ഞെടുക്കുമ്പോൾ, എന്ത് എത്രനേരം സൂക്ഷിക്കാം എന്ന് തീരുമാനിക്കുമ്പോൾ, ഒരു page-ന് ഒരുപാട് ഫയലുകൾ വേണ്ടിവരുമ്പോൾ.",
        complexityOrCost:
          "ഓരോ request-നും കുറഞ്ഞത് ഒരു round trip വേണം. Browser-ൽ പുതുമയോടെ ഇരിക്കുന്ന മറുപടിക്ക് ഒന്നും വേണ്ട.\n\nഞങ്ങളുടെ ടെസ്റ്റിൽ ETag ഉപയോഗിച്ച് വീണ്ടും ചോദിച്ചപ്പോൾ ഉള്ളടക്കം 4,514 bytes-ന് പകരം 0 bytes. Round trip അപ്പോഴും വേണ്ടിവന്നു.",
        commonTrap:
          "no-cache എന്നാൽ സൂക്ഷിക്കരുത് എന്ന് വായിക്കുന്നത്.\n\nഅതിന്റെ അർത്ഥം: സൂക്ഷിക്കാം, പക്ഷേ ഉപയോഗിക്കുന്നതിന് മുൻപ് ഓരോ തവണയും എന്നോട് ചോദിക്കുക. ഒന്നും സൂക്ഷിക്കരുതെങ്കിൽ വാക്ക് no-store ആണ്.",
        realWork: [
          {
            situation: "പുതിയ release കഴിഞ്ഞ് ചില users-ന് page പൊട്ടിയതായി കാണുന്നു",
            notice: "നിങ്ങൾക്ക് ശരിയാണ്, hard reload ചെയ്താലും ശരിയാകും.",
            think: "അവരുടെ കൈയിൽ പഴയ HTML ആണ്, അത് ഇപ്പോൾ ഇല്ലാത്ത script ഫയലുകൾ ചോദിക്കുന്നു.",
            act: "HTML no-cache ആയും, hash പേരുള്ള ഫയലുകൾ ഒരു വർഷത്തേക്കും അയക്കുക. കഴിഞ്ഞ release-ലെ ഫയലുകൾ കുറച്ച് ദിവസം server-ൽ വെക്കുക.",
          },
          {
            situation: "ഒരു user-ന് page-ന്റെ മുകളിൽ മറ്റൊരാളുടെ പേര് കാണുന്നു",
            notice: "ഇടയ്ക്കിടെ മാത്രം, CDN-ന് പിന്നിൽ മാത്രം.",
            think: "സ്വകാര്യ page എല്ലാവരും പങ്കിടുന്ന സ്ഥലത്ത് സൂക്ഷിച്ചു.",
            act: "ഈ path-ന്റെ CDN പകർപ്പ് ഉടൻ ഓഫാക്കി മായ്ക്കുക. Login-നെ ആശ്രയിക്കുന്ന എല്ലാത്തിനും private അല്ലെങ്കിൽ no-store അയക്കുക.",
          },
          {
            situation: "Monitoring പച്ചയാണ്, പക്ഷേ customers പരാതി പറയുന്നു",
            notice: "API 200 എന്ന് പറയുന്നു, ഉള്ളിൽ { error: ... }.",
            think: "എല്ലാ tools-ഉം വിശ്വസിക്കുന്നത് നമ്പറിനെയാണ്, text-നെ അല്ല.",
            act: "ശരിയായ codes അയക്കുക: 400, 401, 404, 409, 500. അപ്പോൾ alerts, retries, graphs അധിക കോഡില്ലാതെ പ്രവർത്തിക്കും.",
          },
          {
            situation: "ഒരു report-ന് Nginx 504 കാണിക്കുന്നു",
            notice: "ഓരോ തവണയും കൃത്യം 60 സെക്കൻഡ് കഴിഞ്ഞ്.",
            think: "Proxy കാത്തിരുന്ന് മടുത്തു. ആപ്പ് ഇപ്പോഴും ജോലി ചെയ്യുന്നുണ്ടാകാം.",
            act: "പരിധി കൂട്ടിയാൽ മാത്രം പോരാ. Report ഒരു background job ആയി തുടങ്ങുക, ഉടനെ 202 പറയുക, ഫലം page പിന്നീട് ചോദിക്കട്ടെ.",
          },
          {
            situation: "മറ്റൊരു service 429 കൊണ്ട് നിങ്ങളെ തടയുന്നു",
            notice: "കോഡ് ഉടനെ വീണ്ടും ശ്രമിക്കുന്നതുകൊണ്ട് കൂടുതൽ മോശമാകുന്നു.",
            think: "പതുക്കെയാക്കാനാണ് അത് പറയുന്നത്.",
            act: "Retry-After വായിച്ച് കാത്തിരിക്കുക. അതില്ലെങ്കിൽ ഓരോ ശ്രമത്തിനും ശേഷം കൂടുതൽ കാത്തിരിക്കുക, അല്പം random സമയം ചേർത്ത്. പതിവായി വേണ്ട മറുപടികൾ സൂക്ഷിക്കുക.",
          },
          {
            situation: "Home page 80 ചെറിയ ഫയലുകൾ load ചെയ്യുന്നു, mobile-ൽ പതുക്കെ",
            notice: "Browser tools-ൽ ഒരു പടിക്കെട്ട് പോലെ കാണുന്നു: ഒരു സമയം ആറെണ്ണം.",
            think: "ഇത് ഇപ്പോഴും HTTP/1.1 ആണോ?",
            act: "Network tab-ലെ Protocol column നോക്കുക. CDN-ൽ HTTP/2, HTTP/3 ഓണാക്കുക. പിന്നെ കുറച്ച് load ചെയ്യുക: ഈ page-ന് വേണ്ടത് മാത്രം.",
          },
        ],
        realWorldUse:
          "Next.js: /_next/static-ലെ ഫയലുകളുടെ പേരിൽ hash ഉണ്ട്, ഒരു വർഷം സൂക്ഷിക്കും. പുതിയ release എന്നാൽ പുതിയ പേരുകൾ.\n\nGitHub API: ഓരോ മറുപടിക്കും ETag ഉണ്ട്. അതുമായി ചോദിച്ചിട്ട് മാറ്റമൊന്നുമില്ലെങ്കിൽ 304 കിട്ടും, അത് നിങ്ങളുടെ പ്രധാന പരിധിയിൽ കണക്കാക്കില്ല.\n\nStripe API: വ്യക്തമായ codes, ഉദാഹരണത്തിന് കാർഡ് നിരസിച്ചാൽ 402, requests കൂടുതലായാൽ 429. മറ്റ് പ്രോഗ്രാമുകൾക്ക് അതനുസരിച്ച് പ്രവർത്തിക്കാം.\n\nYouTube, Google: ഇവ HTTP/3 ഉപയോഗിക്കുന്നു, signal കുറവുള്ള ഫോണുകളിലാണ് കൂടുതൽ സഹായം.",
        edgeCases: [
          "ഒരേ address, പല പതിപ്പുകൾ: Accept-Language അനുസരിച്ച് server മലയാളമോ ഇംഗ്ലീഷോ അയക്കുന്നു. ആദ്യത്തേത് CDN എല്ലാവർക്കുമായി സൂക്ഷിക്കുന്നു. പരിഹാരം: Vary: Accept-Language ചേർക്കുക, അല്ലെങ്കിൽ വേറെ addresses ഉപയോഗിക്കുക.",
          "മായാത്ത തെറ്റ്: തെറ്റായ address-ലേക്ക് 301 അയച്ചു. Browsers അത് വളരെക്കാലം ഓർത്തേക്കാം. പരിഹാരം: ഉറപ്പാകുന്നത് വരെ 302 അല്ലെങ്കിൽ 307.",
          "മാറ്റം വരുത്തുന്ന GET: /delete?id=5 എന്ന link ഒരു preview robot തുറക്കുന്നു, ഡാറ്റ പോയി. പരിഹാരം: GET വായിക്കാൻ മാത്രം. മാറ്റങ്ങൾക്ക് POST, PUT, PATCH, DELETE.",
          "രണ്ടുതവണ പണം: POST-ന്റെ മറുപടി നഷ്ടപ്പെട്ടു, ആപ്പ് വീണ്ടും അയക്കുന്നു. പരിഹാരം: request-നൊപ്പം ഒരു പ്രത്യേക key അയക്കുക. Server അത് മുൻപ് കണ്ടിട്ടുണ്ടെങ്കിൽ അതേ മറുപടി തരും, വീണ്ടും പണമെടുക്കില്ല.",
          "Content-Type ഇല്ല: server-ന് JSON കിട്ടി, പക്ഷേ അത് JSON ആണെന്ന് അറിയില്ല, കോഡിൽ body ശൂന്യം. പരിഹാരം: എല്ലാ JSON body-യുടെ കൂടെയും Content-Type: application/json അയക്കുക.",
        ],
        seniorEdgeCases: [
          'Weak, strong ETags: W/"a1b2" എന്നാൽ അർത്ഥം ഒന്നുതന്നെ, പക്ഷേ ഓരോ byte-ഉം ഒന്നാകണമെന്നില്ല. മറുപടി compress ചെയ്യുമ്പോൾ Nginx ETag weak ആക്കും. കഷണങ്ങളായുള്ള downloads-ന് strong വേണം.',
          "stale-while-revalidate: max-age=60, stale-while-revalidate=300 ആണെങ്കിൽ user-ന് പഴയ പകർപ്പ് ഉടനെ കിട്ടും, പുതിയത് പിന്നിൽ load ചെയ്യും. അല്പം പഴകിയാലും കുഴപ്പമില്ലാത്ത പട്ടികകൾക്ക് വളരെ നല്ലത്.",
          "s-maxage: ഈ സമയം CDN പോലുള്ള പങ്കിടുന്ന സ്ഥലങ്ങൾക്ക് മാത്രം. അതായത് browser ഒരു മിനിറ്റ്, CDN ഒരു മണിക്കൂർ എന്ന് എഴുതാം. CDN മായ്ക്കാൻ കഴിയും, browsers മായ്ക്കാൻ കഴിയില്ല.",
          "Network മാറുമ്പോൾ: QUIC connection-ന് സ്വന്തം നമ്പറുണ്ട്, അതുകൊണ്ട് ഫോൺ wifi-യിൽ നിന്ന് mobile data-യിലേക്ക് മാറി പുതിയ IP address കിട്ടിയാലും തുടരാം. Packets പെട്ടെന്ന് ഈ connection അറിയാത്ത മറ്റൊരു server-ന് കിട്ടിയാൽ ഇത് സഹായിക്കില്ല.",
          "UDP തടഞ്ഞാൽ: ചില കമ്പനി networks QUIC കടത്തിവിടില്ല. അപ്പോൾ browsers ഒന്നും പറയാതെ HTTP/2 ഉപയോഗിക്കും. അതുകൊണ്ട് HTTP/2 ഒരിക്കലും ഓഫാക്കരുത്.",
          "Nginx settings മാറുന്നു: version 1.25.1 മുതൽ listen 443 ssl http2 എന്ന പഴയ രൂപം കാലഹരണപ്പെട്ടു. http2 on; എന്ന് സ്വന്തം വരിയായി എഴുതുക.",
        ],
        fadedCode: {
          title: "CDN-ന് പിന്നിലെ profile page",
          prompt:
            "ഈ page login ചെയ്ത user-ന്റെ പേരും orders-ഉം കാണിക്കുന്നു. മുന്നിൽ ഒരു CDN ഉണ്ട്. ഏത് വരിയാണ് ശരി?",
          codeBefore: `app.get("/profile", async (request, reply) => {
  const user = await loadUser(request);
`,
          codeAfter: `
  return { name: user.name, orders: user.orders };
});`,
          options: [
            {
              label: '  reply.header("Cache-Control", "public, max-age=300");',
              isCorrect: false,
              feedback: "ഇപ്പോൾ CDN ആദ്യത്തെ user-ന്റെ page സൂക്ഷിച്ച് അഞ്ച് മിനിറ്റ് എല്ലാവർക്കും കാണിക്കും.",
            },
            {
              label: '  reply.header("Cache-Control", "private, no-cache");',
              isCorrect: true,
              feedback:
                "User-ന്റെ സ്വന്തം browser-ന് മാത്രം സൂക്ഷിക്കാം, ഉപയോഗിക്കുന്നതിന് മുൻപ് ചോദിക്കുകയും ചെയ്യും.",
            },
            {
              label: '  reply.header("Cache-Control", "s-maxage=300");',
              isCorrect: false,
              feedback: "s-maxage പങ്കിടുന്ന സ്ഥലങ്ങൾക്കുള്ളതാണ്, ഈ page ഉണ്ടാകാൻ പാടില്ലാത്തതും അവിടെത്തന്നെ.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "Login ചെയ്ത ഒരു user admin page തുറക്കുന്നു, പക്ഷേ admin അല്ല.",
            choices: ["401", "403", "500"],
            answer: "403",
            why: "ആരാണെന്ന് server-ന് അറിയാം. വീണ്ടും login ചെയ്തിട്ട് കാര്യമില്ല.",
          },
          {
            scenario: "നിങ്ങൾക്ക് വേണ്ടത്: പകർപ്പ് സൂക്ഷിക്കുക, പക്ഷേ ഇപ്പോഴും ശരിയാണോ എന്ന് ഓരോ തവണയും ചോദിക്കുക.",
            choices: ["no-cache", "no-store", "max-age=60"],
            answer: "no-cache",
            why: "no-store ആണെങ്കിൽ ഒന്നും സൂക്ഷിക്കില്ല.",
          },
          {
            scenario: "Release കഴിഞ്ഞ ഉടനെ Nginx 502 പറയുന്നു.",
            choices: [
              "The user has no internet",
              "The browser copy is old",
              "The app behind Nginx is not answering",
            ],
            answer: "The app behind Nginx is not answering",
            why: "ആപ്പ് തുടങ്ങിയോ, ശരിയായ port-ൽ കേൾക്കുന്നുണ്ടോ എന്ന് നോക്കുക.",
          },
          {
            scenario: "/v1/orders-ലേക്കുള്ള POST അതിന്റെ body-യോടെ /v2/orders-ലേക്ക് പോകണം.",
            choices: ["301", "308", "304"],
            answer: "308",
            why: "301 ആണെങ്കിൽ browsers POST-നെ GET ആക്കും, body നഷ്ടപ്പെടും.",
          },
          {
            scenario:
              "ഒരു page 60 ചെറിയ ഫയലുകൾ load ചെയ്യുന്നു. ഒരു packet നഷ്ടപ്പെട്ടു, എല്ലാം ഒരു നിമിഷം നിൽക്കുന്നു.",
            choices: ["HTTP/3", "WebSocket", "HTTP/2 over TCP"],
            answer: "HTTP/2 over TCP",
            why: "ഈ connection-ലെ എല്ലാത്തിനും TCP ഒരൊറ്റ ക്രമം വെക്കും. HTTP/3-ന് ഈ പ്രശ്നമില്ല.",
          },
          {
            scenario: "ചിത്രം മാറുമ്പോഴെല്ലാം logo.8c1f2a.png എന്ന ഫയലിന് പുതിയ പേര് കിട്ടും.",
            choices: ["Keep it for a year", "no-store", "Ask each time"],
            answer: "Keep it for a year",
            why: "പഴയ പേരിന് പുതിയ ഉള്ളടക്കം ഒരിക്കലും വരില്ല, അതുകൊണ്ട് പകർപ്പ് തെറ്റാകില്ല.",
          },
        ],
        interview: {
          howItIsAsked: [
            "HTTP/1.1, HTTP/2, HTTP/3 തമ്മിലുള്ള വ്യത്യാസം?",
            "401-ഉം 403-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "502, 503, 504 എന്നിവയുടെ അർത്ഥം?",
            "no-cache, no-store വിശദീകരിക്കാമോ?",
            "ETag-ഉം 304-ഉം എങ്ങനെ ഒരുമിച്ച് പ്രവർത്തിക്കുന്നു?",
            "Releases ഉടനെ കാണുന്ന രീതിയിൽ ഒരു React ആപ്പ് എങ്ങനെ cache ചെയ്യും?",
          ],
          qa: [
            {
              question: "HTTP/1.1, 2, 3 താരതമ്യം ചെയ്യാമോ?",
              sampleAnswer:
                "അർത്ഥം ഒന്നുതന്നെ: methods, codes, headers. മാറുന്നത് കൊണ്ടുപോകുന്ന രീതി. 1.1-ൽ ഒരു connection-ൽ ഒരു സമയം ഒരു request, അതുകൊണ്ട് browsers പലത് തുറക്കും. 2-ൽ പല മറുപടികൾ ഒരു TCP connection പങ്കിടും, പക്ഷേ ഒരു packet നഷ്ടപ്പെട്ടാൽ എല്ലാം നിൽക്കും.\n\nHTTP/3 UDP-യുടെ മുകളിലുള്ള QUIC-ൽ ഓടുന്നു. നഷ്ടപ്പെട്ട packet സ്വന്തം മറുപടിയെ മാത്രം നിർത്തും. TLS ആദ്യ handshake-ന്റെ ഭാഗമായതുകൊണ്ട് ഒരു round trip കുറവ്. Mobile networks-ലാണ് കൂടുതൽ സഹായം.",
            },
            {
              question: "ഒരു web app-ന്റെ ഫയലുകൾ എങ്ങനെ cache ചെയ്യും?",
              sampleAnswer:
                "പേരിൽ hash ഉള്ള ഫയലുകൾക്ക് ഒരു വർഷവും immutable-ഉം, കാരണം പുതിയ version-ന് പുതിയ പേര് കിട്ടും. HTML-ന് no-cache, അതുകൊണ്ട് browser എപ്പോഴും ചോദിക്കും, release കഴിഞ്ഞ ഉടനെ പുതിയ പേരുകൾ കിട്ടും.\n\nAPI മറുപടികൾ ഉള്ളടക്കം അനുസരിച്ച്. എല്ലാവർക്കുമുള്ള പട്ടികകൾ കുറച്ചുനേരം CDN-ൽ വെക്കാം. വ്യക്തിപരമായതെല്ലാം private അല്ലെങ്കിൽ no-store.",
            },
            {
              question: "ETag-ഉം 304-ഉം വെച്ച് എന്ത് സംഭവിക്കുന്നു?",
              sampleAnswer:
                "Server ഉള്ളടക്കത്തിനൊപ്പം ഈ version-ന്റെ അടയാളമായ ETag അയക്കും. Browser രണ്ടും സൂക്ഷിക്കും. അടുത്ത തവണ If-None-Match-ൽ ആ അടയാളം തിരികെ അയക്കും.\n\nമാറ്റമില്ലെങ്കിൽ server ഉള്ളടക്കമില്ലാതെ 304 പറയും, browser സ്വന്തം പകർപ്പ് ഉപയോഗിക്കും. Download ലാഭിച്ചു, round trip ലാഭിച്ചില്ല. max-age ആണെങ്കിൽ രണ്ടും ലാഭിക്കും, പക്ഷേ പകർപ്പ് അല്പം പഴകിയേക്കാം.",
            },
            {
              question: "Users-ന് 504 errors കിട്ടുന്നു. എന്ത് ചെയ്യും?",
              sampleAnswer:
                "ഒരു proxy എന്റെ ആപ്പിനായി കാത്തിരുന്ന് മടുത്തു എന്നാണ് 504. ആപ്പിൽ എത്താം, പക്ഷേ വളരെ പതുക്കെ. ഏത് address-ലാണ് പ്രശ്നം, അത് എന്തിനായി കാത്തിരിക്കുന്നു എന്ന് നോക്കും: പലപ്പോഴും പതുക്കെയുള്ള database query, അല്ലെങ്കിൽ മറ്റൊരു service.\n\nആദ്യം പതുക്കെയുള്ള ഭാഗം ശരിയാക്കും. ജോലിക്ക് ശരിക്കും മിനിറ്റുകൾ വേണമെങ്കിൽ background job ആക്കി ഉടനെ മറുപടി തരും. പരിധി മാത്രം കൂട്ടിയാൽ പ്രശ്നം മറയ്ക്കുകയേയുള്ളൂ.",
            },
          ],
        },
        quiz: {
          question:
            "മറുപടിയിൽ Cache-Control: max-age=60. 20 സെക്കൻഡ് കഴിഞ്ഞ് user page വീണ്ടും തുറക്കുന്നു. എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "Browser server-നോട് ചോദിക്കും, 304 കിട്ടും",
              isCorrect: false,
              feedback:
                "പകർപ്പിന്റെ പുതുമ പോയാലോ no-cache ആണെങ്കിലോ ആണ് ഇത്. 20 സെക്കൻഡിൽ അത് ഇപ്പോഴും പുതുമയുള്ളതാണ്.",
            },
            {
              label: "Browser സ്വന്തം പകർപ്പ് ഉപയോഗിക്കും, request അയക്കില്ല",
              isCorrect: true,
              feedback: "ശരി. 60 സെക്കൻഡ് അത് ചോദിക്കുകയേയില്ല. അതാണ് ഏറ്റവും വേഗം.",
            },
            {
              label: "Browser എല്ലാം വീണ്ടും load ചെയ്യും",
              isCorrect: false,
              feedback: "no-store ആണെങ്കിലോ user നിർബന്ധിച്ച് full reload ചെയ്താലോ മാത്രം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "A request, a reply, and what may be kept",
    goal: "Read a request and a reply, know what each group of status codes means, and see what a saved copy can do for you and against you.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "http-request-reply",
        label: "1 · Ask and answer",
        badge: "What do they say to each other?",
        caption:
          "The browser sends a request: a method, a path and some headers. The server sends a reply: a status code, headers and the content.",
        mlCaption:
          "Browser ഒരു request അയക്കുന്നു: method, path, കുറച്ച് headers. Server മറുപടി തരുന്നു: status code, headers, ഉള്ളടക്കം.",
        durationMs: 11000,
      },
      {
        sceneId: "http-status-families",
        label: "2 · Status codes",
        badge: "What does the number mean?",
        caption:
          "Look at the first digit. 2 worked, 3 look elsewhere, 4 the request is wrong, 5 the server side has a problem.",
        mlCaption: "ആദ്യ അക്കം നോക്കുക. 2 ശരിയായി, 3 മറ്റൊരിടത്ത്, 4 request തെറ്റ്, 5 server വശത്ത് പ്രശ്നം.",
        durationMs: 10000,
        predict: {
          prompt:
            "A reply says max-age=60. You open the page again after 20 seconds. Does the browser ask the server?",
          options: [
            {
              label: "Yes, it always asks",
              isCorrect: false,
              feedback: "Not while the copy is fresh. Press Next.",
            },
            {
              label: "No, it uses its own copy",
              isCorrect: true,
              feedback: "For 60 seconds, there is no request at all.",
            },
          ],
        },
      },
      {
        sceneId: "http-browser-cache",
        label: "3 · Saved copies",
        badge: "When can we skip the download?",
        caption:
          "Fresh copy: no request at all. Not sure: a short question, and 304 means your copy is still good. No copy: the full download.",
        mlCaption:
          "പുതുമയുള്ള പകർപ്പ്: request വേണ്ട. ഉറപ്പില്ല: ഒരു ചെറിയ ചോദ്യം, 304 എന്നാൽ നിങ്ങളുടെ പകർപ്പ് ശരി. പകർപ്പില്ല: മുഴുവൻ download.",
        durationMs: 11000,
        predict: {
          prompt:
            "A CDN keeps Asha's profile page. A minute later, Ravi asks for the same address. What does Ravi get?",
          options: [
            {
              label: "Asha's page",
              isCorrect: true,
              feedback: "The CDN only sees the same address. Press Next.",
            },
            {
              label: "Ravi's own page",
              isCorrect: false,
              feedback:
                "The CDN does not know that the page is personal, unless you say it. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "http-shared-cache-leak",
        label: "4 · A dangerous copy",
        badge: "Who may keep this reply?",
        caption:
          "A CDN is shared by all users. If it keeps a personal page, the next person sees it. Mark such replies as private or no-store.",
        mlCaption:
          "CDN എല്ലാ users-ഉം പങ്കിടുന്നു. അത് ഒരു സ്വകാര്യ page സൂക്ഷിച്ചാൽ അടുത്തയാൾ അത് കാണും. അങ്ങനെയുള്ള മറുപടികൾ private അല്ലെങ്കിൽ no-store ആക്കുക.",
        durationMs: 11000,
      },
      {
        sceneId: "http-versions",
        label: "5 · Three versions",
        badge: "What got better from 1.1 to 3?",
        caption:
          "Version 1.1: one after the other. Version 2: mixed together, but one lost packet stops all. Version 3: only that one reply waits.",
        mlCaption:
          "1.1: ഒന്നിനുപുറകെ ഒന്ന്. 2: കലർത്തി അയക്കും, പക്ഷേ ഒരു packet നഷ്ടപ്പെട്ടാൽ എല്ലാം നിൽക്കും. 3: ആ മറുപടി മാത്രം കാത്തിരിക്കും.",
        durationMs: 12000,
      },
    ],
  },
};
