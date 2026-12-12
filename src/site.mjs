// ─────────────────────────────────────────────────────────────────────────────
//  CEREVIK — site configuration & content data
//  Edit the values below, then run:  node tools/build.mjs
//  Anything marked  ← REPLACE  is a placeholder waiting for your real details.
// ─────────────────────────────────────────────────────────────────────────────

export const SITE = {
  name: 'CEREVIK',
  tagline: 'Intelligent Brand Experiences',
  descriptor: 'AI Advertising Specialist Media',
  url: 'https://www.cerevik.com',        // ← REPLACE with your live domain (no trailing slash)
  email: 'hello@cerevik.com',            // ← REPLACE
  phone: '+000 000 0000',                // ← REPLACE (display format)
  phoneHref: '+0000000000',              // ← REPLACE (digits only, for tel: links)
  location: 'Remote-first studio · Working worldwide', // ← REPLACE
  hours: 'Sun–Thu · 09:00–18:00',        // ← REPLACE
  // Lead form endpoint. Leave empty to fall back to opening the visitor's email app.
  // Works with Formspree (https://formspree.io/f/XXXX), Web3Forms, or your own API.
  formEndpoint: '',                      // ← REPLACE
  clientLogin: '#',                      // ← REPLACE with your client portal URL
  social: {                              // ← REPLACE each '#'
    instagram: '#',
    linkedin: '#',
    youtube: '#',
    behance: '#',
    tiktok: '#',
    x: '#'
  },
  year: 2026
};

// ── Services (each one becomes its own page under /services/) ────────────────
export const SERVICE_GROUPS = [
  { id: 'film', title: 'AI Film & Video' },
  { id: 'design', title: 'Design & Identity' },
  { id: 'growth', title: 'Advertising & Content' },
  { id: 'build', title: 'Web & Platforms' }
];

