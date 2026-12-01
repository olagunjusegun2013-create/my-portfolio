import type { HeroSlide, Project, SkillCard, TopicButtonItem } from '../types';

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: '/src/assets/images/hero_technology_1795352295196.jpg',
    alt: 'Laptop showing HTML and CSS web layout code for technology education and web development skills',
  },
  {
    src: '/src/assets/images/hero_education_1795352295522.jpg',
    alt: 'Teaching and knowledge sharing session with notebooks and visual diagrams',
  },
  {
    src: '/src/assets/images/hero_growth_1795352294643.jpg',
    alt: 'Sunlit architectural staircase ascending toward bright sky representing personal development and growth',
  },
  {
    src: '/src/assets/images/hero_business_1795352295242.jpg',
    alt: 'Business planning notebook and laptop representing business education and entrepreneurship',
  },
  {
    src: '/src/assets/images/hero_faith_1795352295539.jpg',
    alt: 'Open book in warm morning sunlight representing faith and positive values',
  },
];

export const EDUCATIONAL_SKILLS: SkillCard[] = [
  {
    id: 'edu-tech',
    accent: 'c1',
    icon: '#i-code',
    title: 'Technology education',
    focusLabel: 'Focus',
    focusValue: 'Technology',
    secondLabel: 'Status',
    secondValue: 'Active',
    backSummary: 'Sharing knowledge about technology and helping people use digital tools with confidence.',
    fullText:
      'Olusegun breaks down technology concepts into clear, everyday language. He helps people understand how digital tools and modern web platforms work, gain confidence using them, and see practical ways technology supports learning and work.',
    tags: ['Digital literacy', 'Practical tech concepts', 'Web & online tools'],
  },
  {
    id: 'edu-teach',
    accent: 'c2',
    icon: '#i-cap',
    title: 'Teaching and enlightenment',
    focusLabel: 'Focus',
    focusValue: 'Teaching',
    secondLabel: 'Status',
    secondValue: 'Active',
    backSummary: 'Educating and guiding people to understand new ideas clearly and practically.',
    fullText:
      'Driven by a passion for enlightenment, Olusegun enjoys guiding people through unfamiliar ideas step by step. His focus is making knowledge approachable and actionable so learners feel empowered rather than overwhelmed.',
    tags: ['Clear explanations', 'Lifelong learning', 'Empowering learners'],
  },
  {
    id: 'edu-growth',
    accent: 'c3',
    icon: '#i-growth',
    title: 'Personal development',
    focusLabel: 'Focus',
    focusValue: 'Growth',
    secondLabel: 'Status',
    secondValue: 'Active',
    backSummary: 'Learning continuously and encouraging mindset, purpose, and personal growth.',
    fullText:
      'As a lifelong learner, Olusegun believes continuous growth opens new doors. He encourages self-improvement, curiosity, and discovering new opportunities that can meaningfully improve everyday life.',
    tags: ['Growth mindset', 'Self-improvement', 'New opportunities'],
  },
  {
    id: 'edu-biz',
    accent: 'c4',
    icon: '#i-brief',
    title: 'Business education',
    focusLabel: 'Focus',
    focusValue: 'Business',
    secondLabel: 'Status',
    secondValue: 'Active',
    backSummary: 'Sharing business knowledge, value creation, and practical opportunities.',
    fullText:
      'Olusegun shares foundational business knowledge and encourages entrepreneurial thinking—helping people spot useful opportunities, understand how value is created, and take thoughtful steps toward growth.',
    tags: ['Entrepreneurial thinking', 'Opportunity awareness', 'Value creation'],
  },
  {
    id: 'edu-faith',
    accent: 'c5',
    icon: '#i-book',
    title: 'Faith and knowledge sharing',
    focusLabel: 'Focus',
    focusValue: 'Faith',
    secondLabel: 'Status',
    secondValue: 'Active',
    backSummary: 'Sharing faith-grounded wisdom, encouragement, and positive values.',
    fullText:
      'Grounded in faith and positive values, Olusegun pairs practical knowledge with purpose, integrity, and encouragement—aiming to uplift others both intellectually and personally.',
    tags: ['Purpose & integrity', 'Positive values', 'Encouragement'],
  },
];

