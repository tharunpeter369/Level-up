import type { StudyCard } from "@skillforge/shared";

export const HTTPS_TLS_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "https-and-the-tls-handshake-certificates",
  title: "HTTPS, TLS handshake & certs",
  category: "Type: How a web connection is protected",
  prerequisites: [
    {
      moduleNumber: 1,
      slug: "tcp-ip-model-tcp-vs-udp-the-tcp-handshake",
      label: "TCP vs UDP & 3-way handshake",
    },
  ],
  oneLiner:
    "HTTPS is normal HTTP inside a locked line. The lock is called TLS. Before any data is sent, the server shows a certificate, a kind of ID card, and both sides agree on a secret key. After that, nobody on the way can read or change anything.",
  analogy:
    "You want to send your order and your card number to the restaurant. But postcards can be read by everybody on the way.\n\nSo first you ask for an ID card. It says: this is really the restaurant. It carries the stamp of an office that you already trust.\n\nThen both of you build the same key, in a clever way that nobody else can follow. From now on, everything travels in a locked box. The people at the post office see the box and where it is going. They do not see what is inside.",
  whenToUse:
    "Always. Every site and every API that others can reach should use HTTPS, even if it has no login.\n\nOn your own computer, http://localhost is fine. Browsers treat it as safe.",
  complexityOrCost:
    "TLS 1.3 adds one round trip to a new connection. The older TLS 1.2 adds two.\n\nLocking the data itself costs almost nothing on today's CPUs.\n\nCertificates are free, for example from Let's Encrypt.",
  commonTrap:
    "Thinking that the lock in the browser means that a site is honest.\n\nIt only means two things: you are really talking to the owner of this name, and nobody is listening. A cheater can also own a name.",
  guide: {
    whatIsIt:
      "HTTP sends plain text. In a cafe, the owner of the wifi could read your password. Someone in the middle could even change the page before you get it.\n\nTLS is a layer between TCP and HTTP. First TCP opens the connection. Then TLS checks the ID and locks the line. Only then does HTTP send its first word. HTTP plus TLS is called HTTPS.\n\nTLS gives you three things. Nobody can read the data. Nobody can change it without being noticed. And you know who is on the other side.\n\nIt runs in the browser and at the front door of the server side, often in Nginx, a load balancer or a CDN.",
    whyItMatters:
      "Without it, a password, a login cookie or a card number is open to everybody on the way. There are many machines on the way: the wifi, the provider, and many routers.\n\nBrowsers insist on it. On a page without HTTPS they write Not secure, and features such as location, camera and service workers do not work.\n\nYou will also have to deal with it at work. An expired certificate stops a whole product in one second, even though every server is healthy. It has happened to very large companies.",
    analogyTable: {
      columns: ["With the letters", "On the web", "What it does"],
      rows: [
        ["Postcard", "HTTP", "Everybody on the way can read it"],
        ["Locked box", "HTTPS (TLS)", "Only the two sides can open it"],
        ["ID card of the restaurant", "Certificate", "Shows which name belongs to this server"],
        [
          "The office that stamps ID cards",
          "Certificate authority (CA)",
          "Checks who controls the name",
        ],
        [
          "The stamps you already know",
          "Root certificates in your OS or browser",
          "Where trust begins",
        ],
        ["The key that both sides build", "Session key", "Locks and unlocks everything"],
      ],
    },
    sections: [
      {
        heading: "Two kinds of keys, and why we need both",
        body: "There are two ways to encrypt data, which means to lock it up. One is slow but works between strangers. The other is very fast, but both sides must already have the same key.\n\nTLS uses the first one for a moment, to get the key for the second one. This is the most common interview question about TLS.",
        table: {
          columns: ["Compare", "Public and private key", "One shared key"],
          rows: [
            [
              "How it works",
              "Two keys that belong together. One is public, one stays secret",
              "The same key locks and unlocks",
            ],
            ["Speed", "Slow", "Very fast"],
            ["The problem", "Too slow for large amounts of data", "How do both sides get the key?"],
            [
              "In TLS",
              "To prove who you are, and to agree on a key",
              "For all the data after that",
            ],
            ["Names you will see", "RSA, ECDSA, Diffie-Hellman", "AES, ChaCha20"],
          ],
        },
        points: [
          "Agreeing on a key works like this: each side makes a private part and a public part. They exchange only the public parts. Each side mixes its own private part with the public part of the other, and both get the same result. A listener has both public parts, and that is not enough.",
          "The session key is new for every connection. If somebody records everything today and steals the server's private key next year, the old recordings stay locked. This is called forward secrecy.",
        ],
      },
      {
        heading: "The TLS handshake",
        body: "This is TLS 1.3, which almost all browsers and servers use today. TCP has already connected the two sides.",
        numbered: true,
        points: [
          "The browser says hello. It sends the name of the site it wants, the kinds of locks it knows, and its public part of the key.",
          "The server answers with its own public part. From here on, the rest is already locked. It adds its certificate and signs the talk with its private key.",
          "The browser checks the certificate and the signature. Is something wrong? Then it stops and shows a warning.",
          "Both sides now have the same key. The browser sends its first request, locked.",
        ],
        table: {
          columns: ["Version", "Extra round trips", "What to know"],
          rows: [
            ["TLS 1.2", "2", "Still allowed, but slower"],
            ["TLS 1.3", "1", "What you want"],
            ["TLS 1.0 and 1.1, SSL", "2", "Old and unsafe. Switch them off"],
          ],
        },
      },
      {
        heading: "Certificates: the ID card",
        body: "A certificate is a small file. It says: this public key belongs to example.com, from this day until that day. A certificate authority, in short CA, has signed it.\n\nHow does the CA know? It gives you a small task that only the owner can do, for example: put this text at this address of your site. Let's Encrypt does it fully automatically.",
        code: {
          language: "js",
          title: "cert.mjs: look at the ID card of a site",
          code: `import tls from "node:tls";

const host = process.argv[2] ?? "example.com";
const socket = tls.connect({ host, port: 443, servername: host }, () => {
  const card = socket.getPeerCertificate();
  const daysLeft = (new Date(card.valid_to) - Date.now()) / 86_400_000;

  console.log(socket.getProtocol()); // TLSv1.3
  console.log(card.subjectaltname); // DNS:example.com, DNS:*.example.com
  console.log("signed by", card.issuer.O);
  console.log(Math.floor(daysLeft), "days left");
  socket.end();
});
socket.on("error", (error) => console.log("not trusted:", error.code));`,
        },
        table: {
          columns: ["The browser asks", "If the answer is no"],
          rows: [
            [
              "Is the name in the address bar on the card?",
              "Wrong name. A card for example.com is not good for api.example.com",
            ],
            ["Is today between the two dates?", "Expired, or not valid yet"],
            ["Does the chain of signatures end at a CA that I trust?", "Unknown issuer"],
            ["Can the server prove that it has the private key?", "Somebody only copied the card"],
          ],
        },
      },
      {
        heading: "The chain of trust",
        body: "The CA does not sign your certificate with its most important key. That one stays in a safe. It uses a middle certificate for daily work. So there is a chain: your certificate, signed by the middle one, signed by the root.\n\nYour OS or browser came with a list of roots that it trusts. The server must send its own certificate and the middle one. The root is not sent, because you already have it.",
        points: [
          "The most common mistake: the server sends only its own certificate. Chrome often finds the middle one by itself, so everything looks fine. But curl, Node.js and some phones fail with: unable to verify the first certificate.",
          "The cure is to give your web server the full chain. With Let's Encrypt, this is the file fullchain.pem, not cert.pem.",
        ],
      },
      {
        heading: "How you get HTTPS in practice",
        body: "Most of the time, somebody does it for you. What matters is that renewal is automatic. Certificates are valid for only a few months, and this time is getting shorter.",
        table: {
          columns: ["Your situation", "What to do"],
          rows: [
            [
              "You use a host such as Vercel, Netlify or Render",
              "Nothing. They create and renew it",
            ],
            [
              "You have your own server",
              "Use Caddy, which does it by itself, or Nginx with certbot",
            ],
            [
              "You use Cloudflare in front",
              "They do it for visitors. Also protect the way from Cloudflare to your server: choose Full (strict)",
            ],
            [
              "Many addresses for customers: *.yourapp.com",
              "One wildcard certificate. It covers one level only: not a.b.yourapp.com",
            ],
          ],
        },
      },
    ],
    thinkFirst: [
      {
        question: "Can anybody except you reach this site or API?",
        ifYes: "HTTPS, without exception.",
        ifNo: "On your own computer, http://localhost is fine.",
      },
      {
        question: "Does it work in Chrome, but fail in curl or on a phone?",
        ifYes: "Your server probably does not send the middle certificate. Use the full chain.",
        ifNo: "Then look at the name and the dates first.",
      },
      {
        question: "Does somebody renew the certificate by hand?",
        ifYes: "Change that today. Make it automatic, and set an alert for 14 days before the end.",
        ifNo: "Good. Still check now and then that it really works.",
      },
    ],
    howItWorks: [
      "TCP opens a connection to port 443.",
      "The browser says hello and sends its public part of the key.",
      "The server sends its public part, its certificate and a signature.",
      "The browser checks name, dates, chain and signature.",
      "Both sides calculate the same session key.",
      "From now on, all of HTTP travels locked: address path, headers, cookies and content.",
    ],
    wordsToKnow: [
      { term: "TLS", plain: "The rules that lock a connection. The old name is SSL." },
      { term: "HTTPS", plain: "HTTP that travels inside TLS." },
      {
        term: "Certificate",
        plain: "A file that says which public key belongs to which name, signed by a CA.",
      },
      {
        term: "CA",
        plain:
          "Certificate authority: an office that checks who controls a name and signs certificates.",
      },
      { term: "Public key", plain: "The part of a key pair that everybody may know." },
      { term: "Private key", plain: "The secret part. It never leaves the server." },
      { term: "Session key", plain: "The fast shared key for one connection." },
      {
        term: "Signature",
        plain: "A proof that a text came from the owner of a private key and was not changed.",
      },
      { term: "SAN", plain: "The list of names in a certificate." },
      {
        term: "Lock",
        plain: "In this lesson: encrypting data, so that only the other side can read it.",
      },
      {
        term: "Chain",
        plain: "Your certificate, the middle one and the root, each signed by the next.",
      },
    ],
    realWork: [
      {
        situation: "On a Monday morning, nobody can open your product",
        notice: "Red warning pages everywhere. The servers are healthy.",
        think: "Did the certificate end during the weekend?",
        act: "Check the dates with cert.mjs or the browser. Renew it, then make renewal automatic and add an alert for 14 days before the end.",
      },
      {
        situation: "The payment provider says that it cannot reach your webhook",
        notice: "In your browser, the address works without any problem.",
        think: "Browsers repair a missing middle certificate. Other programs do not.",
        act: "Test with curl. If it complains, set fullchain.pem in your web server and load it again.",
      },
      {
        situation: "Some pictures do not load after you switched to HTTPS",
        notice: "The console says: mixed content.",
        think: "The page is locked, but it asks for a file over http://.",
        act: "Change these addresses to https://. Look also in the database, where old links are stored.",
      },
      {
        situation: "Endless redirects after you put Cloudflare in front",
        notice: "The browser says: too many redirects.",
        think:
          "Cloudflare talks to my server over http, and my server sends everybody to https. Around and around.",
        act: "Set the mode to Full (strict), so that both parts of the way use HTTPS.",
      },
      {
        situation: "A big customer asks: is our data encrypted?",
        notice: "The question is in a long security form.",
        think: "There are two answers: on the way (TLS) and on the disk.",
        act: "Say which TLS versions you allow, that everything uses HTTPS, and how the database and backups are encrypted. A free online TLS test gives you a report.",
      },
      {
        situation: "A colleague fixes an error with rejectUnauthorized: false",
        notice: "The error is gone, and everybody is happy.",
        think:
          "Now the program trusts every ID card, also a false one. Somebody in the middle could read everything.",
        act: "Never do this in production. Fix the chain, or give Node.js the company's own CA with NODE_EXTRA_CA_CERTS.",
      },
    ],
    realWorldUse:
      "Your bank: on the cafe wifi, others can see that you talk to the bank's address, but not what you do there.\n\nLet's Encrypt: a free CA. It made HTTPS normal for small sites, because everything is automatic.\n\nCloudflare and load balancers: they often unlock the traffic at the front door and pass it on inside. This is called TLS termination. The apps behind it do not need their own certificates.\n\nServices inside a company: sometimes both sides show a certificate. This is called mutual TLS, or mTLS. The server then also knows which service is calling.",
    edgeCases: [
      "The wrong clock: the phone thinks it is 2019, so every certificate looks not valid yet. Fix: set the clock to automatic. On servers, use time sync.",
      "The new subdomain: shop.example.com works, api.example.com shows a warning. The name is not on the card. Fix: make a certificate with both names or with *.example.com.",
      "Renewed, but still old: the new file is on the disk, but the web server read the old one when it started. Fix: reload the web server after each renewal. Certbot can do that for you.",
      "The first visit over http: a user types shop.com, and the browser may first try http. Somebody in the middle could catch that. Fix: send everyone to https and add the HSTS header, which tells the browser to use only https from now on.",
      "Secrets in the address: https locks the path and the query too. But they still land in server logs and in the browser history. Fix: never put passwords or tokens into the URL.",
    ],
    seniorEdgeCases: [
      "0-RTT: a returning visitor can send data in the very first message. It saves a round trip, but an attacker can record this message and send it again. Allow it only for reading, never for a payment.",
      "What is still visible: the IP address, the amount of data, and usually the name of the site, because it is in the first hello. A new addition called Encrypted Client Hello hides the name too.",
      "Pinning: an app accepts only one exact certificate. This stops false CAs, but if you change the certificate, old versions of the app cannot connect any more. Most apps should not do it.",
      "HSTS cannot be taken back quickly: if you say for one year, browsers insist for one year. Start with a few minutes, then make it longer. Think twice before you include all subdomains.",
      "Who has your private key? If you end TLS at a CDN, the CDN can read everything. For most products this is fine. For health or bank data, ask first.",
      "Shorter lives: the industry has decided to cut the maximum life of certificates step by step, down to 47 days in 2029. Renewal by hand will no longer work.",
    ],
    codeExample: {
      language: "js",
      title: "watch-certs.mjs: a warning before your users see one",
      code: `import tls from "node:tls";

const hosts = ["example.com", "nodejs.org"]; // your own addresses here
const WARN_DAYS = 14;

function daysLeft(host) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port: 443, servername: host, timeout: 5000 }, () => {
      const { valid_to } = socket.getPeerCertificate();
      socket.end();
      resolve(Math.floor((new Date(valid_to) - Date.now()) / 86_400_000));
    });
    socket.on("timeout", () => socket.destroy(new Error("no answer")));
    socket.on("error", reject); // also: expired, wrong name, broken chain
  });
}

for (const host of hosts) {
  try {
    const days = await daysLeft(host);
    console.log(days < WARN_DAYS ? "RENEW NOW" : "ok", host, days, "days left");
  } catch (error) {
    console.log("PROBLEM", host, error.code ?? error.message);
  }
}
// Run it once a day and send yourself the lines that are not ok.`,
    },
    fadedCode: {
      title: "Give Nginx the right file",
      prompt:
        "The site works in Chrome, but curl says: unable to get local issuer certificate. Which line is right?",
      codeBefore: `server {
  listen 443 ssl;
  server_name shop.com;
`,
      codeAfter: `
  ssl_certificate_key /etc/letsencrypt/live/shop.com/privkey.pem;
}`,
      options: [
        {
          label: "  ssl_certificate /etc/letsencrypt/live/shop.com/fullchain.pem;",
          isCorrect: true,
          feedback:
            "This file has your certificate and the middle one. Now every program can follow the chain.",
        },
        {
          label: "  ssl_certificate /etc/letsencrypt/live/shop.com/cert.pem;",
          isCorrect: false,
          feedback:
            "This is only your own certificate. The middle one is missing, and that is exactly the problem.",
        },
        {
          label: "  ssl_certificate /etc/letsencrypt/live/shop.com/privkey.pem;",
          isCorrect: false,
          feedback: "This is the private key. It must never be sent to anybody.",
        },
      ],
    },
    patternDrill: [
      {
        scenario:
          "The browser warns on api.shop.com. The certificate lists only shop.com and www.shop.com.",
        choices: ["Expired", "Wrong name", "Broken chain"],
        answer: "Wrong name",
        why: "The name in the address bar must be on the list in the certificate.",
      },
      {
        scenario: "Chrome is happy. Node.js says: unable to verify the first certificate.",
        choices: [
          "The clock is wrong",
          "The domain is not paid",
          "The middle certificate is missing",
        ],
        answer: "The middle certificate is missing",
        why: "Chrome can often find it alone. Node.js cannot.",
      },
      {
        scenario: "Which key locks the 5 MB video that you are watching?",
        choices: ["The shared session key", "The private key of the server", "The key of the CA"],
        answer: "The shared session key",
        why: "Shared keys are fast. The slow key pairs are used only in the handshake.",
      },
      {
        scenario: "A site with a valid lock asks for your card number, but it looks strange.",
        choices: [
          "Safe, it has a lock",
          "The certificate is broken",
          "The lock does not prove honesty",
        ],
        answer: "The lock does not prove honesty",
        why: "It proves only the name and the locked line. A cheater can have both.",
      },
      {
        scenario:
          "Somebody copies the certificate file of your bank and puts it on another server.",
        choices: [
          "It works, and users are cheated",
          "It fails without the private key",
          "It works for one day",
        ],
        answer: "It fails without the private key",
        why: "In the handshake, the server must sign something with the private key.",
      },
      {
        scenario:
          "Users in Australia wait 600 ms before the page starts. The server allows only TLS 1.2.",
        choices: ["Turn on TLS 1.3", "Switch off HTTPS", "Use a longer key"],
        answer: "Turn on TLS 1.3",
        why: "It saves one whole round trip on each new connection.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What happens during the TLS handshake?",
        "Why does TLS use both kinds of encryption?",
        "What is a certificate, and how does the browser check it?",
        "What does HTTPS protect, and what does it not protect?",
        "What is better in TLS 1.3 than in TLS 1.2?",
        "A site works in Chrome but not in curl. What could be wrong?",
      ],
      qa: [
        {
          question: "Explain the TLS handshake.",
          sampleAnswer:
            "After TCP is connected, the browser sends a hello with its public part of the key and the name of the site. The server answers with its own public part, its certificate and a signature.\n\nThe browser checks the name, the dates, the chain up to a trusted root, and the signature. Both sides calculate the same session key from their private part and the other's public part. Then HTTP starts, locked. In TLS 1.3, this takes one round trip.",
        },
        {
          question: "Why are there two kinds of encryption in TLS?",
          sampleAnswer:
            "Public and private keys work between strangers, but they are slow. A shared key is very fast, but both sides must have it first.\n\nSo TLS uses the slow kind only at the start: to prove who the server is and to agree on a key. After that, everything uses the shared key, for example with AES.",
        },
        {
          question: "What does HTTPS not protect you from?",
          sampleAnswer:
            "It protects the way, not the ends. If my server has a security hole or the site belongs to a cheater, HTTPS does not help.\n\nAlso, others can still see which address I talk to and how much data goes back and forth. And whoever ends TLS, for example a CDN, can read the content.",
        },
        {
          question: "Your certificate expired in production. What do you do, now and later?",
          sampleAnswer:
            "Now: I check the dates to be sure, renew the certificate and reload the web server, because it keeps the old one in memory. Then I test from outside, also with curl.\n\nLater: I make the renewal automatic, and I add a check from outside that warns me 14 days before the end. The check matters because automatic renewal can also fail silently.",
        },
      ],
    },
    quiz: {
      question: "You read your mail in a cafe over HTTPS. What can the owner of the wifi see?",
      options: [
        {
          label: "Your mails, but not your password",
          isCorrect: false,
          feedback:
            "Everything inside HTTP is locked: passwords, mails, cookies and also the path of the page.",
        },
        {
          label: "Which site you talk to, but not what you do there",
          isCorrect: true,
          feedback:
            "Right. The address, and usually the name of the site, are visible. The content is not.",
        },
        {
          label: "Nothing at all, not even that you are online",
          isCorrect: false,
          feedback:
            "The packets still need an address on the outside, so that they can be delivered.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: Web connection എങ്ങനെ സംരക്ഷിക്കുന്നു",
        oneLiner:
          "പൂട്ടിയ ലൈനിനുള്ളിലെ സാധാരണ HTTP ആണ് HTTPS. ആ പൂട്ടിന്റെ പേരാണ് TLS. ഡാറ്റ അയക്കുന്നതിന് മുൻപ് server ഒരു certificate, അതായത് ഒരു തിരിച്ചറിയൽ കാർഡ്, കാണിക്കും. രണ്ടുപേരും ഒരു രഹസ്യ key-ൽ യോജിക്കും. പിന്നെ വഴിയിലുള്ള ആർക്കും ഒന്നും വായിക്കാനോ മാറ്റാനോ കഴിയില്ല.",
        whatIsIt:
          "HTTP വെറും text ആണ് അയക്കുന്നത്. ഒരു കഫേയിൽ wifi-യുടെ ഉടമയ്ക്ക് നിങ്ങളുടെ password വായിക്കാം. ഇടയിലുള്ള ഒരാൾക്ക് page നിങ്ങൾക്ക് കിട്ടുന്നതിന് മുൻപ് മാറ്റാൻ പോലും കഴിയും.\n\nTCP-ക്കും HTTP-ക്കും ഇടയിലുള്ള ഒരു പാളിയാണ് TLS. ആദ്യം TCP connection തുറക്കും. പിന്നെ TLS കാർഡ് പരിശോധിച്ച് ലൈൻ പൂട്ടും. അതിനുശേഷമേ HTTP ആദ്യ വാക്ക് അയക്കൂ. HTTP-യും TLS-ഉം ചേർന്നതാണ് HTTPS.\n\nTLS മൂന്ന് കാര്യങ്ങൾ തരും. ആർക്കും ഡാറ്റ വായിക്കാൻ കഴിയില്ല. ആരെങ്കിലും മാറ്റിയാൽ അറിയും. മറുവശത്ത് ആരാണെന്ന് നിങ്ങൾക്ക് അറിയാം.\n\nBrowser-ലും server വശത്തെ മുൻവാതിലിലുമാണ് അത് ഓടുന്നത്, പലപ്പോഴും Nginx, load balancer, അല്ലെങ്കിൽ CDN-ൽ.",
        whyItMatters:
          "അതില്ലെങ്കിൽ password, login cookie, കാർഡ് നമ്പർ എന്നിവ വഴിയിലുള്ള എല്ലാവർക്കും കാണാം. വഴിയിൽ ഒരുപാട് machines ഉണ്ട്: wifi, provider, പല routers.\n\nBrowsers ഇത് നിർബന്ധിക്കുന്നു. HTTPS ഇല്ലാത്ത page-ൽ Not secure എന്ന് എഴുതും. Location, camera, service workers എന്നിവ പ്രവർത്തിക്കില്ല.\n\nജോലിയിലും ഇത് നേരിടേണ്ടിവരും. കാലാവധി കഴിഞ്ഞ ഒരു certificate ഒരു സെക്കൻഡിൽ product മുഴുവൻ നിർത്തും, എല്ലാ servers-നും കുഴപ്പമില്ലെങ്കിലും. വളരെ വലിയ കമ്പനികൾക്ക് പോലും ഇത് സംഭവിച്ചിട്ടുണ്ട്.",
        analogy:
          "ഓർഡറും കാർഡ് നമ്പറും റെസ്റ്റോറന്റിലേക്ക് അയക്കണം. പക്ഷേ പോസ്റ്റ് കാർഡ് വഴിയിലുള്ള എല്ലാവർക്കും വായിക്കാം.\n\nഅതുകൊണ്ട് ആദ്യം നിങ്ങൾ ഒരു തിരിച്ചറിയൽ കാർഡ് ചോദിക്കുന്നു. അതിലുണ്ട്: ഇത് ശരിക്കും ആ റെസ്റ്റോറന്റ് തന്നെ. നിങ്ങൾക്ക് നേരത്തെ വിശ്വാസമുള്ള ഒരു ഓഫീസിന്റെ മുദ്രയും അതിലുണ്ട്.\n\nപിന്നെ രണ്ടുപേരും ഒരേ താക്കോൽ ഉണ്ടാക്കും, മറ്റാർക്കും പിന്തുടരാൻ കഴിയാത്ത ഒരു വിദ്യയിലൂടെ. ഇനി എല്ലാം പോകുന്നത് പൂട്ടിയ പെട്ടിയിലാണ്. പോസ്റ്റ് ഓഫീസിലുള്ളവർ പെട്ടിയും അത് പോകുന്ന സ്ഥലവും കാണും. ഉള്ളിലെന്താണെന്ന് കാണില്ല.",
        analogyTable: {
          columns: ["കത്തുകളിൽ", "Web-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["പോസ്റ്റ് കാർഡ്", "HTTP", "വഴിയിലുള്ള എല്ലാവർക്കും വായിക്കാം"],
            ["പൂട്ടിയ പെട്ടി", "HTTPS (TLS)", "രണ്ട് വശത്തുള്ളവർക്ക് മാത്രം തുറക്കാം"],
            ["റെസ്റ്റോറന്റിന്റെ തിരിച്ചറിയൽ കാർഡ്", "Certificate", "ഏത് പേരാണ് ഈ server-ന്റേതെന്ന് കാണിക്കുന്നു"],
            [
              "കാർഡിൽ മുദ്ര വെക്കുന്ന ഓഫീസ്",
              "Certificate authority (CA)",
              "പേര് ആരുടെ കൈയിലാണെന്ന് പരിശോധിക്കുന്നു",
            ],
            [
              "നിങ്ങൾക്ക് നേരത്തെ അറിയാവുന്ന മുദ്രകൾ",
              "OS-ലോ browser-ലോ ഉള്ള root certificates",
              "വിശ്വാസം തുടങ്ങുന്നിടം",
            ],
            ["രണ്ടുപേരും ഉണ്ടാക്കുന്ന താക്കോൽ", "Session key", "എല്ലാം പൂട്ടുകയും തുറക്കുകയും ചെയ്യുന്നു"],
          ],
        },
        sections: [
          {
            heading: "രണ്ട് തരം keys, രണ്ടും വേണ്ടത് എന്തുകൊണ്ട്",
            body: "ഡാറ്റ പൂട്ടാൻ രണ്ട് വഴികളുണ്ട്. ഒന്ന് പതുക്കെയാണ്, പക്ഷേ അപരിചിതർക്കിടയിൽ പ്രവർത്തിക്കും. മറ്റേത് വളരെ വേഗം, പക്ഷേ രണ്ടുപേരുടെയും കൈയിൽ ഒരേ key നേരത്തെ വേണം.\n\nരണ്ടാമത്തേതിനുള്ള key കിട്ടാൻ വേണ്ടി TLS ആദ്യത്തേത് അല്പനേരം ഉപയോഗിക്കും. TLS-നെക്കുറിച്ച് ഏറ്റവും കൂടുതൽ ചോദിക്കുന്ന interview ചോദ്യമാണിത്.",
            table: {
              columns: ["താരതമ്യം", "Public key, private key", "ഒരു പൊതു key"],
              rows: [
                ["എങ്ങനെ", "ചേർന്നുപോകുന്ന രണ്ട് keys. ഒന്ന് പരസ്യം, മറ്റേത് രഹസ്യം", "പൂട്ടാനും തുറക്കാനും ഒരേ key"],
                ["വേഗം", "പതുക്കെ", "വളരെ വേഗം"],
                ["പ്രശ്നം", "കൂടുതൽ ഡാറ്റയ്ക്ക് ഇത് വളരെ പതുക്കെ", "രണ്ടുപേർക്കും key എങ്ങനെ കിട്ടും?"],
                ["TLS-ൽ", "നിങ്ങൾ ആരെന്ന് തെളിയിക്കാൻ, key-ൽ യോജിക്കാൻ", "അതിനുശേഷമുള്ള എല്ലാ ഡാറ്റയ്ക്കും"],
                ["കാണുന്ന പേരുകൾ", "RSA, ECDSA, Diffie-Hellman", "AES, ChaCha20"],
              ],
            },
            points: [
              "Key-ൽ യോജിക്കുന്നത് ഇങ്ങനെ: ഓരോരുത്തരും ഒരു private ഭാഗവും ഒരു public ഭാഗവും ഉണ്ടാക്കും. കൈമാറുന്നത് public ഭാഗങ്ങൾ മാത്രം. സ്വന്തം private ഭാഗവും മറ്റേയാളുടെ public ഭാഗവും ചേർത്താൽ രണ്ടുപേർക്കും ഒരേ ഫലം കിട്ടും. കേൾക്കുന്നയാളുടെ കൈയിൽ രണ്ട് public ഭാഗങ്ങളുണ്ട്, അത് പോരാ.",
              "ഓരോ connection-നും session key പുതിയതാണ്. ആരെങ്കിലും ഇന്ന് എല്ലാം record ചെയ്ത് അടുത്ത വർഷം server-ന്റെ private key മോഷ്ടിച്ചാലും പഴയ recordings പൂട്ടിത്തന്നെ ഇരിക്കും. ഇതിന് forward secrecy എന്ന് പറയും.",
            ],
          },
          {
            heading: "TLS handshake",
            body: "ഇത് TLS 1.3 ആണ്, ഇന്ന് മിക്ക browsers-ഉം servers-ഉം ഉപയോഗിക്കുന്നത്. TCP നേരത്തെ തന്നെ രണ്ട് വശവും ബന്ധിപ്പിച്ചിട്ടുണ്ട്.",
            table: {
              columns: ["Version", "അധിക round trips", "അറിയേണ്ടത്"],
              rows: [
                ["TLS 1.2", "2", "ഇപ്പോഴും അനുവദനീയം, പക്ഷേ പതുക്കെ"],
                ["TLS 1.3", "1", "നിങ്ങൾക്ക് വേണ്ടത്"],
                ["TLS 1.0, 1.1, SSL", "2", "പഴയത്, സുരക്ഷിതമല്ല. ഓഫാക്കുക"],
              ],
            },
            numbered: true,
            points: [
              "Browser hello പറയുന്നു. വേണ്ട site-ന്റെ പേര്, തനിക്കറിയാവുന്ന പൂട്ടുകൾ, key-യുടെ സ്വന്തം public ഭാഗം എന്നിവ അയക്കുന്നു.",
              "Server സ്വന്തം public ഭാഗം അയക്കുന്നു. ഇനിയുള്ളതെല്ലാം പൂട്ടിയാണ്. Certificate ചേർക്കുന്നു, private key കൊണ്ട് ഈ സംഭാഷണത്തിൽ ഒപ്പിടുന്നു.",
              "Browser certificate-ഉം ഒപ്പും പരിശോധിക്കുന്നു. എന്തെങ്കിലും തെറ്റാണോ? എങ്കിൽ നിർത്തി മുന്നറിയിപ്പ് കാണിക്കും.",
              "രണ്ടുപേരുടെയും കൈയിൽ ഇപ്പോൾ ഒരേ key. Browser ആദ്യത്തെ request പൂട്ടി അയക്കുന്നു.",
            ],
          },
          {
            heading: "Certificates: തിരിച്ചറിയൽ കാർഡ്",
            body: "Certificate ഒരു ചെറിയ ഫയലാണ്. അതിലുണ്ട്: ഈ public key example.com-ന്റേതാണ്, ഈ ദിവസം മുതൽ ആ ദിവസം വരെ. ഒരു certificate authority, ചുരുക്കത്തിൽ CA, അതിൽ ഒപ്പിട്ടിട്ടുണ്ട്.\n\nCA-ക്ക് എങ്ങനെ അറിയാം? ഉടമയ്ക്ക് മാത്രം ചെയ്യാൻ കഴിയുന്ന ഒരു ചെറിയ ജോലി തരും, ഉദാഹരണത്തിന്: നിങ്ങളുടെ site-ൽ ഈ address-ൽ ഈ text വെക്കുക. Let's Encrypt ഇത് മുഴുവനായി തനിയെ ചെയ്യും.",
            code: {
              language: "js",
              title: "cert.mjs: look at the ID card of a site",
              code: `import tls from "node:tls";

const host = process.argv[2] ?? "example.com";
const socket = tls.connect({ host, port: 443, servername: host }, () => {
  const card = socket.getPeerCertificate();
  const daysLeft = (new Date(card.valid_to) - Date.now()) / 86_400_000;

  console.log(socket.getProtocol()); // TLSv1.3
  console.log(card.subjectaltname); // DNS:example.com, DNS:*.example.com
  console.log("signed by", card.issuer.O);
  console.log(Math.floor(daysLeft), "days left");
  socket.end();
});
socket.on("error", (error) => console.log("not trusted:", error.code));`,
            },
            table: {
              columns: ["Browser ചോദിക്കുന്നത്", "അല്ല എന്നാണ് ഉത്തരമെങ്കിൽ"],
              rows: [
                [
                  "Address bar-ലെ പേര് കാർഡിലുണ്ടോ?",
                  "തെറ്റായ പേര്. example.com-ന്റെ കാർഡ് api.example.com-ന് പോരാ",
                ],
                ["ഇന്ന് ആ രണ്ട് തീയതികൾക്കിടയിലാണോ?", "കാലാവധി കഴിഞ്ഞു, അല്ലെങ്കിൽ തുടങ്ങിയിട്ടില്ല"],
                ["ഒപ്പുകളുടെ ചങ്ങല എനിക്ക് വിശ്വാസമുള്ള CA-യിൽ അവസാനിക്കുന്നുണ്ടോ?", "ഒപ്പിട്ടത് ആരെന്ന് അറിയില്ല"],
                ["Private key കൈയിലുണ്ടെന്ന് server-ന് തെളിയിക്കാമോ?", "ആരോ കാർഡ് പകർത്തിയതാണ്"],
              ],
            },
          },
          {
            heading: "വിശ്വാസത്തിന്റെ ചങ്ങല",
            body: "CA അതിന്റെ ഏറ്റവും പ്രധാനപ്പെട്ട key കൊണ്ട് നിങ്ങളുടെ certificate-ൽ ഒപ്പിടില്ല. അത് സുരക്ഷിതമായി പൂട്ടിവെക്കും. ദിവസേനയുള്ള ജോലിക്ക് ഒരു ഇടയിലെ certificate ഉപയോഗിക്കും. അങ്ങനെ ഒരു ചങ്ങലയായി: നിങ്ങളുടേത്, അതിൽ ഒപ്പിട്ട ഇടയിലേത്, അതിൽ ഒപ്പിട്ട root.\n\nവിശ്വസിക്കാവുന്ന roots-ന്റെ പട്ടിക നിങ്ങളുടെ OS-ലോ browser-ലോ നേരത്തെയുണ്ട്. Server സ്വന്തം certificate-ഉം ഇടയിലേതും അയക്കണം. Root അയക്കേണ്ട, അത് നിങ്ങളുടെ കൈയിലുണ്ട്.",
            points: [
              "ഏറ്റവും സാധാരണ തെറ്റ്: server സ്വന്തം certificate മാത്രം അയക്കുന്നു. Chrome പലപ്പോഴും ഇടയിലേത് സ്വയം കണ്ടെത്തും, അതുകൊണ്ട് എല്ലാം ശരിയായി തോന്നും. പക്ഷേ curl, Node.js, ചില ഫോണുകൾ എന്നിവ പരാജയപ്പെടും: unable to verify the first certificate.",
              "പരിഹാരം: web server-ന് മുഴുവൻ ചങ്ങലയും കൊടുക്കുക. Let's Encrypt-ൽ അത് fullchain.pem എന്ന ഫയലാണ്, cert.pem അല്ല.",
            ],
          },
          {
            heading: "ശരിക്കും HTTPS എങ്ങനെ കിട്ടും",
            body: "മിക്കപ്പോഴും മറ്റാരെങ്കിലും ഇത് നിങ്ങൾക്കായി ചെയ്യും. പ്രധാനം, പുതുക്കൽ തനിയെ നടക്കണം എന്നതാണ്. Certificates-ന് ഏതാനും മാസമേ കാലാവധിയുള്ളൂ, അത് ഇനിയും കുറയുകയാണ്.",
            table: {
              columns: ["നിങ്ങളുടെ സാഹചര്യം", "എന്ത് ചെയ്യണം"],
              rows: [
                ["Vercel, Netlify, Render പോലുള്ള host", "ഒന്നും വേണ്ട. അവർ ഉണ്ടാക്കി പുതുക്കും"],
                ["സ്വന്തം server", "തനിയെ ചെയ്യുന്ന Caddy, അല്ലെങ്കിൽ Nginx-ഉം certbot-ഉം"],
                [
                  "മുന്നിൽ Cloudflare",
                  "Visitors-നുള്ളത് അവർ ചെയ്യും. Cloudflare-ൽ നിന്ന് നിങ്ങളുടെ server വരെയുള്ള വഴിയും സംരക്ഷിക്കുക: Full (strict) തിരഞ്ഞെടുക്കുക",
                ],
                [
                  "Customers-ന് പല addresses: *.yourapp.com",
                  "ഒരു wildcard certificate. ഒരു നില മാത്രം: a.b.yourapp.com ഉൾപ്പെടില്ല",
                ],
              ],
            },
          },
        ],
        thinkFirst: [
          {
            question: "നിങ്ങളല്ലാതെ മറ്റാർക്കെങ്കിലും ഈ site-ലോ API-ലോ എത്താമോ?",
            ifYes: "HTTPS, ഒരു ഒഴിവുമില്ല.",
            ifNo: "സ്വന്തം കമ്പ്യൂട്ടറിൽ http://localhost മതി.",
          },
          {
            question: "Chrome-ൽ കിട്ടുന്നു, പക്ഷേ curl-ലോ ഫോണിലോ കിട്ടുന്നില്ലേ?",
            ifYes: "Server ഇടയിലെ certificate അയക്കുന്നില്ലായിരിക്കും. മുഴുവൻ ചങ്ങലയും ഉപയോഗിക്കുക.",
            ifNo: "എങ്കിൽ ആദ്യം പേരും തീയതികളും നോക്കുക.",
          },
          {
            question: "Certificate പുതുക്കുന്നത് ആരെങ്കിലും കൈകൊണ്ടാണോ?",
            ifYes: "ഇന്ന് തന്നെ മാറ്റുക. തനിയെ നടക്കട്ടെ, തീരുന്നതിന് 14 ദിവസം മുൻപ് alert വെക്കുക.",
            ifNo: "നല്ലത്. എന്നാലും ഇടയ്ക്ക് അത് ശരിക്കും നടക്കുന്നുണ്ടോ എന്ന് നോക്കുക.",
          },
        ],
        howItWorks: [
          "TCP port 443-ലേക്ക് connection തുറക്കുന്നു.",
          "Browser hello പറഞ്ഞ് key-യുടെ സ്വന്തം public ഭാഗം അയക്കുന്നു.",
          "Server അതിന്റെ public ഭാഗവും certificate-ഉം ഒപ്പും അയക്കുന്നു.",
          "Browser പേര്, തീയതികൾ, ചങ്ങല, ഒപ്പ് എന്നിവ പരിശോധിക്കുന്നു.",
          "രണ്ടുപേരും ഒരേ session key കണക്കാക്കുന്നു.",
          "ഇനി HTTP മുഴുവൻ പൂട്ടിയാണ് പോകുന്നത്: path, headers, cookies, ഉള്ളടക്കം.",
        ],
        wordsToKnow: [
          { term: "TLS", plain: "Connection പൂട്ടുന്ന നിയമങ്ങൾ. പഴയ പേര് SSL." },
          { term: "HTTPS", plain: "TLS-നുള്ളിലൂടെ പോകുന്ന HTTP." },
          { term: "Certificate", plain: "ഏത് public key ഏത് പേരിന്റേതെന്ന് പറയുന്ന, CA ഒപ്പിട്ട ഫയൽ." },
          {
            term: "CA",
            plain:
              "Certificate authority: പേര് ആരുടെ കൈയിലെന്ന് പരിശോധിച്ച് certificates-ൽ ഒപ്പിടുന്ന ഓഫീസ്.",
          },
          { term: "Public key", plain: "Key ജോഡിയിൽ എല്ലാവർക്കും അറിയാവുന്ന ഭാഗം." },
          { term: "Private key", plain: "രഹസ്യ ഭാഗം. അത് server വിട്ട് പോകില്ല." },
          { term: "Session key", plain: "ഒരു connection-നുള്ള വേഗമേറിയ പൊതു key." },
          {
            term: "Signature",
            plain: "ഒരു text private key-യുടെ ഉടമയിൽ നിന്നാണ്, മാറ്റിയിട്ടില്ല എന്നതിന്റെ തെളിവ്.",
          },
          { term: "SAN", plain: "Certificate-ലെ പേരുകളുടെ പട്ടിക." },
          {
            term: "Lock",
            plain: "ഈ പാഠത്തിൽ: മറുവശത്തിന് മാത്രം വായിക്കാൻ കഴിയുന്ന രീതിയിൽ ഡാറ്റ encrypt ചെയ്യുന്നത്.",
          },
          {
            term: "Chain",
            plain: "നിങ്ങളുടെ certificate, ഇടയിലേത്, root. ഓരോന്നിലും അടുത്തത് ഒപ്പിട്ടിരിക്കുന്നു.",
          },
        ],
        whenToUse:
          "എപ്പോഴും. മറ്റുള്ളവർക്ക് എത്താൻ കഴിയുന്ന എല്ലാ site-നും API-ക്കും HTTPS വേണം, login ഇല്ലെങ്കിൽ പോലും.\n\nസ്വന്തം കമ്പ്യൂട്ടറിൽ http://localhost മതി. Browsers അതിനെ സുരക്ഷിതമായി കണക്കാക്കും.",
        complexityOrCost:
          "പുതിയ connection-ന് TLS 1.3 ഒരു round trip കൂട്ടും. പഴയ TLS 1.2 രണ്ടെണ്ണം.\n\nഡാറ്റ പൂട്ടുന്നതിന് ഇന്നത്തെ CPUs-ൽ മിക്കവാറും ചെലവില്ല.\n\nCertificates സൗജന്യമാണ്, ഉദാഹരണത്തിന് Let's Encrypt-ൽ നിന്ന്.",
        commonTrap:
          "Browser-ലെ പൂട്ട് കണ്ടാൽ site സത്യസന്ധമാണെന്ന് കരുതുന്നത്.\n\nഅതിന് രണ്ട് അർത്ഥമേയുള്ളൂ: ഈ പേരിന്റെ ഉടമയോട് തന്നെയാണ് സംസാരിക്കുന്നത്, മറ്റാരും കേൾക്കുന്നില്ല. ഒരു തട്ടിപ്പുകാരനും ഒരു പേര് സ്വന്തമാക്കാം.",
        realWork: [
          {
            situation: "ഒരു തിങ്കളാഴ്ച രാവിലെ ആർക്കും product തുറക്കാൻ കഴിയുന്നില്ല",
            notice: "എല്ലായിടത്തും ചുവന്ന മുന്നറിയിപ്പ്. Servers-ന് കുഴപ്പമില്ല.",
            think: "വാരാന്ത്യത്തിൽ certificate-ന്റെ കാലാവധി കഴിഞ്ഞോ?",
            act: "cert.mjs കൊണ്ടോ browser-ലോ തീയതികൾ നോക്കുക. പുതുക്കുക, പിന്നെ അത് തനിയെ നടക്കുന്നതാക്കി 14 ദിവസം മുൻപുള്ള alert ചേർക്കുക.",
          },
          {
            situation: "നിങ്ങളുടെ webhook-ൽ എത്താൻ കഴിയുന്നില്ലെന്ന് payment provider പറയുന്നു",
            notice: "നിങ്ങളുടെ browser-ൽ ആ address ഒരു പ്രശ്നവുമില്ലാതെ തുറക്കുന്നു.",
            think: "ഇടയിലെ certificate ഇല്ലെങ്കിൽ browsers അത് ശരിയാക്കും. മറ്റ് പ്രോഗ്രാമുകൾ ചെയ്യില്ല.",
            act: "curl കൊണ്ട് test ചെയ്യുക. പരാതി പറഞ്ഞാൽ web server-ൽ fullchain.pem കൊടുത്ത് വീണ്ടും load ചെയ്യുക.",
          },
          {
            situation: "HTTPS-ലേക്ക് മാറിയശേഷം ചില ചിത്രങ്ങൾ വരുന്നില്ല",
            notice: "Console പറയുന്നു: mixed content.",
            think: "Page പൂട്ടിയതാണ്, പക്ഷേ അത് ഒരു ഫയൽ http:// വഴി ചോദിക്കുന്നു.",
            act: "ഈ addresses https:// ആക്കുക. പഴയ links ഉള്ള database-ലും നോക്കുക.",
          },
          {
            situation: "മുന്നിൽ Cloudflare വെച്ചശേഷം അവസാനിക്കാത്ത redirects",
            notice: "Browser പറയുന്നു: too many redirects.",
            think:
              "Cloudflare എന്റെ server-നോട് http-യിൽ സംസാരിക്കുന്നു, server എല്ലാവരെയും https-ലേക്ക് അയക്കുന്നു. വട്ടം കറങ്ങുന്നു.",
            act: "Mode Full (strict) ആക്കുക, അപ്പോൾ വഴിയുടെ രണ്ട് ഭാഗവും HTTPS ആകും.",
          },
          {
            situation: "ഒരു വലിയ customer ചോദിക്കുന്നു: ഞങ്ങളുടെ ഡാറ്റ encrypted ആണോ?",
            notice: "നീണ്ട ഒരു security form-ലാണ് ചോദ്യം.",
            think: "രണ്ട് ഉത്തരങ്ങളുണ്ട്: വഴിയിൽ (TLS), disk-ൽ.",
            act: "ഏത് TLS versions അനുവദിക്കുന്നു, എല്ലാം HTTPS ആണ്, database-ഉം backups-ഉം എങ്ങനെ encrypt ചെയ്യുന്നു എന്ന് പറയുക. സൗജന്യമായ ഒരു online TLS test നിങ്ങൾക്ക് report തരും.",
          },
          {
            situation: "ഒരു സഹപ്രവർത്തകൻ rejectUnauthorized: false കൊണ്ട് error മാറ്റുന്നു",
            notice: "Error പോയി, എല്ലാവർക്കും സന്തോഷം.",
            think: "ഇപ്പോൾ പ്രോഗ്രാം ഏത് കാർഡും വിശ്വസിക്കും, വ്യാജമായതും. ഇടയിലുള്ള ഒരാൾക്ക് എല്ലാം വായിക്കാം.",
            act: "Production-ൽ ഒരിക്കലും ഇത് ചെയ്യരുത്. ചങ്ങല ശരിയാക്കുക, അല്ലെങ്കിൽ കമ്പനിയുടെ സ്വന്തം CA NODE_EXTRA_CA_CERTS വഴി Node.js-ന് കൊടുക്കുക.",
          },
        ],
        realWorldUse:
          "നിങ്ങളുടെ ബാങ്ക്: കഫേയിലെ wifi-യിൽ, നിങ്ങൾ ബാങ്കിന്റെ address-നോട് സംസാരിക്കുന്നത് മറ്റുള്ളവർക്ക് കാണാം, അവിടെ എന്ത് ചെയ്യുന്നു എന്ന് കാണില്ല.\n\nLet's Encrypt: ഒരു സൗജന്യ CA. എല്ലാം തനിയെ നടക്കുന്നതുകൊണ്ട് ചെറിയ sites-നും HTTPS സാധാരണമായി.\n\nCloudflare, load balancers: ഇവ പലപ്പോഴും മുൻവാതിലിൽ പൂട്ട് തുറന്ന് ഉള്ളിലേക്ക് കൈമാറും. ഇതാണ് TLS termination. പിന്നിലെ ആപ്പുകൾക്ക് സ്വന്തം certificates വേണ്ട.\n\nകമ്പനിക്കുള്ളിലെ services: ചിലപ്പോൾ രണ്ട് വശവും certificate കാണിക്കും. ഇതാണ് mutual TLS, അഥവാ mTLS. ഏത് service ആണ് വിളിക്കുന്നതെന്ന് server-നും അറിയാം.",
        edgeCases: [
          "തെറ്റായ clock: ഫോൺ കരുതുന്നു ഇത് 2019 ആണെന്ന്, അതുകൊണ്ട് ഒരു certificate-ന്റെയും കാലാവധി തുടങ്ങിയിട്ടില്ല. പരിഹാരം: clock automatic ആക്കുക. Servers-ൽ time sync ഉപയോഗിക്കുക.",
          "പുതിയ subdomain: shop.example.com ശരി, api.example.com മുന്നറിയിപ്പ്. ആ പേര് കാർഡിൽ ഇല്ല. പരിഹാരം: രണ്ട് പേരുകളോടെയോ *.example.com-നോ certificate ഉണ്ടാക്കുക.",
          "പുതുക്കി, എന്നിട്ടും പഴയത്: പുതിയ ഫയൽ disk-ൽ ഉണ്ട്, പക്ഷേ web server തുടങ്ങിയപ്പോൾ വായിച്ചത് പഴയതാണ്. പരിഹാരം: ഓരോ പുതുക്കലിന് ശേഷവും web server reload ചെയ്യുക. Certbot-ന് അത് ചെയ്യാൻ കഴിയും.",
          "ആദ്യ സന്ദർശനം http വഴി: user shop.com എന്ന് type ചെയ്യുന്നു, browser ആദ്യം http ശ്രമിച്ചേക്കാം. ഇടയിലുള്ള ഒരാൾക്ക് അത് പിടിക്കാം. പരിഹാരം: എല്ലാവരെയും https-ലേക്ക് അയക്കുക, ഇനി https മാത്രം മതി എന്ന് browser-നോട് പറയുന്ന HSTS header ചേർക്കുക.",
          "Address-ലെ രഹസ്യങ്ങൾ: path-ഉം query-യും https പൂട്ടും. പക്ഷേ അവ server logs-ലും browser history-ലും എത്തും. പരിഹാരം: passwords-ഉം tokens-ഉം URL-ൽ ഒരിക്കലും വെക്കരുത്.",
        ],
        seniorEdgeCases: [
          "0-RTT: തിരിച്ചുവരുന്ന visitor-ന് ആദ്യ message-ൽ തന്നെ ഡാറ്റ അയക്കാം. ഒരു round trip ലാഭം, പക്ഷേ ആക്രമിക്കുന്നയാൾക്ക് ഈ message record ചെയ്ത് വീണ്ടും അയക്കാം. വായിക്കാൻ മാത്രം അനുവദിക്കുക, payment-ന് ഒരിക്കലും അരുത്.",
          "ഇപ്പോഴും കാണാവുന്നത്: IP address, ഡാറ്റയുടെ അളവ്, സാധാരണ site-ന്റെ പേരും, കാരണം അത് ആദ്യത്തെ hello-ൽ ഉണ്ട്. Encrypted Client Hello എന്ന പുതിയ കൂട്ടിച്ചേർക്കൽ പേരും മറയ്ക്കും.",
          "Pinning: ആപ്പ് ഒരൊറ്റ certificate മാത്രം സ്വീകരിക്കും. വ്യാജ CAs തടയും, പക്ഷേ certificate മാറ്റിയാൽ ആപ്പിന്റെ പഴയ പതിപ്പുകൾക്ക് connect ചെയ്യാൻ കഴിയില്ല. മിക്ക ആപ്പുകളും ഇത് ചെയ്യരുത്.",
          "HSTS വേഗം തിരിച്ചെടുക്കാൻ കഴിയില്ല: ഒരു വർഷം എന്ന് പറഞ്ഞാൽ browsers ഒരു വർഷം നിർബന്ധിക്കും. കുറച്ച് മിനിറ്റിൽ തുടങ്ങി കൂട്ടുക. എല്ലാ subdomains-ഉം ഉൾപ്പെടുത്തുന്നതിന് മുൻപ് രണ്ടുവട്ടം ചിന്തിക്കുക.",
          "നിങ്ങളുടെ private key ആരുടെ കൈയിൽ? TLS CDN-ൽ അവസാനിപ്പിച്ചാൽ CDN-ന് എല്ലാം വായിക്കാം. മിക്ക products-നും കുഴപ്പമില്ല. ആരോഗ്യ, ബാങ്ക് ഡാറ്റയ്ക്ക് ആദ്യം ചോദിക്കുക.",
          "കുറഞ്ഞ കാലാവധി: certificates-ന്റെ പരമാവധി കാലാവധി ഘട്ടം ഘട്ടമായി കുറച്ച് 2029-ൽ 47 ദിവസമാക്കാൻ തീരുമാനിച്ചിട്ടുണ്ട്. കൈകൊണ്ട് പുതുക്കുന്നത് ഇനി നടക്കില്ല.",
        ],
        fadedCode: {
          title: "Nginx-ന് ശരിയായ ഫയൽ കൊടുക്കുക",
          prompt:
            "Site Chrome-ൽ തുറക്കുന്നു, പക്ഷേ curl പറയുന്നു: unable to get local issuer certificate. ഏത് വരിയാണ് ശരി?",
          codeBefore: `server {
  listen 443 ssl;
  server_name shop.com;
`,
          codeAfter: `
  ssl_certificate_key /etc/letsencrypt/live/shop.com/privkey.pem;
}`,
          options: [
            {
              label: "  ssl_certificate /etc/letsencrypt/live/shop.com/fullchain.pem;",
              isCorrect: true,
              feedback:
                "ഈ ഫയലിൽ നിങ്ങളുടെ certificate-ഉം ഇടയിലേതും ഉണ്ട്. ഇനി എല്ലാ പ്രോഗ്രാമിനും ചങ്ങല പിന്തുടരാം.",
            },
            {
              label: "  ssl_certificate /etc/letsencrypt/live/shop.com/cert.pem;",
              isCorrect: false,
              feedback: "ഇത് നിങ്ങളുടെ certificate മാത്രം. ഇടയിലേത് ഇല്ല, അതാണ് പ്രശ്നവും.",
            },
            {
              label: "  ssl_certificate /etc/letsencrypt/live/shop.com/privkey.pem;",
              isCorrect: false,
              feedback: "ഇത് private key ആണ്. അത് ആർക്കും ഒരിക്കലും അയക്കരുത്.",
            },
          ],
        },
        patternDrill: [
          {
            scenario:
              "api.shop.com-ൽ browser മുന്നറിയിപ്പ് തരുന്നു. Certificate-ൽ shop.com, www.shop.com മാത്രം.",
            choices: ["Expired", "Wrong name", "Broken chain"],
            answer: "Wrong name",
            why: "Address bar-ലെ പേര് certificate-ലെ പട്ടികയിൽ ഉണ്ടാകണം.",
          },
          {
            scenario: "Chrome-ന് പ്രശ്നമില്ല. Node.js പറയുന്നു: unable to verify the first certificate.",
            choices: [
              "The clock is wrong",
              "The domain is not paid",
              "The middle certificate is missing",
            ],
            answer: "The middle certificate is missing",
            why: "Chrome പലപ്പോഴും അത് സ്വയം കണ്ടെത്തും. Node.js-ന് കഴിയില്ല.",
          },
          {
            scenario: "നിങ്ങൾ കാണുന്ന 5 MB video പൂട്ടുന്നത് ഏത് key ആണ്?",
            choices: [
              "The shared session key",
              "The private key of the server",
              "The key of the CA",
            ],
            answer: "The shared session key",
            why: "പൊതു keys വേഗമുള്ളതാണ്. പതുക്കെയുള്ള key ജോഡികൾ handshake-ൽ മാത്രം.",
          },
          {
            scenario: "ശരിയായ പൂട്ടുള്ള ഒരു site കാർഡ് നമ്പർ ചോദിക്കുന്നു, പക്ഷേ എന്തോ പന്തികേട് തോന്നുന്നു.",
            choices: [
              "Safe, it has a lock",
              "The certificate is broken",
              "The lock does not prove honesty",
            ],
            answer: "The lock does not prove honesty",
            why: "പൂട്ട് തെളിയിക്കുന്നത് പേരും പൂട്ടിയ ലൈനും മാത്രം. തട്ടിപ്പുകാരനും രണ്ടും കിട്ടും.",
          },
          {
            scenario: "ആരോ നിങ്ങളുടെ ബാങ്കിന്റെ certificate ഫയൽ പകർത്തി മറ്റൊരു server-ൽ വെക്കുന്നു.",
            choices: [
              "It works, and users are cheated",
              "It fails without the private key",
              "It works for one day",
            ],
            answer: "It fails without the private key",
            why: "Handshake-ൽ server private key കൊണ്ട് ഒപ്പിടണം.",
          },
          {
            scenario:
              "ഓസ്ട്രേലിയയിലെ users page തുടങ്ങാൻ 600 ms കാത്തിരിക്കുന്നു. Server TLS 1.2 മാത്രം അനുവദിക്കുന്നു.",
            choices: ["Turn on TLS 1.3", "Switch off HTTPS", "Use a longer key"],
            answer: "Turn on TLS 1.3",
            why: "ഓരോ പുതിയ connection-ലും ഒരു മുഴുവൻ round trip ലാഭിക്കും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "TLS handshake-ൽ എന്ത് സംഭവിക്കുന്നു?",
            "TLS രണ്ട് തരം encryption-ഉം ഉപയോഗിക്കുന്നത് എന്തുകൊണ്ട്?",
            "Certificate എന്താണ്, browser അത് എങ്ങനെ പരിശോധിക്കുന്നു?",
            "HTTPS എന്ത് സംരക്ഷിക്കുന്നു, എന്ത് സംരക്ഷിക്കുന്നില്ല?",
            "TLS 1.2-നേക്കാൾ TLS 1.3-ൽ എന്താണ് മെച്ചം?",
            "Site Chrome-ൽ തുറക്കുന്നു, curl-ൽ ഇല്ല. എന്താകാം പ്രശ്നം?",
          ],
          qa: [
            {
              question: "TLS handshake വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "TCP connect ആയശേഷം browser ഒരു hello അയക്കും, അതിൽ key-യുടെ public ഭാഗവും site-ന്റെ പേരുമുണ്ട്. Server സ്വന്തം public ഭാഗവും certificate-ഉം ഒപ്പും തിരികെ അയക്കും.\n\nBrowser പേര്, തീയതികൾ, വിശ്വസനീയമായ root വരെയുള്ള ചങ്ങല, ഒപ്പ് എന്നിവ പരിശോധിക്കും. സ്വന്തം private ഭാഗവും മറ്റേയാളുടെ public ഭാഗവും ചേർത്ത് രണ്ടുപേരും ഒരേ session key കണക്കാക്കും. പിന്നെ HTTP പൂട്ടി തുടങ്ങും. TLS 1.3-ൽ ഇതിന് ഒരു round trip മതി.",
            },
            {
              question: "TLS-ൽ രണ്ട് തരം encryption എന്തിന്?",
              sampleAnswer:
                "Public, private keys അപരിചിതർക്കിടയിൽ പ്രവർത്തിക്കും, പക്ഷേ പതുക്കെയാണ്. പൊതു key വളരെ വേഗമാണ്, പക്ഷേ ആദ്യം രണ്ടുപേർക്കും അത് കിട്ടണം.\n\nഅതുകൊണ്ട് TLS പതുക്കെയുള്ളത് തുടക്കത്തിൽ മാത്രം ഉപയോഗിക്കും: server ആരെന്ന് തെളിയിക്കാനും key-ൽ യോജിക്കാനും. പിന്നെ എല്ലാത്തിനും പൊതു key, ഉദാഹരണത്തിന് AES-ൽ.",
            },
            {
              question: "HTTPS എന്തിൽ നിന്നാണ് സംരക്ഷിക്കാത്തത്?",
              sampleAnswer:
                "അത് വഴിയെ സംരക്ഷിക്കും, രണ്ടറ്റത്തെയും അല്ല. എന്റെ server-ൽ സുരക്ഷാ പഴുതുണ്ടെങ്കിലോ site ഒരു തട്ടിപ്പുകാരന്റേതാണെങ്കിലോ HTTPS സഹായിക്കില്ല.\n\nഞാൻ ഏത് address-നോട് സംസാരിക്കുന്നു, എത്ര ഡാറ്റ പോകുന്നു എന്ന് മറ്റുള്ളവർക്ക് കാണാം. TLS അവസാനിപ്പിക്കുന്നയാൾക്ക്, ഉദാഹരണത്തിന് CDN-ന്, ഉള്ളടക്കം വായിക്കാം.",
            },
            {
              question: "Production-ൽ certificate-ന്റെ കാലാവധി കഴിഞ്ഞു. ഇപ്പോഴും പിന്നീടും എന്ത് ചെയ്യും?",
              sampleAnswer:
                "ഇപ്പോൾ: ഉറപ്പാക്കാൻ തീയതികൾ നോക്കും, certificate പുതുക്കും, web server reload ചെയ്യും, കാരണം പഴയത് അതിന്റെ മെമ്മറിയിലുണ്ട്. പിന്നെ പുറത്തുനിന്ന്, curl കൊണ്ടും, test ചെയ്യും.\n\nപിന്നീട്: പുതുക്കൽ തനിയെ നടക്കുന്നതാക്കും, തീരുന്നതിന് 14 ദിവസം മുൻപ് മുന്നറിയിപ്പ് തരുന്ന, പുറത്തുനിന്നുള്ള ഒരു പരിശോധന ചേർക്കും. തനിയെയുള്ള പുതുക്കലും ആരുമറിയാതെ പരാജയപ്പെടാം, അതുകൊണ്ടാണ് ഈ പരിശോധന പ്രധാനമാകുന്നത്.",
            },
          ],
        },
        quiz: {
          question: "ഒരു കഫേയിൽ HTTPS വഴി നിങ്ങൾ mail വായിക്കുന്നു. Wifi-യുടെ ഉടമയ്ക്ക് എന്ത് കാണാം?",
          options: [
            {
              label: "Mails കാണാം, password കാണില്ല",
              isCorrect: false,
              feedback:
                "HTTP-ക്കുള്ളിലുള്ളതെല്ലാം പൂട്ടിയതാണ്: passwords, mails, cookies, page-ന്റെ path പോലും.",
            },
            {
              label: "ഏത് site-നോട് സംസാരിക്കുന്നു എന്ന് കാണാം, എന്ത് ചെയ്യുന്നു എന്ന് കാണില്ല",
              isCorrect: true,
              feedback: "ശരി. Address-ഉം സാധാരണ site-ന്റെ പേരും കാണാം. ഉള്ളടക്കം കാണില്ല.",
            },
            {
              label: "ഒന്നും കാണില്ല, online ആണെന്ന് പോലും",
              isCorrect: false,
              feedback: "Packets എത്തിക്കാൻ പുറത്ത് ഒരു address വേണം, അത് കാണാം.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "How a line gets locked",
    goal: "See what HTTPS hides, how the ID check works, and how both sides get the same key without sending it.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "tls-open-wifi",
        label: "1 · Open or locked",
        badge: "What can others on the wifi read?",
        caption:
          "With http, everybody on the way can read your password. With https, they only see letters that make no sense.",
        mlCaption:
          "http ആണെങ്കിൽ വഴിയിലുള്ള എല്ലാവർക്കും നിങ്ങളുടെ password വായിക്കാം. https ആണെങ്കിൽ അർത്ഥമില്ലാത്ത അക്ഷരങ്ങളേ അവർ കാണൂ.",
        durationMs: 9000,
      },
      {
        sceneId: "tls-id-check",
        label: "2 · The ID card",
        badge: "Is this really your bank?",
        caption:
          "The server shows a certificate. It is signed by a middle one, and that is signed by a root. Your computer already trusts the root.",
        mlCaption:
          "Server ഒരു certificate കാണിക്കുന്നു. അതിൽ ഇടയിലെ ഒന്ന് ഒപ്പിട്ടിട്ടുണ്ട്, അതിൽ root-ഉം. Root-നെ നിങ്ങളുടെ കമ്പ്യൂട്ടർ നേരത്തെ വിശ്വസിക്കുന്നു.",
        durationMs: 12000,
        predict: {
          prompt:
            "Both sides need the same secret key. How can they get it while others are listening?",
          options: [
            {
              label: "The server sends the key to the browser",
              isCorrect: false,
              feedback: "Then the listener would have it too. Press Next to see a better way.",
            },
            {
              label: "They exchange only parts, and each side calculates the key",
              isCorrect: true,
              feedback: "The key itself never travels.",
            },
          ],
        },
      },
      {
        sceneId: "tls-shared-key",
        label: "3 · The same key",
        badge: "How do they share a secret in public?",
        caption:
          "Each side sends only its public part. With its own private part, each one calculates the same key. A listener cannot do that.",
        mlCaption:
          "ഓരോരുത്തരും public ഭാഗം മാത്രം അയക്കും. സ്വന്തം private ഭാഗം ചേർത്ത് രണ്ടുപേരും ഒരേ key കണക്കാക്കും. കേൾക്കുന്നയാൾക്ക് അത് കഴിയില്ല.",
        durationMs: 11000,
      },
      {
        sceneId: "tls-handshake",
        label: "4 · The handshake",
        badge: "What does this look like in time?",
        caption:
          "The browser says hello. The server answers with its part and its certificate. One round trip, and the first real request is already locked.",
        mlCaption:
          "Browser hello പറയുന്നു. Server അതിന്റെ ഭാഗവും certificate-ഉം തരുന്നു. ഒരു round trip മതി, ആദ്യത്തെ യഥാർത്ഥ request പൂട്ടിയാണ് പോകുന്നത്.",
        durationMs: 12000,
        predict: {
          prompt:
            "All servers are healthy, but every user sees a red warning. What is the most likely reason?",
          options: [
            {
              label: "The certificate is too old",
              isCorrect: true,
              feedback: "It is the classic one. Press Next to see the other three.",
            },
            {
              label: "The database is full",
              isCorrect: false,
              feedback:
                "Then you would see an error page, not a warning from the browser. Press Next.",
            },
          ],
        },
      },
      {
        sceneId: "tls-cert-fails",
        label: "5 · Warnings",
        badge: "Why does the browser say no?",
        caption:
          "Too old, wrong name, a missing middle certificate, or a wrong clock. These four explain almost every certificate warning.",
        mlCaption:
          "കാലാവധി കഴിഞ്ഞു, പേര് തെറ്റ്, ഇടയിലെ certificate ഇല്ല, അല്ലെങ്കിൽ clock തെറ്റ്. മിക്കവാറും എല്ലാ certificate മുന്നറിയിപ്പിനും കാരണം ഈ നാലാണ്.",
        durationMs: 11000,
      },
    ],
  },
};