export const SERVICES = [
  {
    slug: 'ai-video-production',
    title: 'AI Video Production',
    group: 'film',
    icon: 'video',
    menu: 'Concept-to-screen AI video for brands and campaigns.',
    h1: 'AI video,<br><em>directed with intent.</em>',
    intro: 'From a single brief to a finished cut, we combine generative video, editorial craft and human direction to produce brand video faster — without losing the idea.',
    deliverables: [
      ['Brand & product videos', 'Launch films, explainers and hero product spots built around one clear idea.'],
      ['Social video systems', 'Vertical, square and widescreen cuts produced from a single master concept.'],
      ['AI-generated scenes', 'Locations, worlds and shots that would be impossible or costly to film.'],
      ['Voice & sound', 'AI voice-over, multilingual versions and original sound design.'],
      ['Versioning at scale', 'Localised, personalised and test variants for every channel.'],
      ['Finishing & grading', 'Human editing, colour and compositing on every frame we deliver.']
    ],
    process: [
      ['Brief & idea', 'We define the audience, message and emotion before choosing a single tool.'],
      ['Script & prompt design', 'Scripts, shot lists and prompt systems tuned to your brand world.'],
      ['Generate & direct', 'We generate, select and direct the output shot by shot.'],
      ['Refine & deliver', 'Edit, grade, sound and master in every format you need.']
    ],
    formats: ['16:9 widescreen', '9:16 vertical', '1:1 square', '4K masters', '6–60 second cuts', 'Multilingual versions'],
    faqs: [
      ['How fast can you deliver an AI video?', 'First concepts typically arrive within days rather than weeks. Final timelines depend on length, revisions and finishing, and we confirm a schedule in every proposal.'],
      ['Will it look obviously AI-generated?', 'Every frame is reviewed and refined by our team. We direct the models toward your brand’s look and fix the details that give generic AI work away.'],
      ['Who owns the final video?', 'You do. Usage rights for delivered work are set out clearly in every agreement.']
    ],
    related: ['ai-films-commercials', 'motion-3d', 'ai-advertising']
  },
  {
    slug: 'ai-films-commercials',
    title: 'AI Films & Commercials',
    group: 'film',
    icon: 'clapper',
    menu: 'Cinematic brand films and TVCs with generative production.',
    h1: 'Cinematic stories.<br><em>Intelligent production.</em>',
    intro: 'We write, direct and produce brand films and commercials with AI at the core of the pipeline — cinematic quality, broadcast-ready finishing and far fewer production limits.',
    deliverables: [
      ['TV & cinema commercials', '15, 30 and 60 second spots mastered to broadcaster specifications.'],
      ['Brand films & manifestos', 'Long-form storytelling that gives your brand a voice and a world.'],
      ['Trailers & teasers', 'Launch sequences built to create anticipation across channels.'],
      ['Virtual sets & worlds', 'Generated environments that replace costly locations and builds.'],
      ['Character performance', 'Hybrid live-action and AI characters, with consent and rights respected.'],
      ['Broadcast mastering', 'Colour, sound mix and technical delivery to the exact spec.']
    ],
    process: [
      ['Story & treatment', 'A creative treatment, script and visual references to align on the idea.'],
      ['Look development', 'Style frames and test shots that lock the film’s visual language.'],
      ['AI production', 'Shot-by-shot generation directed by our creative team.'],
      ['Edit, grade & master', 'Editorial, VFX, colour, sound and final delivery.']
    ],
    formats: ['TVC 15 / 30 / 60', 'Connected TV', 'Cinema pre-show', 'YouTube pre-roll', 'Digital OOH', 'Brand film 1–3 min'],
    faqs: [
      ['Can AI films air on television?', 'Yes. We master to the technical specifications required by your broadcaster or media partner.'],
      ['Do you work with real actors?', 'We can combine filmed talent with AI environments or build fully generated performances where appropriate, always with consent and rights respected.'],
      ['What do you need from us to start?', 'A brief, your brand assets and a clear decision-maker. We guide everything else.']
    ],
    related: ['ai-video-production', 'motion-3d', 'brand-identity']
  },
  {
    slug: 'motion-3d',
    title: 'AI Motion & 3D',
    group: 'film',
    icon: 'cube',
    menu: 'Motion graphics, 3D and animated brand identities.',
    h1: 'Motion that makes<br><em>brands move.</em>',
    intro: 'Animated logos, 3D product renders, kinetic typography and complete motion systems — designed by people and accelerated by intelligent tools.',
    deliverables: [
      ['Logo animation & idents', 'Signature motion for openers, end-frames and social stings.'],
      ['3D product visualisation', 'Photoreal renders and animations without a physical shoot.'],
      ['Motion design systems', 'Rules, templates and toolkits that keep motion consistent.'],
      ['Kinetic typography', 'Type-driven films that make a message impossible to miss.'],
      ['Explainer animation', 'Complex products and ideas made simple and memorable.'],
      ['Screens & digital OOH', 'Content engineered for billboards, retail screens and events.']
    ],
    process: [
      ['Motion concept', 'Mood, references and timing studies for the motion language.'],
      ['Design frames', 'Key frames and 3D look development approved before animation.'],
      ['Animate & render', 'Animation, simulation and AI-assisted rendering.'],
      ['Package & deploy', 'Exports, templates and guidelines for every screen.']
    ],
    formats: ['Logo stings', '3D renders', 'Lottie / web motion', 'Digital billboards', 'Event screens', 'Social loops'],
    faqs: [
      ['Can you animate our existing logo?', 'Yes. We build motion that respects your master artwork and brand guidelines.'],
      ['Do you need CAD files for 3D?', 'CAD or 3D files help, but we can also model from photos, drawings and references.'],
      ['Can motion be used on our website?', 'Yes. We export lightweight web formats optimised for performance.']
    ],
    related: ['ai-video-production', 'brand-identity', 'graphic-design']
  },
  {
    slug: 'graphic-design',
    title: 'Graphic Design',
    group: 'design',
    icon: 'pen',
    menu: 'Campaign, social, print and packaging design with craft.',
    h1: 'Design with<br><em>a sharper edge.</em>',
    intro: 'Campaign key visuals, social creative, print and packaging — clear, distinctive design that makes ideas recognisable at a glance.',
    deliverables: [
      ['Campaign key visuals', 'Hero artwork that anchors a campaign across every touchpoint.'],
      ['Social media design', 'Scroll-stopping posts, carousels and story templates.'],
      ['Print & editorial', 'Brochures, reports, magazines and large-format print.'],
      ['Packaging & retail', 'Packaging, POS and in-store communication that sells.'],
      ['Presentation design', 'Pitch decks and sales materials that persuade.'],
      ['AI-assisted imagery', 'Illustration and image-making directed by our designers.']
    ],
    process: [
      ['Understand', 'Audience, brand and the problem worth solving.'],
      ['Explore', 'Multiple creative routes developed with intelligent tools.'],
      ['Craft', 'Typography, layout and detail refined by hand.'],
      ['Deliver', 'Print-ready and digital files, organised and on-brand.']
    ],
    formats: ['Key visuals', 'Social templates', 'Print-ready PDF', 'Packaging dielines', 'Pitch decks', 'Large format'],
    faqs: [
      ['Do you design within existing brand guidelines?', 'Yes. We work inside your system, or help evolve it if it no longer serves you.'],
      ['Do you handle printing?', 'We prepare production-ready artwork and can coordinate with your printers and approve proofs.'],
      ['Can we get editable templates?', 'Yes. We can deliver editable templates so your team can create on-brand content.']
    ],
    related: ['brand-identity', 'social-content', 'ai-advertising']
  },
  {
    slug: 'brand-identity',
    title: 'Brand Identity Systems',
    group: 'design',
    icon: 'layers',
    menu: 'Strategy, naming, logos and complete identity systems.',
    h1: 'Identities built<br><em>to be recognised.</em>',
    intro: 'Strategy, naming, logo design and complete identity systems — with guidelines your teams can actually use, from the first impression to the final application.',
    deliverables: [
      ['Brand strategy & positioning', 'Purpose, positioning and the promise that guides every decision.'],
      ['Naming & verbal identity', 'Names, taglines and a voice that sounds unmistakably like you.'],
      ['Logo & symbol design', 'A signature mark with meaning, flexibility and longevity.'],
      ['Colour, type & graphic language', 'A complete visual system beyond the logo.'],
      ['Brand guidelines', 'Clear rules, examples and assets for every team and partner.'],
      ['Applications & rollout', 'Signage, stationery, digital, merchandise and environments.']
    ],
    process: [
      ['Discover', 'Workshops, research and audit to find what makes you distinct.'],
      ['Define', 'Strategy, positioning and creative direction.'],
      ['Design', 'Identity routes, refinement and the complete system.'],
      ['Deploy', 'Guidelines, asset libraries and rollout support.']
    ],
    formats: ['Logo suite', 'Brand guidelines', 'Asset library', 'Stationery', 'Signage', 'Digital kits'],
    faqs: [
      ['How long does a brand identity take?', 'Most identity projects run in clear phases over several weeks, depending on scope. We share a detailed timeline up front.'],
      ['Can you refresh our existing brand?', 'Yes. Evolution is often smarter than revolution — we protect the equity you have built.'],
      ['Do we receive all source files?', 'Yes. You receive master artwork, guidelines and an organised asset library.']
    ],
    related: ['graphic-design', 'motion-3d', 'web-platforms']
  },
  {
    slug: 'ai-advertising',
    title: 'AI Advertising & Campaigns',
    group: 'growth',
    icon: 'megaphone',
    menu: 'Integrated campaigns with AI-powered creative at scale.',
    h1: 'Campaigns that<br><em>think ahead.</em>',
    intro: 'Creative strategy, campaign ideas and AI-powered production — built to perform across every channel your audience uses, and to get smarter with every round.',
    deliverables: [
      ['Creative strategy', 'Insight-led platforms that give campaigns a reason to exist.'],
      ['Campaign concepts', 'Big ideas that travel from film to feed to billboard.'],
      ['Performance creative', 'Ad variants designed for the way each platform works.'],
      ['Dynamic & personalised ads', 'Creative that adapts to audience, market and moment.'],
      ['Media-ready asset systems', 'Every size, spec and language, delivered organised.'],
      ['Creative testing & insight', 'Learn which ideas work, then make more of them.']
    ],
    process: [
      ['Insight', 'Audience, market and brand truth distilled into a sharp brief.'],
      ['Idea', 'Campaign platform and creative routes, tested early.'],
      ['Produce', 'AI-powered production across film, design and copy.'],
      ['Optimise', 'Variant testing and insight loops after launch.']
    ],
    formats: ['Meta & Instagram', 'TikTok', 'YouTube', 'Google Display', 'LinkedIn', 'Out-of-home'],
    faqs: [
      ['Do you buy media as well?', 'We focus on strategy and creative, and collaborate closely with your media team or trusted partners.'],
      ['How many ad variants can you produce?', 'Our AI pipeline makes large variant sets practical. We agree volumes based on your testing plan.'],
      ['How do you measure success?', 'We agree goals before launch and use performance data to steer the next round of creative.']
    ],
    related: ['social-content', 'ai-video-production', 'graphic-design']
  },
  {
    slug: 'social-content',
    title: 'Social & Content Studio',
    group: 'growth',
    icon: 'grid',
    menu: 'Always-on content engines for every social platform.',
    h1: 'Content that keeps<br><em>up with culture.</em>',
    intro: 'An always-on studio for reels, shorts, carousels and campaigns — planned strategically and produced intelligently, month after month.',
    deliverables: [
      ['Content strategy & calendars', 'Pillars, formats and a calendar aligned with your goals.'],
      ['Reels, Shorts & TikTok', 'Short-form video made for the way people actually watch.'],
      ['Carousels & static posts', 'Design-led posts that inform, entertain and convert.'],
      ['AI avatars & presenters', 'Consistent on-brand presenters for always-on content.'],
      ['Template systems', 'Editable templates so your team can publish on-brand.'],
      ['Monthly retainers', 'A dedicated creative team with predictable output.']
    ],
    process: [
      ['Plan', 'Strategy, pillars and the monthly content calendar.'],
      ['Create', 'Batch production with AI-powered speed.'],
      ['Review', 'Approvals in one place, with clear version control.'],
      ['Publish & learn', 'Delivery, scheduling support and monthly insight.']
    ],
    formats: ['Instagram', 'TikTok', 'YouTube Shorts', 'LinkedIn', 'Snapchat', 'X'],
    faqs: [
      ['Do you manage our accounts?', 'We focus on strategy and content production, and can support scheduling and community templates.'],
      ['How much content do we get each month?', 'Retainers are built around your goals and channels. We define clear monthly volumes in the proposal.'],
      ['Can you match our current style?', 'Yes, or we can help evolve it. Every piece follows your brand guidelines.']
    ],
    related: ['ai-advertising', 'graphic-design', 'ai-video-production']
  },
  {
    slug: 'web-platforms',
    title: 'Websites & Digital Platforms',
    group: 'build',
    icon: 'monitor',
    menu: 'Fast, secure websites, web apps and custom platforms.',
    h1: 'Websites and platforms<br><em>engineered to convert.</em>',
    intro: 'Design-led websites, e-commerce and custom platforms — fast, secure, accessible and built around your brand experience.',
    deliverables: [
      ['Corporate websites', 'Flagship sites that express your brand and generate leads.'],
      ['E-commerce', 'Online stores designed for discovery, trust and conversion.'],
      ['Web apps & portals', 'Client portals, dashboards and custom tools.'],
      ['Landing pages & microsites', 'Campaign destinations built fast and built to perform.'],
      ['CMS & integrations', 'Content management, CRM, analytics and automation.'],
      ['Security, hosting & care', 'Hardened builds, monitoring, backups and ongoing support.']
    ],
    process: [
      ['Architecture', 'Goals, sitemap, user journeys and technical plan.'],
      ['Experience design', 'Wireframes, UI design and interactive prototypes.'],
      ['Engineering', 'Accessible, performant and secure development.'],
      ['Launch & care', 'QA, launch, monitoring and continuous improvement.']
    ],
    formats: ['Responsive web', 'E-commerce', 'Web apps', 'Headless CMS', 'Multilingual & RTL', 'Security hardening'],
    faqs: [
      ['Which platforms do you build on?', 'We choose the stack that fits your goals — from hand-built static sites to headless CMS and custom applications.'],
      ['Will we be able to edit the website ourselves?', 'Yes. We set up content management where it makes sense and train your team.'],
      ['How do you approach security?', 'Security headers, hardened forms, dependency hygiene, HTTPS everywhere and monitoring are part of every build.']
    ],
    related: ['brand-identity', 'ai-advertising', 'graphic-design']
  }
];

