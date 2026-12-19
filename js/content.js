/*
 * ─────────────────────────────────────────────────────────────
 *  EDIT THIS FILE to update the site. Nothing else needs to change.
 *  Anything marked TODO is a placeholder waiting for your details.
 * ─────────────────────────────────────────────────────────────
 */
window.SITE = {
  name: "Saquelain Mokhtar",
  role: "Web Developer",
  // Hero headline: one entry per line. Wrap a word in *stars* to outline it.
  heroLines: ["I build,", "fix & *reshape*", "the web."],
  intro: "New websites, changes to existing ones, and fixes for the ones that are broken. Fast, at a fixed price, built to make people stop scrolling.",
  location: "Remote · Worldwide",
  timezone: "Asia/Kolkata", // IANA zone, used for the live local clock
  availability: "Available for new projects", // set to "" to hide

  contact: {
    email: "saquelain1502@gmail.com",
    whatsapp: "916287007619", // digits only, with country code
    github: "https://github.com/saquelain",
    linkedin: "https://www.linkedin.com/in/saquelain-mokhtar-5354751ba/",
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
   *   video  – optional short clip in assets/work/ (mp4/webm, muted, ~10 s, under 4 MB);
   *            plays silently on a loop, with image as its poster frame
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
      url: "https://ezeepay.app",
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
      url: "https://cashlo.app",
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
      title: "RideComm",
      category: "Mobile app",
      year: "2026",
      summary: "Group intercom for bike riders: join a ride with a 6-letter code and talk through your helmet headset over mobile data. Wind-noise filter, shared music, quick votes, a live group map and SOS alerts.",
      image: "assets/work/ridecomm.webp",
      url: "",
      repo: "https://github.com/saquelain/intercomm-app",
      tags: ["Kotlin", "Jetpack Compose", "LiveKit", "WebRTC"],
      result: "",
    },
    {
      title: "CoWatch",
      category: "Browser extension",
      year: "2026",
      summary: "A Chrome and Brave extension for watching Netflix together from two laptops. Each laptop plays its own copy, CoWatch keeps play, pause and seek in sync, and a peer-to-peer video call sits beside the movie as a sidebar, a floating window or a camera strip.",
      image: "assets/work/cowatch-extension.webp",
      url: "",
      repo: "https://github.com/saquelain/cowatch/tree/claude/serene-galileo-n73mpo/chrome-extension",
      tags: ["Chrome extension", "Manifest V3", "WebRTC", "PeerJS"],
      result: "",
    },
    {
      title: "SaveJar",
      category: "Mobile app",
      year: "2026",
      summary: "Save towards the things you want, one jar per goal. Pick any schedule, get reminders when a payment is due, and move the money into your own savings account through UPI.",
      image: "assets/work/savejar.webp",
      url: "",
      repo: "https://github.com/saquelain/savejar",
      tags: ["Kotlin", "Jetpack Compose", "UPI", "Material 3"],
      result: "",
    },
    {
      title: "CuteKind",
      category: "Mobile app",
      year: "2026",
      summary: "A home-screen widget for long-distance couples: one draws, and the drawing appears on the other's phone within seconds, next to a daily question. End-to-end encrypted, no account needed.",
      image: "assets/work/cutekind.webp",
      url: "",
      repo: "https://github.com/saquelain/cutekind",
      tags: ["Kotlin", "Jetpack Compose", "Widgets", "AES-256"],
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
      url: "https://www.mjdigitalservices.com",
      repo: "",
      tags: ["Next.js", "GSAP", "CMS"],
      result: "",
    },
    {
      title: "MJ Digital CRM",
      category: "Web app",
      year: "2026",
      summary: "Support CRM used daily by a fintech support team: tickets across three products on a drag-and-drop board, a WhatsApp inbox, an email review queue, call logs with telephony, SLA timers, insights, an audit log, and badges and a hall of fame to keep agents motivated.",
      image: "assets/work/mj-crm.webp",
      url: "",
      repo: "",
      tags: ["CRM", "WhatsApp API", "Telephony", "SLA tracking"],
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
      url: "https://mgmmckishanganj.in",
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
      title: "Homy",
      category: "Website",
      year: "2026",
      summary: "Real-estate landing page with a full-bleed hero, property showcases and scroll-driven reveals.",
      image: "assets/work/homy.webp",
      url: "https://homy-website-theta.vercel.app",
      repo: "",
      tags: ["Next.js", "Scroll animation", "Responsive"],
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

  /*
   * EXPERIENCE, newest first. Fields: company, role, period, place, url (optional), points.
   * Leave period or role "" to hide it.
   */
  experience: [
    {
      company: "Ezeepay · MJ Digital Services",
      role: "", // TODO: job title
      period: "", // TODO: e.g. "Mar 2026 – Present"
      place: "",
      points: [
        "Built the Ezeepay and Cashlo websites with their admin panels, CMS and backends.",
        "Built the company's support CRM: tickets across three products, a WhatsApp inbox, email review, call logs with telephony, SLA timers and an audit log.",
      ],
    },
    {
      company: "SkillSnap Learning",
      role: "", // TODO: job title
      period: "", // TODO: e.g. "Jan 2026 – Mar 2026"
      place: "",
      points: [
        "Built the public website and a full admin CRM with multi-role login, lead management and an LMS for live classes.",
      ],
    },
    {
      company: "Wishfin",
      role: "Software Developer",
      period: "", // TODO: "May 2024 – <month you left>"
      place: "Noida, India",
      points: [
        "Built a lead management system with WhatsApp/SMS and real-time call tracking, handling 10,000+ leads a day across 1,000+ agents.",
        "Rewrote the lead-allocation SQL to run 99.8× faster, and added feature flags for zero-downtime releases.",
        "Built the personal loan journey for Tata Capital and an MIS upload system for Finwizz (React + FastAPI).",
      ],
    },
    {
      company: "ITJOBXS",
      role: "Software Developer",
      period: "Jan 2023 – Mar 2024",
      place: "Remote",
      points: [
        "Built and sped up responsive pages for itjobxs.com, added user verification, and cut fake bots and spam posts with detection rules and reCAPTCHA.",
      ],
    },
    {
      company: "nVipani Technology Solutions",
      role: "SDE Intern",
      period: "Apr 2022 – Nov 2022",
      place: "Remote",
      points: [
        "Worked on Shopconnect, an e-commerce platform for brands: made the cart API 80% faster and added email-based login.",
      ],
    },
  ],

  // Shown beside the experience list. Leave empty to hide.
  achievements: [
    { value: "AIR 296", label: "Google Hash Code 2022" },
    { value: "1414", label: "Peak Codeforces rating (Specialist)" },
    { value: "700+", label: "Algorithm problems solved" },
  ],
  education: { degree: "B.Tech, Computer Science", school: "IIIT Kalyani", period: "2018 – 2022" },

  skills: ["Next.js", "React", "TypeScript", "Node.js", "Express", "Python", "FastAPI", "Tailwind", "GSAP", "Framer Motion", "Three.js", "Babylon.js", "Kotlin", "Jetpack Compose", "WebRTC", "Socket.io", "PostgreSQL", "MySQL", "MongoDB", "PHP", "Docker", "AWS", "SEO"],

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
