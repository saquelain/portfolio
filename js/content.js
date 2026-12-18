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
   *   title, category (any label; becomes a filter), year, summary,
   *   image  – screenshot in assets/work/ ("" = animated placeholder)
   *   url    – live link ("" to hide), repo – source link ("" to hide)
   *   tags   – tech used, result – one line about the outcome (optional)
   */
  projects: [
    {
      title: "SkillSnap Learning",
      category: "Website",
      year: "2026",
      summary: "Online learning platform for Class 6–10 students: school academics plus coding, with live classes. Built the public site and a full admin CRM with multi-role login, lead management and an LMS.",
      image: "",
      url: "https://www.skillsnaplearning.com",
      repo: "",
      tags: ["Next.js", "Framer Motion", "Tailwind", "Admin CRM"],
      result: "",
    },
    {
      title: "Ezeepay",
      category: "Website",
      year: "2026",
      summary: "Marketing site for a fintech serving the new digital Bharat: AEPS, money transfer and 60+ services, with smooth-scroll motion throughout. Also built its admin panel and backend.",
      image: "",
      url: "", // TODO: live link
      repo: "",
      tags: ["Next.js", "GSAP", "Lenis", "Node.js"],
      result: "",
    },
    {
      title: "Cashlo",
      category: "Website",
      year: "2026",
      summary: "India's UPI CashPoint network, where shops turn into cash points and earn every day. Built the full product: website, CMS, admin and backend.",
      image: "",
      url: "", // TODO: live link
      repo: "",
      tags: ["Next.js", "GSAP", "Framer Motion", "Lenis"],
      result: "",
    },
    {
      title: "ZOKI",
      category: "Website",
      year: "2026",
      summary: "Homepage for a financial rewards super app: pay, earn and grow with every transaction. Plus a separate FASTag recharge, balance check and vehicle info site.",
      image: "",
      url: "https://zoki.in",
      repo: "",
      tags: ["Next.js", "Tailwind v4", "SEO"],
      result: "",
    },
    {
      title: "Tactical FPS",
      category: "3D & Games",
      year: "2026",
      summary: "A 5v5 tactical shooter that runs in the browser, with original characters, real-time multiplayer and an authoritative game server.",
      image: "",
      url: "",
      repo: "",
      tags: ["Babylon.js", "React", "TypeScript", "Colyseus"],
      result: "",
    },
    {
      title: "MJ Digital Services",
      category: "Website",
      year: "2026",
      summary: "Company website for a tech services firm, with a CMS and admin so the team can update content themselves.",
      image: "",
      url: "", // TODO: live link
      repo: "",
      tags: ["Next.js", "GSAP", "CMS"],
      result: "",
    },
    {
      title: "Payment gateway dashboard",
      category: "Web app",
      year: "2026",
      summary: "Admin dashboard and backend API for a payment gateway.",
      image: "",
      url: "",
      repo: "",
      tags: ["TanStack Start", "TypeScript", "Drizzle", "PostgreSQL"],
      result: "",
    },
    {
      title: "MGM College, Kishanganj",
      category: "Website",
      year: "2026",
      summary: "College website with an admin panel for managing content, backed by a PHP API.",
      image: "",
      url: "", // TODO: live link
      repo: "",
      tags: ["Next.js", "PHP", "Admin panel"],
      result: "",
    },
    {
      title: "Animated wedding invitation",
      category: "3D & Games",
      year: "2026",
      summary: "A scroll-driven wedding invitation website with choreographed GSAP animations in place of a paper card.",
      image: "",
      url: "",
      repo: "",
      tags: ["Next.js", "GSAP", "ScrollTrigger"],
      result: "",
    },
    {
      title: "Brew & Co.",
      category: "Website",
      year: "2026",
      summary: "Brand website for a coffee shop: “Coffee like never before.”",
      image: "",
      url: "",
      repo: "",
      tags: ["Next.js", "Responsive"],
      result: "",
    },
  ],

  skills: ["Next.js", "React", "TypeScript", "Tailwind", "GSAP", "Framer Motion", "Three.js", "Babylon.js", "Node.js", "PHP", "PostgreSQL", "MySQL", "Docker", "AWS", "SEO"],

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