export const TECHNICAL_SKILLS: SkillCard[] = [
  {
    id: 'tech-html',
    accent: 'c1',
    icon: '#i-code',
    title: 'HTML5',
    focusLabel: 'Focus',
    focusValue: 'Markup',
    secondLabel: 'Level',
    secondValue: 'Beginner',
    backSummary: 'Beginner. Learning semantic markup and accessible page structure.',
    fullText:
      'Currently building a foundation in HTML5—learning how semantic tags, headings, lists, links, forms, and accessible document structure form the backbone of every web page.',
    tags: ['Semantic markup', 'Document structure', 'Forms & accessibility'],
    level: 0.25,
    progressLabel: 'Progress: Beginner',
  },
  {
    id: 'tech-css',
    accent: 'c2',
    icon: '#i-layout',
    title: 'CSS3',
    focusLabel: 'Focus',
    focusValue: 'Styling',
    secondLabel: 'Level',
    secondValue: 'Beginner',
    backSummary: 'Beginner. Learning visual styling, typography, colors, and layouts.',
    fullText:
      'Practicing CSS3 to bring visual structure and polish to websites—exploring typography, color themes, spacing, Flexbox and Grid layouts, and interactive visual effects.',
    tags: ['Typography & colors', 'Flexbox & Grid', 'Visual styling'],
    level: 0.25,
    progressLabel: 'Progress: Beginner',
  },
  {
    id: 'tech-rwd',
    accent: 'c3',
    icon: '#i-layout',
    title: 'Responsive web design',
    focusLabel: 'Focus',
    focusValue: 'Layout',
    secondLabel: 'Level',
    secondValue: 'Learning',
    backSummary: 'Learning layouts that adapt smoothly across phones, tablets, and desktops.',
    fullText:
      'Focusing on designing fluid layouts that adapt cleanly across mobile phones, tablets, and desktop screens using flexible sizing, grids, and media queries for effortless readability.',
    tags: ['Mobile & desktop', 'Fluid layouts', 'Media queries'],
    level: 0.2,
    progressLabel: 'Progress: Learning',
  },
  {
    id: 'tech-vibe',
    accent: 'c4',
    icon: '#i-code',
    title: 'Vibe coding',
    focusLabel: 'Focus',
    focusValue: 'Building',
    secondLabel: 'Level',
    secondValue: 'Learning',
    backSummary: 'Learning modern AI-assisted workflows to turn ideas into working web pages.',
    fullText:
      'Exploring modern AI-assisted "vibe coding" workflows—translating creative ideas into live web pages through clear prompting, reviewing code, testing in the browser, and iterating step by step.',
    tags: ['Rapid prototyping', 'Iterative prompting', 'Creative building'],
    level: 0.3,
    progressLabel: 'Progress: Learning',
  },
  {
    id: 'tech-web',
    accent: 'c5',
    icon: '#i-code',
    title: 'Web development',
    focusLabel: 'Focus',
    focusValue: 'Websites',
    secondLabel: 'Level',
    secondValue: 'Learning',
    backSummary: 'Learning how markup, styling, and interactivity combine to build complete sites.',
    fullText:
      'Bringing together HTML5, CSS3, responsive design, and modern building workflows as Olusegun grows his technical skills from foundational concepts toward creating complete, helpful websites.',
    tags: ['Core web fundamentals', 'Portfolio projects', 'Continuous practice'],
    level: 0.2,
    progressLabel: 'Progress: Learning',
  },
];

