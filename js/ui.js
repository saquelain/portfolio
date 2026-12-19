// Everything on the page except the 3D scene: content, loader, cursor, reveals, marquees, cards.
const S = window.SITE;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
document.body.classList.add("loading");

/* ───── content ───── */
$$("[data-bind]").forEach((el) => (el.textContent = S[el.dataset.bind] ?? ""));
document.title = `${S.name}: ${S.role}. Websites built, fixed & reshaped`;
$("#status").textContent = S.availability || "";
// Header monogram: first letters of the first and last name, e.g. "SM".
{
  const parts = (S.name || "").trim().split(/\s+/).filter(Boolean);
  const mark = $(".brand-mark");
  if (mark && parts.length) mark.innerHTML = `${esc(parts[0][0].toUpperCase())}${parts.length > 1 ? `<i>${esc(parts.at(-1)[0].toUpperCase())}</i>` : ""}`;
  if (mark) mark.classList.toggle("is-available", !!S.availability);
  if (mark && S.availability) mark.parentElement.title = S.availability;
}
$("#year").textContent = new Date().getFullYear();

$("#hero-title").innerHTML = S.heroLines
  .map((l, i) => `<span class="line"><span style="transition-delay:${0.1 + i * 0.12}s">${esc(l).replace(/\*(.+?)\*/g, "<em>$1</em>")}</span></span>`)
  .join("");

$("#services-list").innerHTML = S.services
  .map((s, i) => `
    <div class="svc${i === 0 ? " open" : ""}" data-reveal style="--d:${i * 0.08}s">
      <button class="svc-head" aria-expanded="${i === 0}">
        <span class="svc-num mono">0${i + 1}</span>
        <span class="svc-title">${esc(s.title)}</span>
        <span class="svc-lead mono">${esc(s.lead)}</span>
      </button>
      <div class="svc-body"><div><p>${esc(s.body)}</p><ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div></div>
    </div>`)
  .join("");
$$(".svc").forEach((row) => {
  const open = () => {
    $$(".svc").forEach((r) => { r.classList.toggle("open", r === row); $(".svc-head", r).setAttribute("aria-expanded", r === row); });
  };
  $(".svc-head", row).addEventListener("click", open);
  if (finePointer) row.addEventListener("mouseenter", open);
});

