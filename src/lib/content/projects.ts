export interface ProjectVersion {
  label: string;
  title: string;
  description: string;
  liveUrl?: string;
  host?: string;
  status: string;
}

export type ProjectStatus = "COMPLETE" | "PROTOTYPE" | "ACTIVE_DEV" | "IN_DEVELOPMENT" | "ARCHIVED" | "PAUSED_PROTOTYPE";
export type RepoVisibility = "public" | "private" | "unavailable";
export type ProjectCategory = "featured" | "client" | "freelance" | "learning" | "fun" | "lab" | "fork";

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface ProjectRecording {
  sources: readonly { src: string; type: "video/webm" | "video/mp4" }[];
  poster?: ProjectImage;
  captions?: readonly { src: string; lang: string; label: string }[];
  loop?: boolean;
}

export type ProjectMediaPosition = "center" | "top" | "right" | "bottom" | "left" |
  "top left" | "top right" | "bottom left" | "bottom right";

interface ProjectMediaLayer {
  fit?: "contain" | "cover";
  position?: ProjectMediaPosition;
}

export interface ProjectMediaFit {
  poster?: ProjectMediaLayer;
  video?: ProjectMediaLayer;
  /** Frame width divided by height. */
  aspectRatio?: number;
  /** Solid color or CSS gradient behind the poster. */
  background?: string;
  /** Matte for a recording with a different aspect ratio from its poster. */
  videoBackground?: string;
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  stack: string[];
  type: string;
  status: ProjectStatus;
  role: string;
  year: string;
  image?: ProjectImage;
  previewVideo?: ProjectRecording;
  mediaFit?: ProjectMediaFit;
  galleryMedia?: readonly ProjectImage[];
  caseStudy?: {
    objective?: string;
    approach?: string;
    challenges?: readonly { challenge: string; solution: string }[];
  };
  coverImage?: ProjectImage;
  ogImage?: string;
  githubUrl?: string;
  liveUrl?: string;
  repoVisibility?: RepoVisibility;
  githubOwner?: string;
  githubRepo?: string;
  useGithubMetadata?: boolean;
  preferGithubDescription?: boolean;
  category?: ProjectCategory;
  isFeatured?: boolean;
  showOnHome?: boolean;
  highlights: string[];
  currentVersion?: string;
  versions?: ProjectVersion[];
}

export function getHomepageProjects(limit = 6): Project[] {
  return [...projects]
    .filter((project) => project.showOnHome !== false)
    .sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)))
    .slice(0, limit);
}

