(function () {
  const S = window.SITE;
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  document.querySelectorAll("[data-bind]").forEach((el) => (el.textContent = S[el.dataset.bind] ?? ""));
  document.title = `${S.name}: ${S.role}. Website builds, changes and fixes`;
  $("#status").textContent = S.availability || "";
  $("#year").textContent = new Date().getFullYear();

  $("#services-list").innerHTML = S.services
    .map((s) => `<article class="card"><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></article>`)
    .join("");

  const cats = ["All", ...new Set(S.projects.map((p) => p.category))];
  let active = "All";
  function renderWork() {
    $("#filters").innerHTML = cats.length > 2
      ? cats.map((c) => `<button role="tab" aria-selected="${c === active}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")
      : "";
    $("#work-list").innerHTML = S.projects
      .filter((p) => active === "All" || p.category === active)
      .map((p) => `
        <article class="work">
          <div class="work-img ${p.image ? "" : "placeholder"}" ${p.image ? `style="background-image:url('${esc(p.image)}')"` : ""} role="img" aria-label="${esc(p.title)} screenshot">
            <span class="cat">${esc(p.category)}</span>
          </div>
          <div class="work-body">
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.summary)}</p>
            ${p.result ? `<div class="result">${esc(p.result)}</div>` : ""}
            <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
            ${p.url || p.repo ? `<div class="links">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Visit site ↗</a>` : ""}${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener">Code ↗</a>` : ""}</div>` : ""}
          </div>
        </article>`)
      .join("");
  }
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-cat]");
    if (b) { active = b.dataset.cat; renderWork(); }
  });
  renderWork();

  $("#process-list").innerHTML = S.process.map((p) => `<li><h3>${esc(p.step)}</h3><p>${esc(p.body)}</p></li>`).join("");
  $("#skills-list").innerHTML = S.skills.map((s) => `<li>${esc(s)}</li>`).join("");

  if (S.testimonials?.length) {
    $("#testimonials").hidden = false;
    $("#testimonial-list").innerHTML = S.testimonials
      .map((t) => `<blockquote class="card"><p>"${esc(t.quote)}"</p><footer>${esc(t.name)}${t.company ? `, ${esc(t.company)}` : ""}</footer></blockquote>`)
      .join("");
  }

  const c = S.contact;
  const links = [
    c.email && `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`,
    c.whatsapp && `<a href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>`,
    c.github && `<a href="${esc(c.github)}" target="_blank" rel="noopener">GitHub</a>`,
    c.linkedin && `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`,
  ].filter(Boolean);
  $("#contact-links").innerHTML = links.join("");

  // No backend needed: the form opens the visitor's email app with everything filled in.
  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = `${f.get("type")}: enquiry from ${f.get("name")}`;
    const body = `Name: ${f.get("name")}\nEmail: ${f.get("email")}\nNeed: ${f.get("type")}\nSite: ${f.get("site") || "-"}\n\n${f.get("details")}`;
    location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