const PALETTE = [["#6d4aff", "#22d3ee"], ["#22d3ee", "#d4ff3a"], ["#ff4d8d", "#6d4aff"], ["#d4ff3a", "#6d4aff"]];
const cats = ["All", ...new Set(S.projects.map((p) => p.category))];
let active = "All";
function renderWork() {
  $("#filters").innerHTML = cats.length > 2
    ? cats.map((c) => `<button role="tab" aria-selected="${c === active}" data-cat="${esc(c)}">${esc(c)}<sup>${c === "All" ? S.projects.length : S.projects.filter((p) => p.category === c).length}</sup></button>`).join("")
    : "";
  $("#work-list").innerHTML = S.projects
    .filter((p) => active === "All" || p.category === active)
    .map((p, i) => {
      const [c1, c2] = PALETTE[i % PALETTE.length];
      const link = p.url || p.repo;
      return `
      <article class="card${link ? " is-link" : ""}" data-cursor="${link ? "Visit" : "View"}"${link ? ` data-href="${esc(link)}"` : ""} style="--d:${(i % 2) * 0.12}s">
        <div class="card-inner">
          <div class="card-media">
            <span class="card-cat mono">${esc(p.category)}</span>${p.badge ? `<span class="card-badge mono">${esc(p.badge)}</span>` : ""}
            ${p.video ? `<video src="${esc(p.video)}"${p.image ? ` poster="${esc(p.image)}"` : ""} muted autoplay loop playsinline preload="metadata" aria-label="${esc(p.title)}"></video>` : p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />` : `<div class="ph" data-initial="${esc(p.title.trim()[0] || "•")}" style="--c1:${c1}55;--c2:${c2}44"></div>`}
            <div class="glare"></div>
          </div>
          <div class="card-body">
            <div class="card-row"><h3 class="card-title">${esc(p.title)}</h3><span class="card-year mono">${esc(p.year || "")}</span></div>
            <p>${esc(p.summary)}</p>
            ${p.result ? `<div class="card-result mono">↗ ${esc(p.result)}</div>` : ""}
            <div class="card-tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
            ${link ? `<div class="card-links mono">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener" class="link">Live site ↗</a>` : ""}${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" class="link">Code ↗</a>` : ""}</div>` : ""}
          </div>
        </div>
      </article>`;
    })
    .join("");
  bindCards();
  observe($$(".card"));
}
// The whole card opens its link (live site first, else code); links inside the card still work on their own.
$("#work-list").addEventListener("click", (e) => {
  if (e.target.closest("a")) return;
  const card = e.target.closest(".card[data-href]");
  if (card && !getSelection().toString()) window.open(card.dataset.href, "_blank", "noopener");
});
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-cat]");
  if (b) { active = b.dataset.cat; renderWork(); }
});

$("#process-list").innerHTML = S.process.map((p, i) => `<li data-reveal style="--d:${i * 0.08}s"><h3>${esc(p.step)}</h3><p>${esc(p.body)}</p></li>`).join("");
if (S.testimonials?.length) {
  $("#testimonials").hidden = false;
  $("#testimonial-list").innerHTML = S.testimonials
    .map((t) => `<blockquote><p>“${esc(t.quote)}”</p><footer>${esc(t.name)}${t.company ? `, ${esc(t.company)}` : ""}</footer></blockquote>`).join("");
}

/* ───── experience ───── */
if (S.experience?.length) {
  $("#xp-list").innerHTML = S.experience.map((x, i) => `
    <li data-reveal style="--d:${i * 0.06}s">
      <div class="xp-when mono">${esc(x.period || "")}${x.place ? `<span>${esc(x.place)}</span>` : ""}</div>
      <div class="xp-body">
        <h3>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener" class="link">${esc(x.company)}</a>` : esc(x.company)}</h3>
        ${x.role ? `<p class="xp-role">${esc(x.role)}</p>` : ""}
        <ul>${(x.points || []).map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul>
      </div>
    </li>`).join("");
  const ed = S.education;
  $("#xp-side").innerHTML = (S.achievements || []).map((a) => `<div class="xp-stat" data-reveal><b>${esc(a.value)}</b><span>${esc(a.label)}</span></div>`).join("")
    + (ed ? `<div class="xp-stat xp-edu" data-reveal><span class="mono">education</span><b>${esc(ed.degree)}</b><span>${esc(ed.school)}${ed.period ? ` · ${esc(ed.period)}` : ""}</span></div>` : "");
} else {
  $("#experience").remove();
  document.querySelector('a[href="#experience"]')?.remove();
}

const words = ["Websites", "Redesigns", "Bug fixes", "Landing pages", "Online stores", "Speed", "SEO"];
const fill = (el, items) => { const html = items.map((w) => `<span>${esc(w)}</span>`).join(""); el.innerHTML = html.repeat(4); };
fill($("#marquee"), words);
fill($("#skills-marquee"), S.skills);

const c = S.contact;
$("#contact-links").innerHTML = [
  c.email && `<a class="link" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`,
  c.whatsapp && `<a class="link" href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener">WhatsApp ↗</a>`,
  c.github && `<a class="link" href="${esc(c.github)}" target="_blank" rel="noopener">GitHub ↗</a>`,
  c.linkedin && `<a class="link" href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
].filter(Boolean).join("");

$("#contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = `${f.get("type")}: enquiry from ${f.get("name")}`;
  const body = `Name: ${f.get("name")}\nEmail: ${f.get("email")}\nNeed: ${f.get("type")}\nSite: ${f.get("site") || "-"}\n\n${f.get("details")}`;
  location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

/* ───── clock ───── */
const tick = () => {
  try { $("#clock").textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: S.timezone || undefined }).format(new Date()); } catch { /* bad zone */ }
};
tick(); setInterval(tick, 10_000);

/* ───── reveal on scroll ───── */
const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
const observe = (els) => els.forEach((el) => io.observe(el));

/* ───── loader → intro ───── */
let sceneReady = false;
addEventListener("scene:ready", () => (sceneReady = true), { once: true });
setTimeout(() => (sceneReady = true), 8000); // never wait forever
const num = $("#loader-num"), bar = $("#loader-bar");
let shown = 0;
const t0 = performance.now();
(function load() {
  const timeCap = Math.min(100, ((performance.now() - t0) / (reduceMotion ? 200 : 1400)) * 100);
  const target = sceneReady ? timeCap : Math.min(timeCap, 86);
  shown += (target - shown) * 0.12 + 0.2;
  shown = Math.min(shown, target);
  num.textContent = String(Math.floor(shown)).padStart(3, "0");
  bar.style.width = shown + "%";
  if (shown >= 99.5) {
    num.textContent = "100";
    $("#loader").classList.add("done");
    document.body.classList.remove("loading");
    document.documentElement.classList.add("ready");
    window.dispatchEvent(new Event("site:intro"));
    setTimeout(() => { observe($$("[data-reveal]")); scramble($("#hud-name"), "Intro"); }, 350);
    setTimeout(() => $("#loader").remove(), 1400);
    return;
  }
  requestAnimationFrame(load);
})();

/* ───── text scramble ───── */
const GLYPHS = "!<>-_\\/[]{}—=+*^?#01";
function scramble(el, text) {
  if (reduceMotion) { el.textContent = text; return; }
  let frame = 0;
  const total = 18;
  cancelAnimationFrame(el._raf);
  const run = () => {
    el.textContent = [...text].map((ch, i) => (frame / total > i / text.length ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
    if (frame++ < total) el._raf = requestAnimationFrame(run);
    else el.textContent = text;
  };
  run();
}

/* ───── HUD + progress ───── */
const sections = $$("[data-label]");
let current = -1;
const progressBar = $("#progress-bar");
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleY(${max > 0 ? scrollY / max : 0})`;
  const mid = innerHeight / 2;
  let idx = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) idx = i; });
  if (idx !== current) {
    current = idx;
    $("#hud-index").textContent = String(idx + 1).padStart(2, "0");
    if (document.documentElement.classList.contains("ready")) scramble($("#hud-name"), sections[idx].dataset.label);
  }
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ───── marquees: speed follows scroll velocity ───── */
const tracks = $$(".marquee-track").map((el, i) => ({ el, x: 0, dir: i % 2 ? 1 : -1 }));
let lastY = scrollY, vel = 0, lastT = performance.now();
(function loop(now) {
  const dt = Math.min((now - lastT) / 1000, 0.05) || 0.016;
  lastT = now;
  const v = (scrollY - lastY) / dt;
  lastY = scrollY;
  vel += (v - vel) * 0.1;
  if (!reduceMotion) {
    for (const t of tracks) {
      const w = t.el.scrollWidth / 4;
      t.x += t.dir * (60 + Math.min(Math.abs(vel) * 0.4, 900)) * dt * (vel < -20 ? -1 : 1);
      t.x = ((t.x % w) - w) % w;
      t.el.style.transform = `translate3d(${t.x}px,0,0) skewX(${Math.max(-12, Math.min(12, -vel / 120))}deg)`;
    }
  }
  requestAnimationFrame(loop);
})(performance.now());

/* ───── custom cursor + magnetic ───── */
if (finePointer && !reduceMotion) {
  document.documentElement.classList.add("has-cursor");
  const cur = $(".cursor"), dot = $(".cursor-dot"), ring = $(".cursor-ring"), label = $(".cursor-label");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  (function follow() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(follow);
  })();
  document.addEventListener("pointerover", (e) => {
    const labelled = e.target.closest("[data-cursor]");
    const hov = e.target.closest("a, button, input, textarea, label");
    cur.classList.toggle("label", !!labelled && !hov);
    cur.classList.toggle("hover", !!hov);
    if (labelled) label.textContent = labelled.dataset.cursor;
  });
  $$(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)"; el.style.transform = ""; setTimeout(() => (el.style.transition = ""), 600); });
  });
}

/* ───── 3D tilt cards ───── */
function bindCards() {
  if (!finePointer || reduceMotion) return;
  $$(".card").forEach((card) => {
    const inner = $(".card-inner", card), ph = $(".ph", card);
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inner.style.transform = `rotateY(${(px - 0.5) * 10}deg) rotateX(${(0.5 - py) * 10}deg) translateZ(0)`;
      inner.style.setProperty("--gx", `${px * 100}%`);
      inner.style.setProperty("--gy", `${py * 100}%`);
      if (ph) { ph.style.setProperty("--px", `${px * 100}%`); ph.style.setProperty("--py", `${py * 100}%`); }
    });
    card.addEventListener("pointerleave", () => (inner.style.transform = ""));
  });
}
renderWork();

/* ───── model animation switcher (shown only when the GLB has 2+ clips) ───── */
addEventListener("scene:clips", (e) => {
  const { names, current: i } = e.detail;
  const btn = $("#clip-btn");
  if (names.length < 2) return;
  btn.hidden = false;
  btn.textContent = `▶ ${names[i] || "Animation " + (i + 1)}  ·  next`;
  btn.onclick = () => dispatchEvent(new Event("scene:nextclip"));
});
