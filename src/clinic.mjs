// Builds the three sample clinic pages. Run: npm run build:clinic
import { mkdirSync, writeFileSync } from "node:fs";

const site = "https://saquelain.github.io/portfolio/demos/clinic/";
const me = (kind) => `https://wa.me/916287007619?text=${encodeURIComponent(`Hi Saquelain, I saw the sample ${kind} website. I want one for my clinic.`)}`;
const week = { 0: [[10, 13]], 1: [[10, 14], [17, 21]], 2: [[10, 14], [17, 21]], 3: [[10, 14], [17, 21]], 4: [[10, 14], [17, 21]], 5: [[10, 14], [17, 21]], 6: [[10, 14], [17, 21]] };

const kinds = {
  dental: {
    kind: "dental clinic", name: "Chamak Dental", bg: "#a2cbd6", ink: "#0b2a35", go: "#0d5c80", title: "Tooth pain?<br>Come in today.",
    sub: "Tap the tooth that hurts, or choose a treatment to watch it in 3D.", alt: "3D model of a mouth with teeth",
    list: [["Check-up and advice", "X-ray if needed", "₹300", "Every tooth is checked with a small mirror."], ["Cleaning and polishing", "About 40 minutes", "₹800", "Stains and tartar are cleaned off every tooth."], ["Filling", "Tooth-coloured", "₹1,000", "The decayed part is cleaned out and filled."], ["Root canal", "Usually 1 or 2 visits", "₹3,500", "The infected nerve inside the tooth is removed and sealed."], ["Crown or cap", "Metal, ceramic or zirconia", "₹3,000", "A cap covers a weak tooth and protects it."], ["Braces consultation", "Metal braces or clear aligners", "₹500", "Small brackets and a wire slowly straighten the teeth."]],
    faq: [["Do I need an appointment?", "It saves you waiting. For severe pain, call and we will fit you in."], ["Will I know the cost first?", "Yes. You get the full cost before any treatment starts."], ["Do you treat children?", "Yes. Tell us the child's age when you book."]],
  },
  physio: {
    kind: "physiotherapy clinic", name: "Seedha Physio", bg: "#e4c199", ink: "#33190c", go: "#b23a15", title: "Back pain?<br>Start here.",
    sub: "Tap where it hurts, or choose a treatment to watch it in 3D.", alt: "3D model of a person with coloured joints",
    list: [["First assessment", "45 minutes, with a written plan", "₹500", "We check how you move and look for the cause."], ["Back and neck pain", "Per session", "₹500", "Guided bending and strengthening exercises."], ["Knee and shoulder pain", "Per session", "₹500", "Exercises to bring back strength and movement."], ["After surgery or fracture", "Per session", "₹600", "Safe steps to recover after a cast or operation."], ["Sports injury", "Per session", "₹600", "Get back to running and playing, step by step."], ["Home visit", "Within Indirapuram", "₹800", "The same session, done at your home."]],
    faq: [["How many sessions will I need?", "It depends on the problem. You get a plan and a number after the first assessment."], ["What should I bring?", "Loose clothes, plus any X-ray, MRI or prescription you have."], ["Do you visit at home?", "Yes. Choose Home visit when you book and share your address on WhatsApp."]],
  },
  skin: {
    kind: "skin clinic", name: "Nikhar Skin", bg: "#e3bab6", ink: "#3a1417", go: "#a83140", title: "Skin trouble?<br>Get a clear plan.",
    sub: "Tap a layer to look inside your skin, or choose a concern to watch it in 3D.", alt: "3D model of the layers of skin",
    list: [["Consultation", "Skin, hair or nails", "₹600", "A close look at your skin, hair or nails."], ["Acne and marks", "Per visit", "₹800", "Blocked pores that turn red and swell."], ["Hair fall", "Check-up and plan", "₹800", "Hair that comes out from the root."], ["Chemical peel", "Per session", "₹1,800", "The dull top layer is removed, so fresh skin shows."], ["Laser hair removal", "Per area, per session", "₹2,000", "Light targets the hair root over a few sessions."], ["Pigmentation", "Per visit", "₹1,000", "Dark patches from extra colour in the top layer."]],
    faq: [["Will I know the cost first?", "Yes. You get the full cost before any treatment starts."], ["How soon will I see a change?", "It varies from person to person. The doctor will tell you what is realistic."], ["Should I stop my current creams?", "Bring them along. The doctor will tell you which ones to keep."]],
  },
};

