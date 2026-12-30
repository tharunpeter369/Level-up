import type { StudyCard } from "@skillforge/shared";

export const CORS_COOKIES_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "cors-cookies-same-origin-policy",
  title: "CORS, cookies & same-origin",
  category: "Type: Safety rules inside the browser",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "http-1-1-vs-http-2-vs-http-3-status-codes-headers-caching-headers",
      label: "HTTP/1.1 vs 2 vs 3, status & cache",
    },
  ],
  oneLiner:
    "You have many sites open, and your browser holds the login cookies for all of them. The same-origin rule stops one site from reading the data of another. CORS is the way for a server to say: this other site may read my answers. The browser checks this, not the server.",
  analogy:
    "Your assistant at home carries your membership cards for the bank, the shop and the restaurant. A stranger at the door says: go to the bank and ask how much money is there.\n\nThe assistant may walk to the bank. But the answer is not given to the stranger. That is the same-origin rule.\n\nNow the bank can write on its answer: I allow this person to read it. Then the assistant passes it on. This note is CORS. The assistant only follows what the bank has written.",
  whenToUse:
    "You meet it when your page and your API have different addresses, for example localhost:3000 and localhost:3001, or app.shop.com and api.shop.com.\n\nYou also need it for every login with cookies, and each time the console shows a red CORS error.",
  complexityOrCost:
    "Some requests need a question first, called preflight. This is one more round trip. The browser can remember the answer for some time.\n\nIf page and API share one address, you do not need CORS at all.",
  commonTrap:
    "Thinking that CORS protects your API.\n\nIt does not. curl, scripts and other servers ignore it completely. CORS protects the people who use a browser. Your API needs its own login and its own checks.",
  guide: {
    whatIsIt:
      "An origin has three parts: the scheme (https), the host (app.shop.com) and the port (443). If one of them is different, it is a different origin.\n\nThe rule of the browser is: JavaScript from one origin may not read answers from another origin. It may often send a request. But it does not get to see the answer.\n\nCORS stands for Cross-Origin Resource Sharing. It is a small set of reply headers. With them, the server tells the browser which other origins may read its answers.\n\nA cookie is a small text that the server gives to the browser. The browser keeps it and sends it back with each request to this server, by itself. This is how a site remembers your login.",
    whyItMatters:
      "Imagine that this rule did not exist. You are logged in to your mail. You open a page with a funny video. Its script asks your mail server for all messages. Your browser would add your cookie, and the page would have your mails.\n\nBecause cookies travel by themselves, two different attacks are possible. A foreign page tries to read your data. The same-origin rule stops this. Or it tries to do something in your name. This is called CSRF, and SameSite cookies stop most of it.\n\nIn daily work, CORS is one of the most common errors. If you know who checks what, you fix it in two minutes. If not, you copy headers from the internet until it works, and perhaps open a hole.",
    analogyTable: {
      columns: ["At home", "In the browser", "What it does"],
      rows: [
        ["Your assistant", "The browser", "Carries your cards and follows the rules"],
        [
          "A stranger at the door",
          "A page from another origin",
          "May ask, but does not get the answer",
        ],
        ["Membership card", "Cookie", "Shows who you are, with every visit"],
        [
          "The bank allows this person to read it",
          "Access-Control-Allow-Origin",
          "Permission to read",
        ],
        [
          "Asking first: may I bring such a letter?",
          "Preflight (OPTIONS)",
          "Question before special requests",
        ],
        [
          "Card only for doors I open myself",
          "SameSite",
          "Cookie is not sent when a foreign page asks",
        ],
      ],
    },
    sections: [
      {
        heading: "What counts as the same origin?",
        body: "Compare scheme, host and port. The path does not matter. Your page is https://app.shop.com.",
        table: {
          columns: ["Address", "Same origin?", "Why"],
          rows: [
            ["https://app.shop.com/orders", "Yes", "Only the path is different"],
            ["http://app.shop.com", "No", "Another scheme"],
            ["https://api.shop.com", "No", "Another host"],
            ["https://app.shop.com:8443", "No", "Another port"],
          ],
        },
        points: [
          "http://localhost:3000 and http://localhost:3001 are two origins. This is why almost every developer meets CORS in the first week.",
          "There is a second word: site. app.shop.com and api.shop.com are different origins, but the same site, shop.com. CORS looks at the origin. SameSite cookies look at the site. If you keep these two words apart, half of the confusion is gone.",
        ],
      },
      {
        heading: "What a CORS error really means",
        body: "The console says: blocked by CORS policy. It sounds as if the request never left. For simple requests this is wrong.\n\nThe request went to the server, the server did its work and answered. Then the browser looked for the permission header, did not find it, and hid the answer from your script.\n\nSo the fix is always on the server that gives the answer. Nothing in your fetch can repair it.",
        table: {
          columns: ["Reply header", "What it says"],
          rows: [
            ["Access-Control-Allow-Origin: https://app.shop.com", "This origin may read my answer"],
            ["Access-Control-Allow-Credentials: true", "Also when cookies are used"],
            [
              "Access-Control-Allow-Methods: GET, POST, DELETE",
              "These methods are allowed. Used in the preflight",
            ],
            [
              "Access-Control-Allow-Headers: content-type, authorization",
              "These request headers are allowed. Used in the preflight",
            ],
            ["Access-Control-Max-Age: 600", "Remember the preflight answer for ten minutes"],
          ],
        },
        points: [
          "The star: Access-Control-Allow-Origin: * means everybody may read. This is good for public data. With cookies, the browser does not accept the star. You must name the origin.",
          'mode: "no-cors" is not a solution. The request is sent, but your script gets an empty answer that it cannot read.',
        ],
      },
      {
        heading: "Preflight: the question before the request",
        body: "Some requests are special, for example DELETE, or a POST with JSON. An old server that has never heard of CORS might not expect them from a foreign page. So the browser asks first.\n\nIt sends OPTIONS with the question: may this origin send this method with these headers? Only after a yes does it send the real request. If the answer is no, the real request is never sent.",
        table: {
          columns: ["Request", "Preflight?"],
          rows: [
            ["GET without special headers", "No"],
            ["POST from a normal form", "No"],
            ["POST with Content-Type: application/json", "Yes"],
            ["PUT, PATCH, DELETE", "Yes"],
            ["Any request with an Authorization header", "Yes"],
          ],
        },
        points: [
          "The preflight carries no cookies and no login. If your login check answers 401 to OPTIONS, everything breaks. So CORS must come before the login check.",
        ],
        code: {
          language: "js",
          title: "cors.mjs: a list of friends, and an answer for the preflight",
          code: `import http from "node:http";

const friends = new Set(["https://app.shop.com", "http://localhost:3000"]);

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;
  res.setHeader("Vary", "Origin"); // the reply depends on who asks: tell the caches
  if (friends.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "content-type");
    res.writeHead(204).end(); // no login check here: the preflight has no cookies
    return;
  }
  res.end("my orders");
});

server.listen(4003, "127.0.0.1", async () => {
  for (const origin of ["https://app.shop.com", "https://evil.com"]) {
    const reply = await fetch("http://127.0.0.1:4003/", { headers: { origin } });
    const allowed = reply.headers.get("access-control-allow-origin");
    console.log(origin, "| permission:", allowed, "| text:", await reply.text());
  }
  server.close();
});
// https://app.shop.com | permission: https://app.shop.com | text: my orders
// https://evil.com | permission: null | text: my orders
// Node.js can read both answers. Only a browser would hide the second one.`,
        },
      },
      {
        heading: "Cookies, and the three words that protect them",
        body: "The server sends Set-Cookie once. After that, the browser sends the cookie with every request to this host by itself. That is comfortable, and it is also the danger. Three words make it safe.",
        table: {
          columns: ["Word", "What it does", "Against what"],
          rows: [
            [
              "HttpOnly",
              "JavaScript cannot read the cookie",
              "A foreign script in your page that steals the login (XSS)",
            ],
            ["Secure", "The cookie travels only over https", "Somebody who listens on the way"],
            [
              "SameSite=Lax",
              "Not sent when a foreign site sends a POST or a fetch. Sent when the user clicks a link to you",
              "CSRF: foreign pages that act in your name",
            ],
            [
              "SameSite=Strict",
              "Never sent when the user comes from a foreign site",
              "The same, stronger. But after a click in a mail, the user looks logged out",
            ],
            [
              "SameSite=None; Secure",
              "Sent always, also inside foreign pages",
              "No protection. Only for things such as embedded widgets",
            ],
          ],
        },
        points: [
          "A good login cookie looks like this: sid=…; HttpOnly; Secure; SameSite=Lax; Path=/.",
          "Without SameSite, Chrome takes Lax. Other browsers do not all do this, so always write it yourself.",
        ],
      },
      {
        heading: "Cookie or token in localStorage?",
        body: "You will be asked this in interviews. Both can work. The difference is which attack you must think about.",
        table: {
          columns: ["Compare", "HttpOnly cookie", "Token in localStorage"],
          rows: [
            ["Can a foreign script in my page steal it?", "No", "Yes"],
            ["Is it sent by itself?", "Yes, so think about CSRF", "No, your code adds it"],
            [
              "Works well for",
              "Websites with their own API",
              "Phone apps and APIs for others (there, use safe storage)",
            ],
          ],
        },
        points: [
          "For a normal website, an HttpOnly cookie with SameSite=Lax is a good default.",
          "The easiest setup: page and API on the same address, for example shop.com and shop.com/api. Then you need no CORS and have fewer cookie problems.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Can page and API share one address?",
        ifYes: "Do that. Then there is no CORS.",
        ifNo: "Name the exact origins that may read, in one list on the server.",
      },
      {
        question: "Do your requests use cookies?",
        ifYes:
          'credentials: "include" in fetch, the exact origin and Allow-Credentials on the server. No star.',
        ifNo: "For public data without login, the star is fine.",
      },
      {
        question: "Could a foreign page start this action in the name of the user?",
        ifYes:
          "SameSite cookie, and for important things also a CSRF token or a check of the Origin header.",
        ifNo: "Reading only? Then the same-origin rule protects you.",
      },
    ],
    howItWorks: [
      "A script on app.shop.com calls api.shop.com.",
      "The browser sees another origin and adds the header Origin: https://app.shop.com.",
      "For a special request, it first asks with OPTIONS and waits for a yes.",
      "It sends the real request. Cookies go along if fetch asks for it and SameSite allows it.",
      "The server answers and adds the permission header if this origin is on its list.",
      "The browser compares. If it fits, your script gets the answer. If not, you see a CORS error.",
    ],
    wordsToKnow: [
      { term: "Origin", plain: "Scheme, host and port together." },
      { term: "Site", plain: "The main domain, for example shop.com with all its subdomains." },
      {
        term: "Same-origin policy",
        plain: "The browser rule: a script reads only answers from its own origin.",
      },
      { term: "CORS", plain: "Reply headers with which a server allows other origins to read." },
      { term: "Preflight", plain: "The OPTIONS question before a special request." },
      { term: "Credentials", plain: "Things that show who you are, mostly cookies." },
      {
        term: "Cookie",
        plain: "A small text that the browser keeps and sends back to the same server.",
      },
      { term: "HttpOnly", plain: "JavaScript cannot see this cookie." },
      {
        term: "SameSite",
        plain: "Says if the cookie is sent when a foreign site starts the request.",
      },
      { term: "CSRF", plain: "A foreign page that makes your browser do something in your name." },
      { term: "XSS", plain: "A foreign script that runs inside your page." },
    ],
    realWork: [
      {
        situation: "Red error in the console: blocked by CORS policy",
        notice: "The same request works in Postman or curl.",
        think:
          "Only the browser checks this. Which server gives the answer, and does it name my origin?",
        act: "Add the origin of the page on the API server. Compare each letter: http or https, port, no slash at the end.",
      },
      {
        situation: "You see a CORS error, but only sometimes",
        notice: "It happens together with 500 or 502.",
        think: "The error page comes from the proxy or from a crash, without the CORS headers.",
        act: "Look at the status in the Network tab and fix the real error. Then add the CORS headers to error replies too.",
      },
      {
        situation: "The login works, but the next request is not logged in",
        notice: "In the browser tools you see Set-Cookie, but the cookie is not sent.",
        think: "Another origin: did fetch ask for cookies? Another site: does SameSite block it?",
        act: 'credentials: "include" in fetch, exact origin and Allow-Credentials on the server. Use one site for both, for example app. and api. of the same domain.',
      },
      {
        situation: "GET works, but POST and DELETE fail",
        notice: "In the Network tab, an OPTIONS request is red with 401 or 404.",
        think: "The preflight has no cookie, and my login check refuses it.",
        act: "Put CORS before the login check, and answer OPTIONS with 204.",
      },
      {
        situation: "A customer wants to use your widget inside their own site",
        notice: "The login is lost inside the frame.",
        think:
          "From the view of the browser, your cookie is now foreign there. Many browsers block or separate these cookies.",
        act: "SameSite=None; Secure; Partitioned, or better, a short-lived token for the widget without any cookie.",
      },
      {
        situation: "A security test says: the API accepts every origin",
        notice:
          "The code copies the Origin header into the answer, together with credentials: true.",
        think: "Then every page in the world can read the data of logged-in users.",
        act: 'Use a fixed list and compare the whole text. Do not use endsWith("shop.com"), because evilshop.com would also fit.',
      },
    ],
    realWorldUse:
      "This app: SkillForge loads data on the server of Next.js. The browser talks to only one address, so CORS is not needed.\n\nStripe: the card form comes from Stripe in a frame of its own. Because of the same-origin rule, not even the shop can read the card number.\n\nPublic APIs, for example for weather or maps: they send the star, because everybody may read the data.\n\nSites such as GitHub: the login cookie is HttpOnly, Secure and SameSite. A script in the page cannot read it.",
    edgeCases: [
      "It works with localhost, but not with 127.0.0.1: for the browser, these are two different hosts. Fix: use one of them everywhere, in the address bar, in the API address and in the list.",
      "Slash at the end: the list has https://app.shop.com/, but the browser sends it without the slash. Fix: compare with the exact text that the browser sends.",
      "The header is there twice: Nginx and the app both add Access-Control-Allow-Origin. The browser does not accept two. Fix: do it in one place only.",
      "GET that changes something: SameSite=Lax sends the cookie when a user clicks a link. If /logout or /delete is a GET, a foreign link can start it. Fix: changes only with POST, PUT, PATCH or DELETE.",
      "The old answer from the CDN: the answer for origin A was saved and is given to origin B. Fix: send Vary: Origin, always, not only for friends.",
    ],
    seniorEdgeCases: [
      "Blocked, but done: a simple POST from a foreign page reaches your server and runs, although the page cannot read the answer. CORS is no protection against CSRF. SameSite, a token or a check of the Origin header is.",
      "The trap of JSON without a check: if your API also reads JSON that is sent as text/plain, a foreign page can send it without a preflight. Accept only application/json.",
      "A subdomain that you no longer control: if old.shop.com points to a service that somebody else can take over, this person is on the same site as you. SameSite does not help then. Remove old DNS records.",
      "How long is a preflight remembered? You can write what you want, but Chrome keeps it for two hours at most, Firefox for one day.",
      "Name your cookie __Host-sid: the browser then accepts it only with Secure, with Path=/ and without Domain. A subdomain cannot overwrite it.",
      "Reading a header: by default, your script sees only a few reply headers. If the page needs X-Total-Count, the server must allow it with Access-Control-Expose-Headers.",
    ],
    codeExample: {
      language: "js",
      title: "cookie.mjs: a safe login cookie, and a check who is asking",
      code: `import http from "node:http";
import { randomUUID } from "node:crypto";

const MY_ORIGIN = "https://app.shop.com";
const sessions = new Map(); // in real life: Redis or Postgres

const server = http.createServer((req, res) => {
  const changesSomething = !["GET", "HEAD", "OPTIONS"].includes(req.method);
  if (changesSomething && req.headers.origin !== MY_ORIGIN) {
    return res.writeHead(403).end("not from our page");
  }
  if (req.url === "/login" && req.method === "POST") {
    const id = randomUUID();
    sessions.set(id, "asha");
    res.setHeader("Set-Cookie", "sid=" + id + "; HttpOnly; Secure; SameSite=Lax; Path=/");
    return res.end("welcome");
  }
  const id = /(?:^|; )sid=([^;]+)/.exec(req.headers.cookie ?? "")?.[1];
  const user = sessions.get(id);
  if (!user) return res.writeHead(401).end("who are you?");
  res.end("hello " + user);
});

server.listen(4003, "127.0.0.1", async () => {
  const call = async (path, method, headers) => {
    const reply = await fetch("http://127.0.0.1:4003" + path, { method, headers });
    console.log(method, path, reply.status, await reply.text());
    return reply;
  };
  await call("/me", "GET"); // 401 who are you?
  await call("/login", "POST", { origin: "https://evil.com" }); // 403 not from our page
  const login = await call("/login", "POST", { origin: MY_ORIGIN }); // 200 welcome
  const cookie = login.headers.get("set-cookie").split(";")[0];
  await call("/me", "GET", { cookie }); // 200 hello asha
  server.close();
});`,
    },
    fadedCode: {
      title: "Allow the right page to read",
      prompt:
        "The page is https://app.shop.com, and it sends cookies. Which line lets the browser hand over the answer?",
      codeBefore: `app.addHook("onRequest", async (request, reply) => {
  reply.header("Vary", "Origin");
  reply.header("Access-Control-Allow-Credentials", "true");
`,
      codeAfter: `
});`,
      options: [
        {
          label: '  reply.header("Access-Control-Allow-Origin", "*");',
          isCorrect: false,
          feedback: "With cookies, the browser does not accept the star.",
        },
        {
          label: '  reply.header("Access-Control-Allow-Origin", "https://app.shop.com");',
          isCorrect: true,
          feedback: "The exact origin, without a slash at the end.",
        },
        {
          label: '  reply.header("Access-Control-Allow-Origin", request.headers.origin);',
          isCorrect: false,
          feedback:
            "It works, but for every page in the world, also for evil.com. Never do this together with cookies.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "A request works in curl, but the browser shows a CORS error.",
        choices: [
          "The API is down",
          "The API does not name the origin of the page",
          "The internet is slow",
        ],
        answer: "The API does not name the origin of the page",
        why: "curl does not check CORS. Only browsers do.",
      },
      {
        scenario: "Are https://shop.com and https://shop.com:8443 the same origin?",
        choices: ["No", "Yes", "Only with cookies"],
        answer: "No",
        why: "The port is part of the origin.",
      },
      {
        scenario: "Which word stops a foreign script in your page from reading the login cookie?",
        choices: ["Secure", "SameSite", "HttpOnly"],
        answer: "HttpOnly",
        why: "Then document.cookie does not show it.",
      },
      {
        scenario: "An OPTIONS request gets 401, and the DELETE is never sent.",
        choices: [
          "Let OPTIONS pass before the login check",
          "Send the cookie with OPTIONS",
          "Use GET to delete",
        ],
        answer: "Let OPTIONS pass before the login check",
        why: "The preflight never carries cookies.",
      },
      {
        scenario: "evil.com sends a hidden form to bank.com/transfer. What stops it?",
        choices: ["CORS", "HttpOnly", "SameSite=Lax"],
        answer: "SameSite=Lax",
        why: "The cookie is not sent, so the bank does not know who it is. CORS would only hide the answer.",
      },
      {
        scenario: "A public list of holidays, no login. Which value fits?",
        choices: ["The origin of each visitor", "A star", "No header"],
        answer: "A star",
        why: "Everybody may read it, and no cookies are used.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the same-origin policy, and what does it protect?",
        "What is CORS, and who checks it?",
        "When does the browser send a preflight?",
        "Explain HttpOnly, Secure and SameSite.",
        "What is the difference between XSS and CSRF?",
        "Where would you store a login: cookie or localStorage?",
      ],
      qa: [
        {
          question: "Explain CORS in simple words.",
          sampleAnswer:
            "A script may read answers only from its own origin: same scheme, host and port. This protects users, because the browser sends their cookies by itself.\n\nWith CORS, a server can make an exception and name the origins that may read its answers. The browser compares the header with the page. It is not a protection for the API, because programs outside the browser ignore it.",
        },
        {
          question: "Does CORS protect against CSRF?",
          sampleAnswer:
            "No. A simple request, for example a form, reaches the server and runs. CORS only decides if the page may read the answer.\n\nAgainst CSRF, I use SameSite=Lax on the login cookie, no changes with GET, and for important actions a CSRF token or a check of the Origin header.",
        },
        {
          question: "Where do you keep the login of a web app?",
          sampleAnswer:
            "In a cookie with HttpOnly, Secure and SameSite=Lax. If somebody manages to run a script in my page, it cannot copy the login and take it away.\n\nWith localStorage, every script on the page can read the token. The cookie is sent by itself, so I must think about CSRF, but SameSite covers most of it. HttpOnly does not make XSS harmless, so I must still prevent it.",
        },
        {
          question: "GET works, but your PUT fails with a CORS error. How do you search?",
          sampleAnswer:
            "PUT needs a preflight, so I look at the OPTIONS request in the Network tab. Mostly it gets 401 because a login check comes first, or 404 because there is no route for it, or the method is not in Allow-Methods.\n\nI answer OPTIONS before the login check and name origin, method and headers. Then I look at the PUT itself, because its reply also needs the origin header.",
        },
      ],
    },
    quiz: {
      question:
        "A page on evil.com sends a normal GET to your API. Your API sends no CORS headers. What happens?",
      options: [
        {
          label: "The request never leaves the browser",
          isCorrect: false,
          feedback: "Only special requests are stopped by the preflight. A simple GET is sent.",
        },
        {
          label: "Your server answers, but the page cannot read it",
          isCorrect: true,
          feedback: "Right. The server did the work. The browser hides the answer from the script.",
        },
        {
          label: "The page can read the answer",
          isCorrect: false,
          feedback: "Without the permission header, the browser does not give it to the script.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Browser-നുള്ളിലെ സുരക്ഷാ നിയമങ്ങൾ",
        oneLiner:
          "നിങ്ങൾ പല sites തുറന്നിട്ടുണ്ട്, എല്ലാത്തിന്റെയും login cookies browser-ന്റെ കൈയിലാണ്. ഒരു site മറ്റൊന്നിന്റെ ഡാറ്റ വായിക്കുന്നത് same-origin നിയമം തടയുന്നു. ഈ site-ന് എന്റെ മറുപടി വായിക്കാം എന്ന് server പറയുന്ന രീതിയാണ് CORS. ഇത് പരിശോധിക്കുന്നത് browser ആണ്, server അല്ല.",
        whatIsIt:
          "Origin-ന് മൂന്ന് ഭാഗമുണ്ട്: scheme (https), host (app.shop.com), port (443). ഒന്ന് മാറിയാൽ origin വേറെയായി.\n\nBrowser-ന്റെ നിയമം: ഒരു origin-ലെ JavaScript മറ്റൊരു origin-ൽ നിന്നുള്ള മറുപടി വായിക്കരുത്. Request അയക്കാൻ പലപ്പോഴും കഴിയും. പക്ഷേ മറുപടി കാണാൻ കിട്ടില്ല.\n\nCross-Origin Resource Sharing എന്നതാണ് CORS. ഏതാനും reply headers മാത്രം. ഏതൊക്കെ origins-ന് തന്റെ മറുപടി വായിക്കാം എന്ന് അവ വഴി server browser-നോട് പറയും.\n\nServer browser-ന് കൊടുക്കുന്ന ഒരു ചെറിയ text ആണ് cookie. Browser അത് സൂക്ഷിച്ച്, ഈ server-ലേക്കുള്ള ഓരോ request-ന്റെ കൂടെയും സ്വയം തിരികെ അയക്കും. ഒരു site നിങ്ങളുടെ login ഓർക്കുന്നത് ഇങ്ങനെയാണ്.",
        whyItMatters:
          "ഈ നിയമം ഇല്ലെന്ന് കരുതുക. നിങ്ങൾ mail-ൽ login ചെയ്തിരിക്കുന്നു. രസമുള്ള video ഉള്ള ഒരു page തുറക്കുന്നു. അതിലെ script mail server-നോട് എല്ലാ messages-ഉം ചോദിക്കുന്നു. Browser നിങ്ങളുടെ cookie ചേർക്കും, ആ page-ന് mails മുഴുവൻ കിട്ടും.\n\nCookies സ്വയം പോകുന്നതുകൊണ്ട് രണ്ട് തരം ആക്രമണം സാധ്യമാണ്. അന്യ page നിങ്ങളുടെ ഡാറ്റ വായിക്കാൻ ശ്രമിക്കും. ഇത് same-origin നിയമം തടയും. അല്ലെങ്കിൽ നിങ്ങളുടെ പേരിൽ എന്തെങ്കിലും ചെയ്യാൻ ശ്രമിക്കും. ഇതാണ് CSRF, മിക്കതും SameSite cookies തടയും.\n\nദിവസേനയുള്ള ജോലിയിൽ ഏറ്റവും സാധാരണമായ errors-ൽ ഒന്നാണ് CORS. ആര് എന്ത് പരിശോധിക്കുന്നു എന്ന് അറിഞ്ഞാൽ രണ്ട് മിനിറ്റിൽ ശരിയാക്കാം. ഇല്ലെങ്കിൽ ശരിയാകുന്നത് വരെ internet-ൽ നിന്ന് headers പകർത്തും, ചിലപ്പോൾ ഒരു പഴുതും തുറക്കും.",
        analogy:
          "ബാങ്ക്, കട, റെസ്റ്റോറന്റ് എന്നിവയുടെ നിങ്ങളുടെ അംഗത്വ കാർഡുകൾ വീട്ടിലെ സഹായിയുടെ കൈയിലുണ്ട്. വാതിൽക്കൽ ഒരു അപരിചിതൻ പറയുന്നു: ബാങ്കിൽ പോയി എത്ര പണമുണ്ടെന്ന് ചോദിക്കൂ.\n\nസഹായി ബാങ്കിലേക്ക് പോയേക്കാം. പക്ഷേ മറുപടി അപരിചിതന് കൊടുക്കില്ല. അതാണ് same-origin നിയമം.\n\nബാങ്കിന് മറുപടിയിൽ എഴുതാം: ഇയാൾക്ക് ഇത് വായിക്കാൻ ഞാൻ അനുവാദം കൊടുക്കുന്നു. അപ്പോൾ സഹായി അത് കൈമാറും. ആ കുറിപ്പാണ് CORS. ബാങ്ക് എഴുതിയത് സഹായി അനുസരിക്കുന്നു എന്ന് മാത്രം.",
        analogyTable: {
          columns: ["വീട്ടിൽ", "Browser-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["നിങ്ങളുടെ സഹായി", "Browser", "കാർഡുകൾ കൊണ്ടുനടക്കുന്നു, നിയമം പാലിക്കുന്നു"],
            ["വാതിൽക്കലെ അപരിചിതൻ", "മറ്റൊരു origin-ലെ page", "ചോദിക്കാം, പക്ഷേ മറുപടി കിട്ടില്ല"],
            ["അംഗത്വ കാർഡ്", "Cookie", "ഓരോ സന്ദർശനത്തിലും നിങ്ങൾ ആരെന്ന് കാണിക്കുന്നു"],
            ["ഇയാൾക്ക് വായിക്കാം എന്ന് ബാങ്ക്", "Access-Control-Allow-Origin", "വായിക്കാനുള്ള അനുവാദം"],
            [
              "ആദ്യം ചോദിക്കുന്നത്: ഇങ്ങനെയൊരു കത്ത് കൊണ്ടുവരട്ടെ?",
              "Preflight (OPTIONS)",
              "പ്രത്യേക requests-ന് മുൻപുള്ള ചോദ്യം",
            ],
            ["ഞാൻ തുറക്കുന്ന വാതിലുകൾക്ക് മാത്രമുള്ള കാർഡ്", "SameSite", "അന്യ page ചോദിക്കുമ്പോൾ cookie അയക്കില്ല"],
          ],
        },
        sections: [
          {
            heading: "ഒരേ origin എന്നാൽ എന്ത്?",
            body: "Scheme, host, port എന്നിവ താരതമ്യം ചെയ്യുക. Path പ്രശ്നമല്ല. നിങ്ങളുടെ page https://app.shop.com ആണ്.",
            table: {
              columns: ["Address", "ഒരേ origin?", "എന്തുകൊണ്ട്"],
              rows: [
                ["https://app.shop.com/orders", "അതെ", "Path മാത്രം വേറെ"],
                ["http://app.shop.com", "അല്ല", "Scheme വേറെ"],
                ["https://api.shop.com", "അല്ല", "Host വേറെ"],
                ["https://app.shop.com:8443", "അല്ല", "Port വേറെ"],
              ],
            },
            points: [
              "http://localhost:3000-ഉം http://localhost:3001-ഉം രണ്ട് origins ആണ്. അതുകൊണ്ടാണ് മിക്കവാറും എല്ലാ developer-ഉം ആദ്യ ആഴ്ചയിൽ തന്നെ CORS കാണുന്നത്.",
              "രണ്ടാമതൊരു വാക്കുണ്ട്: site. app.shop.com-ഉം api.shop.com-ഉം വേറെ origins ആണ്, പക്ഷേ ഒരേ site, shop.com. CORS നോക്കുന്നത് origin. SameSite cookies നോക്കുന്നത് site. ഈ രണ്ട് വാക്കുകൾ വേർതിരിച്ചറിഞ്ഞാൽ പകുതി ആശയക്കുഴപ്പം മാറും.",
            ],
          },
          {
            heading: "CORS error-ന്റെ യഥാർത്ഥ അർത്ഥം",
            body: "Console പറയുന്നു: blocked by CORS policy. Request പോയതേയില്ല എന്ന് തോന്നും. ലളിതമായ requests-ന്റെ കാര്യത്തിൽ അത് തെറ്റാണ്.\n\nRequest server-ൽ എത്തി, server ജോലി ചെയ്തു, മറുപടി തന്നു. പിന്നെ browser അനുവാദ header നോക്കി, കണ്ടില്ല, അതുകൊണ്ട് മറുപടി script-ൽ നിന്ന് മറച്ചു.\n\nഅതുകൊണ്ട് പരിഹാരം എപ്പോഴും മറുപടി തരുന്ന server-ലാണ്. Fetch-ൽ എന്ത് മാറ്റിയാലും ശരിയാകില്ല.",
            table: {
              columns: ["Reply header", "എന്ത് പറയുന്നു"],
              rows: [
                [
                  "Access-Control-Allow-Origin: https://app.shop.com",
                  "ഈ origin-ന് എന്റെ മറുപടി വായിക്കാം",
                ],
                ["Access-Control-Allow-Credentials: true", "Cookies ഉള്ളപ്പോഴും"],
                [
                  "Access-Control-Allow-Methods: GET, POST, DELETE",
                  "ഈ methods ആകാം. Preflight-ൽ ഉപയോഗിക്കുന്നു",
                ],
                [
                  "Access-Control-Allow-Headers: content-type, authorization",
                  "ഈ request headers ആകാം. Preflight-ൽ ഉപയോഗിക്കുന്നു",
                ],
                ["Access-Control-Max-Age: 600", "Preflight ഉത്തരം പത്ത് മിനിറ്റ് ഓർക്കുക"],
              ],
            },
            points: [
              "നക്ഷത്രം: Access-Control-Allow-Origin: * എന്നാൽ എല്ലാവർക്കും വായിക്കാം. പൊതു ഡാറ്റയ്ക്ക് നല്ലത്. Cookies ഉണ്ടെങ്കിൽ browser നക്ഷത്രം സ്വീകരിക്കില്ല. Origin-ന്റെ പേര് പറയണം.",
              'mode: "no-cors" പരിഹാരമല്ല. Request പോകും, പക്ഷേ script-ന് കിട്ടുന്നത് വായിക്കാൻ കഴിയാത്ത ശൂന്യമായ മറുപടിയാണ്.',
            ],
          },
          {
            heading: "Preflight: request-ന് മുൻപുള്ള ചോദ്യം",
            body: "ചില requests പ്രത്യേകമാണ്, ഉദാഹരണത്തിന് DELETE, അല്ലെങ്കിൽ JSON ഉള്ള POST. CORS-നെക്കുറിച്ച് കേട്ടിട്ടില്ലാത്ത പഴയ server ഒരു അന്യ page-ൽ നിന്ന് ഇത് പ്രതീക്ഷിക്കില്ല. അതുകൊണ്ട് browser ആദ്യം ചോദിക്കും.\n\nഅത് OPTIONS അയക്കും: ഈ origin-ന് ഈ headers-ഓടെ ഈ method അയക്കാമോ? അതെ എന്ന് കിട്ടിയാൽ മാത്രം യഥാർത്ഥ request അയക്കും. ഇല്ല എന്നാണെങ്കിൽ യഥാർത്ഥ request ഒരിക്കലും പോകില്ല.",
            code: {
              language: "js",
              title: "cors.mjs: a list of friends, and an answer for the preflight",
              code: `import http from "node:http";

const friends = new Set(["https://app.shop.com", "http://localhost:3000"]);

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;
  res.setHeader("Vary", "Origin"); // the reply depends on who asks: tell the caches
  if (friends.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "content-type");
    res.writeHead(204).end(); // no login check here: the preflight has no cookies
    return;
  }
  res.end("my orders");
});

server.listen(4003, "127.0.0.1", async () => {
  for (const origin of ["https://app.shop.com", "https://evil.com"]) {
    const reply = await fetch("http://127.0.0.1:4003/", { headers: { origin } });
    const allowed = reply.headers.get("access-control-allow-origin");
    console.log(origin, "| permission:", allowed, "| text:", await reply.text());
  }
  server.close();
});
// https://app.shop.com | permission: https://app.shop.com | text: my orders
// https://evil.com | permission: null | text: my orders
// Node.js can read both answers. Only a browser would hide the second one.`,
            },
            table: {
              columns: ["Request", "Preflight ഉണ്ടോ?"],
              rows: [
                ["പ്രത്യേക headers ഇല്ലാത്ത GET", "ഇല്ല"],
                ["സാധാരണ form-ൽ നിന്നുള്ള POST", "ഇല്ല"],
                ["Content-Type: application/json ഉള്ള POST", "ഉണ്ട്"],
                ["PUT, PATCH, DELETE", "ഉണ്ട്"],
                ["Authorization header ഉള്ള ഏത് request-ഉം", "ഉണ്ട്"],
              ],
            },
            points: [
              "Preflight-ൽ cookies-ഓ login-ഓ ഇല്ല. Login പരിശോധന OPTIONS-ന് 401 പറഞ്ഞാൽ എല്ലാം തകരും. അതുകൊണ്ട് CORS login പരിശോധനയ്ക്ക് മുൻപ് വരണം.",
            ],
          },
          {
            heading: "Cookies, അവയെ സംരക്ഷിക്കുന്ന മൂന്ന് വാക്കുകൾ",
            body: "Server ഒരിക്കൽ Set-Cookie അയക്കും. പിന്നെ ഈ host-ലേക്കുള്ള ഓരോ request-ന്റെ കൂടെയും browser അത് സ്വയം അയക്കും. അത് സൗകര്യമാണ്, അപകടവും അതുതന്നെ. മൂന്ന് വാക്കുകൾ അതിനെ സുരക്ഷിതമാക്കും.",
            table: {
              columns: ["വാക്ക്", "എന്ത് ചെയ്യുന്നു", "എന്തിനെതിരെ"],
              rows: [
                [
                  "HttpOnly",
                  "JavaScript-ന് cookie വായിക്കാൻ കഴിയില്ല",
                  "നിങ്ങളുടെ page-ൽ കയറി login മോഷ്ടിക്കുന്ന അന്യ script (XSS)",
                ],
                ["Secure", "Cookie https വഴി മാത്രം പോകും", "വഴിയിൽ കേൾക്കുന്നയാൾ"],
                [
                  "SameSite=Lax",
                  "അന്യ site POST-ഓ fetch-ഓ അയച്ചാൽ പോകില്ല. User ഒരു link അമർത്തി വന്നാൽ പോകും",
                  "CSRF: നിങ്ങളുടെ പേരിൽ പ്രവർത്തിക്കുന്ന അന്യ pages",
                ],
                [
                  "SameSite=Strict",
                  "User അന്യ site-ൽ നിന്ന് വന്നാൽ ഒരിക്കലും പോകില്ല",
                  "അതുതന്നെ, കൂടുതൽ ശക്തം. പക്ഷേ mail-ലെ link അമർത്തി വന്നാൽ login ഇല്ലാത്തതുപോലെ തോന്നും",
                ],
                [
                  "SameSite=None; Secure",
                  "എപ്പോഴും പോകും, അന്യ pages-നുള്ളിലും",
                  "സംരക്ഷണമില്ല. Embed ചെയ്ത widgets പോലുള്ളവയ്ക്ക് മാത്രം",
                ],
              ],
            },
            points: [
              "നല്ലൊരു login cookie ഇങ്ങനെയാണ്: sid=…; HttpOnly; Secure; SameSite=Lax; Path=/.",
              "SameSite ഇല്ലെങ്കിൽ Chrome Lax എടുക്കും. എല്ലാ browsers-ഉം അങ്ങനെയല്ല, അതുകൊണ്ട് എപ്പോഴും സ്വയം എഴുതുക.",
            ],
          },
          {
            heading: "Cookie-യോ localStorage-ലെ token-ഓ?",
            body: "Interview-ൽ ഇത് ചോദിക്കും. രണ്ടും ശരിയാക്കാം. ഏത് ആക്രമണത്തെക്കുറിച്ച് ചിന്തിക്കണം എന്നതാണ് വ്യത്യാസം.",
            table: {
              columns: ["താരതമ്യം", "HttpOnly cookie", "localStorage-ലെ token"],
              rows: [
                ["എന്റെ page-ലെ അന്യ script-ന് മോഷ്ടിക്കാമോ?", "ഇല്ല", "ഉവ്വ്"],
                ["സ്വയം പോകുമോ?", "ഉവ്വ്, അതുകൊണ്ട് CSRF ചിന്തിക്കുക", "ഇല്ല, നിങ്ങളുടെ കോഡ് ചേർക്കും"],
                [
                  "എന്തിന് നല്ലത്",
                  "സ്വന്തം API ഉള്ള websites",
                  "Phone apps, മറ്റുള്ളവർക്കുള്ള APIs (അവിടെ സുരക്ഷിത storage ഉപയോഗിക്കുക)",
                ],
              ],
            },
            points: [
              "സാധാരണ website-ന് SameSite=Lax ഉള്ള HttpOnly cookie നല്ല തുടക്കമാണ്.",
              "ഏറ്റവും എളുപ്പം: page-ഉം API-യും ഒരേ address-ൽ, ഉദാഹരണത്തിന് shop.com, shop.com/api. അപ്പോൾ CORS വേണ്ട, cookie പ്രശ്നങ്ങളും കുറവ്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "Page-നും API-ക്കും ഒരേ address പങ്കിടാമോ?",
            ifYes: "അങ്ങനെ ചെയ്യുക. അപ്പോൾ CORS ഇല്ല.",
            ifNo: "വായിക്കാവുന്ന origins കൃത്യമായി server-ലെ ഒരു പട്ടികയിൽ എഴുതുക.",
          },
          {
            question: "Requests-ൽ cookies ഉണ്ടോ?",
            ifYes:
              'Fetch-ൽ credentials: "include", server-ൽ കൃത്യമായ origin-ഉം Allow-Credentials-ഉം. നക്ഷത്രം അരുത്.',
            ifNo: "Login ഇല്ലാത്ത പൊതു ഡാറ്റയ്ക്ക് നക്ഷത്രം മതി.",
          },
          {
            question: "ഒരു അന്യ page-ന് user-ന്റെ പേരിൽ ഈ പ്രവൃത്തി തുടങ്ങാമോ?",
            ifYes: "SameSite cookie, പ്രധാന കാര്യങ്ങൾക്ക് CSRF token അല്ലെങ്കിൽ Origin header പരിശോധനയും.",
            ifNo: "വായിക്കുക മാത്രമാണോ? എങ്കിൽ same-origin നിയമം സംരക്ഷിക്കും.",
          },
        ],
        howItWorks: [
          "app.shop.com-ലെ ഒരു script api.shop.com-നെ വിളിക്കുന്നു.",
          "മറ്റൊരു origin ആണെന്ന് browser കാണുന്നു, Origin: https://app.shop.com എന്ന header ചേർക്കുന്നു.",
          "പ്രത്യേക request ആണെങ്കിൽ ആദ്യം OPTIONS വഴി ചോദിച്ച് അതെ എന്നതിനായി കാത്തിരിക്കുന്നു.",
          "യഥാർത്ഥ request അയക്കുന്നു. Fetch ആവശ്യപ്പെടുകയും SameSite അനുവദിക്കുകയും ചെയ്താൽ cookies കൂടെ പോകും.",
          "Server മറുപടി തരുന്നു, ഈ origin പട്ടികയിലുണ്ടെങ്കിൽ അനുവാദ header ചേർക്കുന്നു.",
          "Browser താരതമ്യം ചെയ്യുന്നു. ശരിയെങ്കിൽ script-ന് മറുപടി കിട്ടും. ഇല്ലെങ്കിൽ CORS error.",
        ],
        wordsToKnow: [
          { term: "Origin", plain: "Scheme, host, port എന്നിവ ചേർന്നത്." },
          { term: "Site", plain: "പ്രധാന domain, ഉദാഹരണത്തിന് എല്ലാ subdomains-ഓടും കൂടിയ shop.com." },
          {
            term: "Same-origin policy",
            plain: "Browser-ന്റെ നിയമം: script-ന് സ്വന്തം origin-ന്റെ മറുപടികൾ മാത്രം വായിക്കാം.",
          },
          { term: "CORS", plain: "മറ്റ് origins-ന് വായിക്കാൻ server അനുവാദം കൊടുക്കുന്ന reply headers." },
          { term: "Preflight", plain: "പ്രത്യേക request-ന് മുൻപുള്ള OPTIONS ചോദ്യം." },
          { term: "Credentials", plain: "നിങ്ങൾ ആരെന്ന് കാണിക്കുന്നവ, മിക്കപ്പോഴും cookies." },
          { term: "Cookie", plain: "Browser സൂക്ഷിച്ച് അതേ server-ലേക്ക് തിരികെ അയക്കുന്ന ചെറിയ text." },
          { term: "HttpOnly", plain: "ഈ cookie JavaScript-ന് കാണാൻ കഴിയില്ല." },
          { term: "SameSite", plain: "അന്യ site request തുടങ്ങുമ്പോൾ cookie അയക്കണോ എന്ന് പറയുന്നു." },
          { term: "CSRF", plain: "നിങ്ങളുടെ പേരിൽ browser-നെക്കൊണ്ട് എന്തെങ്കിലും ചെയ്യിക്കുന്ന അന്യ page." },
          { term: "XSS", plain: "നിങ്ങളുടെ page-നുള്ളിൽ ഓടുന്ന അന്യ script." },
        ],
        whenToUse:
          "Page-നും API-ക്കും വേറെ addresses ആകുമ്പോൾ ഇത് നേരിടും, ഉദാഹരണത്തിന് localhost:3000-ഉം localhost:3001-ഉം, അല്ലെങ്കിൽ app.shop.com-ഉം api.shop.com-ഉം.\n\nCookies ഉള്ള എല്ലാ login-നും, console ചുവന്ന CORS error കാണിക്കുമ്പോഴെല്ലാം ഇത് വേണം.",
        complexityOrCost:
          "ചില requests-ന് മുൻപ് ഒരു ചോദ്യം വേണം, അതാണ് preflight. ഒരു round trip കൂടി. ആ ഉത്തരം browser-ന് കുറച്ചുനേരം ഓർക്കാം.\n\nPage-ഉം API-യും ഒരേ address പങ്കിട്ടാൽ CORS വേണ്ടേ വേണ്ട.",
        commonTrap:
          "CORS നിങ്ങളുടെ API-യെ സംരക്ഷിക്കുമെന്ന് കരുതുന്നത്.\n\nഇല്ല. curl, scripts, മറ്റ് servers എന്നിവ അത് പൂർണ്ണമായി അവഗണിക്കും. CORS സംരക്ഷിക്കുന്നത് browser ഉപയോഗിക്കുന്ന ആളുകളെയാണ്. API-ക്ക് സ്വന്തം login-ഉം പരിശോധനകളും വേണം.",
        realWork: [
          {
            situation: "Console-ൽ ചുവന്ന error: blocked by CORS policy",
            notice: "അതേ request Postman-ലോ curl-ലോ ശരിയാണ്.",
            think: "Browser മാത്രമേ ഇത് പരിശോധിക്കൂ. മറുപടി തരുന്നത് ഏത് server, അത് എന്റെ origin പറയുന്നുണ്ടോ?",
            act: "API server-ൽ page-ന്റെ origin ചേർക്കുക. ഓരോ അക്ഷരവും ഒത്തുനോക്കുക: http-യോ https-ഓ, port, അവസാനം slash അരുത്.",
          },
          {
            situation: "CORS error കാണുന്നു, പക്ഷേ ചിലപ്പോൾ മാത്രം",
            notice: "500 അല്ലെങ്കിൽ 502-നൊപ്പമാണ് വരുന്നത്.",
            think: "Error page വരുന്നത് proxy-യിൽ നിന്നോ crash-ൽ നിന്നോ ആണ്, CORS headers ഇല്ലാതെ.",
            act: "Network tab-ൽ status നോക്കി യഥാർത്ഥ error ശരിയാക്കുക. Error മറുപടികളിലും CORS headers ചേർക്കുക.",
          },
          {
            situation: "Login ശരിയായി, പക്ഷേ അടുത്ത request login ചെയ്തിട്ടില്ല",
            notice: "Browser tools-ൽ Set-Cookie കാണാം, പക്ഷേ cookie അയക്കുന്നില്ല.",
            think: "Origin വേറെ: fetch cookies ആവശ്യപ്പെട്ടോ? Site വേറെ: SameSite തടയുന്നുണ്ടോ?",
            act: 'Fetch-ൽ credentials: "include", server-ൽ കൃത്യമായ origin-ഉം Allow-Credentials-ഉം. രണ്ടിനും ഒരേ site ഉപയോഗിക്കുക, ഉദാഹരണത്തിന് ഒരേ domain-ന്റെ app., api.',
          },
          {
            situation: "GET ശരിയാണ്, POST-ഉം DELETE-ഉം പരാജയപ്പെടുന്നു",
            notice: "Network tab-ൽ ഒരു OPTIONS request 401 അല്ലെങ്കിൽ 404 ആയി ചുവപ്പിൽ.",
            think: "Preflight-ൽ cookie ഇല്ല, എന്റെ login പരിശോധന അത് തള്ളുന്നു.",
            act: "CORS login പരിശോധനയ്ക്ക് മുൻപ് വെക്കുക, OPTIONS-ന് 204 മറുപടി കൊടുക്കുക.",
          },
          {
            situation: "നിങ്ങളുടെ widget സ്വന്തം site-നുള്ളിൽ വേണമെന്ന് customer",
            notice: "Frame-നുള്ളിൽ login നഷ്ടപ്പെടുന്നു.",
            think:
              "Browser-ന്റെ കണ്ണിൽ നിങ്ങളുടെ cookie ഇപ്പോൾ അവിടെ അന്യമാണ്. പല browsers-ഉം ഇത്തരം cookies തടയുകയോ വേർതിരിക്കുകയോ ചെയ്യും.",
            act: "SameSite=None; Secure; Partitioned, അല്ലെങ്കിൽ കൂടുതൽ നല്ലത് cookie ഇല്ലാതെ widget-നായി കുറഞ്ഞ കാലാവധിയുള്ള token.",
          },
          {
            situation: "Security test പറയുന്നു: API എല്ലാ origin-ഉം സ്വീകരിക്കുന്നു",
            notice: "കോഡ് Origin header മറുപടിയിലേക്ക് പകർത്തുന്നു, ഒപ്പം credentials: true.",
            think: "എങ്കിൽ ലോകത്തിലെ ഏത് page-നും login ചെയ്ത users-ന്റെ ഡാറ്റ വായിക്കാം.",
            act: 'സ്ഥിരമായ പട്ടിക ഉപയോഗിച്ച് മുഴുവൻ text-ഉം ഒത്തുനോക്കുക. endsWith("shop.com") അരുത്, evilshop.com-ഉം അതിൽ പെടും.',
          },
        ],
        realWorldUse:
          "ഈ ആപ്പ്: SkillForge ഡാറ്റ load ചെയ്യുന്നത് Next.js server-ലാണ്. Browser ഒരൊറ്റ address-നോട് മാത്രം സംസാരിക്കുന്നു, അതുകൊണ്ട് CORS വേണ്ട.\n\nStripe: കാർഡ് form Stripe-ൽ നിന്ന് സ്വന്തം frame-ൽ വരുന്നു. Same-origin നിയമം കാരണം കടയ്ക്ക് പോലും കാർഡ് നമ്പർ വായിക്കാൻ കഴിയില്ല.\n\nകാലാവസ്ഥ, map പോലുള്ള പൊതു APIs: എല്ലാവർക്കും വായിക്കാവുന്നതുകൊണ്ട് നക്ഷത്രം അയക്കും.\n\nGitHub പോലുള്ള sites: login cookie HttpOnly, Secure, SameSite ആണ്. Page-ലെ script-ന് അത് വായിക്കാൻ കഴിയില്ല.",
        edgeCases: [
          "localhost-ൽ ശരി, 127.0.0.1-ൽ അല്ല: browser-ന് ഇവ രണ്ട് വേറെ hosts ആണ്. പരിഹാരം: address bar, API address, പട്ടിക എന്നിവയിലെല്ലാം ഒന്ന് മാത്രം ഉപയോഗിക്കുക.",
          "അവസാനത്തെ slash: പട്ടികയിൽ https://app.shop.com/ എന്നാണ്, പക്ഷേ browser അയക്കുന്നത് slash ഇല്ലാതെ. പരിഹാരം: browser അയക്കുന്ന അതേ text-മായി ഒത്തുനോക്കുക.",
          "Header രണ്ടുതവണ: Nginx-ഉം ആപ്പും Access-Control-Allow-Origin ചേർക്കുന്നു. രണ്ടെണ്ണം browser സ്വീകരിക്കില്ല. പരിഹാരം: ഒരിടത്ത് മാത്രം ചെയ്യുക.",
          "മാറ്റം വരുത്തുന്ന GET: user ഒരു link അമർത്തുമ്പോൾ SameSite=Lax cookie അയക്കും. /logout അല്ലെങ്കിൽ /delete ഒരു GET ആണെങ്കിൽ അന്യ link-ന് അത് തുടങ്ങാം. പരിഹാരം: മാറ്റങ്ങൾ POST, PUT, PATCH, DELETE വഴി മാത്രം.",
          "CDN-ലെ പഴയ മറുപടി: origin A-യ്ക്കുള്ള മറുപടി സൂക്ഷിച്ച് origin B-ക്ക് കൊടുക്കുന്നു. പരിഹാരം: Vary: Origin എപ്പോഴും അയക്കുക, അനുവാദമുള്ളവർക്ക് മാത്രമല്ല.",
        ],
        seniorEdgeCases: [
          "തടഞ്ഞു, പക്ഷേ നടന്നു: അന്യ page-ൽ നിന്നുള്ള ലളിതമായ POST നിങ്ങളുടെ server-ൽ എത്തി നടക്കും, മറുപടി വായിക്കാൻ മാത്രമേ കഴിയാതെയുള്ളൂ. CSRF-ന് എതിരെ CORS സംരക്ഷണമല്ല. SameSite, token, അല്ലെങ്കിൽ Origin header പരിശോധനയാണ് സംരക്ഷണം.",
          "JSON പരിശോധിക്കാത്ത കെണി: text/plain ആയി അയച്ച JSON-ഉം API വായിക്കുമെങ്കിൽ, അന്യ page-ന് preflight ഇല്ലാതെ അത് അയക്കാം. application/json മാത്രം സ്വീകരിക്കുക.",
          "നിങ്ങളുടെ നിയന്ത്രണത്തിലല്ലാത്ത subdomain: old.shop.com മറ്റാർക്കെങ്കിലും ഏറ്റെടുക്കാവുന്ന service-ലേക്കാണെങ്കിൽ, അയാൾ നിങ്ങളുടെ അതേ site-ലായി. അപ്പോൾ SameSite സഹായിക്കില്ല. പഴയ DNS records കളയുക.",
          "Preflight എത്രനേരം ഓർക്കും? എന്ത് എഴുതിയാലും Chrome പരമാവധി രണ്ട് മണിക്കൂർ, Firefox ഒരു ദിവസം.",
          "Cookie-ക്ക് __Host-sid എന്ന് പേരിടുക: Secure, Path=/ എന്നിവയോടെയും Domain ഇല്ലാതെയും മാത്രമേ browser അത് സ്വീകരിക്കൂ. ഒരു subdomain-ന് അത് മാറ്റിയെഴുതാൻ കഴിയില്ല.",
          "Header വായിക്കുമ്പോൾ: സാധാരണ ഏതാനും reply headers മാത്രമേ script-ന് കാണാൻ കഴിയൂ. X-Total-Count വേണമെങ്കിൽ server അത് Access-Control-Expose-Headers വഴി അനുവദിക്കണം.",
        ],
        fadedCode: {
          title: "ശരിയായ page-ന് വായിക്കാൻ അനുവാദം",
          prompt:
            "Page https://app.shop.com ആണ്, cookies അയക്കുന്നുണ്ട്. ഏത് വരി ഉണ്ടെങ്കിലാണ് browser മറുപടി കൈമാറുക?",
          codeBefore: `app.addHook("onRequest", async (request, reply) => {
  reply.header("Vary", "Origin");
  reply.header("Access-Control-Allow-Credentials", "true");
`,
          codeAfter: `
});`,
          options: [
            {
              label: '  reply.header("Access-Control-Allow-Origin", "*");',
              isCorrect: false,
              feedback: "Cookies ഉള്ളപ്പോൾ browser നക്ഷത്രം സ്വീകരിക്കില്ല.",
            },
            {
              label: '  reply.header("Access-Control-Allow-Origin", "https://app.shop.com");',
              isCorrect: true,
              feedback: "കൃത്യമായ origin, അവസാനം slash ഇല്ലാതെ.",
            },
            {
              label: '  reply.header("Access-Control-Allow-Origin", request.headers.origin);',
              isCorrect: false,
              feedback:
                "പ്രവർത്തിക്കും, പക്ഷേ ലോകത്തിലെ എല്ലാ page-നും, evil.com-നും. Cookies-നൊപ്പം ഇത് ഒരിക്കലും ചെയ്യരുത്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു request curl-ൽ ശരിയാണ്, പക്ഷേ browser CORS error കാണിക്കുന്നു.",
            choices: [
              "The API is down",
              "The API does not name the origin of the page",
              "The internet is slow",
            ],
            answer: "The API does not name the origin of the page",
            why: "curl CORS പരിശോധിക്കില്ല. Browsers മാത്രം.",
          },
          {
            scenario: "https://shop.com-ഉം https://shop.com:8443-ഉം ഒരേ origin ആണോ?",
            choices: ["No", "Yes", "Only with cookies"],
            answer: "No",
            why: "Port origin-ന്റെ ഭാഗമാണ്.",
          },
          {
            scenario: "Page-ലെ അന്യ script login cookie വായിക്കുന്നത് തടയുന്ന വാക്ക് ഏത്?",
            choices: ["Secure", "SameSite", "HttpOnly"],
            answer: "HttpOnly",
            why: "അപ്പോൾ document.cookie അത് കാണിക്കില്ല.",
          },
          {
            scenario: "OPTIONS request-ന് 401 കിട്ടുന്നു, DELETE അയക്കുന്നതേയില്ല.",
            choices: [
              "Let OPTIONS pass before the login check",
              "Send the cookie with OPTIONS",
              "Use GET to delete",
            ],
            answer: "Let OPTIONS pass before the login check",
            why: "Preflight-ൽ cookies ഒരിക്കലും ഇല്ല.",
          },
          {
            scenario: "evil.com ഒളിപ്പിച്ച ഒരു form bank.com/transfer-ലേക്ക് അയക്കുന്നു. എന്ത് തടയും?",
            choices: ["CORS", "HttpOnly", "SameSite=Lax"],
            answer: "SameSite=Lax",
            why: "Cookie പോകില്ല, അതുകൊണ്ട് ആരാണെന്ന് ബാങ്കിന് അറിയില്ല. CORS മറുപടി മറയ്ക്കുക മാത്രമേ ചെയ്യൂ.",
          },
          {
            scenario: "അവധി ദിവസങ്ങളുടെ പൊതു പട്ടിക, login ഇല്ല. ഏത് value യോജിക്കും?",
            choices: ["The origin of each visitor", "A star", "No header"],
            answer: "A star",
            why: "എല്ലാവർക്കും വായിക്കാം, cookies ഇല്ല.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Same-origin policy എന്താണ്, എന്ത് സംരക്ഷിക്കുന്നു?",
            "CORS എന്താണ്, ആരാണ് പരിശോധിക്കുന്നത്?",
            "Browser എപ്പോഴാണ് preflight അയക്കുന്നത്?",
            "HttpOnly, Secure, SameSite വിശദീകരിക്കാമോ?",
            "XSS-ഉം CSRF-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "Login എവിടെ സൂക്ഷിക്കും: cookie-യിലോ localStorage-ലോ?",
          ],
          qa: [
            {
              question: "CORS ലളിതമായി വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "ഒരു script-ന് സ്വന്തം origin-ന്റെ മറുപടികൾ മാത്രം വായിക്കാം: ഒരേ scheme, host, port. Browser cookies സ്വയം അയക്കുന്നതുകൊണ്ട് ഇത് users-നെ സംരക്ഷിക്കുന്നു.\n\nCORS വഴി server-ന് ഒരു ഒഴിവ് കൊടുക്കാം, വായിക്കാവുന്ന origins പറയാം. Browser ആ header page-മായി ഒത്തുനോക്കും. API-ക്കുള്ള സംരക്ഷണമല്ല ഇത്, കാരണം browser-ന് പുറത്തുള്ള പ്രോഗ്രാമുകൾ അത് അവഗണിക്കും.",
            },
            {
              question: "CORS CSRF-ൽ നിന്ന് സംരക്ഷിക്കുമോ?",
              sampleAnswer:
                "ഇല്ല. ഒരു form പോലുള്ള ലളിതമായ request server-ൽ എത്തി നടക്കും. മറുപടി വായിക്കാമോ എന്ന് മാത്രമേ CORS തീരുമാനിക്കൂ.\n\nCSRF-ന് എതിരെ login cookie-യിൽ SameSite=Lax, GET വഴി മാറ്റങ്ങൾ ഇല്ല, പ്രധാന പ്രവൃത്തികൾക്ക് CSRF token അല്ലെങ്കിൽ Origin header പരിശോധന.",
            },
            {
              question: "ഒരു web app-ന്റെ login എവിടെ സൂക്ഷിക്കും?",
              sampleAnswer:
                "HttpOnly, Secure, SameSite=Lax ഉള്ള cookie-യിൽ. ആർക്കെങ്കിലും എന്റെ page-ൽ script ഓടിക്കാൻ കഴിഞ്ഞാലും login പകർത്തി കൊണ്ടുപോകാൻ കഴിയില്ല.\n\nlocalStorage ആണെങ്കിൽ page-ലെ ഏത് script-നും token വായിക്കാം. Cookie സ്വയം പോകുന്നതുകൊണ്ട് CSRF ചിന്തിക്കണം, മിക്കതും SameSite നോക്കും. HttpOnly കൊണ്ട് XSS അപകടമല്ലാതാകുന്നില്ല, അത് തടയുകതന്നെ വേണം.",
            },
            {
              question: "GET ശരിയാണ്, PUT CORS error തരുന്നു. എങ്ങനെ അന്വേഷിക്കും?",
              sampleAnswer:
                "PUT-ന് preflight വേണം, അതുകൊണ്ട് Network tab-ലെ OPTIONS request നോക്കും. മിക്കപ്പോഴും login പരിശോധന ആദ്യം വരുന്നതുകൊണ്ട് 401, അല്ലെങ്കിൽ route ഇല്ലാത്തതുകൊണ്ട് 404, അല്ലെങ്കിൽ method Allow-Methods-ൽ ഇല്ല.\n\nLogin പരിശോധനയ്ക്ക് മുൻപ് OPTIONS-ന് മറുപടി കൊടുത്ത് origin, method, headers പറയും. പിന്നെ PUT തന്നെ നോക്കും, അതിന്റെ മറുപടിയിലും origin header വേണം.",
            },
          ],
        },
        quiz: {
          question:
            "evil.com-ലെ ഒരു page നിങ്ങളുടെ API-ലേക്ക് സാധാരണ GET അയക്കുന്നു. API CORS headers ഒന്നും അയക്കുന്നില്ല. എന്ത് സംഭവിക്കും?",
          options: [
            {
              label: "Request browser വിട്ട് പോകില്ല",
              isCorrect: false,
              feedback: "പ്രത്യേക requests മാത്രമേ preflight തടയൂ. ലളിതമായ GET പോകും.",
            },
            {
              label: "Server മറുപടി തരും, പക്ഷേ page-ന് വായിക്കാൻ കഴിയില്ല",
              isCorrect: true,
              feedback: "ശരി. Server ജോലി ചെയ്തു. Browser മറുപടി script-ൽ നിന്ന് മറയ്ക്കുന്നു.",
            },
            {
              label: "Page-ന് മറുപടി വായിക്കാം",
              isCorrect: false,
              feedback: "അനുവാദ header ഇല്ലാതെ browser അത് script-ന് കൊടുക്കില്ല.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Who may read the answer?",
    goal: "Know what an origin is, see what a CORS error really means, and learn which three words protect a login cookie.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "cors-same-origin",
        label: "1 · Same origin",
        badge: "Which addresses belong together?",
        caption:
          "Scheme, host and port must all be the same. A different path is fine. Another subdomain or another port is another origin.",
        mlCaption:
          "Scheme, host, port എന്നിവ മൂന്നും ഒന്നാകണം. Path മാറിയാൽ കുഴപ്പമില്ല. മറ്റൊരു subdomain-ഓ port-ഓ ആണെങ്കിൽ മറ്റൊരു origin.",
        durationMs: 10000,
      },
      {
        sceneId: "cors-evil-page",
        label: "2 · The bad page",
        badge: "What could a foreign page do?",
        caption:
          "Your browser has the cookie of your bank. A bad page asks the bank for data. The browser does not let the page read the answer.",
        mlCaption:
          "ബാങ്കിന്റെ cookie browser-ന്റെ കൈയിലുണ്ട്. ഒരു മോശം page ബാങ്കിനോട് ഡാറ്റ ചോദിക്കുന്നു. മറുപടി വായിക്കാൻ browser ആ page-നെ അനുവദിക്കുന്നില്ല.",
        durationMs: 11000,
        predict: {
          prompt:
            "Your page calls your own API on another address, and you see a CORS error. Did the request reach the server?",
          options: [
            {
              label: "For a simple GET, yes",
              isCorrect: true,
              feedback: "The server answered. Press Next to see who stopped the answer.",
            },
            {
              label: "No, it was stopped before",
              isCorrect: false,
              feedback: "That is true only for a preflight that failed. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "cors-blocked-reply",
        label: "3 · A CORS error",
        badge: "Who says no?",
        caption:
          "The server answers normally. But the note with the permission is missing, so the browser hides the answer. The fix is on the server.",
        mlCaption:
          "Server സാധാരണ പോലെ മറുപടി തരുന്നു. പക്ഷേ അനുവാദക്കുറിപ്പ് ഇല്ല, അതുകൊണ്ട് browser മറുപടി മറയ്ക്കുന്നു. പരിഹാരം server-ലാണ്.",
        durationMs: 11000,
      },
      {
        sceneId: "cors-preflight",
        label: "4 · Ask first",
        badge: "Why is there an extra OPTIONS request?",
        caption:
          "For special requests such as DELETE, the browser asks first. Only after a yes does it send the real request.",
        mlCaption:
          "DELETE പോലുള്ള പ്രത്യേക requests-ന് browser ആദ്യം ചോദിക്കും. അതെ എന്ന് കിട്ടിയാൽ മാത്രം യഥാർത്ഥ request അയക്കും.",
        durationMs: 12000,
        predict: {
          prompt: "A foreign script gets into your page. Can it copy the login cookie?",
          options: [
            {
              label: "Not if the cookie is HttpOnly",
              isCorrect: true,
              feedback: "Then JavaScript cannot see it. Press Next.",
            },
            {
              label: "Never, cookies are always safe",
              isCorrect: false,
              feedback: "Without HttpOnly, one line of code is enough. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "cors-cookie-flags",
        label: "5 · Safe cookies",
        badge: "How do I protect a login cookie?",
        caption:
          "HttpOnly hides it from scripts. Secure sends it only over https. SameSite keeps it back when a foreign page sends the request.",
        mlCaption:
          "HttpOnly അത് scripts-ൽ നിന്ന് മറയ്ക്കും. Secure https വഴി മാത്രം അയക്കും. അന്യ page request അയക്കുമ്പോൾ SameSite അത് തടഞ്ഞുവെക്കും.",
        durationMs: 11000,
      },
    ],
  },
};
