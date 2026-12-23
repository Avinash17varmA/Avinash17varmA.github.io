(() => {
  const overlay = document.querySelector(".term-overlay");
  const term = overlay.querySelector(".term");
  const out = overlay.querySelector(".term-out");
  const body = overlay.querySelector(".term-body");
  const form = overlay.querySelector(".term-line");
  const input = overlay.querySelector(".term-input");
  const matrixCanvas = overlay.querySelector(".term-matrix");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const EMAIL = "rudrarajuavinashvarma3@gmail.com";
  const LINKS = {
    github: "https://github.com/Avinash17varmA",
    linkedin: "https://linkedin.com/in/rudraraju-avinash-varma-475315239",
    paper: "https://ieeexplore.ieee.org/document/10528105",
  };

  // Output is built only from the static strings below; user input is always inserted as text.
  const FILES = {
    "about.txt": () => [
      `<span class="a">Rudraraju Avinash Varma</span> — Software Engineer @ Cisco, Bangalore`,
      `Automation Center of Excellence. I build high-scale, event-driven platforms`,
      `that cut wasted testing and turn code + test data into release decisions.`,
      `Background: Electronics & Communications · IEEE-published · IoT tinkerer.`,
    ],
    "experience.log": () => [
      `<span class="c">[Jan 2026 → now]</span>  Software Engineer I · Cisco Systems India (Automation CoE)`,
      `  └─ Promoted to full-time; scaling the platforms below`,
      `<span class="c">[Nov 2024 → Nov 2025]</span>  Software Engineer Trainee · Cisco Systems India`,
      `  ├─ Test-data management platform (microservices, event-driven)`,
      `  ├─ Real-time test-coverage dashboard for release decisions`,
      `  ├─ Department-wide cyclomatic-complexity analyzer (Streamlit)`,
      `  └─ Global simulation network for router feature testing`,
      `<span class="c">[Mar → May 2023]</span>  WordPress Developer Intern · Certimate Info. Tech.`,
      `  └─ E-commerce & portfolio sites for multiple clients`,
    ],
    "projects/": () => [
      `<span class="v">image-processing/</span>   Django + React · 12 OpenCV transforms · MongoDB GridFS · Redis`,
      `<span class="v">nutrilens/</span>          React + DRF meal planner · menu scoring · PostgreSQL · Podman`,
      `<span class="v">insta-news-bot/</span>     Autonomous news → Instagram pipeline, every 3 hours`,
      `<span class="v">aqua-health/</span>        Arduino water-health monitor & regulator for aquaculture`,
      `<span class="m">tip: try</span> <span class="a">open image-processing</span> <span class="m">or</span> <span class="a">open nutrilens</span>`,
    ],
    "skills.json": () => [
      `{`,
      `  <span class="c">"language"</span>:   [<span class="a">"Python"</span>],`,
      `  <span class="c">"frameworks"</span>: [<span class="a">"Django", "Celery", "Streamlit", "Requests"</span>],`,
      `  <span class="c">"data"</span>:       [<span class="a">"PostgreSQL", "MongoDB", "Redis"</span>],`,
      `  <span class="c">"infra"</span>:      [<span class="a">"Docker", "Jenkins", "AWS", "Linux", "Git"</span>],`,
      `  <span class="c">"also"</span>:       [<span class="a">"Alteryx", "WordPress", "OpenCV", "React"</span>]`,
      `}`,
    ],
    "education.md": () => [
      `# B.Tech, Electronics & Communications — Raghu Institute of Technology (2021–24) · CGPA 7.6`,
      `# Diploma, Electronics & Communications — Holy Mary Institute of Technology (2018–21) · CGPA 7.6`,
      `> IEEE WAMS 2024 — Compact micro-strip patch antenna with DGS (<span class="a">open paper</span>)`,
    ],
    "contact.md": () => [
      `email     <a href="mailto:${EMAIL}">${EMAIL}</a>  <span class="m">(type</span> <span class="a">email</span> <span class="m">to copy)</span>`,
      `linkedin  <a href="${LINKS.linkedin}" target="_blank" rel="noopener">linkedin.com/in/rudraraju-avinash-varma</a>`,
      `github    <a href="${LINKS.github}" target="_blank" rel="noopener">github.com/Avinash17varmA</a>`,
    ],
  };

  const REPOS = {
    "image-processing": "https://github.com/Avinash17varmA/Imageprocessing",
    nutrilens: "https://github.com/Avinash17varmA/Nutrilens",
  };

  const COMMANDS = {
    help: () => [
      `<span class="a">Available commands</span>`,
      `  <span class="c">whoami</span>        who is this guy?`,
      `  <span class="c">ls</span>            list files      <span class="c">cat</span> &lt;file&gt;   read a file`,
      `  <span class="c">about</span> · <span class="c">experience</span> · <span class="c">projects</span> · <span class="c">skills</span> · <span class="c">education</span> · <span class="c">contact</span>`,
      `  <span class="c">open</span> &lt;name&gt;   github · linkedin · paper · image-processing · nutrilens`,
      `  <span class="c">email</span>         copy my email to clipboard`,
      `  <span class="c">theme</span>         cycle terminal colors`,
      `  <span class="c">matrix</span>        follow the white rabbit`,
      `  <span class="c">neofetch</span>      system info, portfolio edition`,
      `  <span class="c">clear</span>         clear screen   <span class="c">exit</span>   close terminal (or Esc)`,
      `<span class="m">psst: some commands aren't listed. sudo make me a sandwich?</span>`,
    ],
    whoami: () => [`<span class="a">avinash</span> — software engineer who likes queues, caches and clean dashboards.`],
    about: () => FILES["about.txt"](),
    experience: () => FILES["experience.log"](),
    projects: () => FILES["projects/"](),
    skills: () => FILES["skills.json"](),
    education: () => FILES["education.md"](),
    contact: () => FILES["contact.md"](),
    ls: () => [Object.keys(FILES).map((f) => (f.endsWith("/") ? `<span class="v">${f}</span>` : f)).join("   ")],
    cat: (args) => {
      const f = args[0];
      if (!f) return [`<span class="e">cat: missing file operand</span>`];
      const key = Object.keys(FILES).find((k) => k === f || k === f + "/");
      return key ? FILES[key]() : [{ text: `cat: ${f}: No such file or directory`, cls: "e" }];
    },
    open: (args) => {
      const target = (args[0] || "").toLowerCase();
      const url = LINKS[target] || REPOS[target];
      if (!url) return [`<span class="e">open: unknown target.</span> <span class="m">try github, linkedin, paper, image-processing, nutrilens</span>`];
      window.open(url, "_blank", "noopener");
      return [`<span class="m">opening</span> <span class="a">${target}</span><span class="m">…</span>`];
    },
    github: () => COMMANDS.open(["github"]),
    linkedin: () => COMMANDS.open(["linkedin"]),
    email: () => {
      navigator.clipboard?.writeText(EMAIL).catch(() => {});
      return [`<span class="a">✓</span> copied <span class="c">${EMAIL}</span> to clipboard`];
    },
    date: () => [new Date().toString()],
    pwd: () => ["/home/avinash/portfolio"],
    echo: (args) => [{ text: args.join(" ") }],
    history: () => history.map((h, i) => ({ text: `  ${String(i + 1).padStart(3)}  ${h}` })),
    neofetch: () => [
      `<span class="a">        ✦✦✦        </span>  <span class="a">avinash</span>@<span class="a">portfolio</span>`,
      `<span class="a">     ✦✦     ✦✦     </span>  ------------------`,
      `<span class="a">   ✦✦    ✦    ✦✦   </span>  <span class="c">OS</span>:       Bangalore, IN (IST)`,
      `<span class="a">  ✦✦   ✦✦✦✦✦   ✦✦  </span>  <span class="c">Host</span>:     Cisco Systems · Automation CoE`,
      `<span class="a">   ✦✦    ✦    ✦✦   </span>  <span class="c">Kernel</span>:   Python + Django`,
      `<span class="a">     ✦✦     ✦✦     </span>  <span class="c">Shell</span>:    Celery / Redis / PostgreSQL`,
      `<span class="a">        ✦✦✦        </span>  <span class="c">Uptime</span>:   since Nov 2024`,
      `                     <span class="c">Packages</span>: 4 projects, 1 IEEE paper, 2 certs`,
    ],
    theme: () => {
      themeIdx = (themeIdx + 1) % THEMES.length;
      term.style.setProperty("--term-accent", THEMES[themeIdx][1]);
      return [`theme → <span class="a">${THEMES[themeIdx][0]}</span>`];
    },
    matrix: () => {
      startMatrix();
      return [`<span class="a">Wake up, Neo…</span>`];
    },
    sudo: (args) => {
      const rest = args.join(" ").toLowerCase();
      if (rest.startsWith("hire")) {
        setTimeout(() => { window.location.href = `mailto:${EMAIL}?subject=Let's%20work%20together`; }, 900);
        return [`<span class="m">[sudo] password for recruiter:</span> ********`, `<span class="a">✓ access granted.</span> opening a new email to Avinash…`];
      }
      if (rest.includes("sandwich")) return [`<span class="a">okay.</span> <span class="m">sandwich.exe served — extra cheese.</span>`];
      return [`<span class="e">avinash is not in the sudoers file. This incident will be reported.</span>`, `<span class="m">(hint: sudo hire avinash)</span>`];
    },
    rm: () => [`<span class="e">nope.</span> <span class="m">this portfolio is immutable.</span>`],
    vim: () => [`<span class="m">you are now trapped in vim. just kidding — type</span> <span class="a">exit</span><span class="m">.</span>`],
    coffee: () => [`<span class="m">brewing…</span> <span class="a">done.</span> <span class="m">productivity +20%</span>`],
    clear: () => { out.innerHTML = ""; return []; },
    exit: () => { close(); return []; },
  };
  COMMANDS.send = (args) => {
    const msg = args.join(" ").trim() || lastUnknown;
    if (!msg) return [`<span class="m">usage:</span> <span class="a">send</span> &lt;your message&gt; <span class="m">— I'll open it as an email to Avinash.</span>`];
    const url = `mailto:${EMAIL}?subject=${encodeURIComponent("Hello from your portfolio")}&body=${encodeURIComponent(msg)}`;
    setTimeout(() => { window.location.href = url; }, 700);
    lastUnknown = "";
    return [`<span class="a">✓</span> drafting an email with your message…`, { text: `“${msg}”`, cls: "m" }];
  };

  /* ---------- Chat: plain-English intents ---------- */
  const INTENTS = [
    { re: /^(hi+|hello+|hey+|yo|hola|namaste|sup|good (morning|afternoon|evening))\b/, reply: () => [
      `Hey there! I'm Avinash — well, the terminal version of me.`,
    ] },
    { re: /(hire|hiring|opportunit|open to|recruit|role|position|interview|job|freelance|collab|work together)/, reply: () => [
      `Always happy to talk about interesting problems!`,
      `I enjoy backend & platform work — queues, caches, data pipelines and dashboards people actually use.`,
      `And I love building automations — if a task is repetitive, I'd rather write a bot that does it for me.`,
      `<span class="m">Type</span> <span class="a">send</span> <span class="m">followed by a message and I'll draft an email to me, or</span> <span class="a">email</span> <span class="m">to copy my address.</span>`,
    ] },
    { re: /(who are you|about you|yourself|introduce)/, reply: () => FILES["about.txt"]() },
    { re: /(cisco|experience|work|career|company|intern)/, reply: () => [`Here's what I've been up to:`, ...FILES["experience.log"]()] },
    { re: /(project|built|portfolio|github|repo|side)/, reply: () => [`A few things I've built:`, ...FILES["projects/"]()] },
    { re: /(skill|stack|tech|language|framework|tools|know)/, reply: () => [`My everyday toolkit:`, ...FILES["skills.json"]()] },
    { re: /(educat|college|degree|study|studied|university|b\.?tech|paper|ieee|research)/, reply: () => FILES["education.md"]() },
    { re: /(contact|reach|email|mail|connect|linkedin|talk)/, reply: () => [`Let's connect:`, ...FILES["contact.md"]()] },
    { re: /(thank|thx|cool|awesome|nice|great)/, reply: () => [`Anytime! <span class="m">Anything else you'd like to know?</span>`] },
    { re: /(bye|goodbye|see ya|later|cya)/, reply: () => { setTimeout(close, 1200); return [`See you around! <span class="m">closing…</span>`]; } },
  ];
  let lastUnknown = "";

  function chatReply(text) {
    const t = text.toLowerCase();
    const hit = INTENTS.find((i) => i.re.test(t));
    if (hit) return hit.reply();
    lastUnknown = text;
    return [
      `Hmm, I don't have a canned answer for that one.`,
      `<span class="m">Type</span> <span class="a">send</span> <span class="m">and I'll forward your message straight to my inbox — or try</span> <span class="a">help</span><span class="m">.</span>`,
    ];
  }

  const THEMES = [["lime", "#c8ff3d"], ["cyan", "#22d3ee"], ["violet", "#a78bfa"], ["amber", "#fbbf24"], ["rose", "#fb7185"]];
  let themeIdx = 0;

  const history = [];
  let histPos = 0;

  function print(lines) {
    lines.forEach((line) => {
      const div = document.createElement("div");
      if (typeof line === "string") div.innerHTML = line || "&nbsp;";
      else { div.textContent = line.text; if (line.cls) div.className = line.cls; }
      out.appendChild(div);
    });
    body.scrollTop = body.scrollHeight;
  }

  const promptEl = overlay.querySelector(".term-prompt");
  const titleEl = overlay.querySelector(".term-title");

  function echoCommand(raw) {
    const div = document.createElement("div");
    const p = document.createElement("span");
    p.className = term.classList.contains("chat") ? "you" : "p";
    p.textContent = promptEl.textContent + " ";
    const c = document.createElement("span");
    c.className = "cmd";
    c.textContent = raw;
    div.append(p, c);
    out.appendChild(div);
  }

  // Shows "avinash is typing…" briefly, then prints the reply under an "avinash ›" label.
  // Messages are queued so rapid input never drops or reorders replies.
  function reply(lines, { chat = true } = {}) {
    if (!lines.length) return Promise.resolve();
    const block = chat ? [`<span class="who">avinash ›</span>`, ...lines] : lines;
    if (reduceMotion || !chat) { print(block); return Promise.resolve(); }
    const t = document.createElement("div");
    t.className = "term-typing";
    t.innerHTML = `avinash is typing<i></i><i></i><i></i>`;
    out.appendChild(t);
    body.scrollTop = body.scrollHeight;
    return new Promise((done) => setTimeout(() => { t.remove(); print(block); done(); }, 380 + Math.min(900, lines.length * 110)));
  }

  const SILENT = new Set(["clear", "exit"]);
  let queue = Promise.resolve();
  function run(raw) {
    queue = queue.then(() => {
      const trimmed = raw.trim();
      echoCommand(raw);
      body.scrollTop = body.scrollHeight;
      if (!trimmed) return;
      history.push(trimmed);
      histPos = history.length;
      const [name, ...args] = trimmed.split(/\s+/);
      const cmd = COMMANDS[name.toLowerCase()];
      if (cmd) return reply(cmd(args), { chat: !SILENT.has(name.toLowerCase()) });
      return reply(chatReply(trimmed));
    });
  }

  function boot(mode) {
    out.innerHTML = "";
    const chat = mode === "chat";
    term.classList.toggle("chat", chat);
    promptEl.textContent = chat ? "you ›" : "avinash@portfolio:~$";
    titleEl.textContent = chat ? "chat with avinash — terminal" : "avinash@portfolio: ~";
    const intro = chat
      ? [`<span class="m">connected to avinash@portfolio · ${new Date().toDateString()}</span>`, ``]
      : [
          `<span class="m">Last login: ${new Date().toDateString()} on ttys001</span>`,
          `<span class="a">✦ welcome to avinash's terminal.</span>`,
          `<span class="m">type</span> <span class="a">help</span> <span class="m">to get started, or</span> <span class="a">neofetch</span> <span class="m">for a quick intro.</span>`,
          ``,
        ];
    print(intro);
    if (chat) {
      queue = queue.then(() => reply([
        `Hey! Thanks for stopping by.`,
        `Ask me anything — my work at Cisco, my projects, my stack — or just say hi.`,
        `<span class="m">Want to reach me directly? Type</span> <span class="a">send</span> <span class="m">+ your message and it lands in my inbox.</span>`,
      ]));
    }
  }

  let lastFocus = null, currentMode = null;
  function open(mode = "terminal") {
    if (!overlay.hidden) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    if (!out.childElementCount || mode !== currentMode) boot(mode);
    currentMode = mode;
    setTimeout(() => input.focus(), 50);
  }
  function close() {
    overlay.hidden = true;
    document.body.style.overflow = "";
    stopMatrix();
    lastFocus?.focus?.();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (histPos > 0) input.value = history[--histPos];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      histPos = Math.min(history.length, histPos + 1);
      input.value = history[histPos] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const [first, ...rest] = input.value.split(" ");
      if (rest.length === 0) {
        const match = Object.keys(COMMANDS).filter((c) => c.startsWith(first.toLowerCase()));
        if (match.length === 1) input.value = match[0] + " ";
        else if (match.length > 1) { echoCommand(input.value); print([match.join("   ")]); }
      } else {
        const pool = first === "cat" ? Object.keys(FILES) : first === "open" ? [...Object.keys(LINKS), ...Object.keys(REPOS)] : [];
        const partial = rest.join(" ");
        const match = pool.filter((p) => p.startsWith(partial));
        if (match.length === 1) input.value = `${first} ${match[0]}`;
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = "";
    }
  });

  overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
  overlay.querySelector("[data-term-close]").addEventListener("click", close);
  term.addEventListener("click", () => { if (!window.getSelection().toString()) input.focus(); });
  document.querySelectorAll("[data-term-open]").forEach((b) => b.addEventListener("click", () => open("terminal")));
  document.querySelectorAll("[data-term-chat]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); open("chat"); }));
  overlay.querySelectorAll("[data-say]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    run(b.dataset.say);
    input.focus();
  }));

  /* ---------- Triggers: backtick, typing "sudo", or the Konami code ---------- */
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiPos = 0, typed = "";
  document.addEventListener("keydown", (e) => {
    if (!overlay.hidden) {
      if (e.key === "Escape") close();
      return;
    }
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;

    if (e.key === "`" || e.key === "~") { e.preventDefault(); open(); return; }

    konamiPos = e.key.toLowerCase() === KONAMI[konamiPos].toLowerCase() ? konamiPos + 1 : (e.key === KONAMI[0] ? 1 : 0);
    if (konamiPos === KONAMI.length) { konamiPos = 0; open(); setTimeout(() => run("matrix"), 400); return; }

    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "sudo") { typed = ""; open(); }
    }
  });

  /* ---------- Matrix rain ---------- */
  let matrixRAF = null, matrixTimer = null;
  function startMatrix() {
    if (reduceMotion) return;
    stopMatrix();
    const ctx = matrixCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = matrixCanvas.clientWidth, h = matrixCanvas.clientHeight;
    matrixCanvas.width = w * dpr; matrixCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const size = 14, cols = Math.ceil(w / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -h / size);
    const glyphs = "アイウエオカキクケコサシスセソ0123456789ABCDEF<>/{}=+*";
    const color = getComputedStyle(term).getPropertyValue("--term-accent").trim() || "#c8ff3d";
    term.classList.add("matrix");
    let last = 0;
    const draw = (t) => {
      if (t - last > 45) {
        last = t;
        ctx.fillStyle = "rgba(10, 11, 16, 0.18)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = color;
        ctx.font = `${size}px JetBrains Mono, monospace`;
        drops.forEach((y, i) => {
          ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * size, y * size);
          drops[i] = y * size > h && Math.random() > 0.975 ? 0 : y + 1;
        });
      }
      matrixRAF = requestAnimationFrame(draw);
    };
    matrixRAF = requestAnimationFrame(draw);
    matrixTimer = setTimeout(stopMatrix, 8000);
  }
  function stopMatrix() {
    cancelAnimationFrame(matrixRAF);
    clearTimeout(matrixTimer);
    term.classList.remove("matrix");
    setTimeout(() => {
      const ctx = matrixCanvas.getContext("2d");
      ctx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    }, 600);
  }
})();