const sides = (list) => ["left", "right"].flatMap((s) => list.map((x) => (x.includes("*") ? x.replace("*", s) : `${s[0].toUpperCase()}${s.slice(1)} ${x}`)));
const where = {
  dental: sides(["Upper * front tooth", "Upper * canine", "Upper * premolar", "Upper * molar", "Lower * front tooth", "Lower * canine", "Lower * premolar", "Lower * molar"]),
  physio: ["Neck", "Upper back", "Lower back", ...sides(["shoulder", "elbow", "wrist", "hip", "knee", "ankle"])],
  skin: ["Face", "Scalp", "Back", "Arms or legs", "Hands or nails"],
};
// A small 3D street map, drawn as blocks.
const at = (x, y, z = 0) => `${(240 + (x - y) * 21).toFixed(1)},${(38 + (x + y) * 10.500 - z * 21).toFixed(1)}`;
const block = (x, y, w, d, h, c) => `<path fill="${c[0]}" d="M${at(x, y, h)}L${at(x + w, y, h)}L${at(x + w, y + d, h)}L${at(x, y + d, h)}z"/><path fill="${c[1]}" d="M${at(x, y + d, h)}L${at(x + w, y + d, h)}L${at(x + w, y + d)}L${at(x, y + d)}z"/><path fill="${c[2]}" d="M${at(x + w, y, h)}L${at(x + w, y + d, h)}L${at(x + w, y + d)}L${at(x + w, y)}z"/>`;
const plain = ["#fff", "color-mix(in srgb, var(--bg) 62%, white)", "color-mix(in srgb, var(--bg) 88%, white)"], ours = ["color-mix(in srgb, var(--go) 78%, white)", "var(--go)", "color-mix(in srgb, var(--go) 80%, black)"], park = ["#bcd9b4", "#a3c69a", "#94b88b"];
const map = `<svg class="map" viewBox="0 0 480 270" role="img" aria-label="Sample map with the clinic marked">${[[0, 0, 3, 3, 1.6], [4, 0, 2.600, 3, 0.9], [7.600, 0, 2.400, 3, 2], [0, 4, 3, 2.600, 0.15, park], [4, 4, 2.600, 2.600, 1.5, ours], [7.600, 4, 2.400, 2.600, 0.8], [0, 7.600, 3, 2.400, 1.1], [4, 7.600, 2.600, 2.400, 0.7], [7.600, 7.600, 2.400, 2.400, 1.3]].map(([x, y, w, d, h, c = plain]) => block(x, y, w, d, h, c)).join("")}<g transform="translate(${at(5.300, 5.300, 1.5).replace(",", " ")})"><ellipse rx="13" ry="6" opacity=".3"/><path class="pin" d="M0-58c-15 0-26 11-26 25C-26-14 0 0 0 0s26-14 26-33c0-14-11-25-26-25zm0 16a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/></g></svg>`;

const wa = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.300-3.900A8 8 0 1 1 8.200 19zM9 10.500c.5 2 2 3.500 4.500 4.500l1.300-1.300"/></svg>';
const call = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h3l1.500 4.500L8.500 9a12 12 0 0 0 6.500 6.500l1.500-2L21 15v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/></svg>';

