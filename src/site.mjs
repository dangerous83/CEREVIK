// ─────────────────────────────────────────────────────────────────────────────
//  CEREVIK — site configuration & content data
//  Edit the values below, then run:  node tools/build.mjs
//  Anything marked  ← REPLACE  is a placeholder waiting for your real details.
// ─────────────────────────────────────────────────────────────────────────────

export const SITE = {
  name: 'CEREVIK',
  tagline: 'Intelligent Brand Experiences',
  descriptor: 'AI Advertising Specialist Media',
  url: 'https://www.cerevik.com', // Canonical production origin.
  email: 'info@cerevik.com',
  phone: '+63 967 879 8809',
  phoneHref: '+639678798809',
  phones: [
    { label: 'PH', number: '+63 967 879 8809', href: '+639678798809', region: 'PH' },
    { label: 'UAE', number: '+971 56 164 3886', href: '+971561643886', region: 'AE' }
  ],
  location: 'Philippines',
  hours: 'Mon–Fri · 09:00–18:00 Philippine time',        // ← REPLACE
  // Lead form endpoint. Leave empty to fall back to opening the visitor's email app.
  // FormSubmit delivers to SITE.email after the inbox owner activates its confirmation email.
  formEndpoint: '/api/forms',
  // Real answers in the chatbot, written by an AI on Cloudflare (server/chat.mjs). false: only the ready-made replies
  // in assets/js/assistant.js, and the notes about privacy change by themselves.
  assistantAI: true,
  // Count visits and leads for each of our own ads (assets/js/ad-source.js). true also changes the cookie question and the privacy
  // notice, so switch it on only after the owner has read and approved those words.
  adSource: false,
  // The AI agent on WhatsApp (server/whatsapp.mjs). true adds its paragraph to the privacy notice and lets the switch in the panel work,
  // so change it only after the owner has read and approved those words.
  whatsappAgent: false,
  // New clients on the Philippine WhatsApp number in the CRM (server/crm.mjs, through Kapso). true adds its paragraph to the privacy notice
  // and lets its switch in the panel work, so change it only after the owner has read and approved those words.
  crmPhilippines: false,
  // Showreel: our own web version (assets/film-pieces/showreel-2026). The original is 1Fb0tHziXNzlC_yZQ6P2f3whvB39LKdCF in the owner's Drive. Cover image: assets/img/showreel-cover.webp.
  showreel: '/media/showreel-2026.mp4',
  clientLogin: '',                       // Your client portal URL. While it is empty, no "Client login" is shown anywhere
  social: {                              // ← REPLACE each '#'
    instagram: 'https://www.instagram.com/cerevik.art/',
    facebook: 'https://www.facebook.com/profile.php?id=61597720340205',
    linkedin: 'https://www.linkedin.com/in/cerevik-design-9597a7457/',
    youtube: 'https://www.youtube.com/channel/UCOq42Zd5_ujpG2Jmtu_D8vQ',
    behance: '#',
    tiktok: 'https://www.tiktok.com/@cerevik.art',
    x: '#'
  },
  year: 2026
};

// ── The team. The chatbot answers "who is the CEO?" and "who is on the team?" from this list, in the order written here. ──
// words: what a visitor may ask for ("who does your finance?").
const EVERYONE = [
  { name: 'Alvin Jampazar', photo: 'alvin-jampazar', role: 'CEO', roleAr: 'الرئيس التنفيذي', words: 'ceo chief executive boss owner founder رئيس مدير مؤسس صاحب مالك' },
  { name: 'Francis Jampazar', photo: 'francis-jampazar', role: 'Graphic design and UI/UX', roleAr: 'التصميم الجرافيكي وواجهات الاستخدام', words: 'design designer graphic ui ux مصمم تصميم واجهات' },
  { name: 'Connie Jampazar', photo: 'connie-jampazar', role: 'Finance manager', roleAr: 'الإدارة المالية', words: 'finance financial accounting accounts invoice billing payment مالية محاسبة فواتير' },
  { name: 'Rona Mae Jadena', photo: 'mechaela-jadena', publicOnly: true, role: 'Sales Manager', roleAr: 'مديرة المبيعات', words: 'sales manager sales management sales enquiries مديرة المبيعات إدارة المبيعات' },
  { name: 'Joe Marie Balais', photo: 'joe-marie-balais', role: 'Social media analysis', roleAr: 'تحليل وسائل التواصل الاجتماعي', words: 'social media analysis analyst analytics insights تحليل تواصل اجتماعي سوشيال' },
  { name: 'Ronnie Balonon', photo: 'ronnie-balonon', role: 'AI Web Developer', roleAr: 'تطوير المواقع بالذكاء الاصطناعي', words: 'web developer development website websites programmer coding code مطور مبرمج برمجة تطوير مواقع' },
  { name: 'Darwin Villaflor', photo: 'darwin-villaflor', staffOnly: true, role: 'Sales and marketing', roleAr: 'المبيعات والتسويق', words: 'sales marketing مبيعات تسويق' },
  { name: 'Regine Balonon', photo: 'regine-balonon', role: 'Sales and marketing', roleAr: 'المبيعات والتسويق', words: 'sales marketing مبيعات تسويق' },
  { name: 'Hearty Balonon', photo: 'hearty', photoWidth: 664, role: 'Sales and marketing', roleAr: 'المبيعات والتسويق', words: 'sales marketing مبيعات تسويق' },
  { name: 'Ashley Sumalinog', photo: 'ashley-sumalinog', role: 'CEREVIK Admin', roleAr: 'الشؤون الإدارية في CEREVIK', words: 'admin administration administrator administrative إداري إدارية شؤون' }
];
// The people the website shows: About, chat assistant, search, structured data. `staffOnly` keeps somebody out of all of them.
export const PUBLIC_TEAM = EVERYONE.filter(person => !person.staffOnly);
// The people of the staff tools behind a sign-in (admin, Trends). `publicOnly` keeps somebody out of them.
export const TEAM = EVERYONE.filter(person => !person.publicOnly);
// The team as the sales handbook introduces it to clients.
export const HANDBOOK_TEAM = TEAM.filter(person => !person.staffOnly);