// ── Digital Platform (each one becomes its own page under /platforms/) ───────
export const PLATFORMS = [
  {
    slug: 'studio',
    title: 'CEREVIK Studio',
    kicker: 'Client workspace',
    icon: 'phone',
    status: 'Client access',
    menu: 'View projects, review work and keep feedback together.',
    h1: 'A studio<br><em>in your pocket.</em>',
    intro: 'A mobile and web workspace for viewing projects, reviewing creative work and keeping every piece of feedback together — so decisions happen faster.',
    mock: 'phone',
    features: [
      ['Project dashboard', 'Every live project, milestone and deliverable at a glance.', 'grid'],
      ['Frame-accurate review', 'Comment directly on frames, layouts and timestamps.', 'eye'],
      ['Version history', 'Compare rounds side by side and never lose a decision.', 'layers'],
      ['Approvals & sign-off', 'Clear approvals with a full audit trail.', 'check'],
      ['Easy delivery', 'Download final masters from one private link.', 'send'],
      ['Smart notifications', 'Know the moment new work is ready to review.', 'bolt']
    ],
    steps: [
      ['Invite', 'Your team receives a personal invite to the workspace.'],
      ['Review', 'Watch, compare and comment on every round of work.'],
      ['Approve', 'Sign off with one click and receive final files.']
    ]
  },
  {
    slug: 'creative-lab',
    title: 'AI Creative Lab',
    kicker: 'Generative production engine',
    icon: 'cpu',
    status: 'Co-creation sessions',
    menu: 'Our generative pipeline for imagery, video and voice.',
    h1: 'Ideas explored at<br><em>the speed of thought.</em>',
    intro: 'Our production pipeline for generating, directing and refining AI imagery, video and voice — available for live co-creation sessions with your team.',
    mock: 'console',
    features: [
      ['Prompt systems', 'Brand-tuned prompt libraries for consistent results.', 'terminal'],
      ['Style locking', 'Keep characters, products and looks consistent across shots.', 'target'],
      ['Multi-model pipeline', 'The right generative model for each task, orchestrated together.', 'cpu'],
      ['Live co-creation', 'Explore routes together in real time, in one session.', 'users'],
      ['Human refinement', 'Every output reviewed and finished by our team.', 'pen'],
      ['Responsible AI', 'Clear rules on consent, rights and disclosure.', 'shield']
    ],
    steps: [
      ['Brief', 'Share the idea, audience and brand references.'],
      ['Explore', 'Generate and compare creative routes live.'],
      ['Refine', 'Our team finishes the chosen route to production quality.']
    ]
  },
  {
    slug: 'brand-hub',
    title: 'Brand Hub',
    kicker: 'Brand asset portal',
    icon: 'folder',
    status: 'With identity projects',
    menu: 'Every approved asset, in one controlled location.',
    h1: 'Every approved asset.<br><em>One controlled location.</em>',
    intro: 'A private portal for logos, guidelines, templates and campaign assets — always the latest version, always on-brand, always easy to find.',
    mock: 'assets',
    features: [
      ['Master artwork', 'Logos and symbols in every approved format and colourway.', 'image'],
      ['Living guidelines', 'Interactive guidelines that update in one place.', 'layers'],
      ['Templates', 'Editable templates for social, print and presentations.', 'grid'],
      ['Easy sharing', 'Share with partners using roles and expiring links.', 'users'],
      ['Smart search', 'Find any asset by name, tag or campaign.', 'scan'],
      ['Usage insight', 'See which assets are used, by whom and where.', 'chart']
    ],
    steps: [
      ['Upload', 'We load your approved master assets and guidelines.'],
      ['Organise', 'Assets are tagged, versioned and permissioned.'],
      ['Share', 'Teams and partners self-serve the right files.']
    ]
  },
  {
    slug: 'insights',
    title: 'Campaign Intelligence',
    kicker: 'Performance & creative analytics',
    icon: 'chart',
    status: 'Early access',
    menu: 'Connect creative variants to performance data.',
    h1: 'Know what works.<br><em>Make more of it.</em>',
    intro: 'Dashboards that connect every creative variant to its performance, so the next idea starts smarter than the last.',
    mock: 'chart',
    features: [
      ['Creative scoring', 'See which hooks, visuals and messages perform best.', 'target'],
      ['Unified dashboard', 'Channel results brought together in one clear view.', 'chart'],
      ['Variant tracking', 'Follow every version from production to performance.', 'layers'],
      ['Audience signals', 'Understand what resonates with each audience.', 'users'],
      ['Automated reports', 'Clear weekly summaries for stakeholders.', 'clock'],
      ['Insight loops', 'Findings feed directly into the next creative round.', 'sparkles']
    ],
    steps: [
      ['Connect', 'Link your ad accounts and campaign data in a few clicks.'],
      ['Analyse', 'Creative performance is scored and visualised.'],
      ['Improve', 'Insights shape the next round of creative.']
    ]
  }
];

