// Hajri Khata demo. Offline-first: every change is saved on the phone straight away.
// In a real build the same records sync to Supabase or Firebase when the phone is online.
{
const $ = (s) => document.querySelector(s), KEY = "hajri-demo-v1";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rs = (n) => "₹" + Math.round(n).toLocaleString("en-IN"), pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (n, from = new Date()) => { const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n); return iso(d); };
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const nice = (s) => (s === iso(new Date()) ? "Aaj, " : "") + parse(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function sample() {
  const L = [["Ramesh", "Mistri", 850, 4], ["Salim", "Mistri", 800, 5], ["Bablu", "Helper", 550, 3], ["Suresh", "Helper", 550, 4], ["Munna", "Painter", 700, 0]].map(([name, work, rate, stars], i) => ({ id: "l" + i, name, work, rate, stars }));
  const hajri = {}, marks = ["PPPPPP", "PPHPPP", "PAPPHP", "PPPPAP", "HPPPPP"];
  for (let d = 6; d >= 1; d--) hajri[plus(-d)] = Object.fromEntries(L.map((l, i) => [l.id, marks[i][6 - d]]));
  hajri[plus(0)] = { l0: "P", l1: "P", l2: "H" };
  return { labour: L, hajri, advance: [{ id: "a1", who: "l0", amt: 2000, on: plus(-3) }, { id: "a2", who: "l2", amt: 1000, on: plus(-2) }, { id: "a3", who: "l1", amt: 1500, on: plus(-1) }],
    malik: [{ id: "m1", name: "Sharma ji", site: "Ghar ki chhat", total: 180000, due: plus(9), paid: [{ amt: 60000, on: plus(-12) }, { amt: 40000, on: plus(-4) }] }, { id: "m2", name: "Verma Traders", site: "Dukaan ka farsh", total: 65000, due: plus(-1), paid: [{ amt: 45000, on: plus(-6) }] }] };
}
const valid = (d) => d && Array.isArray(d.labour) && d.hajri && typeof d.hajri === "object" && Array.isArray(d.advance) && Array.isArray(d.malik);
let db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked */ } if (!valid(db)) db = sample();
let tab = "hajri", day = iso(new Date()), weekEnd = day, timer;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { say("Phone me save nahi hua. Storage check karein."); } draw(); };
const say = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => t.classList.remove("on"), 2600); };

const worth = { P: 1, H: 0.5, A: 0 };
function khata(l) {
  let days = 0; for (const d in db.hajri) days += worth[db.hajri[d][l.id]] ?? 0;
  const adv = db.advance.filter((a) => a.who === l.id).reduce((s, a) => s + a.amt, 0);
  return { days, earned: days * l.rate, adv, left: days * l.rate - adv };
}
const got = (m) => m.paid.reduce((s, p) => s + p.amt, 0);