const page = (id, k) => `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${k.name}: sample ${k.kind} website</title>
<meta name="description" content="Sample website for a ${k.kind}: timings, prices, directions and WhatsApp booking." />
<meta name="robots" content="noindex" />
<meta name="theme-color" content="${k.bg}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="Sample ${k.kind} website" />
<meta property="og:description" content="Timings, prices, directions and WhatsApp booking on one page." />
<meta property="og:url" content="${site}${id}/" />
<meta property="og:image" content="${site}${id}-card.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<link rel="icon" href="../${id}.webp" />
<link rel="stylesheet" href="../style.css" />
<style>:root { --bg: ${k.bg}; --ink: ${k.ink}; --go: ${k.go}; }</style>
</head>
<body>
<p class="sample">Sample, not a real clinic. <a href="${me(k.kind)}">Get one for your clinic</a></p>
<div class="hero">
  <header><b>${k.name}</b><nav aria-label="Main"><a href="#prices">Treatments</a><a href="#visit">Timings</a><a href="#book">Book</a><button data-say="On your website, this button calls your clinic.">${call}Call</button></nav></header>
  <div class="intro">
    <div class="say"><p class="open" id="open" role="status"></p><h1>${k.title}</h1><p class="sub">${k.sub}</p></div>
    <div class="stage" id="stage" data-kind="${id}">
      <img src="../${id}.webp" width="1000" height="1000" alt="${k.alt}" />
      <canvas tabindex="0" aria-label="${k.alt}. Use the left and right arrow keys to turn it."></canvas>
      <p class="tag" hidden></p><p class="hint"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12c0-2.500 4-4.500 9-4.500s9 2 9 4.500-4 4.500-9 4.500M15 13.500l-3 3 3 3"/></svg>Drag to turn</p>
    </div>
    <div class="pick">
      <div class="chips" id="treats" role="group" aria-label="Treatments">${k.list.map(([n], i) => `<button data-treat="${i}" aria-pressed="false">${n}</button>`).join("")}</div>
      <div class="info" aria-live="polite"><p><b id="info-name">${k.list[0][0]}</b><span id="info-note">${k.list[0][3]}</span></p><em id="info-price">${k.list[0][2]}</em></div>
      <a class="btn" href="#book">Book a visit</a>
    </div>
  </div>
</div>
<main>
  <section id="prices">
    <h2>Treatments and prices</h2>
    <p class="lead">Starting prices, so there are no surprises. Choose one to book it.</p>
    <ul class="prices">${k.list.map(([n, d, p]) => `<li><button data-pick="${n}"><span><b>${n}</b><small>${d}</small></span><em>${p}</em></button></li>`).join("")}</ul>
  </section>
  <section id="book" class="book">
    <form id="form">
      <h2>Book a visit</h2>
      <label>Your name<input name="name" autocomplete="name" maxlength="40" placeholder="Your name" /></label>
      <label>Treatment<select name="what">${k.list.map(([n]) => `<option>${n}</option>`).join("")}</select></label>
      <label>Where<select name="where"><option value="">Not sure</option>${where[id].map((w) => `<option>${w}</option>`).join("")}</select></label>
      <fieldset><legend>Day</legend><div class="chips" id="days"></div></fieldset>
      <fieldset><legend>Time</legend><div class="chips" id="times"></div></fieldset>
      <button class="btn">${wa}Send on WhatsApp</button>
    </form>
    <div class="device"><div class="phone" aria-live="polite"><p class="cap">What the clinic receives</p><p class="msg" id="msg"></p></div></div>
  </section>
  <section id="visit" class="visit">
    <div><h2>Timings</h2><table id="hours"></table></div>
    <div><h2>Find us</h2>${map}<p class="lead">Your clinic address and a landmark, Indirapuram, Ghaziabad.</p><button class="btn line" data-say="On your website, this opens your clinic in Google Maps.">Get directions</button></div>
  </section>
  <section class="visit">
    <div><h2>Your doctor</h2><div class="slot"><svg width="104" height="104" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="40" r="19"/><path d="M14 104c2-26 17-38 38-38s36 12 38 38z"/></svg><p><b>Dr. Your Name</b>Your photo, degree, registration number and years of experience go here.</p></div></div>
    <div><h2>What patients say</h2><div class="slot"><p><span class="stars" aria-hidden="true">★★★★★</span>Your best Google reviews go here, with a link so patients can read them all.</p></div></div>
  </section>
  <section><h2>Common questions</h2>${k.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
</main>
<footer><p>This is a sample. The name, prices and timings are made up.</p><a class="btn" href="${me(k.kind)}">${wa}Get one for your clinic</a><p>Made by <a href="../../../">Saquelain Mokhtar</a></p></footer>
<div class="bar"><button class="btn line" aria-label="Call" data-say="On your website, this button calls your clinic.">${call}</button><p><b id="bar-name">${k.list[0][0]}</b><span id="bar-price">${k.list[0][2]}</span></p><a class="btn" href="#book">Book</a></div>
<p class="toast" id="toast" role="status"></p>
<script>window.hours = ${JSON.stringify(week)}; window.treatments = ${JSON.stringify(k.list)};</script>
<script src="../app.js"></script>
<script type="module" src="../stage.js"></script>
</body>
</html>
`;

for (const [id, k] of Object.entries(kinds)) {
  mkdirSync(`demos/clinic/${id}`, { recursive: true });
  writeFileSync(`demos/clinic/${id}/index.html`, page(id, k));
}