// ── Client websites (shown on /client-websites.html and in the mega-menu) ────
// Replace each name / url / category with your real client projects.
// ── Live platforms (built end to end; each links to the live product) ──────
export const LIVE_PLATFORMS = [
  { name: 'UIForge', url: 'https://www.uiforge.site/', domain: 'uiforge.site', icon: 'grid', tagline: 'Design System & UI Component Platform', description: 'A comprehensive design system platform built to streamline UI/UX workflows. UIForge provides ready-to-use components, design tokens, and interactive prototyping tools for modern web applications.', features: ['Component Library', 'Design Tokens', 'Live Preview', 'Export Ready'], impact: 'Accelerating design-to-development handoff' },
  { name: 'Alvin~AI', url: 'https://www.alvinai-dev.com/', domain: 'alvinai-dev.com', icon: 'sparkles', tagline: 'AI-Powered Creative Assistant', description: 'An intelligent creative assistant that leverages cutting-edge AI to generate marketing content, design concepts, and creative solutions. Built for marketers and designers who want to supercharge their workflow.', features: ['AI Image Generation', 'Content Writing', 'Video Creation', 'Chat Assistant'], impact: 'Redefining creative production with AI' },
  { name: 'WorshipPlatform', url: 'https://www.vineyardchrist.com/', domain: 'vineyardchrist.com', icon: 'users', tagline: 'Digital Church & Community Hub', description: 'A full-featured digital platform for churches and worship communities. Stream services, manage events, share resources, and connect congregations, all in one beautiful, purpose-built application.', features: ['Live Streaming', 'Event Management', 'Community Hub', 'Resource Library'], impact: 'Connecting communities through technology' },
  { name: 'BuildFlow', url: 'https://www.buildflow-tech.com', domain: 'buildflow-tech.com', icon: 'layers', tagline: 'Project Management & Dev Workflow', description: 'A modern project management platform designed for development teams. BuildFlow combines task tracking, sprint planning, and real-time collaboration into a seamless experience that keeps teams shipping faster.', features: ['Task Boards', 'Sprint Planning', 'Team Collaboration', 'Analytics'], impact: 'Empowering teams to build smarter' },
  { name: 'Pixela', url: 'https://www.pixela-ai.com', domain: 'pixela-ai.com', icon: 'pen', tagline: 'AI Vector & Animation Icon Generator', description: 'An AI-powered platform that generates stunning vector graphics and animated icons on demand. Pixela lets creators produce scalable SVG assets and embed-ready animated icons, perfect for websites, apps, and presentations.', features: ['AI Vector Generation', 'Animated Icons', 'SVG Export', 'Embed Code'], impact: 'Making vector design instant and accessible' },
  { name: 'Global Harvest', url: 'https://www.globalharvest.online/', domain: 'globalharvest.online', icon: 'globe', tagline: 'Global Agriculture & Harvest Platform', description: 'A digital platform connecting agricultural communities worldwide. Global Harvest provides tools for farm management, crop tracking, and marketplace connectivity, empowering farmers and stakeholders with modern technology.', features: ['Farm Management', 'Crop Tracking', 'Marketplace', 'Community Hub'], impact: 'Empowering global agriculture through technology' },
  { name: 'ForgeSuite', url: 'https://www.forgesuite.online', domain: 'forgesuite.online', icon: 'folder', tagline: 'All-in-One Business Management Suite', description: 'A comprehensive business management platform that unifies project management, client relations, invoicing, and team collaboration into one powerful suite. Built for agencies and freelancers who need an all-in-one solution to run their business efficiently.', features: ['Project Management', 'Client Portal', 'Invoicing', 'Team Collaboration'], impact: 'Streamlining business operations in one platform' },
  { name: 'ForgeCrypto', url: 'https://forge-crypto-omega.vercel.app', domain: 'forge-crypto-omega.vercel.app', icon: 'chart', tagline: 'Crypto & Web3 Platform', description: 'A modern cryptocurrency and Web3 platform designed for traders and investors. ForgeCrypto combines real-time market data, portfolio management, and wallet integration into a powerful trading experience that keeps you ahead of market trends.', features: ['Real-Time Trading', 'Portfolio Management', 'Wallet Integration', 'Market Analytics'], impact: 'Empowering crypto investors with advanced tools' },
  { name: 'SecureVisa Marketing', url: 'https://marketing.securevisanow.com/', domain: 'marketing.securevisanow.com', icon: 'megaphone', tagline: 'Marketing & Growth Platform', description: 'A dedicated marketing platform built for SecureVisa to drive lead generation, brand storytelling, and campaign performance. Combines high-converting landing pages, service showcases, and clear CTAs to accelerate business growth.', features: ['Landing Pages', 'Lead Generation', 'Campaign Showcase', 'Conversion Focused'], impact: 'Turning visitors into qualified leads' }
];

