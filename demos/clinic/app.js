const $ = (s) => document.querySelector(s), names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// "?for=Clinic Name" shows a clinic its own name on the sample.
const guest = (new URLSearchParams(location.search).get("for") || "").replace(/[^\p{L}\p{M}\p{N} .&'()+-]/gu, "").trim().slice(0, 40);
if (guest) { $("header b").textContent = guest; document.title = `${guest}, sample website`; $(".sample").firstChild.textContent = `Sample for ${guest}. `; $(".sample a").textContent = "Get yours"; }
// "&in=dubai" shows local prices, city and time to a clinic abroad. Prices are made up, like the rest of the sample.
const uae = { gmt: 240, locale: "en-GB", money: "AED ", dental: [100, 200, 300, 900, 1200, 150], physio: [200, 200, 200, 250, 250, 350], skin: [200, 300, 250, 450, 500, 300] };
const usa = { gmt: -360, locale: "en-US", money: "$", dental: [75, 120, 180, 900, 1100, 100], physio: [90, 90, 90, 110, 110, 140], skin: [90, 120, 120, 150, 200, 130], week: [[9, 17]], send: "Send booking", sent: "On your website, this sends the booking to your clinic." };
const place = { __proto__: null, dubai: { ...uae, city: "Dubai" }, sharjah: { ...uae, city: "Sharjah" }, houston: { ...usa, city: "Houston" } }[new URLSearchParams(location.search).get("in")] || { gmt: 330, locale: "en-IN" };
if (place.city) {
  treatments.forEach((t, i) => {
    t[1] = t[1].replace("Indirapuram", place.city); t[2] = place.money + place[$("#stage").dataset.kind][i].toLocaleString("en-US");
    $(`[data-treat="${i}"] em`).textContent = t[2]; const row = $(`.prices li:nth-child(${i + 1})`); row.querySelector("em").textContent = t[2]; row.querySelector("small").textContent = t[1];
  });
  $("#info-price").textContent = $("#bar-price").textContent = treatments[0][2];
  $(".visit .lead").textContent = `Your clinic address and a landmark, ${place.city}.`;
  if (place.week) for (const d of [1, 2, 3, 4, 5, 6]) hours[d] = place.week;
  if (place.send) $("#form .btn").lastChild.textContent = place.send;
}
// Everything runs on the clinic's own time, whatever the visitor's phone is set to.
const now = () => new Date(Date.now() + place.gmt * 60000), at = (h) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
const clock = () => { const t = now(); return { day: t.getUTCDay(), h: t.getUTCHours() + t.getUTCMinutes() / 60 }; };

function status() {
  const { day, h } = clock(), today = hours[day], cur = today.find(([a, b]) => h >= a && h < b), next = today.find(([a]) => a > h);
  $("#open").classList.toggle("shut", !cur);
  $("#open").textContent = cur ? `Open now, until ${at(cur[1])}` : next ? `Closed now, opens at ${at(next[0])}` : `Closed now, opens tomorrow at ${at(hours[(day + 1) % 7][0][0])}`;
}
$("#hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => `<tr class="${d === clock().day ? "today" : ""}"><td>${names[d]}</td><td>${hours[d].map(([a, b]) => `${at(a)} to ${at(b)}`).join("<br>")}</td></tr>`).join("");

const slots = (d) => hours[(clock().day + d) % 7].flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)).filter((s) => d || s > clock().h);
const label = (d) => (d === 0 ? "Today" : d === 1 ? "Tomorrow" : names[(clock().day + d) % 7]);
const days = [0, 1, 2, 3].filter((d) => slots(d).length).slice(0, 3);
let day = days[0], time = slots(day)[0];
const chips = (list, on, text) => list.map((v) => `<button type="button" data-v="${v}" aria-pressed="${v === on}">${text(v)}</button>`).join("");
function draw() {
  $("#days").innerHTML = chips(days, day, label); $("#times").innerHTML = chips(slots(day), time, at);
  const f = $("#form"), date = new Date(now().getTime() + day * 864e5).toLocaleDateString(place.locale, { day: "numeric", month: "short", timeZone: "UTC" });
  $("#msg").textContent = `New booking\n\nName: ${f.name.value.trim() || "Your name"}\nFor: ${f.what.value}\n${f.where.value ? `Where: ${f.where.value}\n` : ""}When: ${label(day)}, ${date}, ${at(time)}\n\nPlease confirm.`;
}
const refocus = (box, v) => $(`${box} [data-v="${v}"]`).focus({ preventScroll: true });
$("#days").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; day = +b.dataset.v; if (!slots(day).includes(time)) time = slots(day)[0]; draw(); refocus("#days", day); };
$("#times").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; time = +b.dataset.v; draw(); refocus("#times", time); };
$("#form").oninput = (e) => { draw(); if (e.target.name === "where") window.model3d?.where(e.target.value); };
$("#form").onsubmit = (e) => { e.preventDefault(); say(place.sent || "On your website, this opens WhatsApp with the message ready to send."); };

let timer; function say(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => el.classList.remove("on"), 3500); }
document.addEventListener("click", (e) => {
  const s = e.target.closest("[data-say]"), p = e.target.closest("[data-pick]");
  if (s) say(s.dataset.say);
  if (p) { treat(treatments.findIndex(([n]) => n === p.dataset.pick)); $("#book").scrollIntoView(); }
});
// The 3D model: choosing a treatment plays it, tapping a part fills in "Where".
const box = $("#stage"), info = (name, note, price) => { $("#info-name").textContent = name; $("#info-note").textContent = note; $("#info-price").textContent = price; $("#bar-name").textContent = name; $("#bar-price").textContent = price; };
const press = (i) => document.querySelectorAll("[data-treat]").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
let wanted = -1;
function treat(i) { const [name, , price, note] = treatments[i]; wanted = i; press(i); info(name, note, price); $("#form").what.value = name; draw(); $("#stage").classList.add("used"); window.model3d?.treat(i); }
$("#treats").onclick = (e) => { const b = e.target.closest("button"); if (b) { treat(+b.dataset.treat); b.scrollIntoView({ block: "nearest", inline: "center" }); } };
box.addEventListener("ready", () => { if (wanted >= 0) window.model3d.treat(wanted); });
box.addEventListener("part", ({ detail: part }) => {
  wanted = -1; press(-1); const [name, , price, note] = treatments[0], f = $("#form"), known = [...f.where.options].some((o) => o.value === part);
  $(".tag").textContent = part || ""; if (part) info(part, known ? `Start with: ${name.toLowerCase()}.` : layers[part], price); else info(name, note, price);
  if (!known) $("#bar-name").textContent = name;
  if (known || !part) f.where.value = part || ""; f.what.value = name; draw();
});
const layers = { "Top layer (epidermis)": "The part you see. It renews itself about once a month.", "Middle layer (dermis)": "Hair roots, blood vessels and collagen sit here.", "Fat layer": "Cushions the body and keeps it warm." };
// The phone in the booking section leans towards the mouse, or with the scroll on a touch screen.
const phone = $(".phone"), leanTo = (x, y) => { phone.style.setProperty("--px", x.toFixed(3)); phone.style.setProperty("--py", y.toFixed(3)); };
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") leanTo(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5); }, { passive: true });
addEventListener("scroll", () => { if (matchMedia("(hover: none)").matches) { const b = phone.getBoundingClientRect(), k = Math.max(-0.5, Math.min(0.5, (b.top + b.height / 2) / innerHeight - 0.5)); leanTo(0.5 - k, k); } }, { passive: true });
status(); draw(); setInterval(status, 60000);
