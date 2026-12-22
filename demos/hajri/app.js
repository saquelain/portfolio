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
let tab = "hajri", day = iso(new Date()), timer;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { say("Phone me save nahi hua. Storage check karein."); } draw(); };
const say = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => t.classList.remove("on"), 2600); };

const worth = { P: 1, H: 0.5, A: 0 };
function khata(l) {
  let days = 0; for (const d in db.hajri) days += worth[db.hajri[d][l.id]] ?? 0;
  const adv = db.advance.filter((a) => a.who === l.id).reduce((s, a) => s + a.amt, 0);
  return { days, earned: days * l.rate, adv, left: days * l.rate - adv };
}
const got = (m) => m.paid.reduce((s, p) => s + p.amt, 0);

const views = {
  hajri() {
    const h = db.hajri[day] || {}, on = db.labour.filter((l) => worth[h[l.id]] > 0), cost = db.labour.reduce((s, l) => s + l.rate * (worth[h[l.id]] ?? 0), 0);
    return [[[on.length + " / " + db.labour.length, "labour hazir"], [rs(cost), "din ki majdoori"]],
      `<div class="top"><div class="day"><button class="light" data-do="day:-1" aria-label="Pichhla din">‹</button><b>${nice(day)}</b><button class="light" data-do="day:1" aria-label="Agla din" ${day >= iso(new Date()) ? "disabled" : ""}>›</button></div><button data-do="addLabour">+ Labour</button></div>` +
      db.labour.map((l) => `<div class="card"><div class="head"><b>${esc(l.name)}</b><span class="soft">${esc(l.work)}, ${rs(l.rate)} roz</span></div><div class="pick" role="group" aria-label="${esc(l.name)} ki hajri">${[["P", "Poora din", ""], ["H", "Aadha din", "half"], ["A", "Chhutti", "no"]].map(([k, t, c]) => `<button class="${c}" data-do="mark:${esc(l.id)}:${k}" aria-pressed="${h[l.id] === k}">${t}</button>`).join("")}</div></div>`).join("")];
  },
  khata() {
    const all = db.labour.map(khata), left = all.reduce((s, k) => s + Math.max(0, k.left), 0), adv = all.reduce((s, k) => s + k.adv, 0);
    return [[[rs(left), "labour ko dena baki"], [rs(adv), "advance diya"]],
      `<div class="top"><h2>Labour ka hisaab</h2></div>` + db.labour.map((l, i) => { const k = all[i]; return `<div class="card"><div class="head"><b>${esc(l.name)}</b><span class="soft">${k.days} din × ${rs(l.rate)}</span></div><div class="stars" role="group" aria-label="${esc(l.name)} ki rating">${[1, 2, 3, 4, 5].map((n) => `<button class="${n <= l.stars ? "on" : ""}" data-do="star:${esc(l.id)}:${n}" aria-label="${n} star">★</button>`).join("")}</div><div class="nums"><div><span>Kamaya</span><b>${rs(k.earned)}</b></div><div><span>Advance</span><b>${rs(k.adv)}</b></div><div><span>${k.left < 0 ? "Zyada diya" : "Baki"}</span><b class="${k.left > 0 ? "due" : "good"}">${rs(Math.abs(k.left))}</b></div></div><div class="row"><button data-do="advance:${esc(l.id)}">Paisa diya</button><button class="light" data-do="share:${esc(l.id)}">WhatsApp par bhejein</button></div></div>`; }).join("")];
  },
  malik() {
    const total = db.malik.reduce((s, m) => s + m.total, 0), g = db.malik.reduce((s, m) => s + got(m), 0);
    return [[[rs(total - g), "malik se lena baki"], [rs(g), "mil gaya"]],
      `<div class="top"><h2>Malik aur site</h2><button data-do="addMalik">+ Malik</button></div>` + db.malik.map((m) => { const x = got(m), days = Math.round((parse(m.due) - parse(iso(new Date()))) / 864e5); return `<div class="card"><div class="head"><b>${esc(m.name)}</b><span class="${days < 0 ? "late" : "soft"}">${days < 0 ? -days + " din late" : days === 0 ? "Aaj deadline" : days + " din baki"}</span></div><p class="soft" style="margin:2px 0 12px">${esc(m.site)}, ${nice(m.due)} tak</p><div class="prog"><i style="width:${m.total ? Math.min(100, (x / m.total) * 100) : 0}%"></i></div><div class="nums"><div><span>Kitna lena hai</span><b>${rs(m.total)}</b></div><div><span>Kitna mila</span><b class="good">${rs(x)}</b></div><div><span>Kitna baki</span><b class="due">${rs(m.total - x)}</b></div></div><div class="row"><button data-do="paid:${esc(m.id)}">Paisa mila</button></div></div>`; }).join("")];
  },
  backup() {
    return [[[db.labour.length, "labour"], [Object.keys(db.hajri).length, "din ki hajri"]],
      `<div class="card"><h2>Data ka backup</h2><p class="soft">Sab kuch phone me save hai aur bina internet ke chalta hai.</p><div class="row"><button data-do="json">Backup file (JSON)</button><button class="light" data-do="csv">Excel file (CSV)</button><button class="light" data-do="load">Backup wapas laayein</button><button class="light" data-do="reset">Sample data wapas</button></div></div><p class="note">Yeh ek demo hai aur naam sample hain. Asli app me login aur cloud sync hota hai, taaki phone badalne par bhi data safe rahe. Banaya: <a href="../../">Saquelain Mokhtar</a>.</p>`];
  },
};
const names = { hajri: "Hajri", khata: "Khata", malik: "Malik", backup: "Backup" };
function draw() {
  const [sum, body] = views[tab](); $("#sum").innerHTML = sum.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join(""); $("#main").innerHTML = body;
  $("#nav").innerHTML = Object.entries(names).map(([k, v]) => `<button data-do="tab:${k}" ${k === tab ? 'aria-current="page"' : ""}>${v}</button>`).join("");
}
function ask(title, fields, done) {
  $("#form").innerHTML = `<h2>${esc(title)}</h2>` + fields.map(([k, t, type, val]) => `<label>${esc(t)}<input name="${k}" type="${type}" ${type === "number" ? 'inputmode="numeric" min="1" step="1"' : 'maxlength="40"'} value="${esc(val ?? "")}" required /></label>`).join("") + `<div class="row"><button type="button" class="light" data-do="close">Cancel</button><button value="ok">Save karein</button></div>`;
  $("#form").onsubmit = (e) => { const f = Object.fromEntries(new FormData(e.target)); fields.forEach(([k, , type]) => (f[k] = type === "number" ? Number(f[k]) : f[k].trim())); done(f); save(); };
  $("#dlg").showModal();
}
function file(name, type, text) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const find = (list, id) => db[list].find((x) => x.id === id);
const acts = {
  tab: (t) => { tab = t; draw(); scrollTo(0, 0); }, close: () => $("#dlg").close(),
  day: (n) => { const d = plus(+n, parse(day)); if (d <= iso(new Date())) { day = d; draw(); } },
  mark: (id, k) => { const h = (db.hajri[day] ??= {}); if (h[id] === k) delete h[id]; else h[id] = k; save(); },
  star: (id, n) => { const l = find("labour", id); l.stars = l.stars === +n ? 0 : +n; save(); },
  addLabour: () => ask("Naya labour", [["name", "Naam", "text"], ["work", "Kaam", "text", "Helper"], ["rate", "Ek din ki majdoori (₹)", "number", 550]], (f) => { db.labour.push({ id: uid(), ...f, stars: 0 }); say(f.name + " jud gaya"); }),
  advance: (id) => ask(find("labour", id).name + " ko kitna diya?", [["amt", "Rakam (₹)", "number"]], (f) => { db.advance.push({ id: uid(), who: id, amt: f.amt, on: iso(new Date()) }); say(rs(f.amt) + " likh diya"); }),
  addMalik: () => ask("Naya malik", [["name", "Malik ka naam", "text"], ["site", "Site ya kaam", "text"], ["total", "Kitna lena hai (₹)", "number"], ["due", "Kab tak pura karna hai", "date", plus(30)]], (f) => { db.malik.push({ id: uid(), ...f, paid: [] }); say(f.name + " jud gaye"); }),
  paid: (id) => ask(find("malik", id).name + " se kitna mila?", [["amt", "Rakam (₹)", "number"]], (f) => { find("malik", id).paid.push({ amt: f.amt, on: iso(new Date()) }); say(rs(f.amt) + " likh diya"); }),
  share: (id) => { const l = find("labour", id), k = khata(l); open("https://wa.me/?text=" + encodeURIComponent(`${l.name} ka hisaab (${nice(iso(new Date())).replace("Aaj, ", "")})\nHajri: ${k.days} din\nKamaya: ${rs(k.earned)}\nAdvance: ${rs(k.adv)}\n${k.left < 0 ? "Zyada diya" : "Baki"}: ${rs(Math.abs(k.left))}`), "_blank", "noopener"); },
  json: () => { file(`hajri-backup-${iso(new Date())}.json`, "application/json", JSON.stringify(db, null, 2)); say("Backup file ban gayi"); },
  csv: () => { const q = (v) => `"${String(v).replace(/^([=+\-@])(?=\D)/, "'$1").replace(/"/g, '""')}"`; file(`hajri-${iso(new Date())}.csv`, "text/csv", "\ufeff" + [["Naam", "Kaam", "Rate", "Din", "Kamaya", "Advance", "Baki"], ...db.labour.map((l) => { const k = khata(l); return [l.name, l.work, l.rate, k.days, k.earned, k.adv, k.left]; })].map((r) => r.map(q).join(",")).join("\r\n")); say("Excel file ban gayi"); },
  load: () => $("#file").click(), reset: () => { db = sample(); day = iso(new Date()); save(); say("Sample data wapas aa gaya"); },
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-do]"); if (!b || b.disabled) return; const [f, ...a] = b.dataset.do.split(":"); acts[f](...a); });
$("#file").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const d = JSON.parse(await f.text()); if (!valid(d)) throw 0; db = d; save(); say("Backup wapas aa gaya"); } catch { say("Yeh sahi backup file nahi hai"); } };
const net = () => { $("#net").textContent = navigator.onLine ? "Online" : "Offline, phir bhi chalu"; $("#net").classList.toggle("off", !navigator.onLine); };
addEventListener("online", net); addEventListener("offline", net); net(); draw();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