export const CLIENT_CATEGORIES = [
  { id: 'corporate', title: 'Corporate & Consulting', icon: 'globe' },
  { id: 'logistics', title: 'Logistics & Trade', icon: 'grid' },
  { id: 'tech', title: 'Technology & Security', icon: 'cpu' },
  { id: 'realestate', title: 'Real Estate & Interiors', icon: 'layers' },
  { id: 'healthcare', title: 'Health & Wellness', icon: 'users' },
  { id: 'creative', title: 'Creative & Sustainability', icon: 'sparkles' }
];

export const CLIENT_SITES = [
  { name: 'ITSEC', url: 'https://www.itsecnow.com', domain: 'itsecnow.com', category: 'tech', tags: ['Cybersecurity brand'] },
  { name: 'SecureVisa', url: 'https://www.securevisanow.com', domain: 'securevisanow.com', category: 'corporate', tags: ['Business consultancy'] },
  { name: 'Malath Investment', url: 'https://www.malathinvestment.com', domain: 'malathinvestment.com', category: 'corporate', tags: ['Investment platform'] },
  { name: 'Global Harvest', url: 'https://www.globalharvest.online/', domain: 'globalharvest.online', category: 'creative', tags: ['Agriculture platform'] },
  { name: 'Tina Port', url: 'https://www.tinaramos.online/', domain: 'tinaramos.online', category: 'creative', tags: ['Creative portfolio'] },
  { name: 'UHUD', url: 'https://www.uhud.online', domain: 'uhud.online', category: 'realestate', tags: ['Premium real estate'] },
  { name: 'Alcon', url: 'https://www.alcon-online.site/', domain: 'alcon-online.site', category: 'healthcare', tags: ['Vision care technology'] },
  { name: 'Kangen Water 4 Life', url: 'https://kangenwateralife4u.com/', domain: 'kangenwateralife4u.com', category: 'healthcare', tags: ['Alkaline water wellness'] },
  { name: 'ILS', url: 'https://www.ilsmtc.com/', domain: 'ilsmtc.com', category: 'logistics', tags: ['International logistics'] },
  { name: 'Koll', url: 'http://www.koll.ae/', domain: 'koll.ae', category: 'corporate', tags: ['UAE business platform'] },
  { name: 'MTS GmbH', url: 'https://mtsonline.de/', domain: 'mtsonline.de', category: 'logistics', tags: ['Hamburg customs & shipping'] },
  { name: 'Arcane', url: 'http://arcane.ae/', domain: 'arcane.ae', category: 'realestate', tags: ['Sculptural GRG interiors'] },
  { name: 'FPH', url: 'http://fphiceplant.com/', domain: 'fphiceplant.com', category: 'corporate', tags: ['Fourth Pacific Holdings'] },
  { name: 'Alvin Workspace', url: 'https://alvin-workflow.online/', domain: 'alvin-workflow.online', category: 'tech', tags: ['Project report history'] }
];

