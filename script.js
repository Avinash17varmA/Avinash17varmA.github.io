(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Split text into animatable characters ---------- */
  function splitChars(el, baseDelay = 0, step = 0.035) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          for (const ch of child.textContent) {
            if (ch === " ") { frag.appendChild(document.createTextNode(" ")); continue; }
            const span = document.createElement("span");
            span.className = "char";
            span.textContent = ch;
            span.style.transitionDelay = `${baseDelay + i++ * step}s`;
            frag.appendChild(span);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(el);
  }
  $$(".hero-title .split").forEach((el, idx) => splitChars(el, idx * 0.15));
  $$(".contact-title .split").forEach((el, idx) => splitChars(el, idx * 0.12, 0.025));

  /* ---------- Preloader ---------- */
  const loader = $(".loader");
  const countEl = $(".loader-count");
  const barEl = $(".loader-bar span");

  function startSite() {
    document.body.classList.remove("is-loading");
    loader.classList.add("done");
    setTimeout(() => {
      $$(".hero-title .split").forEach((el) => el.classList.add("in"));
      $$(".hero .reveal").forEach((el, i) => setTimeout(() => el.classList.add("in"), 300 + i * 120));
      startTyping();
    }, reduceMotion ? 0 : 350);
    setTimeout(() => loader.remove(), 1400);
  }

  if (reduceMotion) {
    startSite();
  } else {
    let p = 0;
    const tick = () => {
      p += Math.max(1, (100 - p) * 0.08);
      if (p >= 100) p = 100;
      countEl.textContent = Math.floor(p);
      barEl.style.width = p + "%";
      if (p < 100) requestAnimationFrame(tick);
      else setTimeout(startSite, 250);
    };
    const go = () => requestAnimationFrame(tick);
    document.readyState === "complete" ? go() : window.addEventListener("load", go);
  }

  /* ---------- Typing rotator ---------- */
  function startTyping() {
    const el = $(".typed");
    const words = JSON.parse(el.dataset.words);
    if (reduceMotion) { el.textContent = words[0]; return; }
    let w = 0, c = 0, deleting = false;
    const loop = () => {
      const word = words[w];
      c += deleting ? -1 : 1;
      el.textContent = word.slice(0, c);
      let delay = deleting ? 35 : 70;
      if (!deleting && c === word.length) { deleting = true; delay = 1800; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      setTimeout(loop, delay);
    };
    loop();
  }

  /* ---------- Interactive particle network ---------- */
  const canvas = $("#bg-canvas");
  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999 };
  let particles = [], W = 0, H = 0, dpr = 1, running = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.floor((W * H) / 16000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.4 + 0.4,
    }));
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    const linkDist = 130, mouseDist = 180;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dxm = p.x - mouse.x, dym = p.y - mouse.y;
      const dm = Math.hypot(dxm, dym);
      if (dm < mouseDist && dm > 0) {
        const f = (1 - dm / mouseDist) * 0.6;
        p.x += (dxm / dm) * f; p.y += (dym / dm) * f;
      }
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(238,240,245,0.55)";
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < linkDist) {
          ctx.strokeStyle = `rgba(160,170,200,${(1 - d / linkDist) * 0.18})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      if (dm < mouseDist) {
        ctx.strokeStyle = `rgba(200,255,61,${(1 - dm / mouseDist) * 0.45})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }

  if (!reduceMotion) {
    resize();
    draw();
    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) draw();
    });
  }
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });

  /* ---------- Custom cursor: themed arrow + follower ring ---------- */
  if (finePointer && !reduceMotion) {
    const root = document.documentElement;
    root.classList.add("themed-cursor");
    const ring = $(".cursor"), label = $(".cursor-label");
    let tx = innerWidth / 2, ty = innerHeight / 2, rx = tx, ry = ty;

    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      root.classList.remove("cursor-out");
      label.style.transform = `translate3d(${tx + 18}px, ${ty + 20}px, 0)`;
    });
    document.addEventListener("mouseleave", () => root.classList.add("cursor-out"));
    document.addEventListener("mouseenter", () => root.classList.remove("cursor-out"));

    (function frame() {
      rx = lerp(rx, tx, 0.22); ry = lerp(ry, ty, 0.22);
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(frame);
    })();

    document.addEventListener("pointerover", (e) => {
      const labelled = e.target.closest("[data-cursor]");
      const interactive = e.target.closest("a, button, [data-magnetic]");
      ring.classList.toggle("hover", !!interactive);
      ring.classList.toggle("label", !!labelled);
      label.classList.toggle("show", !!labelled);
      if (labelled) label.textContent = labelled.dataset.cursor;
    });
    document.addEventListener("mousedown", () => ring.classList.add("press"));
    document.addEventListener("mouseup", () => ring.classList.remove("press"));
  }

  /* ---------- Magnetic elements ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-magnetic]").forEach((el) => {
      const strength = el.classList.contains("skill") ? 0.25 : 0.35;
      el.style.transition = "transform 0.5s cubic-bezier(0.22,1,0.36,1), background 0.35s, color 0.35s, border-color 0.35s";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- Spotlight + 3D tilt ---------- */
  $$(".spotlight").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach((el) => {
      const max = el.classList.contains("project") ? 6 : 8;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateZ(0)`;
        el.style.setProperty("--px", `${-px * 16}px`);
        el.style.setProperty("--py", `${-py * 16}px`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
        el.style.setProperty("--px", "0px");
        el.style.setProperty("--py", "0px");
      });
    });
  }

  /* ---------- Hero portrait parallax ---------- */
  const heroEl = $(".hero");
  const heroPhoto = $(".hero-photo");
  if (finePointer && !reduceMotion) {
    heroEl.addEventListener("pointermove", (e) => {
      const px = e.clientX / window.innerWidth - 0.5;
      const py = e.clientY / window.innerHeight - 0.5;
      heroPhoto.style.setProperty("--px", `${-px * 24}px`);
      heroPhoto.style.setProperty("--py", `${-py * 16}px`);
    });
    heroEl.addEventListener("pointerleave", () => {
      heroPhoto.style.setProperty("--px", "0px");
      heroPhoto.style.setProperty("--py", "0px");
    });
  }

  /* ---------- Text scramble ---------- */
  const glyphs = "!<>-_\\/[]{}—=+*^?#01";
  function scramble(el) {
    const final = el.dataset.text || el.textContent;
    el.dataset.text = final;
    if (reduceMotion) return;
    let frame = 0;
    const total = final.length * 3 + 10;
    const run = () => {
      el.textContent = final
        .split("")
        .map((ch, i) => (frame / 3 > i ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]))
        .join("");
      if (++frame <= total) requestAnimationFrame(run);
      else el.textContent = final;
    };
    run();
  }

  /* ---------- Counters ---------- */
  function countUp(el) {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now(), dur = 1400;
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Scroll-triggered reveals ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (el.classList.contains("scramble")) scramble(el);
      else if (el.classList.contains("contact-title")) $$(".split", el).forEach((s) => s.classList.add("in"));
      else if (el.classList.contains("stat-num")) countUp(el);
      else {
        const siblings = $$(".reveal", el.parentElement).filter((s) => !s.classList.contains("in"));
        el.style.transitionDelay = `${Math.max(0, siblings.indexOf(el)) * 0.08}s`;
        el.classList.add("in");
        setTimeout(() => { el.style.transitionDelay = ""; }, 1500);
      }
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

  $$(".reveal").forEach((el) => { if (!el.closest(".hero")) io.observe(el); });
  $$(".scramble, .contact-title, .stat-num").forEach((el) => io.observe(el));

  /* ---------- Scroll: progress, nav hide, timeline fill ---------- */
  const progress = $(".scroll-progress");
  const nav = $(".nav");
  const timeline = $(".timeline");
  const tlFill = $(".timeline-fill");
  let lastY = 0, ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle("hidden", y > lastY && y > 400);
    if (!reduceMotion && y < window.innerHeight * 1.2) heroPhoto.style.setProperty("--sy", `${y * 0.35}px`);
    lastY = y;

    const r = timeline.getBoundingClientRect();
    const t = (window.innerHeight * 0.6 - r.top) / r.height;
    tlFill.style.transform = `scaleY(${Math.min(Math.max(t, 0), 1)})`;
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Active nav link indicator ---------- */
  const navLinks = $$(".nav-links a");
  const indicator = $(".nav-indicator");
  function moveIndicator(link) {
    if (!link) { indicator.style.opacity = 0; return; }
    indicator.style.opacity = 1;
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  }
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = navLinks.find((a) => a.getAttribute("href") === `#${entry.target.id}`);
      navLinks.forEach((a) => a.classList.toggle("active", a === link));
      moveIndicator(link);
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("section[id]").forEach((s) => sectionIO.observe(s));
  $(".hero") && new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { navLinks.forEach((a) => a.classList.remove("active")); moveIndicator(null); }
  }, { threshold: 0.5 }).observe($(".hero"));

  /* ---------- Copy email ---------- */
  const toast = $(".toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }
  $(".copy-email").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast("✓ Email copied to clipboard");
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });

  /* ---------- Local clock ---------- */
  const timeEl = $("#local-time");
  const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
  const updateClock = () => { timeEl.textContent = fmt.format(new Date()); };
  updateClock();
  setInterval(updateClock, 30000);
})();
