/*
 * ─────────────────────────────────────────────────────────────
 *  EDIT THIS FILE to update the site. Nothing else needs to change.
 *  Anything marked TODO is a placeholder waiting for your details.
 * ─────────────────────────────────────────────────────────────
 */
window.SITE = {
  name: "Saquelain", // TODO: your full name
  role: "Web Developer",
  tagline: "I build new websites, improve existing ones, and fix the ones that are broken.",
  location: "Remote · Worldwide", // TODO
  availability: "Taking new projects", // shown as a green status pill; set to "" to hide

  contact: {
    email: "you@example.com", // TODO: the address clients should write to
    whatsapp: "", // TODO optional, digits only with country code, e.g. "919876543210"
    github: "https://github.com/saquelain",
    linkedin: "", // TODO optional
  },

  services: [
    {
      title: "New websites",
      body: "Business sites, landing pages, portfolios and online stores. Built to load fast, work on phones and be easy for you to update.",
      points: ["Responsive design", "SEO basics set up", "Hosting and domain setup"],
    },
    {
      title: "Changes to your site",
      body: "New pages, a redesign, new features, or moving to a better platform, without breaking what already works.",
      points: ["Redesigns and refreshes", "New features and integrations", "Speed improvements"],
    },
    {
      title: "Bug fixes",
      body: "Broken layout, a form that doesn't send, a slow or hacked site, or errors after an update. I find the cause and fix it.",
      points: ["Layout and mobile issues", "Errors and broken forms", "Fixes often done the same day"],
    },
  ],

  /*
   * Your work. Copy a block to add a project. Fields:
   *   title, category ("Build" | "Redesign" | "Fix"), summary,
   *   image  – put a screenshot in assets/work/ and reference it here ("" = gradient placeholder)
   *   url    – live link ("" to hide), repo – source link ("" to hide)
   *   tags   – tech used, result – one line about the outcome (optional)
   */
  projects: [
    {
      title: "Sample project: replace me",
      category: "Build",
      summary: "One or two sentences about what the client needed and what you built.",
      image: "",
      url: "",
      repo: "",
      tags: ["HTML", "CSS", "JavaScript"],
      result: "e.g. Launched in 2 weeks; enquiries up 40%",
    },
    {
      title: "Sample redesign: replace me",
      category: "Redesign",
      summary: "What the old site looked like, what you changed, and why.",
      image: "",
      url: "",
      repo: "",
      tags: ["WordPress", "Responsive"],
      result: "",
    },
    {
      title: "Sample fix: replace me",
      category: "Fix",
      summary: "What was broken, how you found the cause and how you fixed it.",
      image: "",
      url: "",
      repo: "",
      tags: ["Debugging", "Performance"],
      result: "e.g. Page load from 6s to 1.2s",
    },
  ],

  skills: ["HTML", "CSS", "JavaScript", "React", "WordPress", "Responsive design", "SEO basics", "Hosting & deployment"], // TODO

  process: [
    { step: "Tell me what you need", body: "Send a message with your site link or idea. I reply within a day." },
    { step: "Get a clear quote", body: "A fixed price and timeline before any work starts. No surprises." },
    { step: "I build or fix it", body: "You see progress as I go and can ask for changes." },
    { step: "Launch and support", body: "I put it live and stay around to help after launch." },
  ],

  // Add real quotes from clients here. Leave the list empty to hide the section.
  testimonials: [],
};
