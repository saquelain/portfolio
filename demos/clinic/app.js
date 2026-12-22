const $ = (s) => document.querySelector(s), names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Everything runs on India time, whatever the visitor's phone is set to.
const now = () => new Date(Date.now() + 330 * 60000), at = (h) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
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
  const f = $("#form"), date = new Date(now().getTime() + day * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  $("#msg").textContent = `New booking\n\nName: ${f.name.value.trim() || "Your name"}\nFor: ${f.what.value}\nWhen: ${label(day)}, ${date}, ${at(time)}\n\nPlease confirm.`;
}
const refocus = (box, v) => $(`${box} [data-v="${v}"]`).focus({ preventScroll: true });
$("#days").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; day = +b.dataset.v; if (!slots(day).includes(time)) time = slots(day)[0]; draw(); refocus("#days", day); };
$("#times").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; time = +b.dataset.v; draw(); refocus("#times", time); };
$("#form").oninput = draw;
$("#form").onsubmit = (e) => { e.preventDefault(); say("On your website, this opens WhatsApp with the message ready to send."); };

let timer; function say(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(timer); timer = setTimeout(() => el.classList.remove("on"), 3500); }
document.addEventListener("click", (e) => {
  const s = e.target.closest("[data-say]"), p = e.target.closest("[data-pick]");
  if (s) say(s.dataset.say);
  if (p) { $("#form").what.value = p.dataset.pick; draw(); $("#book").scrollIntoView(); }
});
new IntersectionObserver(([e]) => $(".bar").classList.toggle("on", !e.isIntersecting)).observe($(".acts"));
status(); draw(); setInterval(status, 60000);
