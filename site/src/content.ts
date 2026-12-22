/**
 * Every word on the page. Edit this file to update the site.
 * Facts come from saquelain.github.io/portfolio.
 */

export const me = {
  name: 'Saquelain Mokhtar',
  role: 'Software Developer',
  availability: 'Available for new projects', // '' hides it
  timezone: 'Asia/Kolkata',
  email: 'saquelain1502@gmail.com',
  whatsapp: 'https://wa.me/916287007619',
  github: 'https://github.com/saquelain',
  linkedin: 'https://www.linkedin.com/in/saquelain-mokhtar-5354751ba/',
};

export const nav = [
  {label: 'Services', href: '#services'},
  {label: 'Work', href: '#work'},
  {label: 'Experience', href: '#experience'},
];

export const hero = {
  intro: 'New websites, changes to existing ones, and fixes for the ones that are broken. Fast, at a fixed price.',
  /** The site that repairs itself in the hero. */
  site: {name: 'Homy', what: 'a real-estate landing page I built', url: 'https://homy-website-theta.vercel.app'},
};

export type Need = 'A new website' | 'Changes to my website' | 'A fix for my website' | 'Something else';

export const services: {glyph: 'build' | 'modify' | 'fix'; title: string; lead: string; body: string; points: string[]; cta: string; need: Need}[] = [
  {
    glyph: 'build',
    title: 'Build',
    lead: 'New websites from scratch',
    body: 'Business sites, landing pages, portfolios and online stores. Built to load fast, work on phones and be easy for you to update.',
    points: ['Responsive design', 'SEO basics', 'Hosting and domain setup'],
    cta: 'Ask for a new site',
    need: 'A new website',
  },
  {
    glyph: 'fix',
    title: 'Fix',
    lead: 'Bugs, errors and broken layouts',
    body: 'A form that doesn’t send, a layout that breaks on mobile, a slow or hacked site, errors after an update. I find the cause and fix it.',
    points: ['Mobile and layout issues', 'Errors and broken forms', 'Often fixed the same day'],
    cta: 'Ask for a fix',
    need: 'A fix for my website',
  },
  {
    glyph: 'modify',
    title: 'Reshape',
    lead: 'Changes to the site you have',
    body: 'New pages, a redesign, new features, or moving to a better platform, without breaking what already works.',
    points: ['Redesigns', 'New features and integrations', 'Speed improvements'],
    cta: 'Ask for changes',
    need: 'Changes to my website',
  },
];

export type Project = {title: string; kind: string; body: string; tags?: string; image: string; url?: string; repo?: string};

/** The six in the sideways reel. Images: 1600×1100 in public/work/. */
export const featured: Project[] = [
  {title: 'SkillSnap Learning', kind: 'Website and CRM', body: 'Learning platform for Class 6–10 with live classes. I built the public site and the admin CRM behind it.', tags: 'Next.js, Framer Motion, Tailwind', image: 'work/skillsnap.webp', url: 'https://skillsnap-rosy.vercel.app'},
  {title: 'Ezeepay', kind: 'Fintech website', body: 'AEPS, money transfer and 60+ services. I built the marketing site, its admin panel and the backend.', tags: 'Next.js, GSAP, Lenis, Node.js', image: 'work/ezeepay.webp', url: 'https://ezeepay.app'},
  {title: 'Cashlo', kind: 'Fintech product', body: 'A UPI CashPoint network that turns shops into cash points. I built the website, CMS, admin and backend.', tags: 'Next.js, GSAP, Framer Motion', image: 'work/cashlo.webp', url: 'https://cashlo.app'},
  {title: 'RideComm', kind: 'Android app', body: 'A group intercom for bike riders: join with a 6-letter code and talk through your helmet headset.', tags: 'Kotlin, Jetpack Compose, LiveKit, WebRTC', image: 'work/ridecomm.webp', repo: 'https://github.com/saquelain/intercomm-app'},
  {title: 'CoWatch', kind: 'Browser extension', body: 'Watch Netflix together from two laptops, in sync, with a video call beside the movie.', tags: 'Manifest V3, WebRTC, PeerJS', image: 'work/cowatch-extension.webp', repo: 'https://github.com/saquelain/cowatch/tree/claude/serene-galileo-n73mpo/chrome-extension'},
  {title: 'MJ Digital CRM', kind: 'Web app', body: 'The CRM a fintech support team works in every day: tickets, WhatsApp inbox, call logs and SLA timers.', tags: 'WhatsApp API, telephony, SLA tracking', image: 'work/mj-crm.webp'},
];

