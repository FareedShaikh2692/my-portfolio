/* Portfolio assistant: answers fixed questions from resume facts, by text or voice.
   No server and no API keys. Speech uses the browser's own speech services. */
(function () {
  "use strict";

  var WHATSAPP = "971552375594";
  var EMAIL = "fareedshaikh2692@gmail.com";

  /* Keep these in step with the resume. "keys" are matched as whole words or phrases. */
  var TOPICS = [
    { id: "hello", keys: ["hello", "hi", "hey", "salam", "good morning", "good evening", "who are you"],
      a: "Hi! I'm Fareed's portfolio assistant. Ask me about experience, projects, skills, AI voice work, education or availability." },
    { id: "about", keys: ["about you", "about fareed", "yourself", "introduce", "introduction", "summary", "who is"],
      a: "Fareed Shaikh is a Senior Full Stack Developer based in Dubai with more than 6 years of experience building web, mobile, SaaS, CRM and AI-powered products." },
    { id: "experience", keys: ["experience", "work history", "worked", "work before", "career", "job", "company", "companies", "years", "employer"],
      a: "6+ years in total. Senior Full Stack Developer at TeraLeads (Oct 2024 to Sep 2026), Senior Software Engineer at DAMAC Properties (Aug 2023 to Oct 2024), and Full Stack Developer at Profecia Links (Nov 2019 to Jul 2023)." },
    { id: "teraleads", keys: ["teraleads", "tera leads", "teracrm", "tera crm", "zoie", "recent", "latest role"],
      a: "At TeraLeads, Fareed owned TeraCRM end to end, architected a multi-tenant AI voice-agent platform (Zoie) with a React Native app, led code reviews and sprint planning, and ran Docker and Kubernetes deployments." },
    { id: "damac", keys: ["damac", "real estate", "property"],
      a: "At DAMAC Properties, Fareed built five enterprise web applications for sales, HR and IT, including commission automation, a brokerage platform and employee onboarding." },
    { id: "profecia", keys: ["profecia", "pune", "uae pass", "uaepass"],
      a: "At Profecia Links, Fareed worked on a low-code SaaS platform, a social media management tool and public websites, and integrated UAE PASS sign-in using OAuth 2.0 and OpenID Connect." },
    { id: "projects", keys: ["project", "projects", "portfolio", "built", "aerosight", "aero sight", "paybridge", "pay bridge", "hidayah", "aeroflow", "review engine", "masfira", "side projects"],
      a: "Professional work includes the Zoie AI voice-agent platform, its mobile app and TeraCRM. Personal projects include AeroSight AI, PayBridge, Hidayah, AeroFlow, Review Engine and Masfira Maison.",
      link: ["#projects", "See the projects"] },
    { id: "frontend", keys: ["frontend", "front end", "react", "next", "angular", "css", "ui"],
      a: "Front end: React.js, Next.js, TypeScript, JavaScript, Vite, Redux, Angular, Material UI, Bootstrap and SASS." },
    { id: "backend", keys: ["backend", "back end", "java", "spring", "spring boot", "microservices", "node", "dotnet", "net", "python", "laravel", "api", "apis", "database", "postgres", "postgresql", "mongodb"],
      a: "Back end: Java and Spring Boot, Node.js, NestJS, Express, .NET, Python and Laravel, with microservices, Kafka, REST, GraphQL and WebSockets. Databases: PostgreSQL, MySQL, MongoDB and Redis." },
    { id: "mobile", keys: ["mobile", "react native", "android", "ios", "app", "apps"],
      a: "Mobile: React Native for Android and iOS, built and debugged in Xcode. The Zoie companion app is on the App Store and Google Play." },
    { id: "ai", keys: ["ai", "artificial intelligence", "voice", "agent", "llm", "rag", "whisper", "arabic agent", "automation"],
      a: "Fareed has built AI voice agents using LLMs, RAG, embeddings, Whisper transcription and real-time WebSockets, including an Arabic-language agent." },
    { id: "devops", keys: ["devops", "linux", "nginx", "jenkins", "sonarqube", "docker", "kubernetes", "deployment", "deploy", "cicd", "ci cd", "aws", "azure", "monitoring", "cloud"],
      a: "DevOps: Linux and Nginx, Jenkins, GitHub Actions and GitLab CI, SonarQube, Docker, Kubernetes, AWS, Google Cloud and Azure, with Prometheus, Grafana and Sentry monitoring." },
    { id: "skills", keys: ["skill", "skills", "stack", "technology", "technologies", "tools", "tech"],
      a: "Core stack: Java, Spring Boot, Node.js, .NET, React, Next.js, Angular, PostgreSQL and React Native, plus Linux, CI/CD, Kubernetes, accessibility, analytics and AI integrations.",
      link: ["#expertise", "See all skills"] },
    { id: "lead", keys: ["lead", "leadership", "mentor", "mentoring", "team", "manage", "agile", "scrum", "jira"],
      a: "Leadership: code reviews, mentoring, coding standards, sprint planning in Jira and Linear, stakeholder communication and tracking delivery KPIs." },
    { id: "education", keys: ["education", "degree", "university", "study", "studied", "masters", "qualification"],
      a: "Master of Computer Science (2021 to 2023) and B.Sc. Computer Science (2017 to 2020), both from Savitribai Phule Pune University." },
    { id: "languages", keys: ["language", "languages", "speak", "english", "hindi"],
      a: "Spoken languages: English (professional) and Hindi (native)." },
    { id: "available", keys: ["available", "availability", "hire", "hiring", "open to", "opportunity", "opportunities", "join"],
      a: "Yes, Fareed is available for new opportunities. The quickest way to discuss a role is WhatsApp or email.",
      wa: true },
    { id: "private", keys: ["salary", "rate", "pay", "notice", "visa", "sponsorship", "relocate", "relocation", "remote"],
      a: "I don't have that information. Please ask Fareed directly.",
      wa: true },
    { id: "location", keys: ["location", "where", "based", "dubai", "live", "country"],
      a: "Fareed is based in Dubai, United Arab Emirates." },
    { id: "contact", keys: ["contact", "email", "phone", "whatsapp", "call", "reach", "linkedin", "message"],
      a: "Email " + EMAIL + ", or call or WhatsApp +971 55 237 5594. LinkedIn is linked in the contact section.",
      wa: true, link: ["#contact", "Go to contact"] },
    { id: "resume", keys: ["resume", "cv", "download"],
      a: "You can download the resume as a PDF.",
      link: ["assets/files/Fareed_Shaikh_Resume.pdf", "Download resume"] },
    { id: "thanks", keys: ["thanks", "thank you", "bye", "goodbye"],
      a: "You're welcome. Thanks for visiting!" }
  ];

  var CHIPS = [
    ["Experience", "experience"], ["Projects", "projects"], ["Skills", "skills"], ["AI & voice", "ai"],
    ["Education", "education"], ["Availability", "available"], ["Contact", "contact"]
  ];

  var FALLBACK = {
    a: "I don't have an answer for that. Try one of the topics below, or send the question to Fareed on WhatsApp.",
    wa: true
  };

  function normalise(text) {
    return " " + text.toLowerCase()
      .replace(/\.net\b/g, " dotnet ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim() + " ";
  }

  function findTopic(question) {
    var q = normalise(question);
    var best = null, bestScore = 0;
    TOPICS.forEach(function (t) {
      var score = 0;
      t.keys.forEach(function (k) {
        // longer phrases and more specific words count for more
        if (q.indexOf(" " + k + " ") !== -1) score += k.length;
      });
      if (score > bestScore) { best = t; bestScore = score; }
    });
    return best || FALLBACK;
  }

  /* ---------- UI ---------- */
  var openBtn = document.getElementById("assistantOpen");
  if (!openBtn) return;

  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var canSpeak = "speechSynthesis" in window;
  var speakOn = canSpeak;
  var panel, log, input, micBtn, soundBtn, recognition, listening = false;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function iconButton(cls, icon, label) {
    var b = el("button", cls);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.appendChild(el("i", "bi " + icon));
    return b;
  }

  function stopSpeaking() {
    if (canSpeak) window.speechSynthesis.cancel();
  }

  function speak(text) {
    if (!speakOn) return;
    stopSpeaking();
    var utterance = new SpeechSynthesisUtterance(text.replace(/\.NET/g, "dot net"));
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }

  function addMessage(who, text) {
    var msg = el("div", "as-msg as-" + who, text);
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }

  function addLink(msg, href, label) {
    var a = el("a", "as-link", label);
    a.href = href;
    if (href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
    else if (href.charAt(0) === "#") { a.addEventListener("click", close); }
    else { a.setAttribute("download", ""); }
    msg.appendChild(a);
  }

  function reply(topic, question) {
    var msg = addMessage("bot", topic.a);
    if (topic.link) addLink(msg, topic.link[0], topic.link[1]);
    if (topic.wa) {
      var text = topic === FALLBACK || topic.id === "private"
        ? "Hi Fareed, a question from your portfolio: " + question
        : "Hi Fareed, I saw your portfolio and would like to talk.";
      addLink(msg, "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "Ask on WhatsApp");
    }
    log.scrollTop = log.scrollHeight;
    speak(topic.a);
  }

  function ask(question) {
    question = question.trim();
    if (!question) return;
    addMessage("user", question);
    reply(findTopic(question), question);
  }

  function setListening(on) {
    listening = on;
    micBtn.classList.toggle("is-listening", on);
    micBtn.setAttribute("aria-label", on ? "Stop listening" : "Ask by voice");
    input.placeholder = on ? "Listening…" : "Type your question";
  }

  function toggleMic() {
    if (listening) { recognition.stop(); return; }
    stopSpeaking();
    try { recognition.start(); setListening(true); } catch (e) { setListening(false); }
  }

  function build() {
    panel = el("section", "as-panel");
    panel.id = "assistantPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Portfolio assistant");

    var head = el("div", "as-head");
    var title = el("div", "as-title");
    title.appendChild(el("strong", "", "Ask about Fareed"));
    title.appendChild(el("span", "", "Automated assistant"));
    head.appendChild(title);
    if (canSpeak) {
      soundBtn = iconButton("as-icon", "bi-volume-up", "Turn spoken replies off");
      soundBtn.addEventListener("click", function () {
        speakOn = !speakOn;
        if (!speakOn) stopSpeaking();
        soundBtn.firstChild.className = "bi " + (speakOn ? "bi-volume-up" : "bi-volume-mute");
        soundBtn.setAttribute("aria-label", speakOn ? "Turn spoken replies off" : "Turn spoken replies on");
      });
      head.appendChild(soundBtn);
    }
    var closeBtn = iconButton("as-icon", "bi-x-lg", "Close assistant");
    closeBtn.addEventListener("click", close);
    head.appendChild(closeBtn);

    log = el("div", "as-log");
    log.setAttribute("aria-live", "polite");

    var chips = el("div", "as-chips");
    CHIPS.forEach(function (c) {
      var b = el("button", "as-chip", c[0]);
      b.type = "button";
      b.addEventListener("click", function () {
        addMessage("user", c[0]);
        reply(TOPICS.filter(function (t) { return t.id === c[1]; })[0], c[0]);
      });
      chips.appendChild(b);
    });

    var form = el("form", "as-form");
    input = el("input", "as-input");
    input.type = "text";
    input.maxLength = 200;
    input.placeholder = "Type your question";
    input.setAttribute("aria-label", "Your question");
    form.appendChild(input);

    if (Recognition) {
      recognition = new Recognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.onresult = function (e) { ask(e.results[0][0].transcript); };
      recognition.onend = function () { setListening(false); };
      recognition.onerror = function (e) {
        setListening(false);
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          addMessage("bot", "Microphone access is blocked. You can type your question instead.");
        } else if (e.error !== "aborted") {
          addMessage("bot", "I couldn't hear that. Please try again or type your question.");
        }
      };
      micBtn = iconButton("as-icon as-mic", "bi-mic", "Ask by voice");
      micBtn.addEventListener("click", toggleMic);
      form.appendChild(micBtn);
    }

    var send = iconButton("as-icon as-send", "bi-send", "Send");
    send.type = "submit";
    form.appendChild(send);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      ask(input.value);
      input.value = "";
    });

    var note = el("p", "as-note", Recognition
      ? "Answers come from Fareed's resume. Voice input uses your browser's speech service."
      : "Answers come from Fareed's resume. Voice input isn't supported in this browser, so please type.");

    panel.appendChild(head);
    panel.appendChild(log);
    panel.appendChild(chips);
    panel.appendChild(form);
    panel.appendChild(note);
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.body.appendChild(panel);
    addMessage("bot", TOPICS[0].a);
  }

  function open() {
    if (!panel) build();
    panel.classList.add("is-open");
    document.body.classList.add("assistant-open");
    openBtn.setAttribute("aria-expanded", "true");
    input.focus();
  }

  function close() {
    if (!panel) return;
    stopSpeaking();
    if (listening) recognition.abort();
    panel.classList.remove("is-open");
    document.body.classList.remove("assistant-open");
    openBtn.setAttribute("aria-expanded", "false");
  }

  document.querySelectorAll("[data-assistant-open]").forEach(function (b) {
    b.addEventListener("click", open);
  });

  /* Only one thing should be talking at a time */
  var media = Array.prototype.slice.call(document.querySelectorAll("video, audio"));
  media.forEach(function (m) {
    m.addEventListener("play", function () {
      stopSpeaking();
      media.forEach(function (other) { if (other !== m) other.pause(); });
    });
  });
})();