export const projects: Project[] = [
  {
    slug: "prowlerpos",
    title: "ProwlerPOS",
    mediaFit: {
      aspectRatio: 1600 / 1200,
      poster: { fit: "contain" },
      background: "radial-gradient(ellipse at top left, #5b4bff, #1b1240 65%)",
    },
    coverImage: {
      src: "/projects/prowlerpos/preview.webp",
      alt: "The ProwlerPOS interface showing a restaurant point-of-sale checkout screen with menu items, order summary, and payment options.",
    },
    description: "A restaurant POS interface connecting sales, waiter ordering, kitchen operations, and business reporting through a unified workflow.",
    longDescription: "ProwlerPOS is a restaurant operations platform concept designed to connect front-of-house sales, tableside ordering, kitchen workflows, and back-office reporting in one system. The interface brings together a fast POS checkout experience, waiter ordering from phones or tablets, real-time kitchen tickets, payment handling, customer history, discounts, inventory alerts, staff performance metrics, and sales reporting. The project focuses on reducing the friction between taking an order and getting it prepared by keeping the POS, waiter workflow, and kitchen display synchronized.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "motion.dev", "GitHub", "Git"],
    type: "Restaurant POS Platform",
    status: "PROTOTYPE",
    role: "Frontend Developer",
    year: "2026",
    category: "lab",
    isFeatured: false,
    showOnHome: false,
    repoVisibility: "public",
    liveUrl: "https://prowler-pos.vercel.app/",
    highlights: [
      "Designed a unified POS experience connecting front-of-house, waiter, kitchen, and reporting workflows.",
      "Structured the waiter-to-POS-to-kitchen workflow around real-time order synchronization.",
      "Designed high-speed checkout flows supporting items, categories, discounts, taxes, customer history, and split payments.",
      "Designed a kitchen display workflow with New, Preparing, and Ready order states for operational clarity.",
      "Presented sales tracking, inventory alerts, staff performance, and end-of-day reporting in a centralized dashboard.",
      "Built the product experience around modular POS, Waiter App, Kitchen Display System, and reporting workflows.",
    ],
  },
  {
    slug: "email-template",
    title: "Email Template",
    mediaFit: {
      aspectRatio: 1600 / 1200,
      poster: { fit: "contain" },
      background: "radial-gradient(ellipse at bottom left, #2d3032 0%, #1b1d1e 55%, #404244 85%)",
    },
    coverImage: {
      src: "/projects/email-template/preview.webp",
      alt: "Mockup of the Email Template site"
    },
    description: "A simple email template showcase with three fictional transactional email designs, built as a static, dependency-free project for demonstration purposes.",
    longDescription: "A static, dependency-free showcase of three fictional transactional emails. The original workspace contained only an empty HTML scaffold; no portfolio, framework, build pipeline, or design system existed. Open index.html directly or serve this directory with any static HTTP server.",
    stack: ["HTML5", "CSS3", "JavaScript", "Git", "Github"],
    type: "Utility Tool",
    status: "COMPLETE",
    role: "Frontend Developer",
    year: "2026",
    category: "lab",
    isFeatured: false,
    showOnHome: false,
    githubUrl: "https://github.com/byteprowler/email-templates",
    liveUrl: "https://byteprowler.github.io/email-templates/",
    repoVisibility: "public",
    highlights: [
      "Built a collection of three fictional transactional email studies for onboarding, session reminders, and account verification.",
      "Implemented hash-based routing for the collection and direct template links without server rewrite rules.",
      "Added isolated desktop and mobile email previews with responsive widths of up to 640px and 375px.",
      "Created reusable email framing and data-driven template rendering with escaped dynamic content.",
      "Kept the showcase dependency-free and static, with no build step, environment variables, or backend.",
    ],
  },
  {
    slug: "ignis",
    mediaFit: {
      aspectRatio: 1600 / 1200,
      poster: { fit: "contain" },
      background: "linear-gradient(135deg, #f6373d, #ee0878 65%)",
      videoBackground: "#090b0c",
    },
    title: "IGNIS",
    coverImage: {
      src: "/projects/ignis/poster.webp",
      alt: "The IGNIS showcase with a red 3D fire extinguisher",
    },
    description:
      "An interactive 3D fire protection equipment showcase featuring a procedural WebGL extinguisher, scroll-driven anatomy inspection, and supplier inquiry workflow.",
    longDescription:
      "IGNIS is an industrial product showcase concept built for fire safety equipment suppliers. Centered on a sticky full-bleed WebGL stage, it pairs a procedurally modeled 3D fire extinguisher—complete with physically based materials, canvas-generated gauge and cylinder textures, exploded-view separation, and 3D-projected hardware hotspots—with scroll-choreographed anatomy chapters. The experience also includes a GSAP horizontal equipment gallery with animated category filtering, lifecycle service breakdowns, a bespoke industrial UI interaction system, and a quote composer that dispatches pre-filled email and WhatsApp inquiries.",
    stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Three.js", "React Three Fiber", "GSAP", "GitHub", "Git"],
    type: "3D Industrial Product Showcase",
    status: "PROTOTYPE",
    role: "Creative Frontend & WebGL Developer",
    year: "2026",
    category: "lab",
    isFeatured: true,
    showOnHome: true,
    repoVisibility: "public",
    previewVideo: {
      sources: [
        { src: "/projects/ignis/preview.webm", type: "video/webm" },
      ],
      loop: true,
    },
    githubUrl: "https://github.com/byteprowler/ignis",
    liveUrl: "https://ignis.byteprowler.workers.dev/",
    highlights: [
      "Built a procedural 3D fire extinguisher in Three.js and React Three Fiber with PBR materials, studio lighting, exploded-view kinematics, and a static WebGL fallback.",
      "Synchronized scroll-driven anatomy chapters via GSAP ScrollTrigger with camera presets and 3D-projected component hotspots.",
      "Engineered a desktop horizontal-scroll equipment gallery with a ResizeObserver-measured sliding segmented filter and accessible keyboard navigation.",
      "Created a custom industrial interaction system featuring a state-aware pointer cursor, directional-fill AnimatedButton, WAI-ARIA IndustrialSelect, and validated IndustrialInput controls.",
      "Implemented a centralized Quote & Specification Composer that builds real mailto, WhatsApp, and click-to-call supplier inquiries.",
      "Added prefers-reduced-motion support, touch-device fallbacks, and a GitHub Actions CI workflow for TypeScript validation and production builds.",
    ],
  },
  {
    slug: "prowlx",
    title: "ProwlX",
    mediaFit: {
      aspectRatio: 1600 / 1200,
      background: "linear-gradient(155deg, #302c62, #22223e 65%)",
    },
    coverImage: {
      src: "/projects/prowlx/poster.webp",
      alt: "ProwlX exchange homepage on a laptop and phone, with floating cryptocurrency coins.",
    },
    description:
      "An interactive 3D WebGL cryptocurrency and digital gift card exchange interface combining spatial asset exploration, live market charts, and personal WhatsApp trade confirmation.",
    longDescription:
      "ProwlX is an immersive digital asset exchange platform built around a persistent full-viewport Three.js environment where custom PBR cryptocurrency coins and flippable 3D gift cards choreograph smoothly across scroll sections and routes. The experience pairs a bidirectional scene director, kinetic typography, and a context-aware desktop cursor with an interactive crypto trade configurator, a multi-region digital gift card storefront, a live CoinGecko-powered market overview with historical comparison charts, and a bespoke accessible UI component system—routing every trade or card request into a structured WhatsApp confirmation workflow without accounts or custodial wallets.",
    stack: ["React", "TypeScript", "Vite", "Three.js", "React Three Fiber", "Tailwind CSS", "motion.dev", "GSAP", "Lenis", "CoinGecko API", "WhatsApp API", "GitHub", "Git"],
    type: "3D WebGL Crypto & Gift Card Platform",
    status: "PROTOTYPE",
    role: "Frontend Developer",
    year: "2026",
    category: "lab",
    isFeatured: true,
    showOnHome: false,
    repoVisibility: "public",
    liveUrl: "https://prowlx.vercel.app/",
    highlights: [
      "Built a persistent full-viewport Three.js and React Three Fiber 3D environment featuring custom PBR cryptocurrency coins and reversible procedural gift card meshes.",
      "Engineered a bidirectional scroll and cross-route Scene Director synchronizing camera framing, lighting, and asset transitions across Home, Exchange, Gift Cards, and Markets.",
      "Created interactive cryptocurrency buy/sell and digital gift card workflows with network compatibility filtering, denomination/region selection, and WhatsApp quote generation.",
      "Implemented a live CoinGecko-backed Market Overview with spot tickers, multi-timeframe historical price charts, asset comparison mode, and a filterable market table.",
      "Built a comprehensive bespoke UI component library (portal Select dropdowns, searchable comboboxes, modals, mobile bottom sheets, custom textareas, and toasts) with zero browser-default form controls.",
      "Integrated kinetic typography, a fine-pointer context-aware custom cursor, reduced-motion support, and dev-only inspection gating for a clean customer-facing experience.",
    ],
  },
  {
  slug: "the-maybe-files",
  title: "THE MAYBE FILES",
  description:
    "An immersive fictional conspiracy investigation experience featuring cinematic scroll choreography, interconnected narrative systems, interactive evidence, and a classified subject registry.",
  longDescription:
    "The Maybe Files (TMF) is an experimental narrative-driven web experience presented through the fictional institutional identity of T-BUE — The Bureau of Unverified Events. Blending occult intelligence archives, analog horror, conspiracy parody, and investigative gameplay, the experience invites visitors to examine classified dossiers, inspect evidence, solve puzzles, and explore interconnected fictional records. Built around a modular canonical narrative architecture, TMF features a cinematic GSAP-driven homepage, an interactive eight-case archive, a playable investigation, and a searchable subject registry with individual dossiers and visibility-aware narrative relationships. Its bespoke Bureau design system combines archival typography, tarnished-gold accents, atmospheric textures, custom interface controls, and restrained cinematic motion. A centralized interaction governance system coordinates scroll isolation, overlay ownership, focus management, and responsive navigation across desktop, tablet, and mobile experiences.",
  stack: [
    "React",
    "Vite",
    "TypeScript",
    "React Router",
    "GSAP",
    "ScrollTrigger",
    "Motion",
    "Lenis",
    "CSS",
    "SVG",
    "Lucide",
    "GitHub",
    "Git",
  ],
  type: "Immersive Narrative & Investigative Web Experience",
  status: "IN_DEVELOPMENT",
  role: "Creative Frontend Developer & Narrative Systems Architect",
  year: "2026",
  category: "lab",
  isFeatured: true,
  showOnHome: true,
  repoVisibility: "public",
  previewVideo: {
    sources: [
      {
        src: "/projects/the-maybe-files/preview.webm",
        type: "video/webm",
      },
    ],
    loop: true,
  },
    githubUrl: "https://github.com/byteprowler/tmf",
    liveUrl: "https://the-mf.vercel.app",
    highlights: [
    "Designed an immersive fictional intelligence archive combining occult institutional aesthetics, analog horror, conspiracy parody, and interactive investigative storytelling.",

    "Engineered cinematic GSAP and ScrollTrigger choreography with Lenis smooth scrolling, animated archival transitions, and configurable motion preferences.",

    "Developed a playable investigation featuring interactive evidence examination, puzzle-solving mechanics, classified dossiers, and interconnected narrative references.",

    "Architected a modular canonical narrative system encompassing entities, historical events, evidence, relationships, discovery definitions, and visibility-aware data projections.",

    "Implemented an extensible, visibility-aware Subject Index featuring canonical subject records, multi-classification search, URL-synchronized filtering, responsive dossier previews, and interconnected narrative relationships.",

    "Established a bespoke Bureau design system featuring reusable interface components, institutional classification stamps, custom reticles, archival typography, and atmospheric visual treatments.",

    "Built a centralized interaction governance system coordinating ownership-based scroll locking, overlay isolation, focus restoration, background inertness, and cross-viewport navigation.",

    "Created an authoring-only Narrative Incubation Registry with structured canon promotion workflows, epistemic classifications, historical-fictional boundaries, and production leak-prevention validation.",

    "Implemented responsive layouts, keyboard-accessible interactions, reduced-motion support, and automated browser regression testing across 13 viewport widths.",
  ],
},
  {
    slug: "byteprowler-portfolio",
    coverImage: { src: "/png/byteprowler.png", alt: "An earlier ByteProwler portfolio shown on laptop and phone screens." },
    title: "Byteprowler Portfolio",
    description: "Portfolio revamp showing the evolution from an initial personal site into the current Byteprowler hacker/terminal interface.",
    longDescription: "A personal portfolio rebuilt as a focused Byteprowler revamp using Next.js, Tailwind CSS, motion.dev, reusable sections, and server-side API routes for features like contact handling and view counting. The current version improves branding, personality, responsiveness, structure, accessibility, and the overall developer-story presentation without exposing client secrets.",
    stack: ["TypeScript", "React", "Next.JS", "Tailwind CSS", "motion.dev", "Supabase", "Git", "GitHub"],
    type: "Portfolio Revamp",
    status: "ACTIVE_DEV",
    role: "Frontend Developer",
    year: "2026",
    category: "featured",
    isFeatured: true,
    showOnHome: true,
    currentVersion: "v2",
    githubUrl: "https://github.com/byteprowler/bytepr0wler",
    liveUrl: "https://byteprowler.vercel.app",
    repoVisibility: "public",
    highlights: [
      "Evolved from a basic personal portfolio into a branded Byteprowler revamp.",
      "Added terminal-inspired sections for projects, certifications, roadmap, anime feed, contact, and view count.",
      "Improved responsiveness, reusable component structure, accessibility details, and server-side handling for sensitive integrations.",
    ],
    versions: [
      {
        label: "v1",
        title: "Initial Portfolio",
        description: "A basic personal portfolio with earlier design and structure, created as the foundation for a public developer presence.",
        host: "Netlify",
        liveUrl: "https://byteprowler.netlify.com",
        status: "Archived",
      },
      {
        label: "v2",
        title: "Byteprowler Revamp",
        description: "The current hacker/terminal interface with improved branding, responsiveness, architecture, projects, certifications, roadmap, anime feed, contact flow, and view count.",
        host: "Vercel",
        liveUrl: "https://byteprowler.vercel.app",
        status: "Active",
      },
    ],
  },
  {
    slug: "giveroll",
    title: "Giveroll",
    description: "Giveaway platform MVP built around a wheel-based draw experience, with planned OBS livestream support to make winner selection more transparent and fair.",
    longDescription: "Giveroll is an unfinished giveaway platform concept focused on making online draws feel more transparent. The MVP centered on a wheel-based selection flow, with a broader plan to connect draw sessions to OBS-powered livestream workflows so audiences could watch results happen in real time. Development paused after the team reached the wheel MVP stage, so the project is presented as an honest prototype rather than a completed product.",
    stack: ["TypeScript", "React", "Tailwind CSS", "Next.js", "OBS Workflow"],
    type: "Giveaway Platform MVP",
    status: "PROTOTYPE",
    role: "Frontend Developer",
    year: "2026",
    category: "lab",
    showOnHome: true,
    repoVisibility: "private",
    liveUrl: "https://giveroll.vercel.app",
    highlights: [
      "Built the core wheel-based giveaway draw interface for the MVP stage.",
      "Explored a livestream-first fairness model where OBS could broadcast draw sessions and winner selection.",
      "Kept the project scoped as a prototype after team momentum stopped before the full platform was completed.",
    ],
    versions: [
      {
        label: "mvp",
        title: "Wheel Draw MVP",
        description: "Initial build focused on the interactive giveaway wheel and draw flow before the larger livestream platform work paused.",
        status: "Paused Prototype",
      },
    ],
  },
  {
    slug: "quickgas-admin-portal",
    title: "Quickgas Admin Portal",
    description: "High-performance fleet management console with real-time route tracing and delivery telemetry visualization.",
    longDescription: "A specialized fleet dashboard prototype designed for delivery tracking, transaction audit trails, and dense operational records. Uses responsive interface patterns to keep complex table and dashboard views readable across desktop and mobile viewports.",
    stack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "D3.js", "Express", "PostgreSQL"],
    type: "Commercial SaaS",
    status: "PROTOTYPE",
    role: "Junior Frontend Engineer",
    year: "2025",
    category: "client",
    isFeatured: true,
    showOnHome: true,
    repoVisibility: "private",
    highlights: [
      "Reduced render loop overhead during real-time map canvas route alterations by 42%.",
      "Seamless layout density management scaling custom spreadsheet boards from 1920px down to touch targets.",
      "Developed high-integrity transaction filter queries supporting rapid date range exports.",
    ],
  },

  {
    slug: "A-slime-s-guide-to-Elysium",
    title: "A Slime's Guide to Elysium",
    description: "Contributed engineering improvements to an open-source spoiler-controlled encyclopedia platform, focusing on dynamic chapter progression, structured character data, and scalable content updates for the webnovel Slime Evolution by NuNuXD",
    longDescription: "A chapter-aware encyclopedia system designed to preserve spoiler-free exploration while tracking character evolution, abilities, relationships, and world progression across a long-running serialized novel.",
    stack: ["Vite", "React", "JavaScript", "TailwindCSS", "Svelte"],
    type: "Open Source Contribution",
    status: "PROTOTYPE",
    role: "Contributor / Frontend Developer",
    year: "2026",
    category: "fork",
    githubUrl: "https://github.com/byteprowler/A-slime-s-guide-to-Elysium",
    githubOwner: "FreeFallingRN",
    githubRepo: "A-slime-s-guide-to-Elysium",
    repoVisibility: "public",
    preferGithubDescription: true,
    useGithubMetadata: true,
    liveUrl: "https://freefallingrn.github.io/A-slime-s-guide-to-Elysium/",
    highlights: [
      "Improved dynamic chapter progression handling",
      "Enhanced encyclopedia data structures",
      "Added scalable chapter updated workflow",
      "Improved character progression representation",
      "Contributed spoiler-aware content handling"
    ],
  },

  {
    slug: "mentorled-landing",
    title: "MentorLed's Landing Page",
    description:
      "Frontend implementation of a professional landing page for MentorLed, focused on presenting a career acceleration platform through clean UI, responsive layouts, and structured user flows.",
    longDescription:
      "This project involved building a polished landing page experience for MentorLed, a platform focused on helping junior technology professionals gain real-world experience through project-based learning and mentorship. The implementation focused on translating product messaging into an intuitive interface using reusable components, responsive design principles, and modern frontend development practices. The goal was to create a professional digital presence that balances visual appeal, usability, and maintainable code architecture.",
    stack: ["Next.js", "React", "TypeScript", "TailwindCSS", "motion.dev"],
    type: "Landing Page",
    status: "PROTOTYPE",
    role: "Junior Frontend Developer",
    year: "2025",
    category: "learning",
    githubUrl: "https://github.com/byteprowler/mentorled-landing",
    githubOwner: "byteprowler",
    githubRepo: "mentorled-landing",
    repoVisibility: "public",
    preferGithubDescription: true,
    useGithubMetadata: true,
    liveUrl: "https://mentorled-landing-nine.vercel.app/",
    highlights: [
      "Translated product requirements into a responsive marketing experience.",
      "Developed reusable UI components to maintain consistency across sections.",
      "Implemented modern frontend patterns with a focus on maintainability and scalability.",
      "Optimized layouts and interactions for smooth experiences across screen sizes.",
      "Improved content presentation through spacing, typography, and visual hierarchy decisions."
    ],
  },

  {
    slug: "mentorled-admin",
    title: "MentorLed Admin Interface",
    description:
      "An internal admin dashboard interface designed to support platform management, user operations, and content workflows for MentorLed's work-experience accelerator platform.",
    longDescription:
      "An administrative dashboard experience built to support the operational side of MentorLed's work-experience accelerator platform. The interface focuses on creating a structured workspace for managing platform activities through organized layouts, reusable components, and scalable dashboard patterns. The project involved designing internal tooling that prioritizes clarity, efficient navigation, and maintainable frontend architecture while handling complex business workflows behind a mentorship and project-based learning ecosystem.",
    stack: ["Next.js", "React", "TypeScript", "TailwindCSS", "motion.dev"],
    type: "SaaS Admin Dashboard",
    status: "PROTOTYPE",
    role: "Junior Frontend Developer",
    year: "2025",
    githubUrl: "https://github.com/byteprowler/mentorled-admin",
    githubOwner: "byteprowler",
    githubRepo: "mentorled-admin",
    useGithubMetadata: true,  
    repoVisibility: "public",
    preferGithubDescription: true,
    liveUrl: "https://mentorled-admin.vercel.app/",
    category: "learning",
    highlights: [
      "Designed a scalable admin dashboard structure for managing platform operations.",
      "Created reusable UI components for consistent dashboard experiences.",
      "Implemented responsive layouts suitable for different screen sizes and workflows.",
      "Focused on clear information hierarchy for complex administrative tasks.",
      "Applied modern frontend architecture patterns to improve maintainability and future feature expansion."
    ],
  },
  {
    slug: "mentorled-multi-step-form",
    title: "MentorLed Multi-Step Form",
    description:
      "A multi-step onboarding experience designed to collect user information through a structured and intuitive form flow with a focus on usability and smooth progression.",
    longDescription:
      "A multi-step onboarding interface built to simplify user information collection by dividing complex inputs into clear, manageable stages. The project focuses on creating a smoother onboarding experience through progressive disclosure, structured navigation, responsive layouts, and reusable form components. The implementation explores how thoughtful UI decisions can reduce friction during data entry while maintaining a clean and accessible user journey.",
    stack: ["Next.js", "React", "TypeScript", "TailwindCSS", "motion.dev"],
    type: "Onboarding Flow",
    status: "PROTOTYPE",
    role: "Junior Frontend Developer",
    year: "2025",
    category: "learning",
    githubUrl: "https://github.com/byteprowler/mentorled-form",
    githubOwner: "byteprowler",
    useGithubMetadata: true,
    repoVisibility: "public",
    preferGithubDescription: true,
    liveUrl: "https://mentorled-form.vercel.app/",
    highlights: [
      "Designed a step-based onboarding flow that improves user progression through complex forms.",
      "Implemented reusable form components and structured input patterns for maintainability.",
      "Created clear navigation between steps with a focus on usability and user feedback.",
      "Optimized the interface for responsive experiences across different devices.",
      "Applied modern frontend practices to create a clean and scalable form architecture."
    ],
  },
  {
    slug: "mentorled-product-showcase",
    title: "Product Showcase",
    description:
      "A product showcase interface designed to present digital offerings through structured layouts, visual storytelling, and an engaging browsing experience.",
    longDescription:
      "A product-focused frontend experience created to showcase offerings through a clean and structured presentation layer. The project focuses on helping users discover and understand products through carefully designed sections, responsive layouts, clear content hierarchy, and interactive UI patterns. The implementation explores modern frontend techniques for building visually engaging product pages while maintaining reusable components and scalable architecture.",
    stack: ["Next.js", "React", "TypeScript", "TailwindCSS", "motion.dev"],
    type: "Product Showcase",
    status: "PROTOTYPE",
    role: "Junior Frontend Developer",
    year: "2025",
    category: "learning",
    githubUrl: "https://github.com/byteprowler/mentorled-product",
    githubOwner: "byteprowler",
    useGithubMetadata: true,
    repoVisibility: "public",
    preferGithubDescription: true,
    liveUrl: "https://mentorled-product.vercel.app/",
    highlights: [
      "Designed a product presentation interface focused on clarity and user engagement.",
      "Built reusable components for displaying product information consistently.",
      "Implemented responsive layouts optimized across different screen sizes.",
      "Focused on typography, spacing, and visual hierarchy to improve product discovery.",
      "Applied modern frontend development practices for maintainable and scalable UI."
    ],
  },
  // {
  //   slug: "scholarswipe",
  //   title: "ScholarSwipe",
  //   description: "Educational match-maker connecting university students with qualified research grants and scholarships.",
  //   longDescription: "A swipe-optimized discovery engine designed for academic financing. Features localized local-storage persistence state controls to capture swipe telemetry, complete with detailed highlight overlays and accessible high-contrast navigation guides.",
  //   stack: ["React", "TypeScript", "Tailwind CSS", "motion.dev", "Figma"],
  //   type: "MVP Platform",
  //   status: "COMPLETE",
  //   role: "UI Designer & Developer",
  //   year: "2024",
  //   category: "featured",
  //   isFeatured: true,
  //   showOnHome: true,
  //   githubUrl: "https://github.com/byteprowler/scholarswipe",
  //   githubOwner: "byteprowler",
  //   githubRepo: "scholarswipe",
  //   useGithubMetadata: true,
  //   liveUrl: "https://scholarswipe.edu",
  //   repoVisibility: "public",
  //   highlights: [
  //     "Pioneered responsive touch-canvas gestures with physics inertia fallback for standard browsers.",
  //     "Maintained full conformance to WAI-ARIA WCAG level AA accessibility standards for form nodes.",
  //     "Engineered automated client caching loops reducing server query fetches on match listings.",
  //   ],
  // },
  {
    slug: "de-clothing",
    coverImage: { src: "/png/de-clothing.png", alt: "The DE Clothing storefront on laptop and phone screens, with product search and a clothing display." },
    title: "DE Clothing",
    description:
      "A modern e-commerce storefront designed for clothing and fashion products, focusing on product discovery, clean layouts, and an engaging online shopping experience.",
    longDescription:
      "DE Clothing is an e-commerce frontend project focused on creating a modern digital storefront for fashion products. The project explores the core elements of an online shopping experience, including product presentation, category browsing, responsive layouts, and visually engaging user interfaces. Built with modern frontend technologies, the platform focuses on creating a smooth browsing experience while maintaining reusable components, clean architecture, and a design system suitable for future commerce features.",
    stack: ["Next.js", "React", "JavaScript", "Tailwind CSS", "motion.dev", "Figma"],
    type: "Fashion E-commerce Platform",
    status: "PROTOTYPE",
    role: "Frontend Developer",
    year: "2024",
    category: "featured",
    isFeatured: true,
    showOnHome: true,
    githubUrl: "https://github.com/byteprowler/DE-Clothing",
    githubOwner: "byteprowler",
    githubRepo: "DE-Clothing",
    useGithubMetadata: true,
    liveUrl: "https://de-clothing.vercel.app",
    repoVisibility: "public",
    highlights: [
      "Designed a fashion-focused storefront experience with emphasis on product visibility and user exploration.",
      "Created reusable UI components for product displays and shopping-related sections.",
      "Implemented responsive layouts to provide a consistent experience across devices.",
      "Focused on visual hierarchy, spacing, and typography to create a premium brand presentation.",
      "Structured the frontend architecture to support future e-commerce functionality and expansion."
    ],
  },
  // {
  //   slug: "mently-ui-improvements",
  //   title: "Mently UI Refactor",
  //   description: "Professional design and interface optimization overhaul of the leading mental wellness scheduling web-app.",
  //   longDescription: "A focused interface modernization project targeting user retention, navigation clarity, and visual aesthetics of a digital wellness scheduling network. Rewrote legacy table matrices into reactive grids, streamlining user entry funnels.",
  //   stack: ["TypeScript", "React", "CSS Modules", "Vite", "Figma"],
  //   type: "Client Refactor",
  //   status: "COMPLETE",
  //   role: "Frontend UI Consultant",
  //   year: "2024",
  //   category: "client",
  //   showOnHome: true,
  //   repoVisibility: "private",
  //   highlights: [
  //     "Increased user booking completion rates by 18% through simplified timezone visual selector rails.",
  //     "Architected clean custom-styled scheduling grid component with modular styling properties.",
  //     "Implemented responsive calendar drawers and slide-outs utilizing lightweight entrance transitions.",
  //   ],
  // },
  {
    slug: "jlpowertools",
    coverImage: { src: "/png/j&lpowertools.png", alt: "The JL PowerTools ladder catalogue homepage shown on laptop and phone screens." },
    title: "JL PowerTools",
    description:
      "A professional business website built for J & L Powertools LTD, a Lagos-based supplier of industrial ladders, scaffolding, and power tools, designed to improve online visibility and help customers discover their products and services.",
    longDescription:
      "A business-focused website developed to establish a stronger digital presence for J & L Powertools LTD, a supplier of industrial ladders, scaffolding systems, and power tools in Lagos, Nigeria. The project focused on transforming a traditional business offering into an accessible online experience through structured product information, clear navigation, responsive layouts, and a professional brand presentation. The website was designed to help potential customers understand available solutions, explore offerings, and easily connect with the business across different devices.",
    stack: ["JavaScript", "React", "CSS Modules", "Next.js"],
    type: "Business Website",
    status: "COMPLETE",
    role: "Frontend Developer",
    year: "2025",
    category: "client",
    isFeatured: true,
    showOnHome: true,
    liveUrl: "https://jlpowertools.biz",
    repoVisibility: "private",
    highlights: [
      "Built a responsive business website optimized for desktop and mobile users.",
      "Created structured sections to improve product discovery and customer navigation.",
      "Designed a professional digital presence for an industrial tools and equipment supplier.",
      "Focused on clear information hierarchy to communicate products and services effectively.",
      "Implemented modern frontend practices to improve usability, maintainability, and performance."
    ],
  },
  // {
  //   slug: "anime-discovery-interface",
  //   title: "Anime Discovery Hub",
  //   description: "Immersive media library viewer connecting directly to AniList's schema to explore top titles.",
  //   longDescription: "An immersive entertainment portal fetching live data from third-party GraphQL services. Handled complex list search terms, infinite pagination scroll listeners, and dynamic title cards supporting elegant visual previews.",
  //   stack: ["React", "TypeScript", "Tailwind CSS", "GraphQL", "motion.dev"],
  //   type: "Web Application",
  //   status: "ACTIVE_DEV",
  //   role: "Front-End Lead",
  //   year: "2025",
  //   category: "fun",
  //   showOnHome: true,
  //   githubUrl: "https://github.com/byteprowler/anime-hub",
  //   githubOwner: "byteprowler",
  //   githubRepo: "anime-hub",
  //   useGithubMetadata: true,
  //   repoVisibility: "public",
  //   highlights: [
  //     "Designed dynamic card hover overlays styled with custom neon glowing borders.",
  //     "Engineered smart debounce query listeners on client input nodes preventing API rate threshold blocks.",
  //     "Optimized graphic payload delivery with reactive image loading states.",
  //   ],
  // },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