/** The grid under the reel. Images: 800px wide in public/work/small/. */
export const more: Project[] = [
  {title: 'SaveJar', kind: 'Android app', body: 'One savings jar per goal, paid into your own account through UPI.', image: 'work/small/savejar.webp', repo: 'https://github.com/saquelain/savejar'},
  {title: 'CuteKind', kind: 'Android widget', body: 'Draw on your phone and it appears on your partner’s. End-to-end encrypted.', image: 'work/small/cutekind.webp', repo: 'https://github.com/saquelain/cutekind'},
  {title: 'MJ Gateway', kind: 'Web app', body: 'Sells verification APIs to businesses, billed per call from a prepaid wallet.', image: 'work/small/payment-gateway.webp'},
  {title: 'MJ Digital Services', kind: 'Website', body: 'Company site with a CMS the team updates themselves.', image: 'work/small/mjdigital.webp', url: 'https://www.mjdigitalservices.com'},
  {title: 'MGM College, Kishanganj', kind: 'Website', body: 'College site with an admin panel and a PHP API.', image: 'work/small/mgm.webp', url: 'https://mgmmckishanganj.in'},
  {title: 'Homy', kind: 'Landing page', body: 'Real-estate page with scroll-driven reveals.', image: 'work/small/homy.webp', url: 'https://homy-website-theta.vercel.app'},
  {title: 'Spartan', kind: 'Landing page', body: 'Concept page for an AI agency.', image: 'work/small/spartan.webp', url: 'https://spartan-ai-agency.vercel.app'},
];

export const next = {title: 'Tactical FPS', body: 'A 5v5 tactical shooter that runs in the browser, with real-time multiplayer.', tags: 'Babylon.js, React, TypeScript, Colyseus'};

/** Oldest first. `start` is [year, month]; each job runs until the next begins. */
export const jobs: {company: string; short: string; role: string; period: string; place?: string; start: [number, number]; points: string[]}[] = [
  {company: 'nVipani Technology Solutions', short: 'nVipani', role: 'SDE Intern', period: 'Apr 2022 – Nov 2022', place: 'Remote', start: [2022, 4], points: ['Worked on Shopconnect, an e-commerce platform for brands: made the cart API 80% faster and added email-based login.']},
  {company: 'ITJOBXS', short: 'ITJOBXS', role: 'Software Developer', period: 'Jan 2023 – Mar 2024', place: 'Remote', start: [2023, 1], points: ['Built and sped up responsive pages for itjobxs.com, added user verification, and cut fake bots and spam posts with detection rules and reCAPTCHA.']},
  {
    company: 'Wishfin', short: 'Wishfin', role: 'Software Developer', period: 'May 2024 – Dec 2025', place: 'Noida, India', start: [2024, 5],
    points: [
      'Built a lead management system handling 10,000+ leads a day across 1,000+ agents, with WhatsApp/SMS and real-time call tracking.',
      'Rewrote the lead-allocation SQL to run 99.8× faster, and added feature flags for zero-downtime releases.',
      'Built the personal loan journey for Tata Capital and an MIS upload system for Finwizz.',
    ],
  },
  {company: 'SkillSnap Learning', short: 'SkillSnap', role: 'Full-Stack Developer', period: 'Dec 2025 – May 2026', start: [2025, 12], points: ['Built the public website and a full admin CRM with multi-role login, lead management and an LMS for live classes.']},
  {
    company: 'MJ Digital Services', short: 'MJ Digital', role: 'Full-Stack Developer', period: 'Jun 2026 – Present', start: [2026, 6],
    points: [
      'Built the websites, admin panels, CMS and backends for the group’s fintech products, Ezeepay and Cashlo.',
      'Built the company’s support CRM: tickets across three products, a WhatsApp inbox, email review and call logs.',
    ],
  },
];

export const facts = [
  {value: 'AIR 296', label: 'Google Hash Code 2022'},
  {value: '1414', label: 'Peak Codeforces rating (Specialist)'},
  {value: '700+', label: 'Algorithm problems solved'},
  {value: 'B.Tech', label: 'Computer Science, IIIT Kalyani, 2018 – 2022'},
];

export const skills = [
  {group: 'Front end', list: 'Next.js, React, TypeScript, Tailwind, GSAP, Framer Motion, Three.js, Babylon.js'},
  {group: 'Back end', list: 'Node.js, Express, Python, FastAPI, PHP, Socket.io, WebRTC'},
  {group: 'Data and hosting', list: 'PostgreSQL, MySQL, MongoDB, Docker, AWS'},
  {group: 'Android', list: 'Kotlin, Jetpack Compose'},
];

export const steps = [
  {title: 'Tell me what you need', body: 'Send your site link or idea. I reply within a day.'},
  {title: 'Get a fixed quote', body: 'A clear price and timeline before any work starts.'},
  {title: 'I build or fix it', body: 'You see progress as I go and can ask for changes.'},
  {title: 'Launch and support', body: 'I put it live and stay around to help after launch.'},
];