const icon = { hajri: '<path d="M8 2v3M16 2v3M3.5 9h17M5 4h14a1.5 1.5 0 0 1 1.5 1.5v14A1.5 1.5 0 0 1 19 21H5a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 5 4zM8.5 14.5l2.4 2.4 4.6-4.6"/>', khata: '<path d="M3 7.5A2.5 2.5 0 0 1 5.500 5H18v3M3 7.500V17a3 3 0 0 0 3 3h13a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2H5.500A2.500 2.500 0 0 1 3 7.500zM16.500 14h.01"/>', malik: '<path d="M3 21h18M5 21V10.500L12 4l7 6.500V21M10 21v-6h4v6"/>', backup: '<path d="M7 18.500a4.500 4.500 0 0 1-.6-8.960 6 6 0 0 1 11.500 1.460A3.800 3.800 0 0 1 17.500 18.500M12 21v-8M9 15.500l3-3 3 3"/>', plus: '<path d="M12 5v14M5 12h14"/>', send: '<path d="M4 20l1.300-3.900A8 8 0 1 1 8.200 19zM9 10.500c.5 2 2 3.500 4.500 4.500l1.300-1.300"/>', sheet: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M8.500 13h7M8.500 17h7"/>', back: '<path d="M4 9h10a5.500 5.500 0 0 1 0 11H8M8 5L4 9l4 4"/>', left: '<path d="M14 6l-6 6 6 6"/>', right: '<path d="M10 6l6 6-6 6"/>' };
const ic = (k, n = 22) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[k]}</svg>`;
const star = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z"/></svg>';
const tint = [["#dff1e8", "#0d6240"], ["#e4ecfb", "#2a50a0"], ["#fdeed3", "#8a5a06"], ["#fbe5e1", "#a13a2a"], ["#e9e6f7", "#54439b"], ["#dcf0f3", "#136474"]];
const av = (name, i) => `<div class="av" style="background:${tint[i % 6][0]};color:${tint[i % 6][1]}" aria-hidden="true">${esc([...String(name).trim()][0] || "?").toUpperCase()}</div>`;
const part = (a, b) => (b > 0 ? Math.max(0, Math.min(1, a / b)) : 0);
const hero = (label, big, line, p) => `<div><p>${label}</p><p class="big">${big}</p><p>${line}</p></div><div class="ring" role="img" aria-label="${Math.round(p * 100)} percent"><svg width="96" height="96"><circle class="t" cx="48" cy="48" r="42"/>${p > 0 ? `<circle class="f" cx="48" cy="48" r="42" stroke-dasharray="${p * 263.9} 264"/>` : ""}</svg><b>${Math.round(p * 100)}%</b></div>`;

const views = {
  hajri() {
    const today = iso(new Date()), h = db.hajri[day] || {}, on = db.labour.filter((l) => worth[h[l.id]] > 0).length, cost = db.labour.reduce((s, l) => s + l.rate * (worth[h[l.id]] ?? 0), 0);
    const days = Array.from({ length: 7 }, (_, i) => plus(i - 6, parse(weekEnd)));
    return [hero(day === today ? "Aaj hazir" : nice(day) + " ko hazir", `${on} <small>/ ${db.labour.length} labour</small>`, `Din ki majdoori <strong>${rs(cost)}</strong>`, part(on, db.labour.length)),
      `<div class="week"><button class="arr" data-do="week:-7" aria-label="Pichhla hafta">${ic("left", 20)}</button>${days.map((d) => `<button data-do="pick:${d}" aria-pressed="${d === day}" aria-label="${nice(d)}"><span>${parse(d).toLocaleDateString("en-IN", { weekday: "short" })}</span><b>${parse(d).getDate()}</b><i class="${Object.keys(db.hajri[d] || {}).length ? "" : "none"}"></i></button>`).join("")}<button class="arr" data-do="week:7" aria-label="Agla hafta" ${weekEnd >= today ? "disabled" : ""}>${ic("right", 20)}</button></div>
      <div class="top"><h2>${nice(day)}</h2><button class="add" data-do="addLabour">${ic("plus", 18)}Labour</button></div><div class="list">` +
      db.labour.map((l, i) => `<div class="line">${av(l.name, i)}<div class="who"><b>${esc(l.name)}</b><span>${esc(l.work)}, ${rs(l.rate)}</span></div><div class="seg" role="group" aria-label="${esc(l.name)} ki hajri">${[["P", "Poora", ""], ["H", "Aadha", "half"], ["A", "Nahi", "no"]].map(([k, t, c]) => `<button class="${c}" data-do="mark:${esc(l.id)}:${k}" aria-pressed="${h[l.id] === k}">${t}</button>`).join("")}</div></div>`).join("") + "</div>"];
  },
  khata() {
    const all = db.labour.map(khata), left = all.reduce((s, k) => s + Math.max(0, k.left), 0), adv = all.reduce((s, k) => s + k.adv, 0), earned = all.reduce((s, k) => s + k.earned, 0);
    return [hero("Labour ko dena baki", rs(left), `Ab tak diya <strong>${rs(adv)}</strong>`, part(adv, earned)),
      `<div class="top"><h2>Labour ka hisaab</h2></div><div class="grid">` + db.labour.map((l, i) => { const k = all[i]; return `<div class="card"><div class="head">${av(l.name, i)}<div class="who"><b>${esc(l.name)}</b><span>${esc(l.work)}</span></div><div class="amt"><b class="${k.left > 0 ? "" : "good"}">${rs(Math.abs(k.left))}</b><span>${k.left < 0 ? "zyada diya" : "baki"}</span></div></div><div class="facts"><div><span>Kaam</span><b>${k.days} din</b></div><div><span>Kamaya</span><b>${rs(k.earned)}</b></div><div><span>Diya</span><b>${rs(k.adv)}</b></div></div><div class="stars" role="group" aria-label="${esc(l.name)} ki rating">${[1, 2, 3, 4, 5].map((n) => `<button class="${n <= l.stars ? "on" : ""}" data-do="star:${esc(l.id)}:${n}" aria-label="${n} star">${star}</button>`).join("")}</div><div class="row"><button class="btn main" data-do="advance:${esc(l.id)}">Paisa diya</button><button class="btn" data-do="share:${esc(l.id)}">${ic("send", 19)}WhatsApp</button></div></div>`; }).join("") + "</div>"];
  },
  malik() {
    const total = db.malik.reduce((s, m) => s + m.total, 0), g = db.malik.reduce((s, m) => s + got(m), 0);
    return [hero("Malik se lena baki", rs(total - g), `Mil gaya <strong>${rs(g)}</strong>`, part(g, total)),
      `<div class="top"><h2>Malik aur site</h2><button class="add" data-do="addMalik">${ic("plus", 18)}Malik</button></div><div class="grid">` + db.malik.map((m, i) => { const x = got(m), days = Math.round((parse(m.due) - parse(iso(new Date()))) / 864e5); return `<div class="card"><div class="head">${av(m.name, i + 1)}<div class="who"><b>${esc(m.name)}</b><span>${esc(m.site)}</span></div><span class="pill ${days < 0 ? "late" : ""}">${days < 0 ? -days + " din late" : days === 0 ? "Aaj deadline" : days + " din baki"}</span></div><div class="prog"><i style="width:${part(x, m.total) * 100}%"></i></div><div class="facts"><div><span>Kitna lena hai</span><b>${rs(m.total)}</b></div><div><span>Kitna mila</span><b>${rs(x)}</b></div><div><span>Kitna baki</span><b>${rs(m.total - x)}</b></div></div><div class="row"><button class="btn main" data-do="paid:${esc(m.id)}">Paisa mila</button></div></div>`; }).join("") + "</div>"];
  },
  backup() {
    const n = Object.keys(db.hajri).length, set = (act, i, t, d) => `<button class="line set" data-do="${act}"><div class="av">${ic(i)}</div><div class="who"><b>${t}</b><span>${d}</span></div></button>`;
    return [`<div><p>Phone me save</p><p class="big">${n} <small>din ki hajri</small></p><p>Bina internet ke bhi sab chalta hai</p></div>`,
      `<div class="top"><h2>Data aur backup</h2></div><div class="list">${set("json", "backup", "Backup file banayein", "Poora data ek file me")}${set("csv", "sheet", "Excel file banayein", "Labour ka hisaab")}${set("load", "back", "Backup wapas laayein", "Purani file se data wapas")}${set("reset", "hajri", "Sample data wapas", "Demo ko shuru se dekhein")}</div><p class="note">Yeh ek demo hai aur naam sample hain. Asli app me login aur cloud sync hota hai, taaki phone badalne par bhi data safe rahe. Banaya: <a href="../../">Saquelain Mokhtar</a>.</p>`];
  },
};
const names = { hajri: "Hajri", khata: "Khata", malik: "Malik", backup: "Backup" };
function draw() {
  const [sum, body] = views[tab](); $("#sum").innerHTML = sum; $("#main").innerHTML = body;
  $("#nav").innerHTML = Object.entries(names).map(([k, v]) => `<button data-do="tab:${k}" ${k === tab ? 'aria-current="page"' : ""}>${ic(k)}${v}</button>`).join("");
}
function ask(title, fields, done) {
  $("#form").innerHTML = `<h2>${esc(title)}</h2>` + fields.map(([k, t, type, val]) => `<label>${esc(t)}<input name="${k}" type="${type}" ${type === "number" ? 'inputmode="numeric" min="1" step="1"' : 'maxlength="40"'} value="${esc(val ?? "")}" required /></label>`).join("") + `<div class="row"><button type="button" class="btn plain" data-do="close">Cancel</button><button class="btn main" value="ok">Save karein</button></div>`;
  $("#form").onsubmit = (e) => { const f = Object.fromEntries(new FormData(e.target)); fields.forEach(([k, , type]) => (f[k] = type === "number" ? Number(f[k]) : f[k].trim())); done(f); save(); };
  $("#dlg").showModal();
}
function file(name, type, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const find = (list, id) => db[list].find((x) => x.id === id);
const acts = {
  tab: (t) => { tab = t; draw(); scrollTo(0, 0); }, close: () => $("#dlg").close(),
  pick: (d) => { day = d; draw(); },
  week: (n) => { const d = plus(+n, parse(weekEnd)); if (d <= iso(new Date())) { weekEnd = day = d; draw(); } },
  mark: (id, k) => { const h = (db.hajri[day] ??= {}); if (h[id] === k) delete h[id]; else h[id] = k; save(); },
  star: (id, n) => { const l = find("labour", id); l.stars = l.stars === +n ? 0 : +n; save(); },
  addLabour: () => ask("Naya labour", [["name", "Naam", "text"], ["work", "Kaam", "text", "Helper"], ["rate", "Ek din ki majdoori (₹)", "number", 550]], (f) => { db.labour.push({ id: uid(), ...f, stars: 0 }); say(f.name + " jud gaya"); }),
  advance: (id) => ask(find("labour", id).name + " ko kitna diya?", [["amt", "Rakam (₹)", "number"]], (f) => { db.advance.push({ id: uid(), who: id, amt: f.amt, on: iso(new Date()) }); say(rs(f.amt) + " likh diya"); }),
  addMalik: () => ask("Naya malik", [["name", "Malik ka naam", "text"], ["site", "Site ya kaam", "text"], ["total", "Kitna lena hai (₹)", "number"], ["due", "Kab tak pura karna hai", "date", plus(30)]], (f) => { db.malik.push({ id: uid(), ...f, paid: [] }); say(f.name + " jud gaye"); }),
  paid: (id) => ask(find("malik", id).name + " se kitna mila?", [["amt", "Rakam (₹)", "number"]], (f) => { find("malik", id).paid.push({ amt: f.amt, on: iso(new Date()) }); say(rs(f.amt) + " likh diya"); }),
  share: (id) => { const l = find("labour", id), k = khata(l); open("https://wa.me/?text=" + encodeURIComponent(`${l.name} ka hisaab (${nice(iso(new Date())).replace("Aaj, ", "")})\nHajri: ${k.days} din\nKamaya: ${rs(k.earned)}\nAdvance: ${rs(k.adv)}\n${k.left < 0 ? "Zyada diya" : "Baki"}: ${rs(Math.abs(k.left))}`), "_blank", "noopener"); },
  json: () => { file(`hajri-backup-${iso(new Date())}.json`, "application/json", JSON.stringify(db, null, 2)); say("Backup file ban gayi"); },
  csv: () => { const q = (v) => `"${String(v).replace(/^([=+\-@])(?=\D)/, "'$1").replace(/"/g, '""')}"`; file(`hajri-${iso(new Date())}.csv`, "text/csv", "\ufeff" + [["Naam", "Kaam", "Rate", "Din", "Kamaya", "Advance", "Baki"], ...db.labour.map((l) => { const k = khata(l); return [l.name, l.work, l.rate, k.days, k.earned, k.adv, k.left]; })].map((r) => r.map(q).join(",")).join("\r\n")); say("Excel file ban gayi"); },
  load: () => $("#file").click(), reset: () => { db = sample(); day = weekEnd = iso(new Date()); save(); say("Sample data wapas aa gaya"); },
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-do]"); if (!b || b.disabled) return; const [f, ...a] = b.dataset.do.split(":"); acts[f](...a); });
$("#file").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const d = JSON.parse(await f.text()); if (!valid(d)) throw 0; db = d; save(); say("Backup wapas aa gaya"); } catch { say("Yeh sahi backup file nahi hai"); } };
const net = () => { $("#net").textContent = navigator.onLine ? "Online" : "Offline, sab chalu hai"; $("#net").classList.toggle("off", !navigator.onLine); };
addEventListener("online", net); addEventListener("offline", net); net(); draw();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