// ── Markets we serve remotely. Used by the home page, where-we-work.html and structured data. ──
export const MARKETS = [
  { id: 'uae', code: 'AE', name: 'United Arab Emirates', city: 'Dubai', zone: 'Asia/Dubai',
    line: 'AI video production, advertising, branding and web design for Dubai and Abu Dhabi, in English and Arabic.',
    heading: 'AI video, branding and web design for Dubai and the UAE',
    body: 'Much of our client work is here, from INOW and Koll to Arcane and Purely Freeze. This website runs in Arabic as well as English, and we can plan your films, layouts and websites for both reading directions from the first draft.',
    points: ['Direct UAE phone line: +971 56 164 3886', 'Arabic and English layouts', 'Dubai is four hours behind our studio'],
    links: [['services/ai-video-dubai.html', 'AI video in Dubai and the UAE'], ['services/brand-identity.html', 'Brand identity design'], ['client-websites.html', 'UAE client websites']] },
  { id: 'saudi-arabia', code: 'SA', name: 'Saudi Arabia', city: 'Riyadh', zone: 'Asia/Riyadh',
    line: 'Arabic-first AI films, video ads and brand design for Riyadh and Jeddah.',
    heading: 'AI films and Arabic-first design for Saudi Arabia',
    body: 'For the Kingdom we write and lay out the Arabic version first and build the English one from it. Riyadh and Jeddah are five hours behind our studio, so a morning call there is an afternoon call here. Founding Day on 22 February and National Day on 23 September deserve an early brief.',
    points: ['Arabic titles and layouts from the first draft', 'Five hours behind our studio', 'This website is available in Arabic'],
    links: [['services/ai-video-dubai.html', 'AI video for the Gulf'], ['services/ai-commercials.html', 'AI commercials'], ['services/brand-identity.html', 'Brand identity design']] },
  { id: 'qatar', code: 'QA', name: 'Qatar', city: 'Doha', zone: 'Asia/Qatar',
    line: 'AI brand films, event screens and websites for Doha, in Arabic and English.',
    heading: 'Films, event screens and websites for Qatar',
    body: 'For Doha we can plan a film together with the screen it plays on: a launch film, the opening of an event or a touch screen that speaks Arabic and English. Doha is five hours behind our studio. Qatar National Day is on 18 December.',
    points: ['Arabic and English from one team', 'Touch screens for events and showrooms', 'Five hours behind our studio'],
    links: [['services/ai-brand-films.html', 'AI brand films'], ['interactive-screens.html', 'Interactive screens'], ['services/web-ui-ux-design.html', 'Web UI/UX design']] },
  { id: 'singapore', code: 'SG', name: 'Singapore', city: 'Singapore', zone: 'Asia/Singapore',
    line: 'AI video, web and UI/UX design, and social media content for Singapore, on the same clock.',
    heading: 'AI video, web and UI/UX design for Singapore',
    body: 'Singapore and the Philippines share a time zone. You can brief us in the morning and talk through the first routes without anyone staying up late, which suits product launches, app interfaces and short video that changes often.',
    points: ['No time difference', 'Web, app and UI/UX design', 'Short-form video and motion graphics'],
    links: [['services/web-ui-ux-design.html', 'Web UI/UX design'], ['services/motion-design.html', 'Motion design'], ['services/social-media.html', 'Social media content']] },
  { id: 'australia', code: 'AU', name: 'Australia', city: 'Sydney', zone: 'Australia/Sydney',
    line: 'AI video production, animation and web design for Sydney, Melbourne, Brisbane and Perth.',
    heading: 'Animation, AI film and web design for Australian brands',
    body: 'Perth keeps the same time as our studio, and Sydney and Melbourne run two or three hours ahead. That leaves most of the working day for live reviews of storyboards, animation passes and website builds.',
    points: ['Same time as Perth', 'Two to three hours behind Sydney and Melbourne', 'Copy set in Australian English'],
    links: [['services/2d-animation.html', '2D explainer animation'], ['services/3d-animation.html', '3D and architectural animation'], ['services/video-editing.html', 'Video editing']] },
  { id: 'new-zealand', code: 'NZ', name: 'New Zealand', city: 'Auckland', zone: 'Pacific/Auckland',
    line: 'AI commercials, animation and web design for Auckland, Wellington and Christchurch.',
    heading: 'AI video, animation and web design for New Zealand',
    body: 'Auckland is four or five hours ahead of our studio. When we start work, your afternoon begins, and that is a good time to go through storyboards and edits together.',
    points: ['Shared calls in your afternoon', 'Four or five hours ahead of us, depending on the season', 'Copy set in New Zealand English'],
    links: [['services/ai-commercials.html', 'AI commercials and product films'], ['services/2d-animation.html', '2D explainer animation'], ['services/web-ui-ux-design.html', 'Web UI/UX design']] },
  { id: 'canada', code: 'CA', name: 'Canada', city: 'Toronto', zone: 'America/Toronto',
    line: 'AI video ads, branding and white label websites for Toronto, Vancouver and Montreal.',
    heading: 'Branding, video and white label websites for Canada',
    body: 'Our day begins as yours ends. Notes sent from Toronto or Vancouver in the evening reach us in the morning. If you publish in English and French, say so in the brief so that every layout and edit leaves room for both.',
    points: ['Toronto is 12 or 13 hours behind us, depending on the season', 'White label websites for agencies', 'Layouts planned for two languages'],
    links: [['services/white-label.html', 'White label websites'], ['services/graphic-design.html', 'Graphic design'], ['services/brand-identity.html', 'Brand identity design']] },
  { id: 'usa', code: 'US', name: 'United States', city: 'New York', zone: 'America/New_York',
    line: 'AI commercials, product films and digital platforms for New York, Los Angeles and beyond.',
    heading: 'AI commercials, product films and platforms for US brands',
    body: 'For US teams we make AI commercials, product films and digital platforms. One idea is cut for every placement, from a widescreen master to vertical ads, and calls are booked for the early morning or evening on your side.',
    points: ['Calls in the US morning or evening', 'Widescreen, square and vertical edits', 'Copy set in American English'],
    links: [['services/ai-commercials.html', 'AI commercials'], ['platforms.html', 'Digital platforms'], ['services/3d-animation.html', '3D product animation']] },
  { id: 'spain', code: 'ES', name: 'Spain', city: 'Madrid', zone: 'Europe/Madrid',
    line: 'AI brand films and video campaigns for Madrid and Barcelona, with Spanish titles on request.',
    heading: 'AI films and design for brands in Spain',
    body: 'We work with you in English. A film can carry Spanish titles or a Spanish voice, and you approve the wording. Madrid and Barcelona are six or seven hours behind our studio, so your morning is our afternoon.',
    points: ['Calls in your morning', 'Six or seven hours behind us, depending on the season', 'Spanish titles or voice-over on request'],
    links: [['services/ai-brand-films.html', 'AI brand films'], ['services/ai-commercials.html', 'AI commercials'], ['services/motion-design.html', 'Motion design']] },
  { id: 'philippines', code: 'PH', name: 'Philippines', city: 'Manila', zone: 'Asia/Manila',
    line: 'Our home: AI video, branding, web design and social media for Manila, Cebu and Davao.',
    heading: 'AI video and design from our studio in the Philippines',
    body: 'This is where we live and work. For companies in the Philippines we make AI films, brand identities, websites and social media content, without a time difference and with a local phone number.',
    points: ['Philippine phone line: +63 967 879 8809', 'No time difference', 'Film, design and web from one team'],
    links: [['services/ai-video.html', 'AI video production'], ['services/social-media.html', 'Social media content'], ['services/photography.html', 'Photography']] }
];

// ── Services (each one becomes its own page under /services/) ────────────────
export const SERVICE_GROUPS = [
  { id: 'design', title: 'Design' },
  { id: 'video', title: 'Video & Animation' },
  { id: 'media', title: 'Media & Production' }
];

