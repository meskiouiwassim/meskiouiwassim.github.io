// Portfolio interactions, plain JavaScript, no libraries.
// Each feature is a small function at the bottom of the file you can delete if you don't want it.

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const lerp = (a, b, t) => a + (b - a) * t;

// Wrap every letter of an element in a <span class="ch"> so it can move on its own.
function splitLetters(el) {
  const text = el.textContent;
  el.setAttribute("aria-label", text);
  el.innerHTML = [...text]
    .map((c, i) => `<span class="ch" aria-hidden="true" style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`)
    .join("");
}

// Split a block of text into its visual lines, so each line can slide up separately.
function splitLines(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
  const lines = [];
  let lastTop = null;
  el.querySelectorAll(".w").forEach((w) => {
    if (w.offsetTop !== lastTop) { lines.push([]); lastTop = w.offsetTop; }
    lines[lines.length - 1].push(w.textContent);
  });
  el.innerHTML = lines
    .map((l, i) => `<span class="rl"><span style="--i:${i}">${l.join(" ")}</span></span>`)
    .join("");
}

/* ---------- Intro ---------- */
function initIntro() {
  document.querySelectorAll("[data-letters]").forEach(splitLetters);
  const go = () => requestAnimationFrame(() => document.body.classList.add("loaded"));
  // wait for the web fonts so letters don't jump when they swap in
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(go);
  } else go();

  // headline letters hop when you hover them
  document.querySelectorAll(".headline .ch").forEach((ch) => {
    ch.addEventListener("mouseenter", () => {
      ch.classList.remove("jump");
      void ch.offsetWidth; // restart the animation
      ch.classList.add("jump");
    });
  });
}

/* ---------- Scroll reveals ---------- */
function initReveals() {
  document.querySelectorAll(".reveal-lines").forEach(splitLines);
  document.querySelectorAll(".project").forEach((p, i) => p.style.setProperty("--i", i));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll(".reveal, .reveal-lines, .project").forEach((el) => io.observe(el));
}

/* ---------- Ticker: scrolls on its own, speeds up and leans when you scroll ---------- */
function initTicker() {
  const track = document.querySelector(".ticker-track");
  track.innerHTML += track.innerHTML; // two copies so it loops without a gap
  if (reduceMotion) return;

  let x = 0, boost = 0, skew = 0, lastY = scrollY;
  (function frame() {
    const dy = scrollY - lastY;
    lastY = scrollY;
    boost = lerp(boost, dy * 0.6, 0.1);
    skew = lerp(skew, Math.max(-12, Math.min(12, dy * 0.4)), 0.1);

    x -= 1 + Math.abs(boost);
    const half = track.scrollWidth / 2;
    if (-x >= half) x += half;
    track.style.transform = `translateX(${x}px) skewX(${-skew}deg)`;
    requestAnimationFrame(frame);
  })();
}

/* ---------- Cursor + project preview (desktop only) ---------- */
function initCursor() {
  const cursor = document.querySelector(".cursor");
  const preview = document.querySelector(".preview");
  const inner = preview.querySelector(".preview-inner");
  let mx = innerWidth / 2, my = innerHeight / 2;
  let cx = mx, cy = my, px = mx, py = my, lastPx = px;

  document.documentElement.classList.add("has-cursor");
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (!cursor.classList.contains("on")) { cx = mx; cy = my; cursor.classList.add("on"); }
  });
  // hide it when the mouse leaves the window
  document.addEventListener("mouseleave", () => cursor.classList.remove("on"));

  (function frame() {
    cx = lerp(cx, mx, 0.25); cy = lerp(cy, my, 0.25);
    px = lerp(px, mx, 0.1);  py = lerp(py, my, 0.1);
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    // the preview tilts depending on how fast you move sideways
    const tilt = Math.max(-15, Math.min(15, (px - lastPx) * 0.8));
    lastPx = px;
    preview.style.transform = `translate(${px}px, ${py}px)`;
    inner.style.setProperty("--pr", `${-4 + tilt}deg`);
    requestAnimationFrame(frame);
  })();

  document.querySelectorAll(".project").forEach((p) => {
    const link = p.querySelector("a");
    link.addEventListener("mouseenter", () => {
      const color = p.dataset.color;
      inner.style.background = color;
      inner.innerHTML = `<span class="pv-label">${p.dataset.label}</span><span class="pv-text">${p.querySelector(".p-desc").textContent}</span>`;
      preview.classList.toggle("light", color.toLowerCase() === "#ffd23f");
      preview.classList.add("show");
      cursor.classList.add("big");
      cursor.querySelector(".cursor-label").textContent = "open";
    });
    link.addEventListener("mouseleave", () => {
      preview.classList.remove("show");
      cursor.classList.remove("big");
    });
  });

  document.querySelectorAll(".badge").forEach((el) => {
    el.addEventListener("mouseenter", () => { cursor.classList.add("big"); cursor.querySelector(".cursor-label").textContent = "hi!"; });
    el.addEventListener("mouseleave", () => cursor.classList.remove("big"));
  });
  document.querySelectorAll(".sticker").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("grab"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("grab"));
  });
}

/* ---------- Draggable stickers (mouse and touch) ---------- */
function initStickers() {
  document.querySelectorAll(".sticker").forEach((s) => {
    let startX, startY, baseX = 0, baseY = 0, lastX = 0;

    s.addEventListener("pointerdown", (e) => {
      s.setPointerCapture(e.pointerId);
      s.classList.add("dragging");
      startX = e.clientX; startY = e.clientY; lastX = e.clientX;
      s.parentElement.appendChild(s); // bring to front
    });
    s.addEventListener("pointermove", (e) => {
      if (!s.classList.contains("dragging")) return;
      const dx = baseX + e.clientX - startX;
      const dy = baseY + e.clientY - startY;
      s.style.setProperty("--dx", dx + "px");
      s.style.setProperty("--dy", dy + "px");
      // swing a little in the direction you're dragging
      s.style.setProperty("--tilt", Math.max(-20, Math.min(20, (e.clientX - lastX) * 1.5)) + "deg");
      lastX = e.clientX;
    });
    const drop = (e) => {
      if (!s.classList.contains("dragging")) return;
      s.classList.remove("dragging");
      baseX += e.clientX - startX;
      baseY += e.clientY - startY;
      s.style.setProperty("--tilt", "0deg");
    };
    s.addEventListener("pointerup", drop);
    s.addEventListener("pointercancel", drop);
  });
}

/* ---------- Mobile menu ---------- */
function initMenu() {
  const btn = document.querySelector(".burger");
  const set = (open) => {
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "close" : "menu";
  };
  btn.addEventListener("click", () => set(!document.body.classList.contains("menu-open")));
  document.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && set(false));
}

/* ---------- Footer: year and a live clock ---------- */
function initFooter() {
  document.getElementById("year").textContent = new Date().getFullYear();
  const clock = document.getElementById("clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  tick();
  setInterval(tick, 10000);
}

initIntro();
initReveals();
initTicker();
initStickers();
initMenu();
initFooter();
if (hasMouse && !reduceMotion) initCursor();
