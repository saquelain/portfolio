// Builds the three sample clinic pages. Run: npm run build:clinic
import { mkdirSync, writeFileSync } from "node:fs";

const site = "https://saquelain.github.io/portfolio/demos/clinic/";
const me = (kind) => `https://wa.me/916287007619?text=${encodeURIComponent(`Hi Saquelain, I saw the sample ${kind} website. I want one for my clinic.`)}`;
const week = { 0: [[10, 13]], 1: [[10, 14], [17, 21]], 2: [[10, 14], [17, 21]], 3: [[10, 14], [17, 21]], 4: [[10, 14], [17, 21]], 5: [[10, 14], [17, 21]], 6: [[10, 14], [17, 21]] };

const kinds = {
  dental: {
    kind: "dental clinic", name: "Chamak Dental", bg: "#a2cbd6", ink: "#0b2a35", go: "#0d5c80", title: "Tooth pain?<br>Come in today.",
    sub: "Family dentist in Indirapuram. Book in 30 seconds and we confirm on WhatsApp.", alt: "A white tooth with a blue ring around it",
    list: [["Check-up and advice", "X-ray if needed", "₹300"], ["Cleaning and polishing", "About 40 minutes", "₹800"], ["Filling", "Tooth-coloured", "₹1,000"], ["Root canal", "Usually 1 or 2 visits", "₹3,500"], ["Crown or cap", "Metal, ceramic or zirconia", "₹3,000"], ["Braces and aligners", "First consultation", "₹500"]],
    faq: [["Do I need an appointment?", "It saves you waiting. For severe pain, call and we will fit you in."], ["Will I know the cost first?", "Yes. You get the full cost before any treatment starts."], ["Do you treat children?", "Yes. Tell us the child's age when you book."]],
  },
  physio: {
    kind: "physiotherapy clinic", name: "Seedha Physio", gap: "14px", bg: "#e4c199", ink: "#33190c", go: "#b23a15", title: "Back pain?<br>Start here.",
    sub: "Physiotherapy in Indirapuram, at the clinic or at your home. Book in 30 seconds and we confirm on WhatsApp.", alt: "A model of a spine with orange discs",
    list: [["First assessment", "45 minutes, with a written plan", "₹500"], ["Back and neck pain", "Per session", "₹500"], ["Knee and shoulder pain", "Per session", "₹500"], ["After surgery or fracture", "Per session", "₹600"], ["Sports injury", "Per session", "₹600"], ["Home visit", "Within Indirapuram", "₹800"]],
    faq: [["How many sessions will I need?", "It depends on the problem. You get a plan and a number after the first assessment."], ["What should I bring?", "Loose clothes, plus any X-ray, MRI or prescription you have."], ["Do you visit at home?", "Yes. Choose Home visit when you book and share your address on WhatsApp."]],
  },
  skin: {
    kind: "skin clinic", name: "Nikhar Skin", bg: "#e3bab6", ink: "#3a1417", go: "#a83140", title: "Skin trouble?<br>Get a clear plan.",
    sub: "Skin and hair clinic in Indirapuram. Book in 30 seconds and we confirm on WhatsApp.", alt: "An open jar of white cream",
    list: [["Consultation", "Skin, hair or nails", "₹600"], ["Acne and marks", "Per visit", "₹800"], ["Hair fall", "Check-up and plan", "₹800"], ["Chemical peel", "Per session", "₹1,800"], ["Laser hair removal", "Per area, per session", "₹2,000"], ["Pigmentation", "Per visit", "₹1,000"]],
    faq: [["Will I know the cost first?", "Yes. You get the full cost before any treatment starts."], ["How soon will I see a change?", "It varies from person to person. The doctor will tell you what is realistic."], ["Should I stop my current creams?", "Bring them along. The doctor will tell you which ones to keep."]],
  },
};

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
<style>:root { --bg: ${k.bg}; --ink: ${k.ink}; --go: ${k.go}; --gap: ${k.gap || "-22px"}; }</style>
</head>
<body>
<p class="sample">Sample website, not a real clinic. <a href="${me(k.kind)}">Get one for your clinic</a></p>
<div class="hero">
  <header><b>${k.name}</b><nav aria-label="Main"><a href="#prices">Treatments</a><a href="#visit">Timings</a><a href="#book">Book</a></nav></header>
  <div class="intro">
    <div class="say">
      <p class="open" id="open" role="status"></p>
      <h1>${k.title}</h1>
      <p class="sub">${k.sub}</p>
      <p class="acts"><a class="btn" href="#book">Book a visit</a><button class="btn line" data-say="On your website, this button calls your clinic.">${call}Call</button></p>
    </div>
    <img src="../${id}.webp" width="1000" height="1000" alt="${k.alt}" />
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
      <fieldset><legend>Day</legend><div class="chips" id="days"></div></fieldset>
      <fieldset><legend>Time</legend><div class="chips" id="times"></div></fieldset>
      <button class="btn">${wa}Send on WhatsApp</button>
    </form>
    <div class="phone" aria-live="polite"><p class="cap">What the clinic receives</p><p class="msg" id="msg"></p></div>
  </section>
  <section id="visit" class="visit">
    <div><h2>Timings</h2><table id="hours"></table></div>
    <div><h2>Find us</h2><svg class="map" viewBox="0 0 480 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sample map with a pin"><path class="park" d="M300 0h180v88H318zM0 168h128l22 82H0z"/><path class="road" d="M-10 128L490 104M214 -10l66 270M-10 40l235 -14M262 190l228 -8"/><path class="lane" d="M92 34l22 88M384 108l18 76M150 124l22 136"/><path class="pin" d="M240 52c-20 0-35 15-35 34 0 25 35 52 35 52s35-27 35-52c0-19-15-34-35-34z"/><circle cx="240" cy="87" r="12" fill="#fff"/></svg><p class="lead">Your clinic address and a landmark, Indirapuram, Ghaziabad.</p><button class="btn line" data-say="On your website, this opens your clinic in Google Maps.">Get directions</button></div>
  </section>
  <section class="visit">
    <div><h2>Your doctor</h2><div class="slot"><svg width="104" height="104" viewBox="0 0 104 104" aria-hidden="true"><circle cx="52" cy="40" r="19"/><path d="M14 104c2-26 17-38 38-38s36 12 38 38z"/></svg><p><b>Dr. Your Name</b>Your photo, degree, registration number and years of experience go here.</p></div></div>
    <div><h2>What patients say</h2><div class="slot"><p><span class="stars" aria-hidden="true">★★★★★</span>Your best Google reviews go here, with a link so patients can read them all.</p></div></div>
  </section>
  <section><h2>Common questions</h2>${k.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
</main>
<footer><p>This is a sample. The name, prices and timings are made up.</p><a class="btn" href="${me(k.kind)}">${wa}Get one for your clinic</a><p>Made by <a href="../../../">Saquelain Mokhtar</a></p></footer>
<div class="bar"><button class="btn line" data-say="On your website, this button calls your clinic.">${call}Call</button><a class="btn" href="#book">Book a visit</a></div>
<p class="toast" id="toast" role="status"></p>
<script>window.hours = ${JSON.stringify(week)};</script>
<script src="../app.js"></script>
</body>
</html>
`;

for (const [id, k] of Object.entries(kinds)) {
  mkdirSync(`demos/clinic/${id}`, { recursive: true });
  writeFileSync(`demos/clinic/${id}/index.html`, page(id, k));
}
