/*
 * ─────────────────────────────────────────────────────────────
 *  EDIT THIS FILE to update the site. Nothing else needs to change.
 *  Anything marked TODO is a placeholder waiting for your details.
 * ─────────────────────────────────────────────────────────────
 */
window.SITE = {
  name: "Saquelain", // TODO: your full name
  role: "Web Developer",
  // Hero headline: one entry per line. Wrap a word in *stars* to outline it.
  heroLines: ["I build,", "fix & *reshape*", "the web."],
  intro: "New websites, changes to existing ones, and fixes for the ones that are broken. Fast, at a fixed price, built to make people stop scrolling.",
  location: "Remote · Worldwide", // TODO
  timezone: "Asia/Kolkata", // TODO: IANA zone, used for the live local clock
  availability: "Available for new projects", // set to "" to hide

  contact: {
    email: "you@example.com", // TODO: the address clients should write to
    whatsapp: "", // TODO optional, digits only with country code, e.g. "919876543210"
    github: "https://github.com/saquelain",
    linkedin: "", // TODO optional
  },

  /*
   * 3D MODEL (optional). Put your .glb in assets/models/ and set src.
   * The hero will build it out of particles, then fade in the real animated model.
   *   animations – extra .glb files whose animation clips should be added (same skeleton)
   *   clip       – name of the clip to play first ("" = first clip)
   *   scale / rotationY (radians) / offsetY – fine-tune placement
   */
  model: {
    src: "", // e.g. "assets/models/me.glb"
    animations: [], // e.g. ["assets/models/wave.glb", "assets/models/idle.glb"]
    clip: "",
    scale: 1,
    rotationY: 0,
    offsetY: 0,
  },

  theme: {
    particles: ["#6d4aff", "#22d3ee", "#d4ff3a"], // low, high, sparkle colours
  },

  services: [
    {
      title: "Build",
      lead: "New websites from scratch",
      body: "Business sites, landing pages, portfolios and online stores. Built to load fast, work on phones and be easy for you to update.",
      points: ["Responsive design", "SEO basics", "Hosting & domain setup"],
    },
    {
      title: "Modify",
      lead: "Changes to the site you have",
      body: "New pages, a redesign, new features, or moving to a better platform, without breaking what already works.",
      points: ["Redesigns", "New features & integrations", "Speed improvements"],
    },
    {
      title: "Fix",
      lead: "Bugs, errors and broken layouts",
      body: "A form that doesn't send, a layout that breaks on mobile, a slow or hacked site, errors after an update. I find the cause and fix it.",
      points: ["Mobile & layout issues", "Errors & broken forms", "Often fixed the same day"],
    },
  ],

  /*
   * Your work. Copy a block to add a project. Fields:
   *   title, category ("Build" | "Redesign" | "Fix"), year, summary,
   *   image  – screenshot in assets/work/ ("" = animated placeholder)
   *   url    – live link ("" to hide), repo – source link ("" to hide)
   *   tags   – tech used, result – one line about the outcome (optional)
   */
  projects: [
    {
      title: "Sample project",
      category: "Build",
      year: "2026",
      summary: "One or two sentences about what the client needed and what you built.",
      image: "",
      url: "",
      repo: "",
      tags: ["HTML", "CSS", "JavaScript"],
      result: "Launched in 2 weeks",
    },
    {
      title: "Sample redesign",
      category: "Redesign",
      year: "2026",
      summary: "What the old site looked like, what you changed, and why.",
      image: "",
      url: "",
      repo: "",
      tags: ["WordPress", "Responsive"],
      result: "",
    },
    {
      title: "Sample fix",
      category: "Fix",
      year: "2026",
      summary: "What was broken, how you found the cause and how you fixed it.",
      image: "",
      url: "",
      repo: "",
      tags: ["Debugging", "Performance"],
      result: "Load time 6s → 1.2s",
    },
    {
      title: "Sample store",
      category: "Build",
      year: "2025",
      summary: "An online store with payments, product pages and an admin the owner can use.",
      image: "",
      url: "",
      repo: "",
      tags: ["Shopify", "Liquid"],
      result: "",
    },
  ],

  skills: ["HTML", "CSS", "JavaScript", "React", "Next.js", "Three.js", "WordPress", "Shopify", "Responsive design", "SEO", "Performance", "Hosting"], // TODO

  process: [
    { step: "Tell me what you need", body: "Send your site link or idea. I reply within a day." },
    { step: "Get a fixed quote", body: "A clear price and timeline before any work starts." },
    { step: "I build or fix it", body: "You see progress as I go and can ask for changes." },
    { step: "Launch & support", body: "I put it live and stay around to help after launch." },
  ],

  // Real quotes from clients. Leave empty to hide the section.
  testimonials: [],

  codeGlyph: "</>", // the shape the particles form in the services section
};