// ── Portfolio items (shown on /work.html) ────────────────────────────────────
export const WORK_CATEGORIES = [
  { id: 'film', title: 'AI Film' },
  { id: 'design', title: 'Design' },
  { id: 'brand', title: 'Identity' },
  { id: 'campaign', title: 'Campaigns' },
  { id: 'web', title: 'Web' }
];

export const WORK = [
  { title: 'Project title', client: 'Client name', cat: 'film', type: 'AI commercial', size: 'wide' },
  { title: 'Project title', client: 'Client name', cat: 'brand', type: 'Identity system', size: 'tall' },
  { title: 'Project title', client: 'Client name', cat: 'campaign', type: 'Integrated campaign', size: '' },
  { title: 'Project title', client: 'Client name', cat: 'design', type: 'Key visual', size: '' },
  { title: 'Project title', client: 'Client name', cat: 'web', type: 'Website', size: '' },
  { title: 'Project title', client: 'Client name', cat: 'film', type: 'Brand film', size: 'wide' },
  { title: 'Project title', client: 'Client name', cat: 'design', type: 'Packaging', size: 'tall' },
  { title: 'Project title', client: 'Client name', cat: 'campaign', type: 'Social campaign', size: '' },
  { title: 'Project title', client: 'Client name', cat: 'film', type: 'Motion & 3D', size: '' },
  { title: 'Project title', client: 'Client name', cat: 'brand', type: 'Naming & identity', size: '' },
  { title: 'Project title', client: 'Client name', cat: 'web', type: 'Platform', size: 'wide' },
  { title: 'Project title', client: 'Client name', cat: 'design', type: 'Editorial', size: 'tall' }
];
