import type { StudyCard } from "@skillforge/shared";

export const DNS_RESOLUTION_CARD: StudyCard = {
  moduleNumber: 1,
  slug: "dns-resolution-step-by-step",
  title: "DNS resolution step by step",
  category: "Type: How a name becomes an address",
  oneLiner:
    "Computers find each other by number, not by name. DNS is the address book of the internet: you give it a name like example.com, and it gives you the number of the server. Copies of the answer are kept for a while, so most lookups are very fast.",
  analogy:
    "You want to send a letter to a restaurant in another city. You know its name, but the post office needs a street address.\n\nFirst you look in your own notes. Nothing there? You call a helper whose job is finding addresses. The helper asks one office after another, and each one says who to ask next. The last one, the restaurant's own office, gives the real address.\n\nThe helper writes it down with a note: good for 5 minutes. The next person who asks gets the answer at once.",
  whenToUse:
    "Think about DNS when you connect a domain, move to another server, or see an error such as ENOTFOUND.\n\nDo not use DNS as a switch that must work in one second. Copies are everywhere, and some live longer than you asked for.",
  complexityOrCost:
    "Copy in the browser: about 0 ms.\n\nCopy at the resolver: often 5 to 30 ms.\n\nThe full walk: 50 to 200 ms or more. In our test, the first lookup of a name took 173 ms and the second 2 ms.",
  commonTrap:
    "Thinking that a DNS change reaches everybody at once.\n\nPeople who already have the old answer keep using it until its time is over.",
  guide: {
    whatIsIt:
      "Every server on the internet has a number, called an IP address. It looks like 104.20.23.154. Your computer needs this number to send anything.\n\nPeople remember names. So there is a service that translates the name into the number. That is DNS, the Domain Name System.\n\nDNS is not part of the website. It runs on other computers, all over the world. It does not store pages, and it does not carry your data. It only answers one question: where is this name?\n\nThe computer that searches for you is called the resolver. Your internet provider runs one. Google (8.8.8.8) and Cloudflare (1.1.1.1) run public ones.",
    whyItMatters:
      "Why not use the number directly? Because it can change. When you move your site to a new server, the number is different, but the name stays the same. Your users notice nothing.\n\nWhy not one big address book? There are hundreds of millions of names, and people ask all day. So the work is shared: each office knows only its own part, and everybody keeps copies.\n\nYou meet DNS when you put your first site online. If it is wrong, nothing else matters: users cannot even reach your server to see an error page.",
    analogyTable: {
      columns: ["With the letter", "On the internet", "What it does"],
      rows: [
        ["Name of the restaurant", "Domain name", "What people remember"],
        ["Street address", "IP address", "What the network needs"],
        ["Your own notes", "Cache of the browser and the OS", "The first place to look"],
        ["The helper who finds addresses", "Resolver", "Does the whole search for you"],
        [
          "An office that says who to ask next",
          "Root server, .com server",
          "Knows the next step, not the answer",
        ],
        ["The restaurant's own office", "Authoritative server", "Has the real answer"],
        ["Good for 5 minutes", "TTL", "How long a copy may be used"],
      ],
    },
    sections: [
      {
        heading: "The whole way, step by step",
        body: "A name is read from right to left. In www.example.com, the .com part comes first, then example, then www. That is exactly the order in which the resolver asks.\n\nAt every step, somebody may already have a copy. Then the search stops there.",
        numbered: true,
        points: [
          "Your browser looks in its own copies. Then it asks the OS, which looks in its copies and in a small file named hosts.",
          "No copy? The OS asks the resolver. From here on, your computer only waits.",
          "The resolver asks a root server: where is example.com? The root says: I do not know, but here are the servers for .com.",
          "The .com server says: I do not know either, but here are the servers that example.com uses.",
          "Example.com's own server gives the real answer: the number, and how long you may keep it.",
          "The resolver keeps a copy and tells your computer. Your browser can now connect.",
        ],
        code: {
          language: "js",
          title: "lookup.mjs: ask DNS yourself",
          code: `import { resolve4 } from "node:dns/promises";

console.log(await resolve4("example.com", { ttl: true }));
// [ { address: "104.20.23.154", ttl: 274 }, ... ]
// Run it again after 3 seconds: ttl is now 271.
// You are reading a copy, and its time is running out.

// Your numbers may be different. Two addresses means
// that two places can answer for this name.`,
        },
      },
      {
        heading: "TTL: how long a copy lives",
        body: "TTL means time to live. It is a number of seconds that the owner of the name chooses. TTL 300 says: you may use this answer for 5 minutes, then ask again.\n\nIt is a choice between two good things. You cannot have both.",
        table: {
          columns: ["TTL", "Good", "Not so good", "Use it for"],
          rows: [
            [
              "Short: 60 seconds",
              "A change arrives quickly",
              "More questions, and a bit slower for users",
              "The days before and after a move",
            ],
            [
              "Long: 1 day",
              "Fast, and it still works if your DNS has a short problem",
              "A mistake stays for a day",
              "Things that almost never change",
            ],
            ["Normal: 5 minutes to 1 hour", "A fair middle", "Nothing special", "Most websites"],
          ],
        },
        points: [
          "Lower the TTL before a move, not during it. If the old TTL was one day, wait one day after lowering it. Only then does everybody have the short one.",
          "Some programs keep answers longer than the TTL allows. So leave the old server running for a while.",
        ],
      },
      {
        heading: "The records you will really set",
        body: "A domain has a small table of entries, called records. You edit it on the website of your DNS provider. Each record has a type, a name and a value.",
        table: {
          columns: ["Type", "What it says", "Example of use"],
          rows: [
            ["A", "This name has this IPv4 address", "example.com is 203.0.113.7"],
            ["AAAA", "The same for the newer, longer IPv6 addresses", "example.com is 2001:db8::7"],
            [
              "CNAME",
              "This name is another word for that name. Look there",
              "www points to my-app.hosting.com",
            ],
            ["MX", "Mail for this domain goes there", "Google Workspace or another mail service"],
            ["TXT", "A free text", "Proving that you own the domain, or rules against fake mail"],
            [
              "NS",
              "These servers hold the table of this domain",
              "Set when you change the DNS provider",
            ],
          ],
        },
        points: [
          "A CNAME is not allowed on the bare domain (example.com without www), because other records must be there. Many providers offer a record named ALIAS or ANAME for this case.",
          "A CNAME sends the browser to another address behind the scenes. The user still sees your name.",
        ],
      },
      {
        heading: "Is it DNS? Read the error",
        body: "When your app cannot reach something, the error code tells you which step failed. This saves a lot of guessing.",
        table: {
          columns: ["Error in Node.js", "What it means", "Where to look"],
          rows: [
            [
              "ENOTFOUND",
              "DNS says: this name does not exist",
              "A typing mistake, or a missing record. On a Mac also: no internet",
            ],
            [
              "EAI_AGAIN",
              "The resolver did not answer",
              "No internet, or a DNS problem inside your container",
            ],
            [
              "ECONNREFUSED",
              "DNS worked. No program listens at that port",
              "Is the server running? Is the port right?",
            ],
            [
              "ETIMEDOUT",
              "DNS worked. The server never answered",
              "A firewall, or a wrong address",
            ],
          ],
        },
        points: [
          "In the terminal, dig example.com shows the answer and the TTL that is left. dig +trace example.com shows every step from the root.",
          "Inside Docker, each service has its own small DNS name, such as db. That name exists only inside Docker. From your Mac, you must use localhost.",
        ],
      },
    ],
    thinkFirst: [
      {
        question: "Will this address change in the next days?",
        ifYes:
          "Lower the TTL to 60 seconds now, and wait until the old TTL is over before you change anything.",
        ifNo: "Keep a normal TTL, such as one hour.",
      },
      {
        question: "Does the error say ENOTFOUND?",
        ifYes: "It is DNS. Check your internet, then the spelling, then the record.",
        ifNo: "DNS probably worked. Look at the port, the firewall and the server.",
      },
      {
        question: "Must a broken server be replaced within seconds?",
        ifYes:
          "Do not rely on DNS. Put a load balancer in front, so that the address stays the same.",
        ifNo: "Changing the DNS record is fine.",
      },
    ],
    howItWorks: [
      "You type a name. The browser and the OS look for a copy.",
      "No copy: the OS asks the resolver.",
      "The resolver asks the root, then .com, then the domain's own server.",
      "The domain's own server answers with the number and the TTL.",
      "Everybody on the way back keeps a copy for that time.",
      "Your browser connects to the number.",
    ],
    wordsToKnow: [
      {
        term: "IP address",
        plain: "The number of a computer on the network, such as 104.20.23.154.",
      },
      { term: "Domain name", plain: "The name people use, such as example.com." },
      { term: "Resolver", plain: "The computer that does the search for you." },
      {
        term: "Root server",
        plain:
          "The start of the search. It knows who is responsible for .com, .in, .org and so on.",
      },
      { term: "TLD", plain: "Top-level domain: the last part of a name, such as .com or .in." },
      {
        term: "Authoritative server",
        plain: "The server that holds the real records of a domain.",
      },
      { term: "Record", plain: "One entry in the table of a domain." },
      { term: "TTL", plain: "Time to live: how many seconds a copy may be used." },
      { term: "CNAME", plain: "A record that says: this name is another word for that name." },
      { term: "NXDOMAIN", plain: "The DNS answer for: this name does not exist." },
    ],
    realWork: [
      {
        situation: "You connect your new domain, and it works for you but not for your client",
        notice: "You see the new site. Your client still sees the old one or an error.",
        think: "Two people can have two different copies. Whose copy is old?",
        act: "Compare what several resolvers say: dig @1.1.1.1 yoursite.com and dig @8.8.8.8 yoursite.com. If both are right, it is only a matter of waiting for the TTL.",
      },
      {
        situation: "You will move the SaaS app to a new hosting provider on Sunday",
        notice: "Nothing is wrong yet. This is the best time to think.",
        think:
          "How long do users keep the old address? As long as the TTL says, and some a little longer.",
        act: "On Friday, set the TTL to 60. On Sunday, change the record. Keep the old server running for a few days, and watch until no one visits it.",
      },
      {
        situation: "The app in Docker says getaddrinfo ENOTFOUND db",
        notice: "It works in one place and fails in the other.",
        think: "Which DNS knows the name db? Only the one inside Docker.",
        act: "Use db as the host when the app runs in Docker, and localhost when it runs on your own machine. Put the host in an environment variable.",
      },
      {
        situation: "Every customer should get their own address: asha.yourapp.com",
        notice: "You do not want to add a record by hand for each new customer.",
        think: "One record can answer for every name that has no record of its own.",
        act: "Add a wildcard record, *.yourapp.com, and read the name in your app from the Host header. You also need a certificate for *.yourapp.com. The certificate covers one level only: asha.yourapp.com, but not a.b.yourapp.com.",
      },
      {
        situation: "Each call to another API sometimes takes 100 ms longer",
        notice: "The slow calls come at random. The other API says it is fast.",
        think:
          "Is it the call, or finding the address? Node.js keeps no DNS copies itself. It asks the OS each time.",
        act: "Measure the steps (see the lesson about typing a URL). Keep connections open and use them again. Then most calls need no lookup.",
      },
      {
        situation: "The mails from your app land in spam",
        notice: "Users never see the message that should confirm their address.",
        think: "The receiver asks DNS: may this server send mail for that domain?",
        act: "Add the TXT records that your mail service shows you (SPF, DKIM and DMARC).",
      },
    ],
    realWorldUse:
      "Going online with a host: you add an A record or a CNAME that points to the host. The host asks DNS whether the record is right, and only then creates the certificate.\n\nLarge sites: the DNS answer can depend on where you are. A user in India may get an address in Mumbai, and a user in Germany one in Frankfurt.\n\nInside a company: Docker and Kubernetes have a private DNS. One service calls another by its name, and the address may change with every deploy.\n\nYour own computer: names such as localhost come from the hosts file, without any question to the internet.",
    edgeCases: [
      "Asked too early: you open new.example.com before the record exists. The answer, does not exist, is also kept as a copy, often for some minutes. Fix: create the record first, then open the page.",
      "Forgotten renewal: the domain itself was not paid, and everything stops at once: site, mail and API. Fix: turn on automatic renewal and use a mail address that somebody reads.",
      "The old address in your code: somebody wrote the IP address into a config file. After the move, that one script still talks to the old server. Fix: always use the name.",
      "Two answers, one is dead: a name can have two addresses. DNS does not check if both servers are alive. Fix: use a load balancer that checks them.",
      "Different answers in the office: a company network can have its own DNS. A name works in the office and not at home. Fix: ask which resolver you are using. dig shows it at the end.",
    ],
    seniorEdgeCases: [
      "UDP first, then TCP: a DNS question usually fits in one small UDP packet. If the answer is too big, it is cut, and the resolver asks again over TCP. A firewall that blocks TCP port 53 then causes strange failures for only some names.",
      "Long chains: a CNAME can point to a CNAME that points to another one. Every step can cost a lookup, and if one of them breaks, everything breaks. Keep it to one step.",
      "A forgotten CNAME is a security problem: you delete the app at the hosting provider, but the record stays. Somebody else can register that app name there and show their page under your domain. Delete the record first.",
      "Long-running programs: some keep an address for as long as they run. After a database moved, they still talk to the old one. Limit how long a connection may live, so that the name is asked again.",
      "DNS as one point of failure: in 2016 an attack on the DNS provider Dyn made many famous sites unreachable, although their servers were fine. Very large companies use two DNS providers.",
      "Who can see your questions: normal DNS is not encrypted. DNS over HTTPS hides the question from the network. DNSSEC is something else: it proves that the answer was not changed.",
    ],
    codeExample: {
      language: "js",
      title: "arrived.mjs: has my DNS change arrived?",
      code: `import { Resolver } from "node:dns/promises";

const name = process.argv[2] ?? "example.com";
const places = { Cloudflare: "1.1.1.1", Google: "8.8.8.8", Quad9: "9.9.9.9" };

for (const [who, address] of Object.entries(places)) {
  const resolver = new Resolver({ timeout: 3000, tries: 1 });
  resolver.setServers([address]); // ask this one, not my normal resolver
  try {
    const answers = await resolver.resolve4(name, { ttl: true });
    console.log(who, answers.map((a) => a.address + " (" + a.ttl + " s left)").join(", "));
  } catch (error) {
    console.log(who, "no answer:", error.code);
  }
}
// All show the new address? Then most users have it too.`,
    },
    fadedCode: {
      title: "Tell the user what is really wrong",
      prompt:
        "The app should show a different message when the name does not exist. Which line is missing?",
      codeBefore: `try {
  await fetch("https://api.exmaple.com/orders");
} catch (error) {
`,
      codeAfter: `
    console.log("This name does not exist. Check the spelling.");
  } else {
    console.log("The server was found, but it did not answer.");
  }
}`,
      options: [
        {
          label: '  if (error.cause.code === "ECONNREFUSED") {',
          isCorrect: false,
          feedback:
            "That error comes after DNS. The address was found, but no program listens there.",
        },
        {
          label: '  if (error.cause.code === "ENOTFOUND") {',
          isCorrect: true,
          feedback: "ENOTFOUND is the DNS error: nobody knows this name. Look closely: exmaple.",
        },
        {
          label: "  if (error.status === 404) {",
          isCorrect: false,
          feedback: "404 comes from a server that answered. Here, we never reached one.",
        },
      ],
    },
    patternDrill: [
      {
        scenario: "You changed the A record. Half of the users still see the old site.",
        choices: [
          "The browser is broken",
          "They still have a copy (TTL)",
          "The new server is too slow",
        ],
        answer: "They still have a copy (TTL)",
        why: "The old answer may be used until its time is over.",
      },
      {
        scenario: "Node.js says ECONNREFUSED 127.0.0.1:5432.",
        choices: [
          "Not DNS: nothing listens there",
          "DNS: the name is wrong",
          "DNS: the TTL is too long",
        ],
        answer: "Not DNS: nothing listens there",
        why: "The address is known. The database is not running, or it uses another port.",
      },
      {
        scenario:
          "www.shop.com should always follow my-shop.hosting.com, even if that address changes.",
        choices: ["A record", "MX record", "CNAME record"],
        answer: "CNAME record",
        why: "A CNAME points to a name, so a new address is followed automatically.",
      },
      {
        scenario: "You move to a new server next week. What do you do first?",
        choices: ["Lower the TTL", "Stop the old server", "Delete the record"],
        answer: "Lower the TTL",
        why: "Then the change reaches everybody within about a minute when the day comes.",
      },
      {
        scenario: "Mails to info@shop.com do not arrive, but the website works.",
        choices: ["Check the A record", "Check the MX record", "Restart the web server"],
        answer: "Check the MX record",
        why: "MX records say where the mail of a domain goes.",
      },
      {
        scenario: "A server dies, and users must be on another one within 5 seconds.",
        choices: ["Change DNS by hand", "A very long TTL", "A load balancer"],
        answer: "A load balancer",
        why: "The address stays the same, and it stops sending users to the dead server.",
      },
    ],
    interview: {
      howItIsAsked: [
        "What happens when the browser looks up a domain name?",
        "What is the difference between a resolver and an authoritative server?",
        "Short or long TTL: what are the trade-offs?",
        "You changed a DNS record, but some users still see the old site. Why?",
        "What is the difference between an A record and a CNAME?",
        "How would you move a site to a new server without downtime?",
      ],
      qa: [
        {
          question: "Explain DNS resolution step by step.",
          sampleAnswer:
            "The browser looks in its own cache, then the OS looks in its cache and the hosts file. If there is nothing, the OS asks a resolver, for example the one of the internet provider.\n\nIf the resolver has no copy, it asks a root server, which points to the .com servers. They point to the authoritative servers of the domain, and one of those gives the address and a TTL. The resolver keeps the answer for that time, so the next user gets it at once.",
        },
        {
          question: "How do you choose a TTL?",
          sampleAnswer:
            "I ask how soon a change must arrive. A long TTL is fast and still helps if my DNS has a problem, but a mistake stays for a long time. A short TTL gives me quick changes and costs more lookups.\n\nNormally I use something between five minutes and an hour. Before a planned move I lower it to 60 seconds, at least one old TTL earlier.",
        },
        {
          question: "How do you move a website to a new server without downtime?",
          sampleAnswer:
            "First I lower the TTL and wait until the old one is over. Then I start the new server and test it with the real name, for example with an entry in my hosts file.\n\nNext I change the record. For a while, users arrive on both servers, so both must work with the same database. I stop the old one only when its log shows no more visitors.",
        },
        {
          question: "A user says your site is down. How do you find out if it is DNS?",
          sampleAnswer:
            "I look at the error. ENOTFOUND, or in the browser DNS_PROBE_FINISHED_NXDOMAIN, means that the name was not found. A refused connection or a 500 means that DNS worked.\n\nThen I ask two public resolvers with dig. If they agree and are right, the user probably has an old copy or a problem in their own network. If they are wrong, I look at the record and at whether the domain is still paid.",
        },
      ],
    },
    quiz: {
      question: "The resolver asks the .com server for example.com. What does it get?",
      options: [
        {
          label: "The IP address of the website",
          isCorrect: false,
          feedback:
            "The .com server does not know it. It only knows who is responsible for example.com.",
        },
        {
          label: "The names of the servers that know example.com",
          isCorrect: true,
          feedback:
            "Right. Each office only says who to ask next. The last one has the real answer.",
        },
        {
          label: "The HTML of the page",
          isCorrect: false,
          feedback: "DNS never carries pages. It only answers where a name can be found.",
        },
      ],
    },
    translations: {
      ml: {
        category: "തരം: ഒരു പേര് എങ്ങനെ address ആകുന്നു",
        oneLiner:
          "കമ്പ്യൂട്ടറുകൾ പരസ്പരം കണ്ടെത്തുന്നത് നമ്പർ കൊണ്ടാണ്, പേര് കൊണ്ടല്ല. Internet-ന്റെ വിലാസപ്പുസ്തകമാണ് DNS: example.com പോലുള്ള പേര് കൊടുത്താൽ server-ന്റെ നമ്പർ തരും. ഉത്തരത്തിന്റെ പകർപ്പ് കുറച്ചുനേരം സൂക്ഷിക്കും, അതുകൊണ്ട് മിക്ക അന്വേഷണങ്ങളും വളരെ വേഗമാണ്.",
        whatIsIt:
          "Internet-ലെ ഓരോ server-നും ഒരു നമ്പറുണ്ട്, അതാണ് IP address. 104.20.23.154 പോലെയിരിക്കും. എന്തെങ്കിലും അയക്കാൻ നിങ്ങളുടെ കമ്പ്യൂട്ടറിന് ഈ നമ്പർ വേണം.\n\nആളുകൾ ഓർക്കുന്നത് പേരുകളാണ്. അതുകൊണ്ട് പേരിനെ നമ്പറാക്കി മാറ്റുന്ന ഒരു സേവനമുണ്ട്. അതാണ് DNS, Domain Name System.\n\nDNS website-ന്റെ ഭാഗമല്ല. ലോകമെമ്പാടുമുള്ള മറ്റ് കമ്പ്യൂട്ടറുകളിലാണ് അത് ഓടുന്നത്. അത് pages സൂക്ഷിക്കുന്നില്ല, നിങ്ങളുടെ ഡാറ്റ കൊണ്ടുപോകുന്നുമില്ല. ഒരേയൊരു ചോദ്യത്തിനാണ് ഉത്തരം: ഈ പേര് എവിടെയാണ്?\n\nനിങ്ങൾക്കായി തിരയുന്ന കമ്പ്യൂട്ടറാണ് resolver. നിങ്ങളുടെ internet provider-ന് ഒരെണ്ണമുണ്ട്. Google-നും (8.8.8.8) Cloudflare-നും (1.1.1.1) എല്ലാവർക്കും ഉപയോഗിക്കാവുന്നവയുണ്ട്.",
        whyItMatters:
          "നമ്പർ നേരിട്ട് ഉപയോഗിച്ചാൽ പോരേ? പോരാ, അത് മാറാം. Site പുതിയ server-ലേക്ക് മാറ്റുമ്പോൾ നമ്പർ വേറെയാകും, പക്ഷേ പേര് അതുതന്നെ. Users ഒന്നും അറിയില്ല.\n\nഎന്തുകൊണ്ട് ഒരൊറ്റ വലിയ പുസ്തകം പോരാ? കോടിക്കണക്കിന് പേരുകളുണ്ട്, ആളുകൾ ദിവസം മുഴുവൻ ചോദിക്കുന്നു. അതുകൊണ്ട് ജോലി പങ്കിട്ടിരിക്കുന്നു: ഓരോ ഓഫീസിനും സ്വന്തം ഭാഗം മാത്രം അറിയാം, എല്ലാവരും പകർപ്പുകൾ സൂക്ഷിക്കും.\n\nആദ്യത്തെ site online ആക്കുമ്പോൾ നിങ്ങൾ DNS കാണും. അത് തെറ്റിയാൽ ബാക്കിയൊന്നിനും അർത്ഥമില്ല: ഒരു error page കാണാൻ പോലും users നിങ്ങളുടെ server-ൽ എത്തില്ല.",
        analogy:
          "മറ്റൊരു നഗരത്തിലെ റെസ്റ്റോറന്റിലേക്ക് നിങ്ങൾക്ക് ഒരു കത്ത് അയക്കണം. പേര് അറിയാം, പക്ഷേ പോസ്റ്റ് ഓഫീസിന് വേണ്ടത് തെരുവിന്റെ വിലാസമാണ്.\n\nആദ്യം സ്വന്തം കുറിപ്പുകളിൽ നോക്കും. അവിടെയില്ലേ? വിലാസം കണ്ടെത്തുന്നത് ജോലിയാക്കിയ ഒരു സഹായിയെ വിളിക്കും. സഹായി ഓരോ ഓഫീസിലും ചോദിക്കും, ഓരോരുത്തരും അടുത്തതായി ആരോട് ചോദിക്കണമെന്ന് പറയും. അവസാനത്തേത് റെസ്റ്റോറന്റിന്റെ സ്വന്തം ഓഫീസാണ്, അവർ ശരിയായ വിലാസം തരും.\n\nസഹായി അത് എഴുതിവെക്കും, ഒപ്പം ഒരു കുറിപ്പും: 5 മിനിറ്റ് വരെ ശരി. അടുത്തയാൾ ചോദിക്കുമ്പോൾ ഉടനെ ഉത്തരം കിട്ടും.",
        analogyTable: {
          columns: ["കത്തിന്റെ കാര്യത്തിൽ", "Internet-ൽ", "എന്ത് ചെയ്യുന്നു"],
          rows: [
            ["റെസ്റ്റോറന്റിന്റെ പേര്", "Domain name", "ആളുകൾ ഓർക്കുന്നത്"],
            ["തെരുവിന്റെ വിലാസം", "IP address", "Network-ന് വേണ്ടത്"],
            ["സ്വന്തം കുറിപ്പുകൾ", "Browser-ന്റെയും OS-ന്റെയും cache", "ആദ്യം നോക്കുന്ന സ്ഥലം"],
            ["വിലാസം കണ്ടെത്തുന്ന സഹായി", "Resolver", "മുഴുവൻ തിരച്ചിലും നിങ്ങൾക്കായി ചെയ്യുന്നു"],
            [
              "അടുത്തത് ആരോട് ചോദിക്കണമെന്ന് പറയുന്ന ഓഫീസ്",
              "Root server, .com server",
              "അടുത്ത പടി അറിയാം, ഉത്തരം അറിയില്ല",
            ],
            ["റെസ്റ്റോറന്റിന്റെ സ്വന്തം ഓഫീസ്", "Authoritative server", "ശരിയായ ഉത്തരം ഇവിടെയാണ്"],
            ["5 മിനിറ്റ് വരെ ശരി", "TTL", "പകർപ്പ് എത്രനേരം ഉപയോഗിക്കാം"],
          ],
        },
        sections: [
          {
            heading: "മുഴുവൻ വഴിയും, ഘട്ടം ഘട്ടമായി",
            body: "പേര് വായിക്കുന്നത് വലത്തുനിന്ന് ഇടത്തോട്ടാണ്. www.example.com-ൽ ആദ്യം .com, പിന്നെ example, പിന്നെ www. Resolver ചോദിക്കുന്നതും ഇതേ ക്രമത്തിലാണ്.\n\nഓരോ ഘട്ടത്തിലും ആരുടെയെങ്കിലും കൈയിൽ പകർപ്പ് ഉണ്ടാകാം. എങ്കിൽ തിരച്ചിൽ അവിടെ നിൽക്കും.",
            code: {
              language: "js",
              title: "lookup.mjs: ask DNS yourself",
              code: `import { resolve4 } from "node:dns/promises";

console.log(await resolve4("example.com", { ttl: true }));
// [ { address: "104.20.23.154", ttl: 274 }, ... ]
// Run it again after 3 seconds: ttl is now 271.
// You are reading a copy, and its time is running out.

// Your numbers may be different. Two addresses means
// that two places can answer for this name.`,
            },
            numbered: true,
            points: [
              "Browser സ്വന്തം പകർപ്പുകളിൽ നോക്കുന്നു. പിന്നെ OS-നോട് ചോദിക്കുന്നു, OS സ്വന്തം പകർപ്പുകളിലും hosts എന്ന ചെറിയ ഫയലിലും നോക്കുന്നു.",
              "പകർപ്പ് ഇല്ലേ? OS resolver-നോട് ചോദിക്കും. ഇനി നിങ്ങളുടെ കമ്പ്യൂട്ടർ കാത്തിരിക്കുക മാത്രമാണ്.",
              "Resolver root server-നോട് ചോദിക്കുന്നു: example.com എവിടെയാണ്? Root പറയും: എനിക്കറിയില്ല, പക്ഷേ .com-ന്റെ servers ഇതാ.",
              ".com server പറയും: എനിക്കും അറിയില്ല, പക്ഷേ example.com ഉപയോഗിക്കുന്ന servers ഇതാ.",
              "Example.com-ന്റെ സ്വന്തം server ശരിയായ ഉത്തരം തരും: നമ്പറും, അത് എത്രനേരം സൂക്ഷിക്കാമെന്നും.",
              "Resolver ഒരു പകർപ്പ് വെച്ച് നിങ്ങളുടെ കമ്പ്യൂട്ടറിനോട് പറയും. ഇനി browser-ന് connect ചെയ്യാം.",
            ],
          },
          {
            heading: "TTL: ഒരു പകർപ്പിന്റെ ആയുസ്സ്",
            body: "TTL എന്നാൽ time to live. പേരിന്റെ ഉടമ തിരഞ്ഞെടുക്കുന്ന സെക്കൻഡുകളാണ് അത്. TTL 300 പറയുന്നത്: ഈ ഉത്തരം 5 മിനിറ്റ് ഉപയോഗിക്കാം, പിന്നെ വീണ്ടും ചോദിക്കുക.\n\nരണ്ട് നല്ല കാര്യങ്ങളിൽ ഒന്ന് തിരഞ്ഞെടുക്കലാണ് ഇത്. രണ്ടും ഒരുമിച്ച് കിട്ടില്ല.",
            table: {
              columns: ["TTL", "ഗുണം", "ദോഷം", "എപ്പോൾ"],
              rows: [
                [
                  "ചെറുത്: 60 സെക്കൻഡ്",
                  "മാറ്റം വേഗം എത്തും",
                  "കൂടുതൽ ചോദ്യങ്ങൾ, users-ന് അല്പം പതുക്കെ",
                  "Server മാറ്റുന്നതിന് മുൻപും ശേഷവുമുള്ള ദിവസങ്ങൾ",
                ],
                [
                  "വലുത്: 1 ദിവസം",
                  "വേഗം, DNS-ന് ചെറിയ പ്രശ്നം വന്നാലും പ്രവർത്തിക്കും",
                  "ഒരു തെറ്റ് ഒരു ദിവസം നിൽക്കും",
                  "മിക്കവാറും മാറാത്തവ",
                ],
                [
                  "സാധാരണ: 5 മിനിറ്റ് മുതൽ 1 മണിക്കൂർ വരെ",
                  "നല്ലൊരു മധ്യമാർഗം",
                  "പ്രത്യേകിച്ച് ഒന്നുമില്ല",
                  "മിക്ക websites-നും",
                ],
              ],
            },
            points: [
              "TTL കുറയ്ക്കേണ്ടത് മാറ്റത്തിന് മുൻപാണ്, അതിനിടയിലല്ല. പഴയ TTL ഒരു ദിവസമായിരുന്നെങ്കിൽ, കുറച്ചശേഷം ഒരു ദിവസം കാത്തിരിക്കുക. അപ്പോഴേ എല്ലാവരുടെയും കൈയിൽ ചെറിയ TTL ഉണ്ടാകൂ.",
              "ചില പ്രോഗ്രാമുകൾ TTL അനുവദിക്കുന്നതിലും കൂടുതൽ നേരം ഉത്തരം സൂക്ഷിക്കും. അതുകൊണ്ട് പഴയ server കുറച്ചുകാലം ഓടിക്കുക.",
            ],
          },
          {
            heading: "നിങ്ങൾ ശരിക്കും ഉണ്ടാക്കുന്ന records",
            body: "ഒരു domain-ന് ഒരു ചെറിയ പട്ടികയുണ്ട്. അതിലെ ഓരോ വരിയുമാണ് record. DNS provider-ന്റെ website-ലാണ് അത് മാറ്റുന്നത്. ഓരോ record-നും തരം, പേര്, value എന്നിവയുണ്ട്.",
            table: {
              columns: ["തരം", "എന്ത് പറയുന്നു", "ഉദാഹരണം"],
              rows: [
                ["A", "ഈ പേരിന് ഈ IPv4 address", "example.com എന്നാൽ 203.0.113.7"],
                ["AAAA", "പുതിയ, നീളം കൂടിയ IPv6 address-ന് ഇതുതന്നെ", "example.com എന്നാൽ 2001:db8::7"],
                [
                  "CNAME",
                  "ഈ പേര് ആ പേരിന്റെ മറ്റൊരു പേരാണ്. അവിടെ നോക്കുക",
                  "www ചൂണ്ടുന്നത് my-app.hosting.com-ലേക്ക്",
                ],
                [
                  "MX",
                  "ഈ domain-ന്റെ mail അവിടെ പോകും",
                  "Google Workspace അല്ലെങ്കിൽ മറ്റൊരു mail സേവനം",
                ],
                [
                  "TXT",
                  "വെറും ഒരു text",
                  "Domain നിങ്ങളുടേതാണെന്ന് തെളിയിക്കാൻ, വ്യാജ mail തടയാനുള്ള നിയമങ്ങൾ",
                ],
                ["NS", "ഈ domain-ന്റെ പട്ടിക ഈ servers-ൽ ആണ്", "DNS provider മാറ്റുമ്പോൾ"],
              ],
            },
            points: [
              "www ഇല്ലാത്ത domain-ൽ (example.com) CNAME അനുവദനീയമല്ല, കാരണം അവിടെ മറ്റ് records ഉണ്ടാകണം. ഇതിനായി പല providers-നും ALIAS അല്ലെങ്കിൽ ANAME എന്ന record ഉണ്ട്.",
              "CNAME പിന്നണിയിൽ മറ്റൊരു address-ലേക്ക് നയിക്കും. User കാണുന്നത് നിങ്ങളുടെ പേര് തന്നെ.",
            ],
          },
          {
            heading: "പ്രശ്നം DNS ആണോ? Error വായിക്കുക",
            body: "ആപ്പിന് എന്തിലേക്കെങ്കിലും എത്താൻ കഴിയുന്നില്ലെങ്കിൽ, ഏത് ഘട്ടമാണ് പരാജയപ്പെട്ടതെന്ന് error code പറയും. ഊഹിച്ച് സമയം കളയേണ്ട.",
            table: {
              columns: ["Node.js-ലെ error", "അർത്ഥം", "എവിടെ നോക്കണം"],
              rows: [
                [
                  "ENOTFOUND",
                  "DNS പറയുന്നു: ഈ പേര് ഇല്ല",
                  "അക്ഷരത്തെറ്റ്, അല്ലെങ്കിൽ record ഇല്ല. Mac-ൽ internet ഇല്ലെങ്കിലും ഇത് വരും",
                ],
                [
                  "EAI_AGAIN",
                  "Resolver മറുപടി തന്നില്ല",
                  "Internet ഇല്ല, അല്ലെങ്കിൽ container-നുള്ളിലെ DNS പ്രശ്നം",
                ],
                [
                  "ECONNREFUSED",
                  "DNS ശരിയായിരുന്നു. ആ port-ൽ ഒരു പ്രോഗ്രാമും ഇല്ല",
                  "Server ഓടുന്നുണ്ടോ? Port ശരിയാണോ?",
                ],
                [
                  "ETIMEDOUT",
                  "DNS ശരിയായിരുന്നു. Server മറുപടി തന്നതേയില്ല",
                  "Firewall, അല്ലെങ്കിൽ തെറ്റായ address",
                ],
              ],
            },
            points: [
              "Terminal-ൽ dig example.com ഉത്തരവും ബാക്കിയുള്ള TTL-ഉം കാണിക്കും. dig +trace example.com root മുതലുള്ള ഓരോ ഘട്ടവും കാണിക്കും.",
              "Docker-നുള്ളിൽ ഓരോ service-നും db പോലെ ഒരു ചെറിയ DNS പേരുണ്ട്. ആ പേര് Docker-നുള്ളിൽ മാത്രമേയുള്ളൂ. നിങ്ങളുടെ Mac-ൽ നിന്ന് localhost ഉപയോഗിക്കണം.",
            ],
          },
        ],
        thinkFirst: [
          {
            question: "അടുത്ത ദിവസങ്ങളിൽ ഈ address മാറുമോ?",
            ifYes: "TTL ഇപ്പോൾ തന്നെ 60 സെക്കൻഡ് ആക്കുക. പഴയ TTL തീരുന്നത് വരെ കാത്തിരുന്നശേഷം മാത്രം മാറ്റുക.",
            ifNo: "ഒരു മണിക്കൂർ പോലുള്ള സാധാരണ TTL മതി.",
          },
          {
            question: "Error ENOTFOUND ആണോ?",
            ifYes: "ഇത് DNS ആണ്. ആദ്യം internet, പിന്നെ അക്ഷരങ്ങൾ, പിന്നെ record നോക്കുക.",
            ifNo: "DNS മിക്കവാറും ശരിയായിരുന്നു. Port, firewall, server എന്നിവ നോക്കുക.",
          },
          {
            question: "കേടായ server സെക്കൻഡുകൾക്കുള്ളിൽ മാറ്റണോ?",
            ifYes: "DNS-നെ ആശ്രയിക്കരുത്. മുന്നിൽ ഒരു load balancer വെക്കുക, അപ്പോൾ address മാറില്ല.",
            ifNo: "DNS record മാറ്റിയാൽ മതി.",
          },
        ],
        howItWorks: [
          "നിങ്ങൾ ഒരു പേര് type ചെയ്യുന്നു. Browser-ഉം OS-ഉം പകർപ്പ് തിരയുന്നു.",
          "പകർപ്പ് ഇല്ല: OS resolver-നോട് ചോദിക്കുന്നു.",
          "Resolver ആദ്യം root-നോട്, പിന്നെ .com-നോട്, പിന്നെ domain-ന്റെ സ്വന്തം server-നോട് ചോദിക്കുന്നു.",
          "Domain-ന്റെ സ്വന്തം server നമ്പറും TTL-ഉം തരുന്നു.",
          "തിരികെ വരുന്ന വഴിയിലുള്ള എല്ലാവരും ആ സമയത്തേക്ക് പകർപ്പ് വെക്കുന്നു.",
          "Browser ആ നമ്പറിലേക്ക് connect ചെയ്യുന്നു.",
        ],
        wordsToKnow: [
          { term: "IP address", plain: "Network-ൽ ഒരു കമ്പ്യൂട്ടറിന്റെ നമ്പർ, ഉദാ: 104.20.23.154." },
          { term: "Domain name", plain: "ആളുകൾ ഉപയോഗിക്കുന്ന പേര്, ഉദാ: example.com." },
          { term: "Resolver", plain: "നിങ്ങൾക്കായി തിരയുന്ന കമ്പ്യൂട്ടർ." },
          {
            term: "Root server",
            plain: "തിരച്ചിലിന്റെ തുടക്കം. .com, .in, .org എന്നിവയുടെ ചുമതല ആർക്കെന്ന് അതിന് അറിയാം.",
          },
          { term: "TLD", plain: "Top-level domain: പേരിന്റെ അവസാന ഭാഗം, ഉദാ: .com, .in." },
          { term: "Authoritative server", plain: "ഒരു domain-ന്റെ ശരിയായ records ഉള്ള server." },
          { term: "Record", plain: "Domain-ന്റെ പട്ടികയിലെ ഒരു വരി." },
          { term: "TTL", plain: "Time to live: പകർപ്പ് എത്ര സെക്കൻഡ് ഉപയോഗിക്കാം." },
          { term: "CNAME", plain: "ഈ പേര് ആ പേരിന്റെ മറ്റൊരു പേരാണ് എന്ന് പറയുന്ന record." },
          { term: "NXDOMAIN", plain: "ഈ പേര് ഇല്ല എന്ന DNS-ന്റെ ഉത്തരം." },
        ],
        whenToUse:
          "Domain ബന്ധിപ്പിക്കുമ്പോഴും, മറ്റൊരു server-ലേക്ക് മാറുമ്പോഴും, ENOTFOUND പോലുള്ള error കാണുമ്പോഴും DNS-നെക്കുറിച്ച് ചിന്തിക്കുക.\n\nഒരു സെക്കൻഡിൽ മാറേണ്ട switch ആയി DNS ഉപയോഗിക്കരുത്. പകർപ്പുകൾ എല്ലായിടത്തുമുണ്ട്, ചിലത് നിങ്ങൾ പറഞ്ഞതിലും കൂടുതൽ നേരം നിൽക്കും.",
        complexityOrCost:
          "Browser-ലെ പകർപ്പ്: ഏകദേശം 0 ms.\n\nResolver-ലെ പകർപ്പ്: പലപ്പോഴും 5 മുതൽ 30 ms വരെ.\n\nമുഴുവൻ വഴിയും: 50 മുതൽ 200 ms വരെയോ അതിലധികമോ. ഞങ്ങളുടെ ടെസ്റ്റിൽ ഒരു പേരിന്റെ ആദ്യ അന്വേഷണത്തിന് 173 ms, രണ്ടാമത്തേതിന് 2 ms.",
        commonTrap:
          "DNS-ലെ മാറ്റം ഉടനെ എല്ലാവരിലും എത്തുമെന്ന് കരുതുന്നത്.\n\nപഴയ ഉത്തരം കൈയിലുള്ളവർ അതിന്റെ സമയം തീരുന്നത് വരെ അത് തന്നെ ഉപയോഗിക്കും.",
        realWork: [
          {
            situation: "പുതിയ domain ബന്ധിപ്പിച്ചു, നിങ്ങൾക്ക് കിട്ടുന്നു, client-ന് കിട്ടുന്നില്ല",
            notice: "നിങ്ങൾ പുതിയ site കാണുന്നു. Client ഇപ്പോഴും പഴയതോ error-ഓ കാണുന്നു.",
            think: "രണ്ടുപേരുടെ കൈയിൽ രണ്ട് പകർപ്പുകൾ ആകാം. ആരുടേതാണ് പഴയത്?",
            act: "പല resolvers എന്ത് പറയുന്നു എന്ന് നോക്കുക: dig @1.1.1.1 yoursite.com, dig @8.8.8.8 yoursite.com. രണ്ടും ശരിയാണെങ്കിൽ TTL തീരാൻ കാത്തിരുന്നാൽ മതി.",
          },
          {
            situation: "ഞായറാഴ്ച SaaS ആപ്പ് പുതിയ hosting provider-ലേക്ക് മാറ്റണം",
            notice: "ഇപ്പോൾ ഒരു പ്രശ്നവുമില്ല. ചിന്തിക്കാൻ ഏറ്റവും നല്ല സമയം ഇതാണ്.",
            think: "Users പഴയ address എത്രനേരം സൂക്ഷിക്കും? TTL പറയുന്നത്ര, ചിലർ അല്പം കൂടുതൽ.",
            act: "വെള്ളിയാഴ്ച TTL 60 ആക്കുക. ഞായറാഴ്ച record മാറ്റുക. പഴയ server കുറച്ച് ദിവസം കൂടി ഓടിക്കുക, ആരും വരുന്നില്ലെന്ന് ഉറപ്പാക്കുക.",
          },
          {
            situation: "Docker-ലെ ആപ്പ് പറയുന്നു: getaddrinfo ENOTFOUND db",
            notice: "ഒരിടത്ത് പ്രവർത്തിക്കുന്നു, മറ്റൊരിടത്ത് ഇല്ല.",
            think: "db എന്ന പേര് ഏത് DNS-ന് അറിയാം? Docker-നുള്ളിലെ ഒന്നിന് മാത്രം.",
            act: "ആപ്പ് Docker-ൽ ഓടുമ്പോൾ host ആയി db, സ്വന്തം machine-ൽ ഓടുമ്പോൾ localhost. Host ഒരു environment variable-ൽ വെക്കുക.",
          },
          {
            situation: "ഓരോ customer-നും സ്വന്തം address വേണം: asha.yourapp.com",
            notice: "ഓരോ പുതിയ customer-നും കൈകൊണ്ട് record ചേർക്കാൻ നിങ്ങൾക്ക് ആഗ്രഹമില്ല.",
            think: "സ്വന്തമായി record ഇല്ലാത്ത എല്ലാ പേരുകൾക്കും ഒരൊറ്റ record-ന് ഉത്തരം പറയാം.",
            act: "*.yourapp.com എന്ന wildcard record ചേർക്കുക, ആപ്പിൽ Host header-ൽ നിന്ന് പേര് വായിക്കുക. *.yourapp.com-നുള്ള certificate-ഉം വേണം. Certificate ഒരു നിലയ്ക്ക് മാത്രമാണ്: asha.yourapp.com ശരി, a.b.yourapp.com പറ്റില്ല.",
          },
          {
            situation: "മറ്റൊരു API-യിലേക്കുള്ള calls ചിലപ്പോൾ 100 ms കൂടുതൽ എടുക്കുന്നു",
            notice: "ഏതാണ് പതുക്കെയാകുക എന്ന് പറയാൻ കഴിയില്ല. തങ്ങൾക്ക് വേഗമുണ്ടെന്ന് ആ API പറയുന്നു.",
            think:
              "Call ആണോ, address കണ്ടെത്തുന്നതാണോ? Node.js സ്വന്തമായി DNS പകർപ്പ് വെക്കുന്നില്ല. ഓരോ തവണയും OS-നോട് ചോദിക്കും.",
            act: "ഓരോ ഘട്ടവും അളക്കുക (URL type ചെയ്യുന്നതിനെക്കുറിച്ചുള്ള പാഠം നോക്കുക). Connections തുറന്നുവെച്ച് വീണ്ടും ഉപയോഗിക്കുക. അപ്പോൾ മിക്ക calls-നും lookup വേണ്ട.",
          },
          {
            situation: "ആപ്പിൽ നിന്നുള്ള mails spam-ൽ പോകുന്നു",
            notice: "Address ഉറപ്പാക്കാനുള്ള message users കാണുന്നതേയില്ല.",
            think: "സ്വീകരിക്കുന്നയാൾ DNS-നോട് ചോദിക്കും: ഈ server-ന് ആ domain-നായി mail അയക്കാമോ?",
            act: "Mail സേവനം കാണിച്ചുതരുന്ന TXT records ചേർക്കുക (SPF, DKIM, DMARC).",
          },
        ],
        realWorldUse:
          "Online ആകുമ്പോൾ: host-ലേക്ക് ചൂണ്ടുന്ന ഒരു A record അല്ലെങ്കിൽ CNAME ചേർക്കും. Record ശരിയാണോ എന്ന് host DNS-നോട് ചോദിക്കും, അതിനുശേഷമേ certificate ഉണ്ടാക്കൂ.\n\nവലിയ sites: നിങ്ങൾ എവിടെയാണ് എന്നതനുസരിച്ച് DNS ഉത്തരം മാറാം. ഇന്ത്യയിലെ user-ന് മുംബൈയിലെ address, ജർമ്മനിയിലെ user-ന് ഫ്രാങ്ക്ഫർട്ടിലേത്.\n\nകമ്പനിക്കുള്ളിൽ: Docker-നും Kubernetes-നും സ്വകാര്യ DNS ഉണ്ട്. ഒരു service മറ്റൊന്നിനെ പേര് കൊണ്ട് വിളിക്കും, address ഓരോ deploy-ലും മാറിയേക്കാം.\n\nനിങ്ങളുടെ സ്വന്തം കമ്പ്യൂട്ടർ: localhost പോലുള്ള പേരുകൾ hosts ഫയലിൽ നിന്നാണ്, internet-നോട് ചോദിക്കാതെ.",
        edgeCases: [
          "നേരത്തെ ചോദിച്ചു: record ഉണ്ടാക്കുന്നതിന് മുൻപ് new.example.com തുറന്നു. ഇല്ല എന്ന ഉത്തരവും പകർപ്പായി, പലപ്പോഴും കുറച്ച് മിനിറ്റ്, നിൽക്കും. പരിഹാരം: ആദ്യം record, പിന്നെ page.",
          "പുതുക്കാൻ മറന്നു: domain-ന്റെ പണം അടച്ചില്ല, എല്ലാം ഒരുമിച്ച് നിന്നു: site, mail, API. പരിഹാരം: automatic renewal ഓണാക്കുക, ആരെങ്കിലും വായിക്കുന്ന mail address കൊടുക്കുക.",
          "കോഡിലെ പഴയ address: ആരോ IP address ഒരു config ഫയലിൽ എഴുതി. മാറ്റത്തിന് ശേഷവും ആ script മാത്രം പഴയ server-നോട് സംസാരിക്കുന്നു. പരിഹാരം: എപ്പോഴും പേര് ഉപയോഗിക്കുക.",
          "രണ്ട് ഉത്തരം, ഒന്ന് പ്രവർത്തിക്കുന്നില്ല: ഒരു പേരിന് രണ്ട് addresses ആകാം. രണ്ട് servers-ഉം ജീവനോടെയുണ്ടോ എന്ന് DNS നോക്കില്ല. പരിഹാരം: അത് നോക്കുന്ന ഒരു load balancer.",
          "ഓഫീസിൽ വേറെ ഉത്തരം: കമ്പനിയുടെ network-ന് സ്വന്തം DNS ഉണ്ടാകാം. ഓഫീസിൽ കിട്ടുന്ന പേര് വീട്ടിൽ കിട്ടില്ല. പരിഹാരം: ഏത് resolver ആണ് ഉപയോഗിക്കുന്നതെന്ന് നോക്കുക. dig അവസാനം അത് കാണിക്കും.",
        ],
        seniorEdgeCases: [
          "ആദ്യം UDP, പിന്നെ TCP: DNS ചോദ്യം സാധാരണ ഒരു ചെറിയ UDP packet-ൽ ഒതുങ്ങും. ഉത്തരം വലുതാണെങ്കിൽ മുറിഞ്ഞുപോകും, resolver TCP വഴി വീണ്ടും ചോദിക്കും. TCP port 53 തടയുന്ന firewall ചില പേരുകൾക്ക് മാത്രം വിചിത്രമായ പ്രശ്നങ്ങൾ ഉണ്ടാക്കും.",
          "നീണ്ട ചങ്ങലകൾ: ഒരു CNAME മറ്റൊരു CNAME-ലേക്ക്, അത് വേറൊന്നിലേക്ക്. ഓരോ പടിക്കും ഒരു lookup വേണ്ടിവരാം, ഒന്ന് പൊട്ടിയാൽ എല്ലാം പൊട്ടും. ഒരു പടിയിൽ നിർത്തുക.",
          "മറന്നുപോയ CNAME ഒരു സുരക്ഷാ പ്രശ്നമാണ്: hosting provider-ൽ ആപ്പ് delete ചെയ്തു, record അവിടെത്തന്നെ. മറ്റൊരാൾക്ക് അതേ ആപ്പ് പേര് എടുത്ത് നിങ്ങളുടെ domain-ൽ അവരുടെ page കാണിക്കാം. ആദ്യം record delete ചെയ്യുക.",
          "ദീർഘനേരം ഓടുന്ന പ്രോഗ്രാമുകൾ: ചിലത് ഓടുന്നിടത്തോളം ഒരേ address പിടിച്ചുവെക്കും. Database മാറ്റിയശേഷവും പഴയതിനോട് സംസാരിക്കും. ഒരു connection-ന്റെ ആയുസ്സിന് പരിധി വെക്കുക, അപ്പോൾ പേര് വീണ്ടും ചോദിക്കും.",
          "എല്ലാം DNS-നെ ആശ്രയിക്കുന്നു: 2016-ൽ Dyn എന്ന DNS provider-ന് നേരെയുള്ള ആക്രമണം പല പ്രശസ്ത sites-ഉം കിട്ടാതാക്കി, അവരുടെ servers-ന് കുഴപ്പമില്ലായിരുന്നു. വളരെ വലിയ കമ്പനികൾ രണ്ട് DNS providers ഉപയോഗിക്കുന്നു.",
          "ചോദ്യങ്ങൾ ആർക്ക് കാണാം: സാധാരണ DNS encrypted അല്ല. DNS over HTTPS ചോദ്യം network-ൽ നിന്ന് മറയ്ക്കും. DNSSEC വേറെയാണ്: ഉത്തരം ആരും മാറ്റിയിട്ടില്ലെന്ന് അത് തെളിയിക്കും.",
        ],
        fadedCode: {
          title: "എന്താണ് ശരിക്കും കുഴപ്പമെന്ന് user-നോട് പറയുക",
          prompt: "പേര് ഇല്ലാത്തപ്പോൾ ആപ്പ് വേറൊരു message കാണിക്കണം. ഏത് വരിയാണ് വിട്ടുപോയത്?",
          codeBefore: `try {
  await fetch("https://api.exmaple.com/orders");
} catch (error) {
`,
          codeAfter: `
    console.log("This name does not exist. Check the spelling.");
  } else {
    console.log("The server was found, but it did not answer.");
  }
}`,
          options: [
            {
              label: '  if (error.cause.code === "ECONNREFUSED") {',
              isCorrect: false,
              feedback: "ആ error DNS-ന് ശേഷമാണ്. Address കിട്ടി, പക്ഷേ അവിടെ ഒരു പ്രോഗ്രാമും കേൾക്കുന്നില്ല.",
            },
            {
              label: '  if (error.cause.code === "ENOTFOUND") {',
              isCorrect: true,
              feedback: "ENOTFOUND ആണ് DNS error: ഈ പേര് ആർക്കും അറിയില്ല. സൂക്ഷിച്ചുനോക്കൂ: exmaple.",
            },
            {
              label: "  if (error.status === 404) {",
              isCorrect: false,
              feedback: "404 തരുന്നത് മറുപടി നൽകിയ ഒരു server ആണ്. ഇവിടെ നമ്മൾ ഒരിടത്തും എത്തിയില്ല.",
            },
          ],
        },
        patternDrill: [
          {
            scenario: "നിങ്ങൾ A record മാറ്റി. പകുതി users ഇപ്പോഴും പഴയ site കാണുന്നു.",
            choices: [
              "The browser is broken",
              "They still have a copy (TTL)",
              "The new server is too slow",
            ],
            answer: "They still have a copy (TTL)",
            why: "സമയം തീരുന്നത് വരെ പഴയ ഉത്തരം ഉപയോഗിക്കാം.",
          },
          {
            scenario: "Node.js പറയുന്നു: ECONNREFUSED 127.0.0.1:5432.",
            choices: [
              "Not DNS: nothing listens there",
              "DNS: the name is wrong",
              "DNS: the TTL is too long",
            ],
            answer: "Not DNS: nothing listens there",
            why: "Address അറിയാം. Database ഓടുന്നില്ല, അല്ലെങ്കിൽ വേറെ port ആണ്.",
          },
          {
            scenario:
              "my-shop.hosting.com-ന്റെ address മാറിയാലും www.shop.com എപ്പോഴും അതിനെ പിന്തുടരണം.",
            choices: ["A record", "MX record", "CNAME record"],
            answer: "CNAME record",
            why: "CNAME ചൂണ്ടുന്നത് ഒരു പേരിലേക്കാണ്, അതുകൊണ്ട് പുതിയ address തനിയെ കിട്ടും.",
          },
          {
            scenario: "അടുത്ത ആഴ്ച പുതിയ server-ലേക്ക് മാറുന്നു. ആദ്യം എന്ത് ചെയ്യും?",
            choices: ["Lower the TTL", "Stop the old server", "Delete the record"],
            answer: "Lower the TTL",
            why: "എങ്കിൽ ആ ദിവസം മാറ്റം ഏകദേശം ഒരു മിനിറ്റിൽ എല്ലാവരിലും എത്തും.",
          },
          {
            scenario: "info@shop.com-ലേക്കുള്ള mails എത്തുന്നില്ല, പക്ഷേ website പ്രവർത്തിക്കുന്നു.",
            choices: ["Check the A record", "Check the MX record", "Restart the web server"],
            answer: "Check the MX record",
            why: "ഒരു domain-ന്റെ mail എവിടെ പോകണമെന്ന് MX records പറയും.",
          },
          {
            scenario: "ഒരു server നിന്നുപോയി, 5 സെക്കൻഡിനുള്ളിൽ users മറ്റൊന്നിൽ എത്തണം.",
            choices: ["Change DNS by hand", "A very long TTL", "A load balancer"],
            answer: "A load balancer",
            why: "Address മാറുന്നില്ല, നിന്നുപോയ server-ലേക്ക് ആരെയും അയക്കുന്നത് അത് നിർത്തും.",
          },
        ],
        interview: {
          howItIsAsked: [
            "Browser ഒരു domain name അന്വേഷിക്കുമ്പോൾ എന്ത് സംഭവിക്കുന്നു?",
            "Resolver-ഉം authoritative server-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "ചെറിയ TTL-ഓ വലിയ TTL-ഓ: ഗുണദോഷങ്ങൾ എന്തൊക്കെ?",
            "DNS record മാറ്റി, പക്ഷേ ചില users പഴയ site കാണുന്നു. എന്തുകൊണ്ട്?",
            "A record-ഉം CNAME-ഉം തമ്മിലുള്ള വ്യത്യാസം?",
            "Downtime ഇല്ലാതെ ഒരു site പുതിയ server-ലേക്ക് എങ്ങനെ മാറ്റും?",
          ],
          qa: [
            {
              question: "DNS resolution ഘട്ടം ഘട്ടമായി വിശദീകരിക്കാമോ?",
              sampleAnswer:
                "Browser സ്വന്തം cache നോക്കും, പിന്നെ OS സ്വന്തം cache-ഉം hosts ഫയലും നോക്കും. ഒന്നുമില്ലെങ്കിൽ OS ഒരു resolver-നോട് ചോദിക്കും, ഉദാഹരണത്തിന് internet provider-ന്റേത്.\n\nResolver-ന്റെ കൈയിലും പകർപ്പ് ഇല്ലെങ്കിൽ അത് root server-നോട് ചോദിക്കും, root .com servers-നെ കാണിക്കും. അവർ domain-ന്റെ authoritative servers-നെ കാണിക്കും, അതിലൊന്ന് address-ഉം TTL-ഉം തരും. ആ സമയത്തേക്ക് resolver ഉത്തരം സൂക്ഷിക്കും, അടുത്ത user-ന് ഉടനെ കിട്ടും.",
            },
            {
              question: "TTL എങ്ങനെ തിരഞ്ഞെടുക്കും?",
              sampleAnswer:
                "ഒരു മാറ്റം എത്ര വേഗം എത്തണമെന്ന് ഞാൻ ചോദിക്കും. വലിയ TTL വേഗമുള്ളതാണ്, DNS-ന് പ്രശ്നം വന്നാലും സഹായിക്കും, പക്ഷേ ഒരു തെറ്റ് ഏറെ നേരം നിൽക്കും. ചെറിയ TTL-ൽ മാറ്റം വേഗം എത്തും, പക്ഷേ lookups കൂടും.\n\nസാധാരണ അഞ്ച് മിനിറ്റിനും ഒരു മണിക്കൂറിനും ഇടയിൽ. തീരുമാനിച്ചുവെച്ച മാറ്റത്തിന് മുൻപ്, പഴയ TTL-ന്റെയത്ര നേരത്തെയെങ്കിലും, ഞാൻ അത് 60 സെക്കൻഡ് ആക്കും.",
            },
            {
              question: "Downtime ഇല്ലാതെ website പുതിയ server-ലേക്ക് എങ്ങനെ മാറ്റും?",
              sampleAnswer:
                "ആദ്യം TTL കുറച്ച്, പഴയത് തീരുന്നത് വരെ കാത്തിരിക്കും. പിന്നെ പുതിയ server തുടങ്ങി ശരിയായ പേരിൽ test ചെയ്യും, ഉദാഹരണത്തിന് എന്റെ hosts ഫയലിൽ ഒരു വരി ചേർത്ത്.\n\nഅടുത്തത് record മാറ്റും. കുറച്ചുനേരം users രണ്ട് servers-ലും വരും, അതുകൊണ്ട് രണ്ടും ഒരേ database ഉപയോഗിക്കണം. Log-ൽ ആരും വരുന്നില്ലെന്ന് കണ്ടശേഷമേ പഴയത് നിർത്തൂ.",
            },
            {
              question: "Site കിട്ടുന്നില്ലെന്ന് ഒരു user പറയുന്നു. DNS ആണോ എന്ന് എങ്ങനെ കണ്ടെത്തും?",
              sampleAnswer:
                "ഞാൻ error നോക്കും. ENOTFOUND, അല്ലെങ്കിൽ browser-ൽ DNS_PROBE_FINISHED_NXDOMAIN, എന്നാൽ പേര് കണ്ടെത്തിയില്ല എന്നാണ്. Connection refused അല്ലെങ്കിൽ 500 ആണെങ്കിൽ DNS ശരിയായിരുന്നു.\n\nപിന്നെ dig കൊണ്ട് രണ്ട് public resolvers-നോട് ചോദിക്കും. രണ്ടും ശരിയാണെങ്കിൽ user-ന്റെ കൈയിൽ പഴയ പകർപ്പാണ്, അല്ലെങ്കിൽ അവരുടെ network-ലാണ് പ്രശ്നം. തെറ്റാണെങ്കിൽ record-ഉം, domain-ന്റെ പണം അടച്ചിട്ടുണ്ടോ എന്നതും നോക്കും.",
            },
          ],
        },
        quiz: {
          question: "Resolver .com server-നോട് example.com-നെക്കുറിച്ച് ചോദിക്കുന്നു. എന്ത് കിട്ടും?",
          options: [
            {
              label: "Website-ന്റെ IP address",
              isCorrect: false,
              feedback: ".com server-ന് അത് അറിയില്ല. Example.com-ന്റെ ചുമതല ആർക്കെന്ന് മാത്രമേ അറിയൂ.",
            },
            {
              label: "Example.com-നെ അറിയാവുന്ന servers-ന്റെ പേരുകൾ",
              isCorrect: true,
              feedback:
                "ശരി. ഓരോ ഓഫീസും അടുത്തത് ആരോട് ചോദിക്കണമെന്ന് മാത്രം പറയും. അവസാനത്തേതിനാണ് ശരിയായ ഉത്തരം അറിയുന്നത്.",
            },
            {
              label: "Page-ന്റെ HTML",
              isCorrect: false,
              feedback: "DNS ഒരിക്കലും pages കൊണ്ടുവരില്ല. ഒരു പേര് എവിടെയാണെന്ന് മാത്രം പറയും.",
            },
          ],
        },
      },
    },
  },
  visual: {
    kind: "story",
    title: "From a name to a number",
    goal: "Follow one lookup from your browser to the server that knows the answer, and see why a change needs time.",
    durationSeconds: 55,
    steps: [
      {
        sceneId: "dns-name-to-address",
        label: "1 · The question",
        badge: "Why does the browser need DNS?",
        caption:
          "You type a name, but the network only understands numbers. DNS gives the browser the number of the server. Then it can connect.",
        mlCaption:
          "നിങ്ങൾ type ചെയ്യുന്നത് ഒരു പേരാണ്, പക്ഷേ network-ന് നമ്പറുകളേ മനസ്സിലാകൂ. DNS browser-ന് server-ന്റെ നമ്പർ കൊടുക്കും. പിന്നെ connect ചെയ്യാം.",
        durationMs: 10000,
      },
      {
        sceneId: "dns-nearby-copies",
        label: "2 · Copies nearby",
        badge: "Does it always search the whole world?",
        caption:
          "No. First the browser looks in its own copies, then the operating system, then the resolver. Only if nobody has a copy, the long search starts.",
        mlCaption:
          "ഇല്ല. ആദ്യം browser സ്വന്തം പകർപ്പുകളിൽ നോക്കും, പിന്നെ operating system, പിന്നെ resolver. ആരുടെയും കൈയിൽ ഇല്ലെങ്കിൽ മാത്രം നീണ്ട തിരച്ചിൽ തുടങ്ങും.",
        durationMs: 11000,
        predict: {
          prompt: "Nobody has a copy. Who does the search now?",
          options: [
            {
              label: "Your browser asks many servers",
              isCorrect: false,
              feedback: "Your computer only asks once and waits. Press Next to see who works.",
            },
            {
              label: "The resolver asks one office after another",
              isCorrect: true,
              feedback: "It does the whole walk for you, and keeps the answer for others.",
            },
          ],
        },
      },
      {
        sceneId: "dns-walk",
        label: "3 · The walk",
        badge: "Who knows the real answer?",
        caption:
          "The root server knows who handles .com. The .com server knows who handles example.com. Only example.com's own server has the number.",
        mlCaption:
          ".com ആര് നോക്കുന്നു എന്ന് root server-ന് അറിയാം. Example.com ആര് നോക്കുന്നു എന്ന് .com server-ന് അറിയാം. നമ്പർ അറിയുന്നത് example.com-ന്റെ സ്വന്തം server-ന് മാത്രം.",
        durationMs: 12000,
      },
      {
        sceneId: "dns-ttl",
        label: "4 · TTL",
        badge: "How long is a copy good?",
        caption:
          "Every answer comes with a TTL, a number of seconds. Until then, the copy is used without asking. After that, somebody must ask again.",
        mlCaption:
          "ഓരോ ഉത്തരത്തിനൊപ്പവും ഒരു TTL ഉണ്ട്, കുറച്ച് സെക്കൻഡുകൾ. അതുവരെ ചോദിക്കാതെ പകർപ്പ് ഉപയോഗിക്കും. പിന്നെ വീണ്ടും ചോദിക്കണം.",
        durationMs: 11000,
        predict: {
          prompt: "You change the address now. Who sees the new server?",
          options: [
            {
              label: "Everybody, at once",
              isCorrect: false,
              feedback: "Many people still have the old copy. Press Next.",
            },
            {
              label: "First only those who have no copy",
              isCorrect: true,
              feedback: "The others follow when their TTL is over.",
            },
          ],
        },
      },
      {
        sceneId: "dns-move-server",
        label: "5 · Moving",
        badge: "Why do some users still see the old site?",
        caption:
          "Users with an old copy still go to the old server. So lower the TTL a day before, and keep the old server running for a while.",
        mlCaption:
          "പഴയ പകർപ്പുള്ളവർ ഇപ്പോഴും പഴയ server-ലേക്ക് പോകും. അതുകൊണ്ട് ഒരു ദിവസം മുൻപ് TTL കുറയ്ക്കുക, പഴയ server കുറച്ചുകാലം ഓടിക്കുക.",
        durationMs: 11000,
      },
    ],
  },
};