export const TOPIC_BUTTONS: TopicButtonItem[] = [
  { index: 0, label: 'Technology', icon: '#i-code' },
  { index: 1, label: 'Education', icon: '#i-cap' },
  { index: 2, label: 'Personal development', icon: '#i-growth' },
  { index: 3, label: 'Business', icon: '#i-brief' },
  { index: 4, label: 'Faith', icon: '#i-book' },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-portfolio-2026',
    title: 'Personal Portfolio Website',
    category: 'Web Development',
    completedAt: '2026-12',
    summary:
      'A responsive personal portfolio built with semantic HTML5, modern CSS3, and React—featuring an animated full-bleed hero, interactive skill card decks, light and dark mode persistence, and this finished projects space.',
    notes:
      'Continuously refined for clarity, accessibility, and clean visual polish across desktop and mobile devices.',
    tools: ['React', 'TypeScript', 'CSS3', 'Vite'],
    liveUrl: 'https://portfolio-my-olsamson.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/portfolio-my',
    coverImage: '/src/assets/images/proj_portfolio_hero_1796121643014.jpg',
    accent: 'c1',
    createdAt: '2026-11-17T10:07:42.000Z',
  },
  {
    id: 'proj-mybata-2026',
    title: 'MyBATA',
    category: 'Business',
    completedAt: '2026-12',
    summary:
      'MyBATA is a marketplace for footwear and leather goods—allowing visitors to explore shoe collections, discover independent brands and makers, and connect with them directly.',
    notes:
      'Features curated shoe collections, brand and maker directories, partnership onboarding, and a full-bleed footwear hero showcase.',
    tools: ['Base44', 'React', 'Tailwind CSS', 'Marketplace'],
    liveUrl: 'https://mybata.base44.app/',
    repoUrl: '',
    coverImage: '/src/assets/images/projects/mybata_hero.webp',
    accent: 'c2',
    createdAt: '2026-12-01T03:40:00.000Z',
  },
  {
    id: 'proj-gh-premiernews',
    title: 'PremierNews',
    category: 'Web Development',
    completedAt: '2026-11',
    summary:
      'International news aggregation, live weather, and editorial newsletter platform built to present global reporting clearly.',
    notes:
      'Full-stack TypeScript and React application with Express backend, RSS/XML parsing, and responsive editorial reading views.',
    tools: ['TypeScript', 'React', 'Tailwind CSS', 'Express', 'Vite'],
    liveUrl: 'https://premiernews.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/premiernews',
    coverImage: '/src/assets/images/projects/premiernews_hero.jpg',
    accent: 'c5',
    createdAt: '2026-11-20T11:54:36.000Z',
  },
  {
    id: 'proj-gh-laban-drink',
    title: 'LABAN DRINK',
    category: 'Business',
    completedAt: '2026-11',
    summary:
      'Official beverage brand website featuring a product showcase, distributor recruitment portal, and nationwide Nigeria depot directory.',
    notes:
      'Built with React, TypeScript, Tailwind CSS, and Express to present product lines and distributor onboarding clearly.',
    tools: ['TypeScript', 'React', 'Tailwind CSS', 'Express', 'Three.js'],
    liveUrl: '',
    repoUrl: 'https://github.com/olagunjusegun2013-create/laban_drink',
    coverImage: '/src/assets/images/projects/laban_drink_hero.jpg',
    accent: 'c3',
    createdAt: '2026-11-17T17:34:54.000Z',
  },
  {
    id: 'proj-gh-vogue-house',
    title: 'VOGUE HOUSE',
    category: 'Business',
    completedAt: '2026-11',
    summary:
      'Contemporary fashion storefront tailored for the Nigerian market with Naira (₦) pricing, built in HTML5, CSS3, and vanilla JavaScript with no framework build step.',
    notes:
      'Multi-page fashion storefront highlighting editorial collections, product pages, and responsive shopping layouts.',
    tools: ['HTML5', 'CSS3', 'JavaScript'],
    liveUrl: 'https://landingpage-dbk9.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/vogue_house',
    coverImage: '/src/assets/images/projects/vogue_house_hero.jpg',
    accent: 'c2',
    createdAt: '2026-11-13T10:53:26.000Z',
  },
  {
    id: 'proj-gh-lumen-house',
    title: 'Lumen House Photography Studio',
    category: 'Web Development',
    completedAt: '2026-11',
    summary:
      'Multi-page responsive photography studio website featuring an animated lens hero, selected work gallery, category-filtered catalog, and click-to-preview images.',
    notes:
      'Includes index, work gallery, and catalog pages built cleanly with HTML, CSS, and vanilla JavaScript.',
    tools: ['HTML5', 'CSS3', 'JavaScript'],
    liveUrl: 'https://landingpage-olsamson.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/landing_page',
    coverImage: '/src/assets/images/proj_lumen_hero_1796121644405.jpg',
    accent: 'c4',
    createdAt: '2026-11-17T09:24:35.000Z',
  },
  {
    id: 'proj-gh-lux-brand',
    title: 'LUXFashion',
    category: 'Business',
    completedAt: '2026-11',
    summary:
      'Luxury fashion showcase website presenting editorial collections, curated visual imagery, and responsive layout styling.',
    notes: 'Built with HTML, CSS, and vanilla JavaScript and deployed live on Vercel.',
    tools: ['HTML5', 'CSS3', 'JavaScript'],
    liveUrl: 'https://luxbrand-beta.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/lux_brand',
    coverImage: '/src/assets/images/proj_luxfashion_hero_1796121643689.jpg',
    accent: 'c2',
    createdAt: '2026-11-17T09:30:08.000Z',
  },
  {
    id: 'proj-gh-login-validator',
    title: 'Interactive Form Validator',
    category: 'Education',
    completedAt: '2026-11',
    summary:
      'Interactive HTML5, CSS3, and JavaScript form featuring real-time input validation, focus and blur feedback, password strength checks, and submission confirmation.',
    notes:
      'Covers required-field checks, email formatting, international phone number validation, and password rules.',
    tools: ['HTML5', 'CSS3', 'JavaScript', 'React'],
    liveUrl: 'https://logginweb.vercel.app',
    repoUrl: 'https://github.com/olagunjusegun2013-create/Login-page',
    coverImage: '/src/assets/images/proj_login_hero_1796121645319.jpg',
    accent: 'c3',
    createdAt: '2026-11-16T13:18:14.000Z',
  },
  {
    id: 'proj-gh-dms-logistics',
    title: 'DMS Enterprise Logistics Suite',
    category: 'Technology',
    completedAt: '2026-11',
    summary:
      'Multi-screen enterprise logistics platform featuring real-time dispatch operations, telemetry radar, live courier tracking, a customer booking portal, and a driver workflow.',
    notes:
      'Built with React, TypeScript, Tailwind CSS, and Firebase for multi-role logistics tracking and dispatch.',
    tools: ['TypeScript', 'React', 'Tailwind CSS', 'Firebase', 'Vite'],
    liveUrl: '',
    repoUrl: 'https://github.com/olagunjusegun2013-create/DMS_logistics',
    coverImage: '/src/assets/images/projects/dms_logistics_hero.png',
    accent: 'c1',
    createdAt: '2026-11-11T10:36:35.000Z',
  },
  {
    id: 'proj-gh-veloce-app',
    title: 'Veloce — Neo-Fintech Precision Banking',
    category: 'Technology',
    completedAt: '2026-11',
    summary:
      'Multi-currency treasury and digital banking platform featuring high-velocity transfers, spatial cards, yield vaults, and real-time ledger views.',
    notes:
      'Built with React, TypeScript, Tailwind CSS, Recharts data visualizations, and Motion animations.',
    tools: ['TypeScript', 'React', 'Tailwind CSS', 'Recharts', 'Vite'],
    liveUrl: '',
    repoUrl: 'https://github.com/olagunjusegun2013-create/veloce_app',
    coverImage: '/src/assets/images/proj_veloce_hero_1796121646795.jpg',
    accent: 'c5',
    createdAt: '2026-11-09T11:45:04.000Z',
  },
];
