import type { StudyCard } from "@skillforge/shared";

export const PROXIES_CDNS_ADV_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "proxies-reverse-proxies-cdns-at-the-network-level-tcp-congestion-control-basics",
  title: "Proxies, CDNs & TCP congestion",
  category: "Type: Who stands between the user and your app",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
      label: "TCP vs UDP & 3-way handshake",
    },
    {
      moduleNumber: 1,
      slug: "http-1-1-vs-http-2-vs-http-3-status-codes-headers-caching-headers",
      label: "HTTP/1.1 vs 2 vs 3, status & cache",
    },
  ],
  oneLiner:
    "In real life, users almost never talk to your app directly. A reverse proxy stands at the door and shares out the work. A CDN keeps copies close to the users. And TCP starts each new connection slowly, so distance and size count twice.",
  analogy:
    "The restaurant has become famous. At the entrance, there is now a front desk. It greets the guests, checks them, and sends each one to a free waiter. Guests never go into the kitchen. This is the reverse proxy.\n\nMany guests live in another city. So the restaurant opens a small branch there, with the most popular dishes ready. This is the CDN.\n\nAnd the delivery? Nobody knows how much traffic the road can take. So the driver starts with a few boxes. If all arrive, the next trip has twice as many. This is slow start in TCP.",
  whenToUse:
    "Reverse proxy: as soon as your app is online. It does TLS, sends big files, and lets you run more than one copy.\n\nCDN: when users are far away, or when many people load the same files.\n\nTCP congestion: when a transfer over a long distance is slow, although the line is fast.",
  complexityOrCost:
    "Each extra station costs a little time and can fail. Between proxy and app in one data centre, it is less than a millisecond.\n\nA CDN saves a lot of distance, but now there are copies that can be old.\n\nOn a new connection, 1 MB needs about 7 round trips. At 200 ms each, that is 1.4 seconds.",
  commonTrap:
    "Behind a proxy, your app sees only the address of the proxy, not that of the user.\n\nIf you limit requests by IP address without thinking about it, you block all users at once.",
  guide: {
    whatIsIt:
      "A proxy is a program that takes a request and passes it on for somebody else. The question is only: for whom does it work?\n\nA forward proxy works for the users, for example in a company. All employees go out through it. The website sees only the proxy.\n\nA reverse proxy works for the servers. Users talk to it and think that it is the website. Behind it, there can be one app or a hundred. Nginx, Caddy and cloud load balancers do this job.\n\nA CDN is a network of reverse proxies in many cities. Each one keeps copies. A user is sent to one that is close.",
    whyItMatters:
      "Your Node.js app should do what only it can do: your business. TLS, compressing, sending pictures, keeping slow phones waiting: a proxy does this better, and it protects your app from the open internet.\n\nIt also makes changes easy. You can start a new version next to the old one and move the users over. If one copy dies, the proxy uses the others. Users do not notice.\n\nAnd distance is a law of nature. From Kochi to the east coast of the USA and back, light in glass needs about 140 ms. No faster server changes that. You can only bring the content closer.",
    analogyTable: {
      columns: ["At the restaurant", "On the network", "What it does"],
      rows: [
        ["An assistant who orders for the whole office", "Forward proxy", "Works for the users"],
        ["The front desk", "Reverse proxy", "Works for the servers"],
        ["Sending guests to a free waiter", "Load balancing", "Shares the work"],
        ["Is this waiter well today?", "Health check", "Does not use broken copies"],
        ["The branch in your city", "CDN", "Copies close to the users"],
        ["Ready on the shelf, or not", "Hit, miss", "The copy is there, or must be fetched"],
        [
          "First a few boxes, then twice as many",
          "Slow start",
          "Find out how much the road can take",
        ],
      ],
    },
    sections: [
      {
        heading: "Forward proxy and reverse proxy",
        body: "Both stand in the middle. Ask who has put it there, and you know which one it is.",
        table: {
          columns: ["Compare", "Forward proxy", "Reverse proxy"],
          rows: [
            ["Works for", "The users", "The servers"],
            [
              "Who knows about it?",
              "The users or their company set it up",
              "Users do not notice it",
            ],
            ["Hides", "The users from the website", "The servers from the users"],
            [
              "Used for",
              "Rules in companies, filters, privacy",
              "TLS, sharing the work, copies, protection",
            ],
            [
              "Examples",
              "Company proxy, some VPN services",
              "Nginx, Caddy, HAProxy, cloud load balancer",
            ],
          ],
        },
      },
      {
        heading: "What a reverse proxy does for you",
        body: "It is the only door to the internet. Your apps listen only inside, for example on port 3001, and nobody can reach them from outside.",
        points: [
          "TLS at one place: the certificate is at the proxy. The apps behind it speak plain HTTP or use inner certificates.",
          "Sharing the work: one after the other (round robin), or to the copy with the fewest open requests.",
          "Checking health: it asks each copy now and then, are you well? A sick one gets no more users.",
          "Shielding: a slow phone needs 30 seconds to send a photo. The proxy collects it and gives it to your app in one go.",
          "Errors from the proxy: 502, the app does not answer properly. 503, no healthy copy. 504, the app is too slow.",
        ],
        code: {
          language: "js",
          title: "proxy.mjs: a load balancer in 25 lines",
          code: `import http from "node:http";

const app = (name) => http.createServer((req, res) => res.end("hello from " + name));
app("app 1").listen(4011, "127.0.0.1").unref();
app("app 2").listen(4012, "127.0.0.1").unref();

const ports = [4011, 4012];
let turn = 0;

const proxy = http.createServer((req, res) => {
  const port = ports[turn++ % ports.length]; // one after the other
  const headers = { ...req.headers, "x-forwarded-for": req.socket.remoteAddress };
  const toApp = http.request(
    { host: "127.0.0.1", port, path: req.url, method: req.method, headers },
    (reply) => {
      res.writeHead(reply.statusCode, reply.headers);
      reply.pipe(res); // pass it on piece by piece
    },
  );
  toApp.on("error", () => res.writeHead(502).end("bad gateway"));
  req.pipe(toApp);
});

proxy.listen(4010, "127.0.0.1", async () => {
  const ask = async () => {
    const reply = await fetch("http://127.0.0.1:4010/");
    console.log(reply.status, await reply.text());
  };
  await ask(); // 200 hello from app 1
  await ask(); // 200 hello from app 2
  await ask(); // 200 hello from app 1
  ports.splice(0, 2, 4999); // now nobody listens behind the proxy
  await ask(); // 502 bad gateway
  process.exit();
});`,
        },
      },
      {
        heading: "CDN: bring the copy to the user",
        body: "A CDN company has servers in hundreds of cities. The first user in Kochi asks for your logo. The nearest server does not have it (miss), gets it from your server and keeps a copy. The next thousand users get it from there (hit).\n\nHow does the user reach the nearest one? Often with anycast: many servers in the world share the same IP address, and the network brings each packet to a close one. Or DNS gives different answers in different places.\n\nEven for things that cannot be kept, a CDN helps. The TCP and TLS handshakes are done with the server close by. For the long way, it already has an open connection to your server.",
        table: {
          columns: ["What", "In the CDN?", "How long"],
          rows: [
            ["Scripts, CSS, pictures with a hash in the name", "Yes", "One year"],
            ["Public pages, for example a blog", "Yes", "Minutes, or until you clear them"],
            ["Public API list", "Yes", "Some seconds help a lot"],
            ["Anything after a login", "No", "private or no-store"],
          ],
        },
        points: [
          "The header Cache-Control decides. It is in the HTTP lesson.",
          "To see what happened, look at the reply headers. Cloudflare writes CF-Cache-Status: HIT or MISS, others write X-Cache.",
        ],
      },
      {
        heading: "TCP congestion control: why big files start slowly",
        body: "Between you and the user there are lines that belong to other people. If everybody sent as fast as possible, the routers would be flooded and throw packets away. So each sender must find out by itself how much is possible.\n\nTCP does it like this. It begins with about 10 packets, that is 14.6 KB. When they are confirmed, it sends twice as much. And again. This is slow start. The amount that may be on the road at the same time is called the congestion window.\n\nWhen a packet is lost, TCP takes it as a sign: too much. It goes down and then grows more carefully.",
        table: {
          columns: ["Size", "Round trips on a new connection", "At 20 ms each", "At 200 ms each"],
          rows: [
            ["14 KB", "1", "20 ms", "200 ms"],
            ["100 KB", "3", "60 ms", "600 ms"],
            ["1 MB", "7", "140 ms", "1,400 ms"],
          ],
        },
        points: [
          "The speed of the line is not in this table. For small files, the number of round trips is what counts, not how many Mbit you have bought.",
          "So three things help: be closer (CDN), send less, and use connections again, because an old connection already knows the road.",
          "There are different methods. CUBIC is the normal one in Linux and looks at lost packets. BBR from Google measures speed and delay, which is often better on lines that lose packets for other reasons, such as mobile networks.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Do many users load the same files?",
        ifYes: "A CDN takes this work away from you.",
        ifNo: "Personal data? Then it helps only with the shorter handshakes.",
      },
      {
        question: "Are your users on another continent?",
        ifYes: "Copies close to them, open connections, and small first pages.",
        ifNo: "Then your own code is probably the slower part.",
      },
      {
        question: "Does your app need the real IP address of the user?",
        ifYes: "Set how many proxies you trust, and then read X-Forwarded-For.",
        ifNo: "Good, then you have one problem less.",
      },
    ],
    howItWorks: [
      "DNS or anycast brings the user to a CDN server close by.",
      "The handshakes happen there, over a short distance.",
      "Is there a fresh copy? Then the answer comes at once.",
      "If not, the CDN asks your reverse proxy over a connection that is already open.",
      "The reverse proxy chooses a healthy app. The app answers.",
      "The CDN keeps a copy if the headers allow it, and sends the answer to the user.",
    ],
    wordsToKnow: [
      { term: "Proxy", plain: "A program that passes requests on for somebody else." },
      { term: "Reverse proxy", plain: "The front door of your servers." },
      { term: "Load balancer", plain: "Shares requests between several copies of an app." },
      { term: "Health check", plain: "A regular question: are you well?" },
      { term: "CDN", plain: "Content delivery network: servers in many cities that keep copies." },
      { term: "Origin server", plain: "Your own server behind the CDN, where the original is." },
      { term: "Hit and miss", plain: "The copy is there, or it must be fetched." },
      {
        term: "Anycast",
        plain: "Many servers share one IP address, and the network chooses a close one.",
      },
      { term: "Slow start", plain: "TCP begins with little data and doubles it." },
      { term: "Congestion window", plain: "How much data may be on the road without an answer." },
    ],
    realWork: [
      {
        situation: "After you added a rate limit, all users are locked out",
        notice: "In the logs, every request has the same IP address.",
        think: "My app sees the proxy, not the users.",
        act: "Tell your framework which proxy it may trust, for example trustProxy in Fastify. Then it reads the real address from X-Forwarded-For.",
      },
      {
        situation: "After a release, the logo is still the old one",
        notice: "Your server sends the new one. The CDN sends the old one.",
        think: "The name is the same, so the copy still counts as good.",
        act: "Clear this file in the CDN now. In future, use names with a hash, then this cannot happen.",
      },
      {
        situation: "Users in the USA say it is slow. Your server is in Mumbai",
        notice: "The first byte needs 250 ms there, and 30 ms here.",
        think: "It is the distance. A faster server will not help.",
        act: "Put files and public pages into the CDN. For the rest, fewer round trips. A second server region is the last and most expensive step.",
      },
      {
        situation: "Uploads of photos fail with 413",
        notice: "Small files work. Your app never sees the big ones.",
        think: "The proxy has its own limit. In Nginx, it is 1 MB.",
        act: "Set client_max_body_size. For big files, better let the browser upload directly to S3 with a signed address.",
      },
      {
        situation: "At midnight, the page of a big sale kills your server, although you use a CDN",
        notice: "At exactly 00:00, thousands of requests come through to you.",
        think: "The copy ended for everybody in the same second.",
        act: "Let only one request fetch the new copy while the others wait or get the old one: request coalescing and stale-while-revalidate. Most CDNs can do this.",
      },
      {
        situation: "A page works directly on port 3001, but not through Nginx",
        notice: "You see redirects to http, or login cookies are missing.",
        think: "The app does not know that the user came over https.",
        act: "Send X-Forwarded-Proto and Host from the proxy, and trust them in the app.",
      },
    ],
    realWorldUse:
      "Netflix: it puts its own boxes with films into the buildings of internet providers. A film mostly comes from your own city.\n\nCloudflare: the same IP addresses in more than 300 cities. Anycast brings you to a close one. It also absorbs attacks, because the load spreads over all cities.\n\nVercel and Netlify: they are a reverse proxy and a CDN for your app. You get both without any setup.\n\nYouTube: Google built BBR so that videos also run well on lines with some packet loss.",
    edgeCases: [
      "Anybody can lie: X-Forwarded-For is only a header, and a user can send one too. Fix: trust only what your own proxy has added, and close the direct way to the app.",
      "The secret back door: the CDN protects you, but the address of your server is known, so attackers go around it. Fix: accept only requests from the CDN.",
      "One slow address blocks all: reports that take 30 seconds fill all places at the proxy. Fix: separate limits for slow addresses, or a background job.",
      "The health check lies: the app answers 200, but the database is gone. Fix: check what a real request needs. But do not remove all copies if a shared service is down for a moment.",
      "Live connections break: WebSocket does not work behind Nginx. Fix: pass on the Upgrade header, use HTTP/1.1 to the app and set a longer time limit.",
    ],
    seniorEdgeCases: [
      "Keep the inner connections open: with older versions, Nginx opened a new connection to your app for each request. Under high load, the ports run out (TIME_WAIT). Set keepalive in the upstream block, with proxy_http_version 1.1 and an empty Connection header.",
      "Origin shield: 300 cities mean up to 300 misses for one file. With a shield, all cities first ask one central place, and only this one asks you.",
      "Slow start after a break: if a connection was quiet for a moment, Linux lets it begin small again. For servers with long connections, tcp_slow_start_after_idle=0 can help. Measure before and after.",
      "Bufferbloat: some routers have huge queues. Nothing is lost, so CUBIC keeps sending, but every packet waits hundreds of milliseconds. A video call stutters while somebody uploads. BBR and better queues in the router help.",
      "Fast line, long way: at 1 Gbit/s and 200 ms, 25 MB must be on the road at the same time to fill the line. If the receive window is smaller, you never reach full speed. Several connections at once, or bigger windows, help.",
      "Request smuggling: if proxy and app disagree about where a request ends, an attacker can hide a second one inside. Keep both up to date and refuse unclear requests.",
    ],
    codeExample: {
      language: "js",
      title: "slow-start.mjs: how many trips does a file need?",
      code: `const PACKET = 1460; // bytes of data in one packet
const START = 10; // packets in the first round on most servers

function roundTrips(bytes) {
  let window = START * PACKET;
  let sent = 0;
  let trips = 0;
  while (sent < bytes) {
    sent += window;
    window *= 2; // everything arrived: twice as much next time
    trips += 1;
  }
  return trips;
}

for (const [name, bytes] of [["14 KB", 14_000], ["100 KB", 100_000], ["1 MB", 1_000_000]]) {
  const trips = roundTrips(bytes);
  console.log(name, trips, "round trips |", trips * 20, "ms near |", trips * 200, "ms far");
}
// 14 KB 1 round trips | 20 ms near | 200 ms far
// 100 KB 3 round trips | 60 ms near | 600 ms far
// 1 MB 7 round trips | 140 ms near | 1400 ms far
// This is the ideal case: nothing is lost, and the line itself is not the limit.`,
    },
    fadedCode: {
      title: "The real address of the user",
      prompt:
        "Your Fastify app runs behind exactly one Nginx on the same machine. You want to limit requests per user IP. Which line is right?",
      codeBefore: `import Fastify from "fastify";

`,
      codeAfter: `

app.get("/me/ip", async (request) => request.ip);`,
      options: [
        {
          label: "const app = Fastify();",
          isCorrect: false,
          feedback:
            "Then request.ip is always 127.0.0.1, the address of Nginx. All users share one limit.",
        },
        {
          label: "const app = Fastify({ trustProxy: true });",
          isCorrect: false,
          feedback:
            "This trusts everything in the header. A user could write any address into it and avoid the limit.",
        },
        {
          label: 'const app = Fastify({ trustProxy: "127.0.0.1" });',
          isCorrect: true,
          feedback:
            "Only the header from your own Nginx counts. request.ip is now the address of the user.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "In a company, all employees go to the internet through one server.",
        choices: ["Forward proxy", "Reverse proxy", "CDN"],
        answer: "Forward proxy",
        why: "It works for the users, not for the websites.",
      },
      {
        scenario: "Users in Brazil wait long for your pictures. Your server is in Mumbai.",
        choices: ["More CPU", "A CDN", "A forward proxy"],
        answer: "A CDN",
        why: "The time is lost on the road. A copy close to them removes the distance.",
      },
      {
        scenario: "Your logs show the same IP address for every user.",
        choices: ["All users share one phone", "DNS is broken", "You see the proxy"],
        answer: "You see the proxy",
        why: "Set which proxy you trust and use X-Forwarded-For.",
      },
      {
        scenario: "A page after login should be fast. Is it a good idea to keep it in the CDN?",
        choices: ["No, others could see it", "Yes, for one minute", "Yes, for a year"],
        answer: "No, others could see it",
        why: "A CDN is shared by all. Only public things belong there.",
      },
      {
        scenario:
          "A 1 MB file is slow on the first load, although the line is fast. The user is 200 ms away.",
        choices: ["The disk is slow", "Slow start needs about 7 round trips", "TLS is off"],
        answer: "Slow start needs about 7 round trips",
        why: "That is about 1.4 seconds. Closer, smaller, or an open connection.",
      },
      {
        scenario: "One of three app copies has crashed. Users see nothing of it.",
        choices: ["Luck", "DNS found out in a second", "The health check of the proxy"],
        answer: "The health check of the proxy",
        why: "It stopped sending users to the broken copy.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What is the difference between a forward and a reverse proxy?",
        "What does a CDN do, and what should not go into it?",
        "How does a user reach the nearest CDN server?",
        "What is TCP slow start, and why does it matter for a website?",
        "How do you get the real client IP behind a proxy?",
        "How do you release a new version when a CDN keeps old files?",
      ],
      qa: [
        {
          question: "What is the difference between a forward proxy and a reverse proxy?",
          sampleAnswer:
            "Both pass requests on. A forward proxy works for the users: a company sends all its employees through it, and the website sees only the proxy.\n\nA reverse proxy works for the servers: it is the front door. It does TLS, shares requests between several copies of the app, checks their health and can keep copies. Users do not notice it.",
        },
        {
          question: "How does a CDN make a site faster?",
          sampleAnswer:
            "It keeps copies in many cities, so the way is short. A hit does not reach my server at all. The user gets to a close one with anycast or DNS.\n\nIt helps even with content that cannot be kept, because the TCP and TLS handshakes are done over the short distance, and the CDN has open connections to my server. I must only take care that personal pages are never saved there.",
        },
        {
          question: "What is slow start?",
          sampleAnswer:
            "A new TCP connection does not know how much the road can take. So the sender begins with about 10 packets and doubles the amount with each round trip, until something is lost or a limit is reached.\n\nFor websites this means: size and distance count together. 1 MB needs about 7 round trips. With a CDN, small first pages and open connections, I need fewer of them, or shorter ones.",
        },
        {
          question: "All users are suddenly blocked by your rate limiter. What happened?",
          sampleAnswer:
            "Probably the app now runs behind a proxy or CDN, and all requests come from the same IP address. The limiter counts all users as one.\n\nThe real address is in X-Forwarded-For. But I may believe it only if my own proxy has written it, so I set exactly which proxies are trusted. For logged-in users, I prefer to count by user ID.",
        },
      ],
    },
    quiz: {
      question:
        "Your server is in Mumbai. A user in New York opens a page that is made for this user only. What can a CDN still improve?",
      options: [
        {
          label: "Nothing, because it cannot keep this page",
          isCorrect: false,
          feedback: "It cannot keep the page, but there is still something to win.",
        },
        {
          label: "The handshakes are shorter, and the files of the page come from close by",
          isCorrect: true,
          feedback:
            "Right. TCP and TLS are done with a server in New York. Only the request itself makes the long trip.",
        },
        {
          label: "It keeps the page for a minute",
          isCorrect: false,
          feedback:
            "Then the next user could see this page. Personal pages must not be saved in a shared place.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: User-നും നിങ്ങളുടെ ആപ്പിനും ഇടയിൽ ആര് നിൽക്കുന്നു",
        oneLiner:
          "യഥാർത്ഥത്തിൽ users നിങ്ങളുടെ ആപ്പിനോട് നേരിട്ട് സംസാരിക്കാറില്ല. Reverse proxy വാതിൽക്കൽ നിന്ന് ജോലി പങ്കിട്ടുകൊടുക്കുന്നു. CDN users-ന് അടുത്ത് പകർപ്പുകൾ വെക്കുന്നു. TCP ഓരോ പുതിയ connection-ഉം പതുക്കെ തുടങ്ങുന്നതുകൊണ്ട് ദൂരത്തിനും വലുപ്പത്തിനും ഇരട്ടി വിലയുണ്ട്.",
        whatIsIt:
          "ഒരു request വാങ്ങി മറ്റൊരാൾക്കുവേണ്ടി കൈമാറുന്ന പ്രോഗ്രാമാണ് proxy. ചോദ്യം ഇത്രമാത്രം: ആർക്കുവേണ്ടിയാണ് അത് ജോലി ചെയ്യുന്നത്?\n\nForward proxy users-ന് വേണ്ടി, ഉദാഹരണത്തിന് ഒരു കമ്പനിയിൽ. എല്ലാ ജീവനക്കാരും അതിലൂടെ പുറത്തേക്ക് പോകും. Website കാണുന്നത് proxy-യെ മാത്രം.\n\nReverse proxy servers-ന് വേണ്ടി. Users അതിനോട് സംസാരിക്കും, അതാണ് website എന്ന് കരുതും. പിന്നിൽ ഒരു ആപ്പോ നൂറെണ്ണമോ ഉണ്ടാകാം. Nginx, Caddy, cloud load balancers എന്നിവ ഈ ജോലി ചെയ്യുന്നു.\n\nപല നഗരങ്ങളിലുള്ള reverse proxies-ന്റെ ഒരു ശൃംഖലയാണ് CDN. ഓരോന്നും പകർപ്പുകൾ സൂക്ഷിക്കും. User അടുത്തുള്ള ഒന്നിലേക്ക് പോകും.",
        whyItMatters:
          "Node.js ആപ്പ് അതിന് മാത്രം കഴിയുന്നത് ചെയ്യണം: നിങ്ങളുടെ business. TLS, compression, ചിത്രങ്ങൾ അയക്കൽ, പതുക്കെയുള്ള ഫോണുകൾക്കായി കാത്തിരിക്കൽ എന്നിവ proxy നന്നായി ചെയ്യും, തുറന്ന internet-ൽ നിന്ന് ആപ്പിനെ സംരക്ഷിക്കുകയും ചെയ്യും.\n\nമാറ്റങ്ങളും എളുപ്പമാകും. പഴയതിന്റെ അരികിൽ പുതിയ version തുടങ്ങി users-നെ മാറ്റാം. ഒരു പകർപ്പ് നിലച്ചാൽ proxy മറ്റുള്ളവ ഉപയോഗിക്കും. Users അറിയില്ല.\n\nദൂരം പ്രകൃതിനിയമമാണ്. കൊച്ചിയിൽ നിന്ന് അമേരിക്കയുടെ കിഴക്കൻ തീരം വരെ പോയി തിരികെ വരാൻ glass-ലൂടെ പ്രകാശത്തിന് ഏകദേശം 140 ms വേണം. വേഗമുള്ള server കൊണ്ട് അത് മാറില്ല. ഉള്ളടക്കം അടുത്തേക്ക് കൊണ്ടുവരാൻ മാത്രമേ കഴിയൂ.",
        analogy:
          "റെസ്റ്റോറന്റ് പ്രശസ്തമായി. ഇപ്പോൾ വാതിൽക്കൽ ഒരു front desk ഉണ്ട്. അത് അതിഥികളെ സ്വീകരിച്ച്, പരിശോധിച്ച്, ഒഴിവുള്ള waiter-ന്റെ അടുത്തേക്ക് അയക്കും. അതിഥികൾ അടുക്കളയിൽ കയറില്ല. ഇതാണ് reverse proxy.\n\nപല അതിഥികളും മറ്റൊരു നഗരത്തിലാണ്. അതുകൊണ്ട് അവിടെ ഒരു ചെറിയ ശാഖ തുറക്കുന്നു, ഏറ്റവും പ്രിയപ്പെട്ട വിഭവങ്ങൾ അവിടെ തയ്യാർ. ഇതാണ് CDN.\n\nDelivery-യോ? റോഡിന് എത്ര താങ്ങാമെന്ന് ആർക്കും അറിയില്ല. അതുകൊണ്ട് driver കുറച്ച് പെട്ടികളിൽ തുടങ്ങും. എല്ലാം എത്തിയാൽ അടുത്ത തവണ ഇരട്ടി. ഇതാണ് TCP-യിലെ slow start.",
        analogyTable: {
          columns: ["റെസ്റ്റോറന്റിൽ", "Network-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["Office-ന് മുഴുവനായി ഓർഡർ ചെയ്യുന്ന സഹായി", "Forward proxy", "Users-ന് വേണ്ടി"],
            ["Front desk", "Reverse proxy", "Servers-ന് വേണ്ടി"],
            ["ഒഴിവുള്ള waiter-ന്റെ അടുത്തേക്ക് അയക്കുന്നത്", "Load balancing", "ജോലി പങ്കിടുന്നു"],
            ["ഈ waiter-ന് ഇന്ന് സുഖമാണോ?", "Health check", "കേടായ പകർപ്പുകൾ ഉപയോഗിക്കില്ല"],
            ["നിങ്ങളുടെ നഗരത്തിലെ ശാഖ", "CDN", "Users-ന് അടുത്ത് പകർപ്പുകൾ"],
            ["തട്ടിൽ തയ്യാർ, അല്ലെങ്കിൽ ഇല്ല", "Hit, miss", "പകർപ്പ് ഉണ്ട്, അല്ലെങ്കിൽ കൊണ്ടുവരണം"],
            ["ആദ്യം കുറച്ച് പെട്ടികൾ, പിന്നെ ഇരട്ടി", "Slow start", "റോഡിന് എത്ര താങ്ങാമെന്ന് കണ്ടെത്തുന്നു"],
          ],
        },
        sections: [
          {
            heading: "Forward proxy, reverse proxy",
            body: "രണ്ടും നടുക്കാണ്. അത് അവിടെ വെച്ചത് ആരെന്ന് ചോദിച്ചാൽ ഏതാണെന്ന് മനസ്സിലാകും.",
            table: {
              columns: ["താരതമ്യം", "Forward proxy", "Reverse proxy"],
              rows: [
                ["ആർക്കുവേണ്ടി", "Users", "Servers"],
                ["ആർക്കറിയാം?", "Users-ഓ അവരുടെ കമ്പനിയോ സജ്ജമാക്കുന്നു", "Users അറിയില്ല"],
                ["മറയ്ക്കുന്നത്", "Website-ൽ നിന്ന് users-നെ", "Users-ൽ നിന്ന് servers-നെ"],
                ["എന്തിന്", "കമ്പനി നിയമങ്ങൾ, filters, സ്വകാര്യത", "TLS, ജോലി പങ്കിടൽ, പകർപ്പുകൾ, സംരക്ഷണം"],
                [
                  "ഉദാഹരണങ്ങൾ",
                  "കമ്പനി proxy, ചില VPN services",
                  "Nginx, Caddy, HAProxy, cloud load balancer",
                ],
              ],
            },
          },
          {
            heading: "Reverse proxy നിങ്ങൾക്കായി എന്ത് ചെയ്യുന്നു",
            body: "Internet-ലേക്കുള്ള ഒരേയൊരു വാതിലാണത്. ആപ്പുകൾ ഉള്ളിൽ മാത്രം കേൾക്കും, ഉദാഹരണത്തിന് port 3001-ൽ. പുറത്തുനിന്ന് ആർക്കും നേരിട്ട് എത്താൻ കഴിയില്ല.",
            code: {
              language: "js",
              title: "proxy.mjs: a load balancer in 25 lines",
              code: `import http from "node:http";

const app = (name) => http.createServer((req, res) => res.end("hello from " + name));
app("app 1").listen(4011, "127.0.0.1").unref();
app("app 2").listen(4012, "127.0.0.1").unref();

const ports = [4011, 4012];
let turn = 0;

const proxy = http.createServer((req, res) => {
  const port = ports[turn++ % ports.length]; // one after the other
  const headers = { ...req.headers, "x-forwarded-for": req.socket.remoteAddress };
  const toApp = http.request(
    { host: "127.0.0.1", port, path: req.url, method: req.method, headers },
    (reply) => {
      res.writeHead(reply.statusCode, reply.headers);
      reply.pipe(res); // pass it on piece by piece
    },
  );
  toApp.on("error", () => res.writeHead(502).end("bad gateway"));
  req.pipe(toApp);
});

proxy.listen(4010, "127.0.0.1", async () => {
  const ask = async () => {
    const reply = await fetch("http://127.0.0.1:4010/");
    console.log(reply.status, await reply.text());
  };
  await ask(); // 200 hello from app 1
  await ask(); // 200 hello from app 2
  await ask(); // 200 hello from app 1
  ports.splice(0, 2, 4999); // now nobody listens behind the proxy
  await ask(); // 502 bad gateway
  process.exit();
});`,
            },
            points: [
              "TLS ഒരിടത്ത്: certificate proxy-യിലാണ്. പിന്നിലുള്ള ആപ്പുകൾ വെറും HTTP അല്ലെങ്കിൽ ഉള്ളിലെ certificates ഉപയോഗിക്കും.",
              "ജോലി പങ്കിടൽ: ഒന്നിനുപുറകെ ഒന്നായി (round robin), അല്ലെങ്കിൽ തുറന്ന requests ഏറ്റവും കുറവുള്ള പകർപ്പിന്.",
              "ആരോഗ്യ പരിശോധന: ഇടയ്ക്കിടെ ഓരോ പകർപ്പിനോടും ചോദിക്കും, സുഖമാണോ? കേടായതിന് users-നെ കൊടുക്കില്ല.",
              "മറ: പതുക്കെയുള്ള ഫോണിന് ഒരു photo അയക്കാൻ 30 സെക്കൻഡ് വേണം. Proxy അത് ശേഖരിച്ച് ആപ്പിന് ഒറ്റയടിക്ക് കൊടുക്കും.",
              "Proxy-യിൽ നിന്നുള്ള errors: 502 ആപ്പ് ശരിയായി മറുപടി തരുന്നില്ല. 503 ആരോഗ്യമുള്ള പകർപ്പില്ല. 504 ആപ്പ് വളരെ പതുക്കെ.",
            ],
          },
          {
            heading: "CDN: പകർപ്പ് user-ന്റെ അടുത്തേക്ക്",
            body: "CDN കമ്പനിക്ക് നൂറുകണക്കിന് നഗരങ്ങളിൽ servers ഉണ്ട്. കൊച്ചിയിലെ ആദ്യ user നിങ്ങളുടെ logo ചോദിക്കുന്നു. അടുത്തുള്ള server-ൽ അതില്ല (miss), നിങ്ങളുടെ server-ൽ നിന്ന് എടുത്ത് ഒരു പകർപ്പ് വെക്കും. അടുത്ത ആയിരം users-ന് അവിടെനിന്ന് കിട്ടും (hit).\n\nUser അടുത്തുള്ളതിൽ എത്തുന്നത് എങ്ങനെ? പലപ്പോഴും anycast വഴി: ലോകത്തിലെ പല servers ഒരേ IP address പങ്കിടും, network ഓരോ packet-ഉം അടുത്തുള്ള ഒന്നിലെത്തിക്കും. അല്ലെങ്കിൽ പല സ്ഥലങ്ങളിൽ DNS പല ഉത്തരം തരും.\n\nസൂക്ഷിക്കാൻ കഴിയാത്തവയ്ക്കും CDN സഹായിക്കും. TCP, TLS handshakes അടുത്തുള്ള server-മായി നടക്കും. നീണ്ട വഴിക്ക് നിങ്ങളുടെ server-ലേക്ക് തുറന്ന ഒരു connection അതിന്റെ കൈയിലുണ്ട്.",
            table: {
              columns: ["എന്ത്", "CDN-ൽ വെക്കാമോ?", "എത്രനേരം"],
              rows: [
                ["പേരിൽ hash ഉള്ള scripts, CSS, ചിത്രങ്ങൾ", "ആകാം", "ഒരു വർഷം"],
                ["പൊതു pages, ഉദാഹരണത്തിന് blog", "ആകാം", "മിനിറ്റുകൾ, അല്ലെങ്കിൽ നിങ്ങൾ മായ്ക്കുന്നത് വരെ"],
                ["പൊതു API പട്ടിക", "ആകാം", "ഏതാനും സെക്കൻഡ് തന്നെ ഒരുപാട് സഹായിക്കും"],
                ["Login-ന് ശേഷമുള്ള എന്തും", "അരുത്", "private അല്ലെങ്കിൽ no-store"],
              ],
            },
            points: [
              "തീരുമാനിക്കുന്നത് Cache-Control എന്ന header ആണ്. HTTP പാഠത്തിൽ അതുണ്ട്.",
              "എന്ത് സംഭവിച്ചു എന്നറിയാൻ reply headers നോക്കുക. Cloudflare CF-Cache-Status: HIT അല്ലെങ്കിൽ MISS എഴുതും, മറ്റുള്ളവ X-Cache.",
            ],
          },
          {
            heading: "TCP congestion control: വലിയ ഫയലുകൾ പതുക്കെ തുടങ്ങുന്നത് എന്തുകൊണ്ട്",
            body: "നിങ്ങൾക്കും user-നും ഇടയിലുള്ള ലൈനുകൾ മറ്റുള്ളവരുടേതാണ്. എല്ലാവരും പരമാവധി വേഗത്തിൽ അയച്ചാൽ routers മുങ്ങി packets കളയും. അതുകൊണ്ട് എത്ര പറ്റുമെന്ന് ഓരോ അയക്കുന്നയാളും സ്വയം കണ്ടെത്തണം.\n\nTCP ഇങ്ങനെ ചെയ്യുന്നു. ഏകദേശം 10 packets-ൽ, അതായത് 14.6 KB-യിൽ തുടങ്ങും. അവ കിട്ടിയെന്ന് ഉറപ്പായാൽ ഇരട്ടി അയക്കും. വീണ്ടും ഇരട്ടി. ഇതാണ് slow start. ഒരേ സമയം വഴിയിൽ ഉണ്ടാകാവുന്ന അളവിന് congestion window എന്ന് പറയും.\n\nഒരു packet നഷ്ടപ്പെട്ടാൽ TCP അത് ഒരു സൂചനയായി എടുക്കും: കൂടിപ്പോയി. കുറയ്ക്കും, പിന്നെ കൂടുതൽ ശ്രദ്ധയോടെ കൂട്ടും.",
            table: {
              columns: ["വലുപ്പം", "പുതിയ connection-ൽ round trips", "ഓരോന്നും 20 ms", "ഓരോന്നും 200 ms"],
              rows: [
                ["14 KB", "1", "20 ms", "200 ms"],
                ["100 KB", "3", "60 ms", "600 ms"],
                ["1 MB", "7", "140 ms", "1,400 ms"],
              ],
            },
            points: [
              "ഈ പട്ടികയിൽ ലൈനിന്റെ വേഗം ഇല്ല. ചെറിയ ഫയലുകൾക്ക് പ്രധാനം round trips-ന്റെ എണ്ണമാണ്, എത്ര Mbit വാങ്ങി എന്നതല്ല.",
              "അതുകൊണ്ട് മൂന്ന് കാര്യങ്ങൾ സഹായിക്കും: അടുത്താകുക (CDN), കുറച്ച് അയക്കുക, connections വീണ്ടും ഉപയോഗിക്കുക, കാരണം പഴയ connection-ന് റോഡ് അറിയാം.",
              "പല രീതികളുണ്ട്. Linux-ൽ സാധാരണ CUBIC ആണ്, അത് നഷ്ടപ്പെട്ട packets നോക്കുന്നു. Google-ന്റെ BBR വേഗവും താമസവും അളക്കുന്നു. Mobile networks പോലെ മറ്റ് കാരണങ്ങളാൽ packets നഷ്ടപ്പെടുന്ന ലൈനുകളിൽ അത് പലപ്പോഴും മെച്ചമാണ്.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "പല users ഒരേ ഫയലുകൾ load ചെയ്യുന്നുണ്ടോ?",
            ifYes: "CDN ആ ജോലി ഏറ്റെടുക്കും.",
            ifNo: "വ്യക്തിപരമായ ഡാറ്റയോ? എങ്കിൽ handshakes ചെറുതാകുന്ന ഗുണം മാത്രം.",
          },
          {
            question: "Users മറ്റൊരു ഭൂഖണ്ഡത്തിലാണോ?",
            ifYes: "അവർക്ക് അടുത്ത് പകർപ്പുകൾ, തുറന്ന connections, ചെറിയ ആദ്യ pages.",
            ifNo: "എങ്കിൽ പതുക്കെയുള്ളത് മിക്കവാറും നിങ്ങളുടെ കോഡാണ്.",
          },
          {
            question: "ആപ്പിന് user-ന്റെ യഥാർത്ഥ IP address വേണോ?",
            ifYes: "ഏതൊക്കെ proxies വിശ്വസിക്കാം എന്ന് നിശ്ചയിച്ച് X-Forwarded-For വായിക്കുക.",
            ifNo: "നല്ലത്, ഒരു പ്രശ്നം കുറഞ്ഞു.",
          },
        ],
        howItWorks: [
          "DNS അല്ലെങ്കിൽ anycast user-നെ അടുത്തുള്ള CDN server-ൽ എത്തിക്കുന്നു.",
          "Handshakes അവിടെ, ചെറിയ ദൂരത്തിൽ നടക്കുന്നു.",
          "പുതുമയുള്ള പകർപ്പുണ്ടോ? എങ്കിൽ മറുപടി ഉടനെ.",
          "ഇല്ലെങ്കിൽ തുറന്നിരിക്കുന്ന connection വഴി CDN നിങ്ങളുടെ reverse proxy-യോട് ചോദിക്കുന്നു.",
          "Reverse proxy ആരോഗ്യമുള്ള ഒരു ആപ്പ് തിരഞ്ഞെടുക്കുന്നു. ആപ്പ് മറുപടി തരുന്നു.",
          "Headers അനുവദിച്ചാൽ CDN ഒരു പകർപ്പ് വെക്കുന്നു, മറുപടി user-ന് അയക്കുന്നു.",
        ],
        wordsToKnow: [
          { term: "Proxy", plain: "മറ്റൊരാൾക്കുവേണ്ടി requests കൈമാറുന്ന പ്രോഗ്രാം." },
          { term: "Reverse proxy", plain: "നിങ്ങളുടെ servers-ന്റെ മുൻവാതിൽ." },
          { term: "Load balancer", plain: "ആപ്പിന്റെ പല പകർപ്പുകൾക്കിടയിൽ requests പങ്കിടുന്നു." },
          { term: "Health check", plain: "പതിവായുള്ള ചോദ്യം: സുഖമാണോ?" },
          { term: "CDN", plain: "Content delivery network: പല നഗരങ്ങളിൽ പകർപ്പുകൾ വെക്കുന്ന servers." },
          { term: "Origin server", plain: "CDN-ന് പിന്നിലെ നിങ്ങളുടെ സ്വന്തം server, original ഉള്ളയിടം." },
          { term: "Hit and miss", plain: "പകർപ്പ് ഉണ്ട്, അല്ലെങ്കിൽ കൊണ്ടുവരണം." },
          {
            term: "Anycast",
            plain: "പല servers ഒരു IP address പങ്കിടും, അടുത്തുള്ളത് network തിരഞ്ഞെടുക്കും.",
          },
          { term: "Slow start", plain: "TCP കുറച്ച് ഡാറ്റയിൽ തുടങ്ങി ഇരട്ടിയാക്കുന്നത്." },
          { term: "Congestion window", plain: "മറുപടി കിട്ടാതെ വഴിയിൽ എത്ര ഡാറ്റ ആകാം." },
        ],
        whenToUse:
          "Reverse proxy: ആപ്പ് online ആകുന്ന നിമിഷം മുതൽ. TLS ചെയ്യും, വലിയ ഫയലുകൾ അയക്കും, ആപ്പിന്റെ ഒന്നിലധികം പകർപ്പുകൾ ഓടിക്കാൻ സഹായിക്കും.\n\nCDN: users ദൂരെയാണെങ്കിൽ, അല്ലെങ്കിൽ പലരും ഒരേ ഫയലുകൾ load ചെയ്യുമ്പോൾ.\n\nTCP congestion: ലൈൻ വേഗമാണെങ്കിലും ദൂരത്തേക്കുള്ള കൈമാറ്റം പതുക്കെയാകുമ്പോൾ.",
        complexityOrCost:
          "ഇടയിലെ ഓരോ station-നും അല്പം സമയം വേണം, അത് തകരാറിലാകാം. ഒരേ data centre-ൽ proxy-ക്കും ആപ്പിനും ഇടയിൽ ഒരു millisecond-ൽ താഴെ.\n\nCDN ഒരുപാട് ദൂരം ലാഭിക്കും, പക്ഷേ ഇപ്പോൾ പഴകാൻ സാധ്യതയുള്ള പകർപ്പുകളുണ്ട്.\n\nപുതിയ connection-ൽ 1 MB-ക്ക് ഏകദേശം 7 round trips വേണം. ഓരോന്നും 200 ms ആണെങ്കിൽ 1.4 സെക്കൻഡ്.",
        commonTrap:
          "Proxy-ക്ക് പിന്നിൽ ആപ്പ് കാണുന്നത് proxy-യുടെ address മാത്രമാണ്, user-ന്റേതല്ല.\n\nഇത് ഓർക്കാതെ IP address വെച്ച് requests പരിമിതപ്പെടുത്തിയാൽ എല്ലാ users-നെയും ഒരുമിച്ച് തടയും.",
        realWork: [
          {
            situation: "Rate limit ചേർത്തശേഷം എല്ലാ users-ഉം തടയപ്പെട്ടു",
            notice: "Logs-ൽ എല്ലാ request-നും ഒരേ IP address.",
            think: "ആപ്പ് കാണുന്നത് proxy-യെയാണ്, users-നെ അല്ല.",
            act: "ഏത് proxy-യെ വിശ്വസിക്കാം എന്ന് framework-നോട് പറയുക, ഉദാഹരണത്തിന് Fastify-ലെ trustProxy. അപ്പോൾ യഥാർത്ഥ address X-Forwarded-For-ൽ നിന്ന് വായിക്കും.",
          },
          {
            situation: "Release കഴിഞ്ഞിട്ടും logo പഴയതുതന്നെ",
            notice: "നിങ്ങളുടെ server പുതിയത് അയക്കുന്നു. CDN പഴയത് അയക്കുന്നു.",
            think: "പേര് ഒന്നുതന്നെ, അതുകൊണ്ട് പകർപ്പ് ഇപ്പോഴും ശരിയെന്ന് കരുതുന്നു.",
            act: "ഇപ്പോൾ CDN-ൽ ഈ ഫയൽ മായ്ക്കുക. ഇനി hash ഉള്ള പേരുകൾ ഉപയോഗിക്കുക, അപ്പോൾ ഇത് സംഭവിക്കില്ല.",
          },
          {
            situation: "അമേരിക്കയിലെ users പതുക്കെയെന്ന് പറയുന്നു. Server മുംബൈയിലാണ്",
            notice: "ആദ്യ byte-ന് അവിടെ 250 ms, ഇവിടെ 30 ms.",
            think: "ദൂരമാണ് കാരണം. വേഗമുള്ള server സഹായിക്കില്ല.",
            act: "ഫയലുകളും പൊതു pages-ഉം CDN-ൽ വെക്കുക. ബാക്കിക്ക് round trips കുറയ്ക്കുക. രണ്ടാമതൊരു സ്ഥലത്ത് server വെക്കുന്നത് അവസാനത്തെ, ഏറ്റവും ചെലവേറിയ പടിയാണ്.",
          },
          {
            situation: "Photo uploads 413 കൊണ്ട് പരാജയപ്പെടുന്നു",
            notice: "ചെറിയ ഫയലുകൾ ശരി. വലുത് ആപ്പ് കാണുന്നതേയില്ല.",
            think: "Proxy-ക്ക് സ്വന്തം പരിധിയുണ്ട്. Nginx-ൽ അത് 1 MB ആണ്.",
            act: "client_max_body_size ക്രമീകരിക്കുക. വലിയ ഫയലുകൾക്ക് signed address വഴി browser നേരിട്ട് S3-ലേക്ക് upload ചെയ്യുന്നതാണ് നല്ലത്.",
          },
          {
            situation: "CDN ഉണ്ടായിട്ടും അർദ്ധരാത്രി വലിയ sale-ന്റെ page server-നെ വീഴ്ത്തുന്നു",
            notice: "കൃത്യം 00:00-ന് ആയിരക്കണക്കിന് requests നിങ്ങളിലെത്തുന്നു.",
            think: "എല്ലാവർക്കും പകർപ്പിന്റെ കാലാവധി ഒരേ സെക്കൻഡിൽ തീർന്നു.",
            act: "ഒരു request മാത്രം പുതിയ പകർപ്പ് എടുക്കട്ടെ, മറ്റുള്ളവ കാത്തിരിക്കട്ടെ അല്ലെങ്കിൽ പഴയത് എടുക്കട്ടെ: request coalescing, stale-while-revalidate. മിക്ക CDNs-നും ഇത് കഴിയും.",
          },
          {
            situation: "Port 3001-ൽ നേരിട്ട് page ശരി, Nginx വഴി അല്ല",
            notice: "http-യിലേക്ക് redirects കാണുന്നു, അല്ലെങ്കിൽ login cookies ഇല്ല.",
            think: "User https വഴിയാണ് വന്നതെന്ന് ആപ്പിന് അറിയില്ല.",
            act: "Proxy-യിൽ നിന്ന് X-Forwarded-Proto, Host എന്നിവ അയക്കുക, ആപ്പിൽ അവ വിശ്വസിക്കുക.",
          },
        ],
        realWorldUse:
          "Netflix: internet providers-ന്റെ കെട്ടിടങ്ങളിൽ സിനിമകളുള്ള സ്വന്തം പെട്ടികൾ വെക്കുന്നു. സിനിമ മിക്കപ്പോഴും നിങ്ങളുടെ നഗരത്തിൽ നിന്നുതന്നെ വരും.\n\nCloudflare: 300-ലധികം നഗരങ്ങളിൽ ഒരേ IP addresses. Anycast അടുത്തുള്ളതിൽ എത്തിക്കും. ഭാരം എല്ലാ നഗരങ്ങളിലും പരക്കുന്നതുകൊണ്ട് ആക്രമണങ്ങളും താങ്ങും.\n\nVercel, Netlify: നിങ്ങളുടെ ആപ്പിന്റെ reverse proxy-യും CDN-ഉം അവയാണ്. ഒന്നും സജ്ജമാക്കാതെ രണ്ടും കിട്ടും.\n\nYouTube: അല്പം packets നഷ്ടപ്പെടുന്ന ലൈനുകളിലും videos നന്നായി ഓടാനാണ് Google BBR ഉണ്ടാക്കിയത്.",
        edgeCases: [
          "ആർക്കും നുണ പറയാം: X-Forwarded-For വെറുമൊരു header ആണ്, user-നും അത് അയക്കാം. പരിഹാരം: സ്വന്തം proxy ചേർത്തത് മാത്രം വിശ്വസിക്കുക, ആപ്പിലേക്കുള്ള നേരിട്ടുള്ള വഴി അടയ്ക്കുക.",
          "രഹസ്യ പിൻവാതിൽ: CDN സംരക്ഷിക്കുന്നു, പക്ഷേ server-ന്റെ address അറിയാവുന്ന ആക്രമണകാരികൾ അതിനെ ചുറ്റിപ്പോകും. പരിഹാരം: CDN-ൽ നിന്നുള്ള requests മാത്രം സ്വീകരിക്കുക.",
          "ഒരു പതുക്കെയുള്ള address എല്ലാം തടയുന്നു: 30 സെക്കൻഡ് എടുക്കുന്ന reports proxy-യിലെ എല്ലാ സ്ഥലവും നിറയ്ക്കും. പരിഹാരം: പതുക്കെയുള്ള addresses-ന് വേറെ പരിധി, അല്ലെങ്കിൽ background job.",
          "Health check നുണ പറയുന്നു: ആപ്പ് 200 പറയുന്നു, പക്ഷേ database ഇല്ല. പരിഹാരം: യഥാർത്ഥ request-ന് വേണ്ടത് പരിശോധിക്കുക. പക്ഷേ പൊതുവായ ഒരു service അല്പനേരം നിലച്ചാൽ എല്ലാ പകർപ്പുകളും നീക്കരുത്.",
          "Live connections മുറിയുന്നു: Nginx-ന് പിന്നിൽ WebSocket പ്രവർത്തിക്കുന്നില്ല. പരിഹാരം: Upgrade header കൈമാറുക, ആപ്പിലേക്ക് HTTP/1.1 ഉപയോഗിക്കുക, സമയപരിധി കൂട്ടുക.",
        ],
        seniorEdgeCases: [
          "ഉള്ളിലെ connections തുറന്നുവെക്കുക: പഴയ versions-ൽ Nginx ഓരോ request-നും ആപ്പിലേക്ക് പുതിയ connection തുറന്നിരുന്നു. വലിയ ഭാരത്തിൽ ports തീരും (TIME_WAIT). Upstream block-ൽ keepalive, ഒപ്പം proxy_http_version 1.1, ശൂന്യമായ Connection header എന്നിവ വെക്കുക.",
          "Origin shield: 300 നഗരങ്ങൾ എന്നാൽ ഒരു ഫയലിന് 300 misses വരെ. Shield ഉണ്ടെങ്കിൽ എല്ലാ നഗരങ്ങളും ആദ്യം ഒരു കേന്ദ്രസ്ഥാനത്തോട് ചോദിക്കും, അത് മാത്രം നിങ്ങളോട് ചോദിക്കും.",
          "ഇടവേളയ്ക്ക് ശേഷം slow start: connection അല്പനേരം അനങ്ങാതിരുന്നാൽ Linux അത് വീണ്ടും ചെറുതായി തുടങ്ങും. നീണ്ട connections ഉള്ള servers-ന് tcp_slow_start_after_idle=0 സഹായിക്കാം. മുൻപും ശേഷവും അളക്കുക.",
          "Bufferbloat: ചില routers-ന് വളരെ വലിയ ക്യൂ ഉണ്ട്. ഒന്നും നഷ്ടപ്പെടാത്തതുകൊണ്ട് CUBIC അയച്ചുകൊണ്ടിരിക്കും, പക്ഷേ ഓരോ packet-ഉം നൂറുകണക്കിന് milliseconds കാത്തിരിക്കും. ആരെങ്കിലും upload ചെയ്യുമ്പോൾ video call മുറിയും. BBR-ഉം router-ലെ മെച്ചപ്പെട്ട ക്യൂവും സഹായിക്കും.",
          "വേഗമുള്ള ലൈൻ, നീണ്ട വഴി: 1 Gbit/s, 200 ms ആണെങ്കിൽ ലൈൻ നിറയ്ക്കാൻ 25 MB ഒരേ സമയം വഴിയിൽ വേണം. Receive window ചെറുതാണെങ്കിൽ മുഴുവൻ വേഗം ഒരിക്കലും കിട്ടില്ല. ഒരേ സമയം പല connections, അല്ലെങ്കിൽ വലിയ windows സഹായിക്കും.",
          "Request smuggling: ഒരു request എവിടെ തീരുന്നു എന്നതിൽ proxy-യും ആപ്പും യോജിച്ചില്ലെങ്കിൽ, ആക്രമണകാരിക്ക് ഉള്ളിൽ രണ്ടാമതൊന്ന് ഒളിപ്പിക്കാം. രണ്ടും പുതുക്കി വെക്കുക, വ്യക്തമല്ലാത്ത requests തള്ളുക.",
        ],
        fadedCode: {
          title: "User-ന്റെ യഥാർത്ഥ address",
          prompt:
            "Fastify ആപ്പ് അതേ machine-ലെ ഒരൊറ്റ Nginx-ന് പിന്നിലാണ്. User-ന്റെ IP അനുസരിച്ച് requests പരിമിതപ്പെടുത്തണം. ഏത് വരിയാണ് ശരി?",
          codeBefore: `import Fastify from "fastify";

`,
          codeAfter: `

app.get("/me/ip", async (request) => request.ip);`,
          options: [
            {
              label: "const app = Fastify();",
              isCorrect: false,
              feedback:
                "അപ്പോൾ request.ip എപ്പോഴും 127.0.0.1 ആയിരിക്കും, Nginx-ന്റെ address. എല്ലാ users-ഉം ഒരു പരിധി പങ്കിടും.",
            },
            {
              label: "const app = Fastify({ trustProxy: true });",
              isCorrect: false,
              feedback:
                "Header-ലുള്ളതെല്ലാം ഇത് വിശ്വസിക്കും. User-ന് ഇഷ്ടമുള്ള address എഴുതി പരിധി ഒഴിവാക്കാം.",
            },
            {
              label: 'const app = Fastify({ trustProxy: "127.0.0.1" });',
              isCorrect: true,
              feedback:
                "സ്വന്തം Nginx-ൽ നിന്നുള്ള header മാത്രം കണക്കാക്കും. request.ip ഇപ്പോൾ user-ന്റെ address ആണ്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "ഒരു കമ്പനിയിൽ എല്ലാ ജീവനക്കാരും ഒരൊറ്റ server വഴിയാണ് internet-ൽ പോകുന്നത്.",
            choices: ["Forward proxy", "Reverse proxy", "CDN"],
            answer: "Forward proxy",
            why: "അത് users-ന് വേണ്ടിയാണ്, websites-ന് വേണ്ടിയല്ല.",
          },
          {
            scenario: "ബ്രസീലിലെ users നിങ്ങളുടെ ചിത്രങ്ങൾക്കായി ഏറെ കാത്തിരിക്കുന്നു. Server മുംബൈയിൽ.",
            choices: ["More CPU", "A CDN", "A forward proxy"],
            answer: "A CDN",
            why: "സമയം പോകുന്നത് വഴിയിലാണ്. അവർക്ക് അടുത്തുള്ള പകർപ്പ് ദൂരം ഇല്ലാതാക്കും.",
          },
          {
            scenario: "Logs-ൽ എല്ലാ user-നും ഒരേ IP address.",
            choices: ["All users share one phone", "DNS is broken", "You see the proxy"],
            answer: "You see the proxy",
            why: "ഏത് proxy-യെ വിശ്വസിക്കാം എന്ന് നിശ്ചയിച്ച് X-Forwarded-For ഉപയോഗിക്കുക.",
          },
          {
            scenario: "Login-ന് ശേഷമുള്ള page വേഗത്തിലാക്കണം. അത് CDN-ൽ സൂക്ഷിക്കുന്നത് നല്ല ആശയമാണോ?",
            choices: ["No, others could see it", "Yes, for one minute", "Yes, for a year"],
            answer: "No, others could see it",
            why: "CDN എല്ലാവരും പങ്കിടുന്നതാണ്. പൊതുവായത് മാത്രമേ അവിടെ വെക്കാവൂ.",
          },
          {
            scenario: "ലൈൻ വേഗമാണ്, എന്നിട്ടും 1 MB ഫയൽ ആദ്യ തവണ പതുക്കെ. User 200 ms അകലെ.",
            choices: ["The disk is slow", "Slow start needs about 7 round trips", "TLS is off"],
            answer: "Slow start needs about 7 round trips",
            why: "ഏകദേശം 1.4 സെക്കൻഡ്. അടുത്താക്കുക, ചെറുതാക്കുക, അല്ലെങ്കിൽ തുറന്ന connection.",
          },
          {
            scenario: "ആപ്പിന്റെ മൂന്ന് പകർപ്പുകളിൽ ഒന്ന് നിലച്ചു. Users ഒന്നും അറിയുന്നില്ല.",
            choices: ["Luck", "DNS found out in a second", "The health check of the proxy"],
            answer: "The health check of the proxy",
            why: "കേടായ പകർപ്പിലേക്ക് users-നെ അയക്കുന്നത് അത് നിർത്തി.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Forward proxy-യും reverse proxy-യും തമ്മിലുള്ള വ്യത്യാസം?",
            "CDN എന്ത് ചെയ്യുന്നു, എന്ത് അതിൽ വെക്കരുത്?",
            "User ഏറ്റവും അടുത്തുള്ള CDN server-ൽ എത്തുന്നത് എങ്ങനെ?",
            "TCP slow start എന്താണ്, website-ന് അത് എന്തുകൊണ്ട് പ്രധാനം?",
            "Proxy-ക്ക് പിന്നിൽ യഥാർത്ഥ client IP എങ്ങനെ കിട്ടും?",
            "CDN പഴയ ഫയലുകൾ സൂക്ഷിക്കുമ്പോൾ പുതിയ version എങ്ങനെ release ചെയ്യും?",
          ],
          qa: [
            {
              question: "Forward proxy-യും reverse proxy-യും തമ്മിൽ എന്താണ് വ്യത്യാസം?",
              sampleAnswer:
                "രണ്ടും requests കൈമാറും. Forward proxy users-ന് വേണ്ടി: കമ്പനി എല്ലാ ജീവനക്കാരെയും അതിലൂടെ അയക്കും, website കാണുന്നത് proxy-യെ മാത്രം.\n\nReverse proxy servers-ന് വേണ്ടി: അതാണ് മുൻവാതിൽ. TLS ചെയ്യും, ആപ്പിന്റെ പല പകർപ്പുകൾക്കിടയിൽ requests പങ്കിടും, ആരോഗ്യം പരിശോധിക്കും, പകർപ്പുകൾ സൂക്ഷിക്കാം. Users അറിയില്ല.",
            },
            {
              question: "CDN ഒരു site-നെ വേഗത്തിലാക്കുന്നത് എങ്ങനെ?",
              sampleAnswer:
                "പല നഗരങ്ങളിൽ പകർപ്പുകൾ വെക്കുന്നതുകൊണ്ട് വഴി ചെറുതാകും. Hit ആണെങ്കിൽ എന്റെ server-ൽ എത്തുകയേയില്ല. Anycast അല്ലെങ്കിൽ DNS user-നെ അടുത്തുള്ളതിൽ എത്തിക്കും.\n\nസൂക്ഷിക്കാൻ കഴിയാത്ത ഉള്ളടക്കത്തിനും സഹായിക്കും, കാരണം TCP, TLS handshakes ചെറിയ ദൂരത്തിൽ നടക്കും, എന്റെ server-ലേക്ക് തുറന്ന connections CDN-ന് ഉണ്ട്. വ്യക്തിപരമായ pages അവിടെ ഒരിക്കലും സൂക്ഷിക്കരുത് എന്ന് മാത്രം ശ്രദ്ധിക്കണം.",
            },
            {
              question: "Slow start എന്താണ്?",
              sampleAnswer:
                "റോഡിന് എത്ര താങ്ങാമെന്ന് പുതിയ TCP connection-ന് അറിയില്ല. അതുകൊണ്ട് അയക്കുന്നയാൾ ഏകദേശം 10 packets-ൽ തുടങ്ങി, ഓരോ round trip-ലും ഇരട്ടിയാക്കും, എന്തെങ്കിലും നഷ്ടപ്പെടുന്നത് വരെ അല്ലെങ്കിൽ ഒരു പരിധി എത്തുന്നത് വരെ.\n\nWebsites-ന് ഇതിന്റെ അർത്ഥം: വലുപ്പവും ദൂരവും ഒരുമിച്ച് കണക്കാക്കണം. 1 MB-ക്ക് ഏകദേശം 7 round trips. CDN, ചെറിയ ആദ്യ pages, തുറന്ന connections എന്നിവ കൊണ്ട് എണ്ണമോ ദൈർഘ്യമോ കുറയ്ക്കാം.",
            },
            {
              question: "Rate limiter പെട്ടെന്ന് എല്ലാ users-നെയും തടയുന്നു. എന്ത് സംഭവിച്ചു?",
              sampleAnswer:
                "മിക്കവാറും ആപ്പ് ഇപ്പോൾ ഒരു proxy-ക്കോ CDN-നോ പിന്നിലാണ്, എല്ലാ requests-ഉം ഒരേ IP address-ൽ നിന്ന് വരുന്നു. Limiter എല്ലാ users-നെയും ഒരാളായി എണ്ണുന്നു.\n\nയഥാർത്ഥ address X-Forwarded-For-ൽ ഉണ്ട്. പക്ഷേ അത് എഴുതിയത് എന്റെ സ്വന്തം proxy ആണെങ്കിൽ മാത്രമേ വിശ്വസിക്കാവൂ, അതുകൊണ്ട് ഏതൊക്കെ proxies എന്ന് കൃത്യമായി പറയും. Login ചെയ്ത users-നെ user ID വെച്ച് എണ്ണുന്നതാണ് എനിക്കിഷ്ടം.",
            },
          ],
        },
        quiz: {
          question:
            "Server മുംബൈയിലാണ്. ന്യൂയോർക്കിലെ ഒരു user തനിക്ക് മാത്രമുള്ള ഒരു page തുറക്കുന്നു. CDN-ന് എന്ത് മെച്ചപ്പെടുത്താൻ കഴിയും?",
          options: [
            {
              label: "ഒന്നുമില്ല, കാരണം ഈ page സൂക്ഷിക്കാൻ കഴിയില്ല",
              isCorrect: false,
              feedback: "Page സൂക്ഷിക്കാൻ കഴിയില്ല, എന്നാലും നേടാനുണ്ട്.",
            },
            {
              label: "Handshakes ചെറുതാകും, page-ന്റെ ഫയലുകൾ അടുത്തുനിന്ന് വരും",
              isCorrect: true,
              feedback:
                "ശരി. TCP, TLS എന്നിവ ന്യൂയോർക്കിലെ server-മായി നടക്കും. Request മാത്രം നീണ്ട യാത്ര ചെയ്യും.",
            },
            {
              label: "Page ഒരു മിനിറ്റ് സൂക്ഷിക്കും",
              isCorrect: false,
              feedback: "അപ്പോൾ അടുത്ത user ഈ page കണ്ടേക്കാം. വ്യക്തിപരമായ pages പങ്കിടുന്ന സ്ഥലത്ത് സൂക്ഷിക്കരുത്.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "Who stands between the user and your app",
    goal: "Tell the two kinds of proxy apart, see how a CDN removes distance, and see why a new connection starts slowly.",
    durationSeconds: 48,
    steps: [
      {
        sceneId: "proxy-two-sides",
        label: "1 · Two kinds",
        badge: "For whom does the proxy work?",
        caption:
          "A forward proxy works for the users, for example in a company. A reverse proxy works for the servers. It is the front door of a website.",
        mlCaption:
          "Forward proxy users-ന് വേണ്ടി, ഉദാഹരണത്തിന് ഒരു കമ്പനിയിൽ. Reverse proxy servers-ന് വേണ്ടി. അതാണ് website-ന്റെ മുൻവാതിൽ.",
        durationMs: 11000,
      },
      {
        sceneId: "proxy-front-desk",
        label: "2 · The front desk",
        badge: "What does a reverse proxy do all day?",
        caption:
          "It shares the users between several copies of your app. If one copy is down, it gets no more users.",
        mlCaption:
          "ആപ്പിന്റെ പല പകർപ്പുകൾക്കിടയിൽ users-നെ പങ്കിടുന്നു. ഒരു പകർപ്പ് നിലച്ചാൽ അതിലേക്ക് ആരെയും അയക്കില്ല.",
        durationMs: 9000,
        predict: {
          prompt: "A user in Kochi, a server in the USA. The page is slow. What helps most?",
          options: [
            {
              label: "A faster server",
              isCorrect: false,
              feedback: "The time is lost on the road, not on the server. Press Next.",
            },
            {
              label: "A copy close to the user",
              isCorrect: true,
              feedback: "Then most trips are short.",
            },
          ],
        },
      },
      {
        sceneId: "proxy-distance",
        label: "3 · Distance",
        badge: "Why is far away always slow?",
        caption:
          "No server can beat the distance. A CDN keeps a copy in a city close to the user, so most trips are short.",
        mlCaption:
          "ദൂരത്തെ തോൽപ്പിക്കാൻ ഒരു server-നും കഴിയില്ല. CDN user-ന് അടുത്തുള്ള നഗരത്തിൽ ഒരു പകർപ്പ് വെക്കുന്നു, അതുകൊണ്ട് മിക്ക യാത്രകളും ചെറുത്.",
        durationMs: 10000,
      },
      {
        sceneId: "proxy-first-visitor",
        label: "4 · Hit and miss",
        badge: "How does the copy get there?",
        caption:
          "The first visitor waits for the long trip. The CDN keeps a copy. The next thousand visitors get it from close by.",
        mlCaption:
          "ആദ്യത്തെ visitor നീണ്ട യാത്രയ്ക്കായി കാത്തിരിക്കും. CDN ഒരു പകർപ്പ് വെക്കും. അടുത്ത ആയിരം പേർക്ക് അടുത്തുനിന്ന് കിട്ടും.",
        durationMs: 9000,
        predict: {
          prompt: "A new connection must send 1 MB. Does it use the full speed from the start?",
          options: [
            {
              label: "Yes, the line is fast",
              isCorrect: false,
              feedback: "TCP does not know that yet. Press Next.",
            },
            {
              label: "No, it starts with a little",
              isCorrect: true,
              feedback: "Then it doubles with each round trip.",
            },
          ],
        },
      },
      {
        sceneId: "proxy-slow-start",
        label: "5 · Slow start",
        badge: "Why does a big file start slowly?",
        caption:
          "TCP does not know how much the road can take. It starts with 15 KB and doubles with each round trip.",
        mlCaption:
          "റോഡിന് എത്ര താങ്ങാമെന്ന് TCP-ക്ക് അറിയില്ല. 15 KB-യിൽ തുടങ്ങി ഓരോ round trip-ലും ഇരട്ടിയാക്കും.",
        durationMs: 9000,
      },
    ],
  },
};