export const SERVICES = [
  // ───────────── Design ─────────────
  {
    slug: 'brand-identity',
    title: 'Brand Identity',
    phrase: 'Brand identity & logo design', // The words people search for; shown above the headline.
    group: 'design',
    icon: 'fingerprint',
    menu: 'Logo, identity & brand systems',
    h1: 'Brand identity and logo design people remember.',
    intro: 'We shape the idea behind your brand, then turn it into a logo, a visual language and a set of guidelines that make everything you publish feel like one voice.',
    deliverables: [
      ['Logo & symbol', 'A distinctive mark, drawn for every size from favicon to billboard.'],
      ['Colour & typography', 'A palette and type system that stays recognisable and easy to use.'],
      ['Brand guidelines', 'A clear, practical guide so your team and partners stay on brand.'],
      ['Naming & tagline', 'Short, memorable language that says what you stand for.'],
      ['Stationery & collateral', 'Cards, documents, decks and templates ready to use on day one.'],
      ['Launch assets', 'Social profiles, announcement graphics and a simple rollout plan.']
    ],
    process: [
      ['Listen & discover', 'We learn about your audience, your market and what makes you different.'],
      ['Explore directions', 'We sketch a few distinct routes and talk through which one feels right.'],
      ['Refine the system', 'The chosen route becomes a full, flexible identity with clear rules.'],
      ['Hand over & launch', 'Final files, guidelines and support to roll the brand out with confidence.']
    ],
    formats: ['Logo suite', 'Brand guidelines PDF', 'Colour & type system', 'Social media kit', 'Stationery', 'Presentation template'],
    faqs: [
      ['How long does an identity project take?', 'It depends on scope. A focused logo and style guide is much quicker than a full brand system, and we confirm a timeline in every proposal.'],
      ['Do I own the logo and files?', 'Yes. Once the project is complete and paid for, the final artwork and source files are yours.'],
      ['Can you refresh an existing brand instead of starting over?', 'Of course. We can modernise what already works and keep the recognition you have built.']
    ],
    related: ['graphic-design', 'web-ui-ux-design', 'social-media']
  },
  {
    slug: 'web-ui-ux-design',
    title: 'Web UI/UX Design',
    phrase: 'Website & UI/UX design', // The words people search for; shown above the headline.
    group: 'design',
    icon: 'monitor',
    menu: 'Web & mobile interfaces',
    h1: 'UI/UX design for websites and apps that feel easy to use.',
    intro: 'We design websites, web apps and mobile interfaces that look great and are simple to use, so visitors find what they need and take the next step.',
    deliverables: [
      ['Website design', 'Clear, modern pages built around your brand and your goals.'],
      ['App & dashboard interfaces', 'Screens for web apps, platforms and mobile that people understand quickly.'],
      ['User flows & wireframes', 'The structure behind the design, planned before we make it pretty.'],
      ['Design systems', 'Reusable components and styles that keep every page consistent.'],
      ['Interactive prototypes', 'Click-through previews so you can try the experience before it is built.'],
      ['Developer handoff', 'Organised files and specs, or we can build it for you.']
    ],
    process: [
      ['Understand the goal', 'Who is it for, and what should they be able to do? We start there.'],
      ['Map & wireframe', 'We outline the pages and flows so the structure works before the visuals.'],
      ['Design & prototype', 'Full-colour screens and an interactive prototype for you to review.'],
      ['Refine & hand off', 'We polish the details and prepare everything for development or launch.']
    ],
    formats: ['Responsive websites', 'Mobile apps', 'Dashboards', 'Landing pages', 'E-commerce', 'Design system'],
    faqs: [
      ['Do you also build the website?', 'Yes. We can design and build, or hand clean files to your own developers.'],
      ['Will it work on phones and tablets?', 'Every design is planned for mobile first and tested across screen sizes.'],
      ['Can you redesign my current site?', 'Yes. We start by understanding what works today, then improve the experience and the look.']
    ],
    related: ['brand-identity', 'seo', 'white-label']
  },
  {
    slug: 'seo',
    title: 'SEO',
    phrase: 'Search engine optimisation (SEO)', // The words people search for; shown above the headline.
    group: 'design',
    icon: 'search',
    menu: 'Get found on Google & AI search',
    h1: 'Be the answer<br><em>people find.</em>',
    intro: 'We make your website easy to find, easy to read and quick to open, so search engines understand it and the right people reach you.',
    deliverables: [
      ['Website check-up', 'We look at your site the way a search engine does and list what holds it back.'],
      ['Keyword research', 'The words your customers really type, in English and in Arabic.'],
      ['Titles, texts & structure', 'Clear page titles, helpful content and links that lead people further.'],
      ['Speed & technical fixes', 'Quick pages, clean code, a sitemap and no dead ends.'],
      ['Local search', 'Your address, opening hours and services, the same on your site and on the map.'],
      ['Reports you can read', 'What changed, what people searched for and what we suggest next, in plain words.']
    ],
    process: [
      ['Check', 'We test your website and see where you stand today.'],
      ['Plan', 'We choose the searches that matter to your business and put the work in order.'],
      ['Improve', 'We fix the pages, write what is missing and make the site quicker.'],
      ['Measure', 'We follow the results, explain them and plan the next step with you.']
    ],
    formats: ['Website check-up', 'On-page SEO', 'Technical SEO', 'Local SEO', 'English & Arabic SEO', 'Search for AI assistants'],
    faqs: [
      ['How long does SEO take?', 'Usually months, not days. A search engine has to visit your pages again and compare them with the others. Technical fixes can show sooner, new content takes longer.'],
      ['Can you promise first place on Google?', 'No, and nobody honestly can. Google decides the order, and your competitors work on their sites too. We promise careful work and clear reports.'],
      ['Does a score of 100 mean I am first on Google?', 'No. The scores in the rings are a health check. They show that a page is quick and well built, which helps. What the page says and who recommends it count as well.'],
      ['Do I need a new website for SEO?', 'Often not. We check yours first. If the base is sound we improve it, and if it holds you back we tell you why.'],
      ['Does SEO help with AI answers too?', 'It helps. AI assistants read websites as well, and clear facts, good structure and honest answers are easier for them to use. Nobody can guarantee a mention.']
    ],
    related: ['web-ui-ux-design', 'social-media', 'brand-identity']
  },
  {
    slug: 'graphic-design',
    title: 'Graphic Design',
    phrase: 'Graphic design for print & digital', // The words people search for; shown above the headline.
    group: 'design',
    icon: 'pen',
    menu: 'Print & digital marketing',
    h1: 'Design that makes<br><em>an idea clear.</em>',
    intro: 'Campaign visuals, print pieces and digital graphics with one clear idea and careful craft, so your message is understood at a glance.',
    deliverables: [
      ['Campaign key visuals', 'The main image that carries your campaign across every channel.'],
      ['Print & packaging', 'Brochures, flyers, posters, packaging and labels, ready for the printer.'],
      ['Digital marketing graphics', 'Ads, banners, email headers and web graphics sized for every platform.'],
      ['Presentations & decks', 'Pitch decks and reports that look professional and read easily.'],
      ['Illustration & icons', 'Custom artwork that gives your brand its own character.'],
      ['Artwork adaptation', 'One design adapted neatly to every size and format you need.']
    ],
    process: [
      ['Brief & references', 'We agree the message, the audience and the look you have in mind.'],
      ['Concept', 'A few strong ideas to choose from, shown in context.'],
      ['Design & refine', 'We build out the chosen idea and refine it with your feedback.'],
      ['Deliver files', 'Print-ready and web-ready files, organised and named clearly.']
    ],
    formats: ['Print-ready PDF', 'Social sizes', 'Posters & flyers', 'Packaging', 'Presentations', 'Web graphics'],
    faqs: [
      ['Can you design for print as well as digital?', 'Yes. We prepare files with the right colour profile, bleed and resolution for your printer.'],
      ['How many revisions are included?', 'Each proposal states the number of revision rounds, and we are flexible when a small extra tweak helps.'],
      ['Can you work from my existing brand guidelines?', 'Absolutely. We follow your guidelines, or help you create them first.']
    ],
    related: ['brand-identity', 'social-media', 'photography']
  },
  {
    slug: 'white-label',
    title: 'White Label',
    phrase: 'White label websites', // The words people search for; shown above the headline.
    group: 'design',
    icon: 'layers',
    menu: 'Browse 97 rebrandable website designs',
    h1: 'Ready‑made websites,<br><em>made yours.</em>',
    intro: 'Professionally built website templates that we rebrand with your name, colours and content, so you launch quickly under your own brand.',
    deliverables: [
      ['Rebrandable website', 'A complete, tested site you can launch under your own name.'],
      ['Your logo, colours & fonts', 'We apply your brand so it looks like it was built just for you.'],
      ['Your content in place', 'We add your copy and images, or leave tidy placeholders to fill.'],
      ['Mobile-ready layout', 'Designed to work well on phones, tablets and desktops.'],
      ['Contact forms & basics', 'Forms, metadata and simple SEO settings ready to go.'],
      ['Launch support', 'Help with domain, hosting and going live.']
    ],
    process: [
      ['Choose a template', 'We show the options and pick the one that fits your business.'],
      ['Share your brand', 'Send your logo, colours and content, or we can create them with you.'],
      ['We rebrand & build', 'Your site comes together in your brand, ready to review.'],
      ['Review & launch', 'A final check, then we publish it on your domain.']
    ],
    formats: ['Business websites', 'Agency & studio sites', 'Portfolios', 'Landing pages', 'Reseller packages', 'Agency white label'],
    faqs: [
      ['What does white label mean?', 'The website is built and branded for you, so it appears as your own work and carries your name, not ours.'],
      ['Can agencies resell these websites?', 'Yes. We offer white-label packages for agencies and freelancers who want to offer websites to their own clients.'],
      ['Can the template be customised further?', 'Yes. We can change layouts, add pages and extend features as your needs grow.']
    ],
    related: ['web-ui-ux-design', 'brand-identity', 'graphic-design']
  },
  // ───────────── Video & Animation ─────────────
  {
    slug: 'motion-design',
    title: 'Motion Design',
    phrase: 'Motion design & motion graphics', // The words people search for; shown above the headline.
    group: 'video',
    icon: 'wave',
    menu: 'Motion graphics & effects',
    h1: 'Graphics that<br><em>come to life.</em>',
    intro: 'Animated graphics, titles and effects that add energy and clarity to your message, from logo animations to full motion-graphics videos.',
    deliverables: [
      ['Logo animation', 'A short, memorable animated version of your logo for videos and social.'],
      ['Motion graphics videos', 'Animated videos that explain, introduce or announce with style.'],
      ['Titles & lower thirds', 'Clean on-screen text and graphics for video and broadcast.'],
      ['Social motion', 'Animated posts, stories and ads made for scrolling feeds.'],
      ['Visual effects', 'Subtle effects and compositing that polish your footage.'],
      ['Animated UI & product demos', 'Screens and products shown moving, so people understand them fast.']
    ],
    process: [
      ['Concept & script', 'We agree the story and what each moment needs to say.'],
      ['Storyboard & style', 'Key frames show the look and flow before we animate.'],
      ['Animate', 'We bring the design to life with careful timing and sound.'],
      ['Finish & export', 'Final polish and exports for every platform you use.']
    ],
    formats: ['Logo stings', 'Explainer clips', 'Social loops', 'Title sequences', 'Lottie / web animation', 'HD & 4K'],
    faqs: [
      ['What do I need to send you?', 'Your logo, brand colours and a short brief. If you have a script or reference videos, even better.'],
      ['Can you add music and sound effects?', 'Yes. We can source or create music and sound design to match the animation.'],
      ['Can you animate my existing artwork?', 'Yes. We can animate your logos and illustrations while keeping your brand look.']
    ],
    related: ['2d-animation', '3d-animation', 'video-editing']
  },
  {
    slug: '2d-animation',
    title: '2D Animation',
    phrase: '2D animation & explainer videos', // The words people search for; shown above the headline.
    group: 'video',
    icon: 'play',
    menu: 'Explainer & educational',
    h1: 'Stories that explain<br><em>themselves.</em>',
    intro: 'Friendly, clear 2D animation for explainer videos, education and storytelling, turning complex ideas into something anyone can follow.',
    deliverables: [
      ['Explainer videos', 'A short animated video that explains your product, service or idea.'],
      ['Educational content', 'Lessons, training and how-to videos that keep people watching.'],
      ['Character design & animation', 'Characters made for your brand, with personality and movement.'],
      ['Script & voice-over', 'Writing and voice support so the whole video comes together.'],
      ['Illustrated storyboards', 'Frames that let you see the story before animation starts.'],
      ['Social & web cut-downs', 'Shorter versions made for social media and websites.']
    ],
    process: [
      ['Script', 'We shape a clear, friendly script that gets to the point.'],
      ['Storyboard & style', 'Illustrated frames and a look that fits your brand.'],
      ['Animate', 'Characters and scenes come to life with voice and sound.'],
      ['Review & deliver', 'We refine together, then export in the formats you need.']
    ],
    formats: ['Explainer videos', 'Educational series', 'Character animation', 'Whiteboard style', 'Social cut-downs', 'Multilingual versions'],
    faqs: [
      ['How long should an explainer video be?', 'Most work best between one and two minutes. We help you decide based on your message and audience.'],
      ['Can you write the script for me?', 'Yes. We can write it from your brief, or polish a script you already have.'],
      ['Can you make versions in other languages?', 'Yes. We can add translated voice-overs and subtitles.']
    ],
    related: ['motion-design', '3d-animation', 'video-editing']
  },
  {
    slug: '3d-animation',
    title: '3D Animation',
    phrase: '3D animation & visualisation', // The words people search for; shown above the headline.
    group: 'video',
    icon: 'cube',
    menu: 'Architectural & product',
    h1: 'See it in 3D<br><em>before it exists.</em>',
    intro: 'Realistic 3D animation and visualisation for architecture and products, helping people understand, feel and fall in love with your idea.',
    deliverables: [
      ['Architectural visualisation', 'Walkthroughs and renders of buildings and interiors before they are built.'],
      ['Product animation', 'Smooth, detailed 3D shots that show how a product looks and works.'],
      ['Still renders', 'High-quality images for brochures, websites and marketing.'],
      ['Environments & scenes', 'Carefully designed settings with lighting and atmosphere.'],
      ['Animated 3D logos', 'Dimensional logo animations for intros and brand videos.'],
      ['Model preparation', 'Clean 3D models ready for animation, web or further use.']
    ],
    process: [
      ['Gather references', 'Plans, product files and mood references tell us what to build.'],
      ['Model & light', 'We build the 3D scene and set the light and materials.'],
      ['Animate & render', 'Camera moves and motion, rendered in high quality.'],
      ['Finish & deliver', 'Colour, sound and final exports ready to share.']
    ],
    formats: ['Architectural walkthroughs', 'Product videos', 'Still renders', '360° views', '4K video', 'Web-ready 3D'],
    faqs: [
      ['What files do you need for architectural work?', 'Plans, elevations and any reference images or materials. We can work from sketches too.'],
      ['Can you show a product that is not yet made?', 'Yes. That is one of the best uses of 3D. We can show it from design files or concept drawings.'],
      ['How long does a 3D animation take?', 'It depends on detail and length. We agree a clear schedule in the proposal.']
    ],
    related: ['motion-design', 'ai-video', 'photography']
  },
  {
    slug: 'ai-video',
    title: 'AI Video',
    phrase: 'AI video production', // The words people search for; shown above the headline.
    group: 'video',
    icon: 'sparkles',
    menu: 'Films made with AI, directed by people',
    badge: 'Featured', featured: true,
    h1: 'AI video production, <br><em>directed by people.</em>',
    intro: 'We make brand films, commercials and product films with generative AI. People write, direct, select and edit every shot, so the film still feels like you.',
    deliverables: [
      ['Brand & product videos', 'Launch films, explainers and hero spots built around one clear idea.'],
      ['AI-generated scenes', 'Locations, worlds and shots that would be costly or impossible to film.'],
      ['Image-to-video', 'Turn still images and artwork into moving, cinematic clips.'],
      ['Voice & sound', 'AI voice-over, multilingual versions and sound design.'],
      ['Social video systems', 'Vertical, square and widescreen cuts from one master idea.'],
      ['Finishing & grading', 'Human editing, colour and polish on every frame we deliver.']
    ],
    process: [
      ['Brief & idea', 'We define the audience, message and feeling before choosing any tool.'],
      ['Script & prompt design', 'Scripts, shot lists and prompts tuned to your brand world.'],
      ['Generate & direct', 'We generate, select and direct the output shot by shot.'],
      ['Refine & deliver', 'Edit, grade, add sound and export in every format you need.']
    ],
    formats: ['16:9 widescreen', '9:16 vertical', '1:1 square', '4K masters', '6–60 second cuts', 'Multilingual versions'],
    faqs: [
      ['How fast can you deliver an AI video?', 'First concepts often arrive within days. Final timelines depend on length, revisions and finishing, and we confirm a schedule in every proposal.'],
      ['Will it look obviously AI-generated?', 'Every frame is reviewed and refined by our team. We direct the tools toward your brand’s look and fix the details that give generic AI work away.'],
      ['Who owns the final video?', 'You do. Usage rights for delivered work are set out clearly in every agreement.'],
      ['What does an AI video cost?', 'A 15-second AI video is AED 450, 45 to 60 seconds is AED 750, and one and a half to two minutes is AED 1,300. Picture, voice-over and music are included.'],
      ['Can you combine AI scenes with our own footage?', 'Yes. Send us a sample of your material. We match light, colour and lens, so both can stand in one film.']
    ],
    related: ['video-editing', 'motion-design', 'social-media']
  },
  // ───────────── Media & Production ─────────────
  {
    slug: 'social-media',
    title: 'Social Media',
    phrase: 'Social media content & strategy', // The words people search for; shown above the headline.
    group: 'media',
    icon: 'megaphone',
    menu: 'Content & strategy',
    h1: 'Social media content that keeps you present.',
    intro: 'A clear social media strategy and a steady flow of on-brand content, so your audience sees you regularly and remembers why they follow you.',
    deliverables: [
      ['Content strategy', 'A simple plan for what to post, where and how often.'],
      ['Post & story design', 'Consistent, eye-catching graphics for every platform.'],
      ['Short-form video', 'Reels, TikToks and shorts that fit the way people watch.'],
      ['Content calendar', 'A planned schedule so posting is never last-minute.'],
      ['Profile & highlights design', 'A polished look for bios, covers and highlight icons.'],
      ['Monthly review', 'A simple look at what worked, so the plan keeps improving.']
    ],
    process: [
      ['Audit & goals', 'We look at where you are and what you want social media to do.'],
      ['Plan the content', 'Themes, formats and a calendar that fit your brand.'],
      ['Create & schedule', 'We design and produce the content, ready for approval.'],
      ['Review & improve', 'We check results and adjust the plan month by month.']
    ],
    formats: ['Instagram', 'TikTok', 'LinkedIn', 'Facebook', 'YouTube Shorts', 'Content calendars'],
    faqs: [
      ['Do you post on our accounts for us?', 'We can prepare everything for your approval, or schedule posts on your behalf if you prefer.'],
      ['Which platforms do you cover?', 'All the main ones. We recommend the platforms where your audience really is.'],
      ['Can you create the photos and videos too?', 'Yes. Our photography and videography services can supply fresh content for your channels.']
    ],
    related: ['graphic-design', 'videography', 'ai-video']
  },
  {
    slug: 'videography',
    title: 'Videography',
    phrase: 'Videography & video production', // The words people search for; shown above the headline.
    group: 'media',
    icon: 'video',
    menu: 'Cinematic video production',
    h1: 'Film that shows<br><em>who you are.</em>',
    intro: 'Cinematic video production for brands, events and products, planned with care, filmed beautifully and finished so it is ready to share.',
    deliverables: [
      ['Brand & corporate films', 'Stories about your company, your people and what you do.'],
      ['Commercials & promos', 'Short, polished videos made to promote a product or service.'],
      ['Event coverage', 'Highlights and full coverage of launches, conferences and celebrations.'],
      ['Interviews & testimonials', 'Natural, well-lit conversations that build trust.'],
      ['Product videos', 'Close, clean footage that shows a product at its best.'],
      ['Aerial & specialty shots', 'Extra perspectives where the project calls for them.']
    ],
    process: [
      ['Plan', 'Concept, script, locations and schedule agreed before filming.'],
      ['Shoot', 'Professional camera, sound and lighting on the day.'],
      ['Edit', 'Story, colour and sound shaped into a finished film.'],
      ['Deliver', 'Final files for web, social and broadcast.']
    ],
    formats: ['Brand films', 'Commercials', 'Event highlights', 'Interviews', 'Social cut-downs', '4K delivery'],
    faqs: [
      ['Where do you film?', 'Wherever the project needs. Travel and location details are covered in the proposal.'],
      ['Do you handle the editing too?', 'Yes. We take the project from planning through filming to the final edit.'],
      ['Can you make shorter versions for social media?', 'Yes. We cut vertical and square versions from the main film.']
    ],
    related: ['video-editing', 'photography', 'ai-video']
  },
  {
    slug: 'photography',
    title: 'Photography',
    phrase: 'Professional photography', // The words people search for; shown above the headline.
    group: 'media',
    icon: 'image',
    menu: 'Professional photo shoots',
    h1: 'Product, food and wedding photography<br><em>that earns a second look.</em>',
    intro: 'Professional photo shoots for products, people, places and brands, styled and lit with care and retouched so every image feels finished.',
    deliverables: [
      ['Product photography', 'Clean, detailed images for websites, catalogues and marketplaces.'],
      ['Brand & lifestyle shoots', 'Natural images that show your brand in everyday life.'],
      ['Portraits & team photos', 'Friendly, confident portraits for websites and profiles.'],
      ['Food & hospitality', 'Appealing images for menus, venues and social media.'],
      ['Architecture & interiors', 'Spaces photographed to show their best side.'],
      ['Retouching', 'Careful editing and colour so every image is ready to publish.']
    ],
    process: [
      ['Plan the shoot', 'Shot list, styling and location agreed together.'],
      ['Photograph', 'Professional lighting and direction on the day.'],
      ['Select & retouch', 'We choose the best frames and refine them.'],
      ['Deliver', 'Web-ready and print-ready files, organised for you.']
    ],
    formats: ['Product shots', 'Lifestyle', 'Portraits', 'Interiors', 'Retouched originals', 'Web & print files'],
    faqs: [
      ['How many final images will I get?', 'This is agreed before the shoot and depends on the type of project.'],
      ['Can you shoot at our location?', 'Yes. We can photograph at your site, or arrange a suitable studio or location.'],
      ['Are the images ready for social media?', 'Yes. We export in the sizes and formats you need.']
    ],
    related: ['videography', 'graphic-design', 'social-media']
  },
  {
    slug: 'video-editing',
    title: 'Video Editing',
    phrase: 'Video editing & post-production', // The words people search for; shown above the headline.
    group: 'media',
    icon: 'film',
    menu: 'Post-production & editing',
    h1: 'The cut that<br><em>makes it work.</em>',
    intro: 'Careful post-production that turns raw footage into a clear, engaging video, with story, pacing, colour and sound all working together.',
    deliverables: [
      ['Story editing', 'We shape your footage into a clear story with good rhythm.'],
      ['Colour correction & grading', 'Consistent, natural colour with a look that suits the project.'],
      ['Sound & music', 'Clean dialogue, balanced audio and music that fits the mood.'],
      ['Titles, captions & graphics', 'Subtitles, lower thirds and on-screen graphics added neatly.'],
      ['Social cut-downs', 'Short versions for every platform from one longer edit.'],
      ['Footage clean-up', 'Stabilising, trimming and tidying so the final video looks sharp.']
    ],
    process: [
      ['Receive footage', 'You share the files and a short note about what you want.'],
      ['Rough cut', 'A first edit to check the story and structure.'],
      ['Refine', 'Your feedback shapes the colour, sound and graphics.'],
      ['Deliver', 'Final exports in every format and size you need.']
    ],
    formats: ['YouTube videos', 'Reels & shorts', 'Corporate videos', 'Subtitled versions', 'Highlight reels', '4K export'],
    faqs: [
      ['Can you edit footage that someone else filmed?', 'Yes. Send us your files and we will work from them.'],
      ['How long does an edit take?', 'It depends on length and complexity. We confirm turnaround before we start.'],
      ['Can you add subtitles?', 'Yes. We add accurate captions and can create versions in other languages.']
    ],
    related: ['videography', 'ai-video', 'motion-design']
  },
  {
    slug: 'weekend-tutorials',
    title: 'Weekend Tutorials',
    phrase: 'Creative workshops & tutorials', // The words people search for; shown above the headline.
    group: 'media',
    icon: 'users',
    badge: 'New',
    menu: 'Live creative workshops',
    h1: 'Learn by doing,<br><em>every weekend.</em>',
    intro: 'Friendly live workshops where you learn practical creative skills with us, from design and video to working with AI tools, at a relaxed weekend pace.',
    deliverables: [
      ['Live workshops', 'Real-time sessions where you can ask questions and learn by doing.'],
      ['Design basics', 'Layout, colour, type and simple brand design for beginners.'],
      ['Video & editing skills', 'Shooting, editing and finishing videos with confidence.'],
      ['AI creative tools', 'Practical ways to use AI for images, video and content.'],
      ['Hands-on exercises', 'Small projects to practise during and after the session.'],
      ['Resources to keep', 'Notes, files and links to help you continue on your own.']
    ],
    process: [
      ['Pick a topic', 'Choose a workshop that matches what you want to learn.'],
      ['Join live', 'Take part in the session and follow along step by step.'],
      ['Practise', 'Work on a small project with guidance and feedback.'],
      ['Keep learning', 'Use the resources and join the next session when you are ready.']
    ],
    formats: ['Live online', 'Small groups', 'Beginner friendly', 'Weekend sessions', 'Team workshops', 'Private sessions'],
    faqs: [
      ['Who are the workshops for?', 'Anyone curious about creative skills, from complete beginners to people who want to try new tools.'],
      ['How do I find out about the next session?', 'Send us a message and we will share upcoming topics and dates.'],
      ['Can you run a workshop for my team?', 'Yes. We can plan a private session around your team’s goals.']
    ],
    related: ['ai-video', 'graphic-design', 'video-editing']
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

// ── Demos that live on another server ───────────────────────────────────────
// The website shows only our own address /go/<name>; _redirects says where it leads. robots.txt keeps search engines
// away from /go/, so no page of ours leads Google to the workshop addresses (the owner's wish, 28 December 2026).
const demo = name => `${SITE.url}/go/${name}`;

// ── Client websites (shown on /client-websites.html and in the mega-menu) ────
// Replace each name / url / category with your real client projects.
// ── Live platforms (built end to end; each links to the live product) ──────
export const LIVE_PLATFORMS = [
  { name: 'CodeFarm', url: demo('codefarm'), domain: 'cerevik.com/go/codefarm', icon: 'terminal', tagline: 'AI Workspace by Job Role', description: 'One workspace with ready tools for each job, such as accountant, finance manager and marketing manager: calculators, documents and projects side by side.', features: ['Tools by Job Role', 'VAT Calculator', 'Documents', 'Projects'], impact: 'Pick a role and its tools are ready' },
  { name: 'NexoMedia', url: 'https://nexosmedia.vercel.app/', domain: 'nexosmedia.vercel.app', icon: 'film', tagline: 'Private Media Space', description: 'A private space where a team uploads, browses and views its images and videos. It opens with a passphrase.', features: ['Images & Video', 'Team Uploads', 'Private Access'], impact: 'One place for the media of a team' },
  { name: 'UIForge', url: 'https://www.uiforge.site/', domain: 'uiforge.site', icon: 'grid', tagline: 'AI UI/UX Design Platform', description: 'Describe a screen and UIForge designs it: wireframes, finished mobile and desktop interfaces, and clickable prototypes.', features: ['Wireframes', 'High-Fidelity UI', 'Clickable Prototypes', 'Version History'], impact: 'From a written idea to a screen' },
  { name: 'Alvin~AI', url: 'https://www.alvinai-dev.com/', domain: 'alvinai-dev.com', icon: 'sparkles', tagline: 'AI Image & Video Creation', description: 'Make images from a written idea, restyle your own pictures, replace a background and create short video clips.', features: ['AI Image Generation', 'Image Editing', 'Background Replacement', 'Video Creation'], impact: 'From a few words to a picture' },
  { name: 'WorshipPlatform', url: 'https://www.vineyardchrist.com/', domain: 'vineyardchrist.com', icon: 'users', tagline: 'Church Presentation Platform', description: 'Slides for worship, sermons and announcements, made for a church community. It opens with an account.', features: ['Worship Slides', 'Sermons', 'Announcements', 'Member Sign-in'], impact: 'Everything for the screen on Sunday' },
  { name: 'BuildFlow', url: 'https://www.buildflow-tech.com', domain: 'buildflow-tech.com', icon: 'layers', tagline: 'AI Website & App Builder', description: 'Describe a website or an app in plain English and BuildFlow builds it. A visual editor and one-click publishing come with it.', features: ['AI App Generation', 'Visual Editor', 'One-Click Publishing', 'Code Sync'], impact: 'From a written idea to a working app' },
  { name: 'Pixela', url: 'https://www.pixela-ai.com', domain: 'pixela-ai.com', icon: 'pen', tagline: 'Icons, Animations & UI Kits', description: 'A marketplace for icons, animated graphics and UI kits, with AI tools that make new icons and animations.', features: ['AI Icons', 'Animated Icons', 'UI Kits', 'Arabic-First Design'], impact: 'Design assets, ready to use' },
  { name: 'Global Harvest', url: 'https://www.globalharvest.online/', domain: 'globalharvest.online', icon: 'globe', tagline: 'Church & Ministry Platform', description: 'The online home of Global Harvest Christian Fellowship. Visitors read the daily Bible verse, follow messages and join the ministry’s global platform.', features: ['Bible Verse', 'Messages', 'Global Platform', 'Community Hub'], impact: 'One home for a worldwide ministry' },
  { name: 'ForgeSuite', url: 'https://www.forgesuite.online', domain: 'forgesuite.online', icon: 'folder', tagline: 'Online Office Suite', description: 'Presentations, documents and spreadsheets in one workspace in the browser, with AI help for slides and speaker notes.', features: ['Presentations', 'Documents', 'Spreadsheets', 'AI Slides'], impact: 'Three office tools in one place' },
  { name: 'ForgeCrypto', url: 'https://forge-crypto-omega.vercel.app', domain: 'forge-crypto-omega.vercel.app', icon: 'chart', tagline: 'Crypto Interface Demo', description: 'A design demo of a crypto exchange with live market prices and a demo account. It shows how such a platform can look and work. Nothing is traded on it.', features: ['Interface Demo', 'Live Market Prices', 'Demo Account', 'No Real Trading'], impact: 'A design study for fintech teams', status: 'Demo', inMenu: false }
];

// The menus and the footer leave out platforms marked inMenu: false; the platforms page shows all.
export const MENU_PLATFORMS = LIVE_PLATFORMS.filter(p => p.inMenu !== false);

export const CLIENT_CATEGORIES = [
  { id: 'corporate', title: 'Business & Advisory', icon: 'globe' },
  { id: 'creative', title: 'Creative & Interiors', icon: 'sparkles' },
  { id: 'tech', title: 'Technology & Security', icon: 'cpu' },
  { id: 'lifestyle', title: 'Lifestyle & Community', icon: 'users' },
  { id: 'logistics', title: 'Logistics & Trade', icon: 'grid' }
];

// shot: screenshot of the live website in /assets/img/sites (<shot>.webp and <shot>-sm.webp, plus <shot>-m.webp when phone is set)
export const CLIENT_SITES = [
  { name: 'INOW', shot: 'inow', icon: 'monitor', url: 'https://inowuae.com/', domain: 'inowuae.com', category: 'corporate', tags: ['Trading & ventures, Dubai'] },
  { name: 'UHUD', shot: 'uhud', icon: 'tag', url: 'https://www.uhud.online', domain: 'uhud.online', category: 'lifestyle', tags: ['Desert streetwear'] },
  { name: 'Malath Connect', shot: 'malath-connect', icon: 'pin', url: 'https://connect.malathinvestment.com/', domain: 'connect.malathinvestment.com', category: 'corporate', tags: ['Investment projects, Abu Dhabi'] },
  { name: 'CREAIVA', shot: 'creaiva', phone: true, icon: 'pen', url: 'https://creaiva.online/', domain: 'creaiva.online', category: 'creative', tags: ['AI media agency'] },
  { name: 'MTS GmbH', shot: 'mts', phone: true, icon: 'scan', url: 'https://mtsonline.de/', domain: 'mtsonline.de', category: 'logistics', tags: ['Hamburg customs & shipping'] },
  { name: 'ITSEC', shot: 'itsec', icon: 'shield', url: 'https://www.itsecnow.com', domain: 'itsecnow.com', category: 'tech', tags: ['Cybersecurity, Dubai'] },
  { name: 'SecureVisa', shot: 'securevisa', icon: 'check', url: 'https://www.securevisanow.com', domain: 'securevisanow.com', category: 'corporate', tags: ['UAE licensing & compliance'] },
  { name: 'Arcane', shot: 'arcane', icon: 'cube', url: 'http://arcane.ae/', domain: 'arcane.ae', category: 'creative', tags: ['Sculptural GRG interiors'] },
  { name: 'Alvin Jampazar', shot: 'alvin-jampazar', icon: 'pen', url: 'https://www.alvinjampazar.com/', domain: 'alvinjampazar.com', category: 'creative', tags: ['Designer & AI specialist'] },
  { name: 'FPH Ice Plant', shot: 'fph', phone: true, icon: 'layers', url: 'http://fphiceplant.com/', domain: 'fphiceplant.com', category: 'corporate', tags: ['Tube ice, Philippines'] },
  { name: 'Koll', shot: 'koll', icon: 'target', url: 'http://www.koll.ae/', domain: 'koll.ae', category: 'corporate', tags: ['Regulatory advisory, UAE'] },
  { name: 'ILS', shot: 'ils', icon: 'send', url: 'https://www.ilsmtc.com/', domain: 'ilsmtc.com', category: 'logistics', tags: ['Freight forwarding, Dubai'] },
  { name: 'Tina Ramos Photography', shot: 'tina-ramos', icon: 'image', url: 'https://www.tinaramos.online/', domain: 'tinaramos.online', category: 'creative', tags: ['Event photographer'] },
  { name: 'Malath', shot: 'malath', icon: 'pin', url: 'https://www.malathinvestment.com', domain: 'malathinvestment.com', category: 'tech', tags: ['Smart kiosk destinations'] },
  { name: 'Alcon', shot: 'alcon', icon: 'sparkles', url: 'https://www.alcon-online.site/', domain: 'alcon-online.site', category: 'creative', tags: ['AI marketing studio'] },
  { name: 'Kangen Water 4 Life', shot: 'kangen', icon: 'wave', url: 'https://kangenwateralife4u.com/', domain: 'kangenwateralife4u.com', category: 'lifestyle', tags: ['Alkaline water wellness'] },
  { name: 'Global Harvest', shot: 'global-harvest', icon: 'globe', url: 'https://www.globalharvest.online/', domain: 'globalharvest.online', category: 'lifestyle', tags: ['Church & ministry'] },
  { name: 'Alvin Workspace', icon: 'clock', url: 'https://alvin-workflow.online/', domain: 'alvin-workflow.online', category: 'tech', tags: ['Project report history'] }
];

// ── Brand presentations and interactive screen projects ────────────────────
export const BRANDING_PROJECTS = [
  { name: 'Dar Albahja B', url: demo('dar-albahja-b'), label: 'Brand direction B', summary: 'Explore the Dar Albahja B logo and brand presentation.' },
  { name: 'Dar Albahja A', url: demo('dar-albahja-a'), label: 'Brand direction A', summary: 'Explore the Dar Albahja A logo and brand presentation.' }
];

// Client brand identity guidelines. Pages are images in /assets/books/<slug>/ (no PDF is published); covers in /assets/img/brand-books
export const BRAND_BOOKS = [
  { slug: 'idevant', name: 'Idevant', sector: 'Advertising & AI creative', line: 'Every idea takes shape.', pages: 34 },
  { slug: 'nexosphere', name: 'NexoSphere', sector: 'Commerce & community', line: 'One world. More possibilities.', pages: 38 },
  { slug: 'purely-freeze', name: 'Purely Freeze', sector: 'Packaged ice, Dubai', line: 'Clarity. In every detail.', pages: 36 },
  { slug: 'nexo-tv', name: 'Nexo TV', sector: 'AI film streaming', line: 'Cinema, reimagined.', pages: 36 },
  { slug: 'fph', name: 'Fourth Pacific Holdings', short: 'FPH', sector: 'Corporate holding group', line: 'Building businesses. Creating legacies.', pages: 29 }
];

// Logo and brand identity presentations. Pages are images in /assets/books/<slug>/; covers in /assets/img/logo-branding
// ratio = page width / height (16:9 slides 1.778, landscape A4 1.414)
export const LOGO_DECKS = [
  { slug: 'habit-mahshi', name: 'Habit Mahshi', sector: 'Restaurant', scope: 'Logo, packaging & signage', pages: 44, ratio: 1.778 },
  { slug: 'salam', name: 'Salam', sector: 'Children\'s care organisation', scope: 'Full identity & wayfinding', pages: 55, ratio: 1.414 },
  { slug: 'dsps', name: 'Aldhia Scientific Private School', short: 'DSPS', sector: 'Private school', scope: 'Logo, stationery & signage', pages: 34, ratio: 1.778 },
  { slug: 'almasar', name: 'Al Masar', sector: 'Food company', scope: 'Logo, fleet & uniform', pages: 29, ratio: 1.778 },
  { slug: 'bakepoint', name: 'Bake Point', sector: 'Bakery', scope: 'Logo, packaging & signage', pages: 48, ratio: 1.778 },
  { slug: 'artistic-imagery', name: 'Artistic Imagery', sector: 'AI creative studio, Dubai', scope: 'Brand profile & services', pages: 42, ratio: 1.414 }
];

// Logo and brand films (Google Drive videos, played in an in-page dialog)
export const BRAND_FILMS = [
  { name: 'Mac Millan Trust', part: 'Direction 1 · Monogram', url: '/media/brand-mac-millan-trust-1.mp4', original: 'https://drive.google.com/file/d/15cRIcXl_4T_yuIQWLERjJsQRiDKz4QtD/view', cover: 'assets/img/brand-films/mac-millan-trust-1.webp', summary: 'Logo proposal, applications and a 3D brand film.', length: '7:13' },
  { name: 'Mac Millan Trust', part: 'Direction 2 · Skyline', url: '/media/brand-mac-millan-trust-2.mp4', original: 'https://drive.google.com/file/d/1TjrZ7dOELt1kYZRN23gnsPFpelrtc4VJ/view', cover: 'assets/img/brand-films/mac-millan-trust-2.webp', summary: 'Logo proposal, applications and a 3D brand film.', length: '5:30' }
]

export const INTERACTIVE_PROJECTS = [
  { name: 'ILS Summit', url: demo('ils-summit'), label: 'Event experience', summary: 'Explore the ILS Summit interactive screen project.' },
  { name: 'HFGC Expo 2026', url: 'https://hfgc-expo2026.online/', label: 'Welcome kiosk', summary: 'Explore the HFGC Expo 2026 hospitality kiosk.' },
  { name: 'ITSEC & SVG', url: demo('itsec-svg'), label: 'Brand experience', summary: 'Explore the ITSEC & SVG interactive screen project.' }
];

/** The sample proposal on the Social Media page: one month of posts for one clinic. Pictures: assets/books/orthosports (large) and assets/img/social (cards). */
export const SAMPLE_PROPOSAL = {
  slug: 'orthosports', name: 'OrthoSports', url: demo('orthosports'), pages: 25, ratio: .8,
  themes: [['movement', 'Movement'], ['people', 'People'], ['care', 'Care'], ['education', 'Education'], ['digital', 'Digital']],
  posts: [['Move with confidence', 'movement'], ['Your next chapter starts with movement', 'movement'], ['Expert care. Human connection.', 'people'], ['Strength begins with support', 'care'], ['Back to what you love', 'movement'], ['Every step matters', 'care'], ['Make room for recovery', 'care'], ['Care that moves with you', 'movement'], ['Meet your movement team', 'people'], ['A stronger tomorrow', 'care'], ['Your shoulders carry a lot', 'education'], ['Small steps. Meaningful progress.', 'care'], ['Built around you', 'people'], ['From desk to movement', 'education'], ['The science of movement', 'education'], ['Beyond the finish line', 'movement'], ['Confidence in every consultation', 'people'], ['Recovery has a rhythm', 'care'], ['A better digital care journey', 'digital'], ['People behind the care', 'people'], ['Leadership with purpose', 'people'], ['Welcome to your next step', 'care'], ['Movement for every generation', 'movement'], ['Discover your care pathway', 'digital'], ['Health. Wellness. Fitness.', 'movement']]
};

/** The price list, given by the owner. The Pricing page, the assistant and the questions about cost all read it.
    was: the amount that is crossed out, and why it is a real one:
      'Before' is the price this page showed until December 2026; 'Month by month' is the same work without the agreement;
      the others are the same amount of work at the rate of the smallest package. Never put in an amount nobody could have paid.
    gives: what is in the package; not: what is not, and the conditions. The Pricing page shows the second list in grey, without a tick. */
const FILM_TOOLS = ['Picture by Seedance 2.6 on Higgsfield', 'Voice-over by ElevenLabs', 'Background music by Suno AI'];
const SITE_TOOLS = ['WhatsApp widget', 'AI chatbot', 'Lead form'];
export const PRICES = [
  { id: 'ai-video', title: 'AI video', interest: 'ai-video', line: 'Picture, voice and music in one price.', plans: [
    { name: '15 seconds', aed: 450, was: [900, 'Before'], gives: FILM_TOOLS },
    { name: '45–60 seconds', aed: 750, was: [2500, 'Before'], gives: FILM_TOOLS },
    { name: '1:30–2 minutes', aed: 1300, was: [4500, 'Before'], gives: FILM_TOOLS }
  ] },
  { id: 'social', title: 'Social media management', interest: 'social-media', line: 'Your Facebook and Instagram, filled and looked after.', plans: [
    { name: '15 days', aed: 900, gives: ['10 static posts', '2 AI videos, 15-second stories'], not: ['Facebook and Instagram only'] },
    { name: '1 month', aed: 1700, was: [1800, '30 days at the 15-day price'], gives: ['22 static posts', '4 AI videos'], not: ['Facebook and Instagram only'] },
    { name: '1-year agreement', aed: 1360, per: 'a month', was: [1700, 'Month by month'], gives: ['22 static posts every month', '4 AI videos every month'], not: ['Facebook and Instagram only', '50% down payment'] }
  ] },
  { id: 'websites', title: 'Websites', interest: 'web-ui-ux-design', line: 'Every website answers your visitors from day one.', plans: [
    { name: 'Starter', size: '1 page', aed: 850, gives: [...SITE_TOOLS, '1 month of support'], not: ['Domain not included'] },
    { name: 'Essential', size: '1 to 10 pages', aed: 2400, was: [8500, '10 pages at the one-page price'], gives: [...SITE_TOOLS, '1 month of support'], not: ['Domain not included'] },
    { name: 'Pro', size: '1 to 30 pages', aed: 4500, was: [25500, '30 pages at the one-page price'], gives: [...SITE_TOOLS, '1 month of support', 'Domain included for 1 year', 'Professional email with Microsoft 365 for 1 year'] }
  ] },
  { id: 'branding', title: 'Logo and branding', interest: 'brand-identity', line: 'You keep the original Adobe Illustrator file.', plans: [
    { name: 'Starter', size: '1 to 4 pages', aed: 450, gives: ['Logo only', 'Original Adobe Illustrator file'] },
    { name: 'Essential', size: '1 to 25 pages', aed: 2000, was: [2812, '25 pages at the Starter rate'], gives: ['Logo and branding', 'Original Adobe Illustrator file'] },
    { name: 'Pro', size: '1 to 60 pages', aed: 4700, was: [6750, '60 pages at the Starter rate'], gives: ['Logo, branding and full identity', 'Original Adobe Illustrator file', 'Interactive PDF', 'Company profile', 'Stationery mockup', 'Business card', 'Letterhead', 'Stamp', 'Email signature'] }
  ] },
  { id: 'screens', title: 'Interactive screens', interest: 'other', line: 'For a kiosk, an event booth, a television or a menu tablet.', plans: [
    { name: 'Starter', size: '1 to 5 pages', aed: 2400, gives: ['Touch design for your screen', 'Kiosk, booth, television or tablet'], not: ['Screen hardware not included'] },
    { name: 'Essential', size: '1 to 15 pages', aed: 3100, was: [7200, '15 pages at the Starter rate'], gives: ['Touch design for your screen', 'Kiosk, booth, television or tablet'], not: ['Screen hardware not included'] },
    { name: 'Pro', size: '16 to 30 pages', aed: 3850, was: [14400, '30 pages at the Starter rate'], gives: ['Touch design for your screen', 'Kiosk, booth, television or tablet'], not: ['Screen hardware not included'] }
  ] }
];
/** Prices that stand on a landing page only (the owner's wish, 27 December 2026). The assistant knows them, the Pricing page does not show them. */
const MOTION_TOOLS = ['Storyboard before we animate', 'Your logo and your brand colours', 'Files for every platform you use', 'Two rounds of changes'];
export const LANDING_PRICES = [
  { id: 'motion', title: 'Motion design', interest: 'motion-design', line: 'Moving words, shapes and logos.', plans: [
    { name: '1–15 seconds', aed: 300, gives: MOTION_TOOLS },
    { name: '30–60 seconds', aed: 450, gives: MOTION_TOOLS },
    { name: '1–2 minutes', aed: 700, gives: MOTION_TOOLS }
  ] }
];
export const money = n => n.toLocaleString('en-US');
export const inUsd = aed => money(Math.round(aed / 3.6725));
