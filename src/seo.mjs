import { existsSync } from 'node:fs';
import { BRAND_FILM, brandFilmData } from './brand-film.mjs';
import { talkFilmEntry } from './talk-film.mjs';
import { SERVICE_AR_FLOW, FAQ_AR_REGION } from './locales/ar-services.mjs';
import { SERVICE_AR, SERVICE_DETAILS } from './locales/ar.mjs';
import { translate, pageURL } from './i18n.mjs';
// ─────────────────────────────────────────────────────────────────────────────
//  CEREVIK — SEO: titles, descriptions, keywords and schema.org structured data
//  Everything here is rendered into each page's <head> by layout.mjs.
// ─────────────────────────────────────────────────────────────────────────────
import { PIECES, COLLECTIONS } from './work-data.mjs';
import { FILM_SERVICES } from './film-services.mjs';
import { FILMS, videoData, PUBLISHED } from './films.mjs';
import { SITE, PUBLIC_TEAM as TEAM, PRICES, MARKETS, BRAND_BOOKS, LOGO_DECKS, INTERACTIVE_PROJECTS, SERVICES, SERVICE_GROUPS, PLATFORMS, LIVE_PLATFORMS, CLIENT_SITES } from './site.mjs';

// The countries we work for from our studio. This describes the business; it is no promise about rankings.
const PLACES = [{ '@type': 'City', name: 'Dubai' }, ...MARKETS.map(m => ({ '@type': 'Country', name: m.name }))];
/** Where we work, in the language of the page. */
const places = (lang, list = PLACES) => lang === 'ar' ? list.map(p => ({ ...p, name: translate(p.name) })) : list;

const BRAND_KEYWORDS = ['CEREVIK', 'AI advertising specialist media', 'AI advertising agency', 'creative studio', 'intelligent brand experiences'];

// Page-specific SEO. `title` is the search-result title (the site name is added for you).
const SERVICE_SEO = {
  'brand-identity': { title: 'Brand Identity & Logo Design in Dubai and the UAE', description: 'Brand identity, logo design and guidelines for Dubai and UAE businesses. English and Arabic brand materials from a remote creative studio.', keywords: ['brand identity design', 'logo design', 'branding agency', 'brand guidelines', 'rebranding', 'visual identity', 'brand strategy', 'brand naming'] },
  'web-ui-ux-design': { title: 'UI/UX Design for Custom Websites & Web Apps', description: 'Custom websites, web apps and dashboards for UAE companies: user flows, wireframes, prototypes and design systems, in Arabic and English.', keywords: ['web UI UX design', 'custom website design', 'UX design agency', 'mobile app design', 'web design services', 'responsive website design', 'wireframes and prototypes', 'design system'] },
  'seo': { title: 'SEO Services: Get Found on Google & AI Search', description: 'SEO services explained simply: website check-up, keyword research, content, speed, technical and local SEO in English and Arabic. See how a search works.', keywords: ['SEO services', 'search engine optimisation', 'SEO agency', 'local SEO', 'technical SEO', 'on-page SEO', 'keyword research', 'Arabic SEO', 'SEO Dubai'] },
  'graphic-design': { title: 'Graphic Design for Print & Digital Marketing', description: 'Graphic design for campaigns, print, packaging, presentations and digital marketing. Clear, distinctive artwork delivered ready to publish.', keywords: ['graphic design services', 'print design', 'packaging design', 'marketing design', 'campaign key visuals', 'brochure design', 'social media graphics', 'presentation design'] },
  'white-label': { title: 'White Label Websites: Browse 97 Design Choices', description: 'Browse 97 white label website design references by industry. Preview a design, choose your favourite and enquire about a website tailored to your brand.', keywords: ['white label websites', 'white label web design', 'rebrandable website templates', 'website reseller', 'agency white label', 'ready-made website', 'website templates for agencies'] },
  'motion-design': { title: 'Motion Graphics & Logo Animation for UAE Brands', description: 'Create motion graphics, logo animation, explainer videos and social ads for Dubai and UAE campaigns, with English and Arabic versions.', keywords: ['motion design', 'motion graphics', 'logo animation', 'animated logo', 'kinetic typography', 'social media animation', 'video effects', 'animated titles'] },
  '2d-animation': { title: '2D Animation & Explainer Video Production', description: '2D animation for explainer videos, education and storytelling. Script, character design, voice-over and animation from one creative team.', keywords: ['2D animation', 'explainer video', 'animated explainer video', 'educational animation', 'character animation', 'whiteboard animation', 'animation studio', 'animated video production'] },
  '3d-animation': { title: '3D Animation & Architectural Visualisation UAE', description: '3D architecture, property visualisation and product animation for UAE projects. Explore renders and walkthrough concepts for your brief.', keywords: ['3D animation', 'architectural visualization', 'product animation', '3D rendering', '3D walkthrough', '3D product visualization', 'CGI', '3D logo animation'] },
  'ai-video': { title: 'AI Video Production Company: Brand Films & Ads', description: 'An AI video production company for brand films, commercials and product films. Photorealistic scenes, directed, edited and finished by people. Watch real films.', keywords: ['AI video production', 'AI video generation', 'AI video agency', 'generative AI video', 'image to video', 'AI commercials', 'AI brand video', 'AI advertising videos'] },
  'social-media': { title: 'Social Media Content & Strategy Services', description: 'Social media content and strategy: a clear plan, on-brand posts, stories and short videos for Instagram, TikTok, LinkedIn and more.', keywords: ['social media management', 'social media content', 'social media strategy', 'content creation', 'Instagram content', 'TikTok content', 'short-form video', 'content calendar'] },
  'videography': { title: 'Cinematic Videography & Corporate Video Production', description: 'Videography and video production for brands, events and products: corporate films, commercials, interviews and event coverage, filmed and edited.', keywords: ['videography', 'corporate video production', 'brand film', 'commercial video production', 'event videography', 'product video', 'video production company', 'testimonial video'] },
  'photography': { title: 'Professional Photography: Product, Brand & Portrait', description: 'Professional photography for products, brands, portraits, food and interiors. Styled, lit and retouched so every image is ready to publish.', keywords: ['professional photography', 'product photography', 'brand photography', 'corporate portraits', 'food photography', 'interior photography', 'photo shoot', 'photo retouching'] },
  'video-editing': { title: 'Video Editing & Post-Production Services', description: 'Video editing and post-production: story edit, colour grading, sound, captions and social cut-downs for YouTube, Reels and corporate video.', keywords: ['video editing services', 'post production', 'colour grading', 'YouTube video editing', 'reels editing', 'corporate video editing', 'subtitles and captions', 'video editor'] },
  'weekend-tutorials': { title: 'Weekend Creative Workshops & Online Tutorials', description: 'Live weekend creative workshops: learn design, video editing and AI creative tools in friendly, hands-on online sessions for beginners and teams.', keywords: ['creative workshops', 'online design course', 'video editing course', 'AI tools workshop', 'weekend tutorials', 'learn graphic design', 'live online classes', 'creative training for teams'] }
};

const PAGE_SEO = {
  'index.html': {
    title: 'CEREVIK | AI Film & Video Production, Ads & Branding',
    description: 'AI video production, advertising, branding and web design for Dubai and the UAE, Singapore, Australia, New Zealand, Canada and the USA. Watch our films.',
    keywords: ['AI video production company', 'AI creative agency', 'AI commercials', 'AI video production Dubai', 'AI advertising agency Dubai', 'AI video production Singapore', 'AI video production Australia', 'AI video production New Zealand', 'AI video production Canada', 'AI commercials USA', 'brand identity design', 'web design', 'graphic design', 'animation studio', 'digital platforms', 'video production', 'creative agency']
  },
  'services.html': {
    title: 'Advertising Services: AI Video, Branding & Web Design',
    description: 'Advertising and creative services from one studio: AI video, brand identity, web and graphic design, animation, social media, videography and photography.',
    keywords: ['creative services', 'design services', 'video and animation services', 'media production', 'AI video', 'branding', 'web UI UX design', 'photography', 'videography']
  },
  'platforms.html': {
    title: 'Digital Platforms: SaaS, AI Tools & Web Apps We Built',
    description: `${LIVE_PLATFORMS.length} digital platforms we designed and built: an AI website builder, a UI design tool, an online office suite, an icon marketplace and more.`,
    keywords: ['digital platform development', 'SaaS platform development', 'web app development', 'AI platform', 'custom web platforms', 'full-stack development', 'software development', 'UIForge', 'Alvin~AI', 'BuildFlow', 'Pixela', 'ForgeSuite']
  },
  'client-websites.html': {
    title: 'Client Websites: Live Projects Designed & Built',
    description: `Explore ${CLIENT_SITES.length} client websites, including INOW and CREAIVA, across corporate, creative, technology and other industries.`,
    keywords: ['client websites', 'website portfolio', 'web design portfolio', 'business websites', 'corporate website design', 'real estate website', 'logistics website', 'cybersecurity website']
  },
  'logo-branding.html': { title: 'Logo Branding: Identity Decks, Brand Books & Films', description: 'Logo and identity presentations for Habit Mahshi, Salam, DSPS, Al Masar, Bake Point and Artistic Imagery, Mac Millan Trust brand films and full brand books.', keywords: ['logo branding', 'logo design Dubai', 'brand identity presentation', 'brand book', 'brand guidelines', 'logo reveal', 'Habit Mahshi', 'Bake Point', 'Al Masar', 'Salam', 'Dar Albahja'] },
  'interactive-screens.html': { title: 'Interactive Kiosk & Touch Screen Design in the UAE', description: 'Interactive touch screen design for events and showrooms in the UAE. Explore real CEREVIK work including ILS Summit and ITSEC & SVG.', keywords: ['interactive screens', 'touch kiosk design', 'expo kiosk', 'interactive experience', 'event screens'] },
  'work.html': {
    title: 'Our Work: AI Films, Websites, Brands & Photography',
    description: 'Real CEREVIK work you can open: AI films, live websites, brand books, logos, interactive screens and photography for brands in the UAE and the Philippines.',
    keywords: ['creative portfolio', 'AI film portfolio', 'AI video examples', 'website portfolio Dubai', 'branding portfolio', 'logo design portfolio', 'food photography portfolio', 'interactive screen projects']
  },
  'blog.html': { title: 'Blog: AI Video, Advertising & Web Design Advice', description: 'Articles for people planning an AI film, an ad campaign, a website or a platform: costs, briefs and practical steps from the CEREVIK studio.', keywords: ['AI video blog', 'AI advertising articles', 'AI filmmaking guide', 'web design advice'] },
  'about.html': {
    title: 'About CEREVIK: An AI Advertising & Film Studio',
    description: 'About CEREVIK, an AI advertising specialist media studio. Our name, our symbol, our approach and the people who direct the intelligence.',
    keywords: ['about CEREVIK', 'AI creative studio', 'AI advertising specialist media', 'brand story', 'creative team', 'creative careers']
  },
  'partnerships.html': { title: 'Creative Partnerships & Investment – Dubai & GCC', description: 'Explore agency production partnerships, commercial collaboration and strategic growth conversations with CEREVIK, serving Dubai, the UAE and the GCC.', keywords: ['creative production partner Dubai', 'AI creative agency collaboration UAE', 'strategic partnerships GCC', 'creative technology studio'] },
  'films.html': { title: 'AI Film Portfolio: Brand Films, Ads & Short Films', description: 'Watch AI films by CEREVIK in full: presenter ads for SecureVisa Group, product ads for ITSEC, a cinematic concept film and an action short.', keywords: [] },
  'pricing.html': { title: 'AI Video, Website and Branding Prices in AED', description: 'Package prices in AED: AI video from 450, social media from 900, websites from 850, logos from 450 and interactive screens from 2,400, by CEREVIK.', keywords: [] },
  // The pages for ads with a price list (src/pages/landing.mjs). Their titles speak of one price, so they do not stand in the way of the service pages.
  'ai-video-film.html': { title: 'AI Video Prices & Packages from AED 450', description: 'A 15-second AI film with picture, voice-over and music costs AED 450. Pick a length, send the form and CEREVIK answers within one business day.', keywords: ['AI video for business', 'AI video price AED', 'AI video ad Dubai', 'AI film UAE'] },
  'website-design.html': { title: 'Small Business Website Packages from AED 850', description: 'One page costs AED 850, up to 10 pages AED 2,400. Every website has a WhatsApp widget, an AI chatbot, a lead form and one month of support.', keywords: ['business website Dubai', 'website price AED', 'website with AI chatbot', 'website design UAE'] },
  'logo-design.html': { title: 'Logo Design for UAE Businesses from AED 450', description: 'See your business name as a logo in four styles. A logo costs AED 450, a full brand identity AED 4,700, always with the original Adobe Illustrator file.', keywords: ['logo design Dubai', 'logo price AED', 'logo and branding UAE', 'business logo'] },
  'motion-design-video.html': { title: 'Motion Graphics Video in the UAE from AED 300', description: 'Type your business name and see it move. A motion design video of up to 15 seconds costs AED 300, up to 60 seconds AED 450, up to 2 minutes AED 700.', keywords: ['motion design Dubai', 'motion graphics price AED', 'logo animation UAE', 'explainer video UAE'] },
  'platform-development.html': { title: 'Custom Digital Platform Development for Dubai & UAE', description: 'Build a custom business platform, client portal or AI-powered application with CEREVIK. Explore examples and request a tailored quote for Dubai and the UAE.', keywords: ['digital platform development Dubai', 'custom web app development UAE', 'client portal development', 'AI application development', 'business dashboard'] },
  // The seven pages with a tailored quote (src/pages/campaigns/). Each one speaks of a buyer the service pages do not name in their titles.
  'ai-real-estate-video.html': { title: 'AI Real Estate Video Production for Dubai & UAE', description: 'Cinematic property films from drawings, renders and floor plans. Off-plan visualization, launch films and investor videos in English and Arabic. Custom quote.', keywords: ['AI real estate video production Dubai', 'real estate video production UAE', 'off-plan property marketing video', 'architectural AI visualization', 'luxury real estate video Dubai'] },
  'luxury-ai-commercials.html': { title: 'Luxury AI Commercial Production in Dubai & UAE', description: 'AI commercials for perfume, jewelry, cars, fashion and hotels. Creative direction, storyboard, film and social formats, in confidence. Custom quote.', keywords: ['luxury AI commercial production', 'AI perfume video production', 'luxury brand video production UAE', 'premium AI video commercials', 'AI jewelry advertising'] },
  'food-photography.html': { title: 'Restaurant Food Photography in Dubai & UAE', description: 'Menu photography, Arabic food photography, delivery app pictures and menu design for restaurants, cafés and food brands. See real work and ask for a quote.', keywords: ['restaurant food photography', 'professional menu photography', 'Arabic food photography', 'restaurant photography Dubai', 'food photography for delivery apps'] },
  'corporate-ai-films.html': { title: 'Corporate AI Video Production in Dubai & UAE', description: 'Company profile films, founder stories, vision films and investor presentations made with AI tools and real direction, in English and Arabic. Custom quote.', keywords: ['corporate AI video production Dubai', 'corporate film production UAE', 'AI company profile video', 'investor presentation film', 'executive storytelling video'] },
  'white-label-creative-services.html': { title: 'White Label Creative Services for Agencies', description: 'White label websites, AI video, design, motion and branding for agencies. Your name on the work, our team behind it. Based in the Philippines, working online.', keywords: ['white label creative agency', 'white label design services', 'white label AI video production', 'creative outsourcing Philippines', 'creative production partner for agencies'] },
  'ai-product-advertising.html': { title: 'AI Product Advertising & Product Photography', description: 'AI product photos and commercials for online shops, retail and new brands. Your real packaging in new scenes, sized for every channel. Custom quote.', keywords: ['AI product advertising', 'AI product commercials', 'AI product photography Dubai', 'e-commerce video production', 'product launch video production'] },
  'business-partnership.html': { title: 'Business Partnership: AI & Creative Production', description: 'Partner with CEREVIK: agency, white label, referral, technology and regional partnerships between the Philippines, the UAE and other markets. Apply online.', keywords: ['creative agency partnership', 'AI business partnership', 'digital agency collaboration', 'business partnership UAE Philippines', 'international creative production partner'] },
  'interactive-screen-design.html': { title: 'Interactive Kiosk Design in the UAE from AED 2,400', description: 'Touch a live kiosk with your business name on it. Screen design for kiosks, event booths, televisions and tablets: up to 5 pages cost AED 2,400.', keywords: ['interactive screen Dubai', 'touch screen kiosk design', 'digital kiosk UAE', 'event touch screen'] },
  'case-studies.html': { title: 'UAE AI Video, Website & Digital Platform Case Studies', description: 'Explore CEREVIK projects for SecureVisa, ITSEC and Malath Connect in Dubai and Abu Dhabi: AI films, websites, screens and digital platforms.', keywords: [] },
  'contact.html': {
    title: 'Contact CEREVIK: Start Your Project',
    description: 'Start a project with CEREVIK. Share your brief for AI video, branding, web design, animation or photography and a strategist replies within one business day.',
    keywords: ['contact CEREVIK', 'start a project', 'request a quote', 'creative project brief', 'hire a creative studio', 'AI video quote']
  },
  'where-we-work.html': { title: 'AI Video Studio: UAE, Singapore, Australia & USA', description: 'Remote AI video, branding and web design for the UAE, Saudi Arabia, Qatar, Singapore, Australia, New Zealand, Canada, the USA, Spain and the Philippines.', keywords: ['AI creative agency Dubai', 'AI video production Singapore', 'web design studio Australia', 'branding agency Canada', 'AI commercials USA', 'remote creative studio'] },
  'privacy.html': { title: 'Privacy Notice', description: 'How CEREVIK handles the information you share through this website. Plain language, no surprises.', keywords: ['privacy notice'] },
  'terms.html': { title: 'Terms of Use', description: 'Terms for using the CEREVIK website, design references, project enquiries and creative services information.', keywords: ['CEREVIK terms of use', 'website terms'] },
  'admin.html': { title: 'Admin', description: 'Private CEREVIK analytics workspace.', keywords: [] },
  '404.html': { title: 'Page not found', description: 'This page could not be found. Return to the CEREVIK home page.', keywords: [] }
};

// Search titles that say what each platform is.
const PLATFORM_TITLES = {
  studio: 'CEREVIK Studio: Client Workspace & Approvals',
  'creative-lab': 'AI Creative Lab: AI Image, Video & Voice Production',
  'brand-hub': 'Brand Hub: Brand Asset Management Portal',
  insights: 'Campaign Intelligence: Creative Analytics Dashboard'
};
// Search results cut long texts, so a description ends with a whole word.
const short = (text, max = 158) => text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:—–-]+$/, '')}…`;

const PLATFORM_SEO = {
  studio: ['client workspace app', 'creative project review', 'mobile client portal', 'creative approvals'],
  'creative-lab': ['AI creative lab', 'generative AI production', 'prompt systems', 'AI image and video generation'],
  'brand-hub': ['brand asset management', 'brand portal', 'brand guidelines hub', 'digital asset management'],
  insights: ['campaign analytics', 'creative performance dashboard', 'marketing intelligence', 'creative analytics']
};

export function seoFor(page) {
  const lang = page.lang || 'en';
  page = { ...page, path: page.sourcePath || page.path };
  const slug = page.path.replace(/^(services|platforms|films|guides|blog)\//, '').replace(/\.html$/, '');
  const own = page.filmService || page.film || page.guide;
  let m = own ? { ...own.seo, keywords: [] } : PAGE_SEO[page.path];
  if (!m && page.path.startsWith('services/')) {
    const s = SERVICES.find(x => x.slug === slug);
    const g = SERVICE_GROUPS.find(x => x.id === s.group);
    m = { ...SERVICE_SEO[slug], keywords: [...(SERVICE_SEO[slug].keywords), g.title.toLowerCase() + ' services'] };
  }
  if (!m && page.path.startsWith('platforms/')) {
    const p = PLATFORMS.find(x => x.slug === slug);
    m = {
      title: PLATFORM_TITLES[slug] || `${p.title} | Digital Platform`,
      description: short(p.intro),
      keywords: [p.title, ...(PLATFORM_SEO[slug] || []), 'digital platform', 'creative platform']
    };
  }
  m = m || { title: page.title, description: page.description, keywords: [] };
  if (lang === 'ar') {
    const service = SERVICE_AR[slug];
    const title = page.guide?.seoAr?.title || AR_PAGE_TITLES[page.path] || service?.[0] || translate(page.title);
    m = {title: `${title} | CEREVIK`, description: page.guide?.seoAr?.description || AR_PAGE_DESCRIPTIONS[page.path] || service?.[2] || 'استكشف أعمال وخدمات CEREVIK في التصميم والإنتاج بالذكاء الاصطناعي والمواقع والمنصات الرقمية لعملاء دبي والإمارات والفلبين.', keywords: ['إنتاج فيديو بالذكاء الاصطناعي دبي','تصميم هوية بصرية الإمارات','تصميم مواقع دبي','إنتاج أفلام بالذكاء الاصطناعي','CEREVIK', service?.[0] || title]};
  }
  const kw = [...new Set([...m.keywords, ...(lang === 'ar' ? ['خدمات إبداعية دبي والإمارات'] : [...BRAND_KEYWORDS, 'creative services Dubai', 'AI production UAE', 'creative agency Singapore', 'creative studio Australia', 'video production Canada', 'AI video agency USA'])])].join(', ');
  const title = lang === 'ar' || page.path === 'index.html' ? m.title : `${m.title} | ${SITE.name}`;
  return { title, description: m.description, keywords: kw, noindex: page.path === '404.html' || !!page.noindex };
}

// ── Structured data ─────────────────────────────────────────────────────────
const U = (p, lang = 'en') => pageURL(p, lang);
const ORG = `${SITE.url}/#organization`;
const WEB = `${SITE.url}/#website`;
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const AR_PAGE_TITLES = {
 'blog.html':'مدونة CEREVIK: الفيديو بالذكاء الاصطناعي والإعلان والتصميم',
 'platform-development.html':'تطوير منصات رقمية وتطبيقات أعمال في دبي والإمارات',
 'ai-real-estate-video.html':'إنتاج فيديو عقاري بالذكاء الاصطناعي في دبي والإمارات',
 'luxury-ai-commercials.html':'إنتاج إعلانات فاخرة بالذكاء الاصطناعي في دبي والإمارات',
 'food-photography.html':'تصوير الطعام الاحترافي وقوائم المطاعم في دبي والإمارات',
 'corporate-ai-films.html':'إنتاج أفلام الشركات بالذكاء الاصطناعي في دبي والإمارات',
 'white-label-creative-services.html':'خدمات الإنتاج الإبداعي للوكالات بالعلامة البيضاء',
 'ai-product-advertising.html':'إعلانات المنتجات وتصويرها بالذكاء الاصطناعي',
 'business-partnership.html':'شراكات تجارية وفرص تعاون في الذكاء الاصطناعي والإبداع',
 'partnerships.html':'الشراكات وفرص التعاون والاستثمار في دبي والخليج',
 'services/web-ui-ux-design.html':'تصميم واجهات UI/UX للمواقع والتطبيقات المخصصة',

 // The services say for whom, like their English titles. The studio works remotely, so: for clients in Dubai and the Emirates.
 'services/brand-identity.html':'تصميم الهوية البصرية لعملاء دبي والإمارات', 'services/graphic-design.html':'خدمات التصميم الجرافيكي لعملاء دبي والإمارات', 'services/motion-design.html':'فيديوهات موشن جرافيك لعملاء دبي والإمارات',
 'services/2d-animation.html':'رسوم متحركة ثنائية الأبعاد لعملاء دبي والإمارات', 'services/3d-animation.html':'رسوم متحركة ثلاثية الأبعاد لعملاء دبي والإمارات', 'services/photography.html':'التصوير الفوتوغرافي التجاري للعلامات والمنتجات',
 'services/seo.html':'تحسين محركات البحث للمواقع العربية والإنجليزية', 'services/social-media.html':'محتوى واستراتيجية التواصل الاجتماعي للشركات', 'services/video-editing.html':'مونتاج الفيديو للإعلانات والأفلام', 'services/videography.html':'تصوير الفيديو للشركات والفعاليات',
 'services/weekend-tutorials.html':'ورش نهاية الأسبوع في التصميم والذكاء الاصطناعي', 'services/white-label.html':'مواقع بعلامتك التجارية: 97 تصميماً للاختيار',
 'index.html':'أفلام الذكاء الاصطناعي والتصميم لعملاء دبي والإمارات',
 'services.html':'خدمات التصميم والفيديو والإنتاج الإعلامي', 'platforms.html':'منصات رقمية وتطبيقات أعمال',
 'client-websites.html':'مواقع إلكترونية صممناها لعملائنا', 'work.html':'أعمالنا: أفلام ذكاء اصطناعي ومواقع وعلامات وتصوير', 'about.html':'من نحن: فريق CEREVIK وطريقة عملنا',
 'where-we-work.html':'أين نعمل: استوديو واحد عن بُعد وعشر دول', 'contact.html':'تواصل معنا وابدأ مشروعك', 'privacy.html':'إشعار الخصوصية', 'terms.html':'شروط الاستخدام',
 'ai-video-film.html':'أسعار وباقات فيديو الذكاء الاصطناعي من 450 درهماً', 'website-design.html':'باقات مواقع إلكترونية للشركات الصغيرة من 850 درهماً', 'logo-design.html':'تصميم شعار لشركات الإمارات من 450 درهماً',
 'motion-design-video.html':'تصميم موشن جرافيك لشركات الإمارات من 300 درهم', 'interactive-screen-design.html':'تصميم أكشاك تفاعلية لفعاليات الإمارات من 2,400 درهم',
 'pricing.html':'أسعار الفيديو بالذكاء الاصطناعي والمواقع والهوية', 'case-studies.html':'دراسات حالة للفيديو والمواقع والمنصات في الإمارات', 'logo-branding.html':'تصميم الشعارات وأدلة الهوية', 'interactive-screens.html':'تصميم أكشاك وشاشات تفاعلية لفعاليات الإمارات',
 'platforms/studio.html':'استوديو CEREVIK', 'platforms/creative-lab.html':'مختبر الإبداع بالذكاء الاصطناعي',
 'platforms/brand-hub.html':'مركز أصول العلامة التجارية', 'platforms/insights.html':'تحليلات الحملات الإبداعية',
 'services/ai-video.html':'شركة إنتاج فيديو وأفلام بالذكاء الاصطناعي', 'services/ai-brand-films.html':'إنتاج أفلام الشركات وقصص المؤسسين بالذكاء الاصطناعي', 'services/ai-commercials.html':'إنتاج إعلانات فيديو بالذكاء الاصطناعي لعلامات دبي والإمارات', 'services/ai-video-dubai.html':'فيديو بالذكاء الاصطناعي في دبي بالعربية والإنجليزية',
 'films.html':'أفلام ذكاء اصطناعي: علامات وإعلانات وأفلام قصيرة', 'films/securevisa-licensing-ads.html':'إعلانات SecureVisa بمقدّم مولّد بالذكاء الاصطناعي', 'films/crypto-platform-ads.html':'إعلانات منصة العملات الرقمية لصالح ITSEC', 'films/alcon-mobile.html':'هاتف Alcon: فيلم منتج بالذكاء الاصطناعي', 'films/two-souls-one-heartbeat.html':'روحان ونبض واحد: فيلم بالذكاء الاصطناعي', 'films/cyber-knuckle.html':'سايبر نَكل: فيلم حركة بالذكاء الاصطناعي'
};
const AR_PAGE_DESCRIPTIONS = {
 'blog.html':'مقالات عملية لمن يخطط لفيلم بالذكاء الاصطناعي أو حملة إعلانية أو موقع أو منصة: التكلفة وكتابة الموجز والخطوات العملية من استوديو CEREVIK.',
 'platform-development.html':'طوّر منصة أعمال أو بوابة عملاء أو تطبيقاً بالذكاء الاصطناعي مع CEREVIK. استكشف نماذج المنصات واطلب عرض سعر مخصصاً لدبي والإمارات.',
 'ai-real-estate-video.html':'أفلام عقارية سينمائية من المخططات والصور المعمارية: تصور المشاريع على الخارطة وأفلام الإطلاق وعروض المستثمرين، بالعربية والإنجليزية. اطلب عرض سعر مخصصاً.',
 'luxury-ai-commercials.html':'إعلانات العطور الفاخرة والمجوهرات والسيارات والأزياء والفنادق بالذكاء الاصطناعي: توجيه إبداعي ولوحات قصة وفيلم ومقاسات التواصل، بسرية تامة. عرض سعر مخصص.',
 'food-photography.html':'تصوير قوائم الطعام والأطباق العربية والمنتجات الغذائية وصور تطبيقات التوصيل وتصميم القوائم للمطاعم والمقاهي. شاهد أعمالنا الحقيقية واطلب عرض سعر.',
 'corporate-ai-films.html':'إنتاج فيديو تعريفي للشركات وقصص المؤسسين وأفلام الرؤية وعروض المستثمرين بأدوات الذكاء الاصطناعي وإخراج حقيقي، بالعربية والإنجليزية. اطلب عرض سعر مخصصاً.',
 'white-label-creative-services.html':'مواقع وفيديو بالذكاء الاصطناعي وتصميم وموشن وهويات للوكالات بالعلامة البيضاء. اسمك على العمل وفريقنا خلفه، من الفلبين وعبر الإنترنت. اطلب عرض سعر.',
 'ai-product-advertising.html':'صور وإعلانات للمنتجات بالذكاء الاصطناعي للمتاجر الإلكترونية وتجارة التجزئة. عبوتك الحقيقية في مشاهد جديدة وبمقاس كل قناة. اطلب عرض سعر مخصصاً.',
 'business-partnership.html':'كن شريكاً لـ CEREVIK: شراكات الوكالات والعلامة البيضاء والإحالة والتقنية والشراكات الإقليمية بين الفلبين والإمارات وأسواق أخرى. قدّم طلبك عبر الإنترنت.',
 'partnerships.html':'تعرّف على فرص التعاون مع الوكالات والشركاء التجاريين، ومناقشات النمو الاستراتيجي مع CEREVIK لخدمة دبي والإمارات والخليج.',
 'services/web-ui-ux-design.html':'مواقع وتطبيقات ويب ولوحات تحكم مخصصة لشركات الإمارات: مسارات المستخدم والمخططات والنماذج التفاعلية وأنظمة التصميم، بالعربية والإنجليزية.',
 'services/brand-identity.html':'تصميم الشعارات والهوية البصرية وأدلة العلامات التجارية لشركات دبي والإمارات، وتجهيز مواد العلامة بالعربية والإنجليزية.',
 'services/motion-design.html':'تصميم موشن جرافيك وتحريك الشعارات وفيديوهات توضيحية وإعلانات للشركات في دبي والإمارات بالعربية والإنجليزية.',
 'services/3d-animation.html':'تصوير معماري ثلاثي الأبعاد ورسوم متحركة للمنتجات ومفاهيم جولات عقارية لدعم إطلاق المشاريع في الإمارات.',

 'ai-video-film.html':'فيلم مدته 15 ثانية بالصورة والتعليق الصوتي والموسيقى بسعر 450 درهماً. اختر المدة وأرسل النموذج، ونرد عليك خلال يوم عمل واحد.',
 'website-design.html':'صفحة واحدة بسعر 850 درهماً، وحتى 10 صفحات بسعر 2,400 درهم. كل موقع يضم زر واتساب وروبوت محادثة ونموذجاً للعملاء وشهراً من الدعم.',
 'logo-design.html':'شاهد اسم نشاطك شعاراً بأربعة أساليب. الشعار بسعر 450 درهماً والهوية الكاملة بسعر 4,700 درهم، مع ملف Adobe Illustrator الأصلي دائماً.',
 'motion-design-video.html':'اكتب اسم نشاطك وشاهده يتحرك. فيديو موشن جرافيك حتى 15 ثانية بسعر 300 درهم، وحتى 60 ثانية بسعر 450 درهماً، وحتى دقيقتين بسعر 700 درهم.',
 'interactive-screen-design.html':'المس شاشة حية تحمل اسم نشاطك. تصميم شاشات للأكشاك وأجنحة الفعاليات والتلفاز والأجهزة اللوحية، وحتى 5 صفحات بسعر 2,400 درهم.',
 'pricing.html':'باقات بالدرهم والدولار لإعلانات وأفلام الذكاء الاصطناعي والمواقع بالعربية والإنجليزية والشعارات والهوية البصرية من CEREVIK.',
 'case-studies.html':'اكتشف مشاريع CEREVIK لصالح SecureVisa وITSEC وMalath Connect في دبي وأبوظبي: أفلام بالذكاء الاصطناعي ومواقع وشاشات ومنصات رقمية.',
 'services/ai-video.html':'شركة إنتاج فيديو بالذكاء الاصطناعي لأفلام العلامات والإعلانات وأفلام المنتجات. مشاهد واقعية يخرجها البشر ويمنتجونها. شاهد أفلاماً حقيقية.',
 'services/ai-brand-films.html':'أفلام علامات سينمائية بالذكاء الاصطناعي: قصص الشركات والمؤسسين والإطلاق والفخامة، بإخراج ومونتاج بشري. شاهد أفلاماً مكتملة.',
 'services/ai-commercials.html':'إعلانات وأفلام منتجات بالذكاء الاصطناعي للإطلاق والحملات، بنسخة لكل شاشة. شاهد إعلانات أنجزناها لشركتي SecureVisa Group وITSEC في دبي.',
 'services/ai-video-dubai.html':'أفلام حملات مصممة لجمهور دبي والإمارات: نصوص بالعربية والإنجليزية وأماكن محلية وقواعد الإعلام والمناسبات. شاهد أفلاماً لشركات في دبي.',
 'films.html':'شاهد أفلام CEREVIK بالذكاء الاصطناعي كاملة: إعلانات لشركتي SecureVisa Group وITSEC، وفيلم تجريبي سينمائي، وفيلم حركة قصير.',
 'films/securevisa-licensing-ads.html':'شاهد إعلانين طوليين من 15 ثانية بمقدّم مولّد بالذكاء الاصطناعي لصالح SecureVisa Group في دبي، وكيف يصبح موضوع صعب واضحاً.',
 'films/crypto-platform-ads.html':'شاهد أربعة إعلانات طولية من 15 ثانية لصالح ITSEC وSecureVisa Group: منصة عملات رقمية وإطلاق صاروخ، بالذكاء الاصطناعي.',
 'films/alcon-mobile.html':'شاهد فيلم منتج مدته 44 ثانية بالذكاء الاصطناعي: هاتف أسود وكاميرته وكل أجزائه الداخلية معلّقة في الهواء. فيلم من مبادرة CEREVIK.',
 'films/two-souls-one-heartbeat.html':'شاهد فيلماً سينمائياً مدته دقيقتان بالذكاء الاصطناعي: راكبة دراجة وسيارة خارقة على طريق غابة عند الفجر. فيلم تجريبي من مبادرتنا.',
 'films/cyber-knuckle.html':'شاهد فيلم حركة قصيراً مدته ست دقائق تقريباً بالذكاء الاصطناعي: شخصيات واقعية تتحدث وتقاتل وتبقى كما هي في كل لقطة.',
 'about.html':'تعرف على CEREVIK ومنهجنا في الجمع بين الاستراتيجية والتصميم والإنتاج بالذكاء الاصطناعي لخدمة العلامات والوكالات في دبي والإمارات وحول العالم.',
 'work.html':'أعمال حقيقية من CEREVIK يمكنك فتحها: أفلام ذكاء اصطناعي ومواقع حية وأدلة علامات وشعارات وشاشات تفاعلية وتصوير لعلامات في الإمارات والفلبين.',
 'platforms.html':'اكتشف منصات CEREVIK الرقمية المباشرة وأدوات إدارة المشاريع والإنتاج بالذكاء الاصطناعي ومكتبات الهوية وتحليل الحملات.',
 'client-websites.html':'شاهد مواقع عملاء CEREVIK المباشرة عبر قطاعات الشركات والعقارات واللوجستيات والتقنية والتصميم والإنتاج.',
 'logo-branding.html':'استكشف عروض الشعارات وأدلة الهوية البصرية وأفلام العلامات التجارية من CEREVIK، مع معاينات تفاعلية داخل الصفحة.',
 'interactive-screens.html':'شاهد مشاريع CEREVIK للشاشات التفاعلية وتجارب الفعاليات والعلامات التجارية والمحتوى المتخصص.',
 'platforms/studio.html':'تابع مشاريعك وراجع اللقطات والإصدارات والموافقات واستلم الملفات من مساحة عمل CEREVIK Studio على الويب والجوال.',
 'platforms/creative-lab.html':'مختبر CEREVIK لإنتاج الصور والفيديو والصوت بالذكاء الاصطناعي، مع أنظمة توجيه وتثبيت الأسلوب ومراجعة بشرية.',
 'platforms/brand-hub.html':'نظم شعارات علامتك وأدلة الهوية والقوالب وملفات الحملات المعتمدة في بوابة أصول خاصة من CEREVIK.',
 'platforms/insights.html':'اربط النسخ الإبداعية بنتائج الحملات ولوحات الأداء لتطوير المحتوى القادم باستخدام تحليلات CEREVIK.',
 'index.html':'إنتاج أفلام وإعلانات بالذكاء الاصطناعي وتصميم هوية بصرية ومواقع لدبي والإمارات والسعودية وقطر وسنغافورة وأستراليا ونيوزيلندا وكندا وأمريكا. شاهد أفلامنا.',
 'contact.html':'ابدأ مشروعك مع CEREVIK في التصميم أو أفلام الذكاء الاصطناعي أو المواقع. تواصل عبر info@cerevik.com أو رقم الإمارات +971561643886.',
 'services.html':'اكتشف خدمات CEREVIK: الهوية البصرية والمواقع والموشن جرافيك والرسوم ثلاثية الأبعاد وأفلام الذكاء الاصطناعي والتصوير والمونتاج.',
 'where-we-work.html':'استوديو عن بُعد لفيديو الذكاء الاصطناعي والهوية والمواقع لعملاء الإمارات والسعودية وقطر وسنغافورة وأستراليا ونيوزيلندا وكندا وأمريكا وإسبانيا والفلبين.',
 'privacy.html':'تعرف على كيفية تعامل CEREVIK مع بيانات نماذج المشاريع والنشرة البريدية وتحليلات استخدام الموقع.',
 'terms.html':'شروط استخدام موقع CEREVIK ومعاينات التصاميم ونماذج الاستفسار ومعلومات الخدمات الإبداعية.'
};

/** The full list of services stands with the company on these pages. The others name the company alone. */
const WITH_LIST = ['index.html', 'about.html', 'services.html', 'contact.html'];
const serviceRef = (s, lang) => ({ '@type': 'Service', '@id': `${U(`services/${s.slug}.html`, lang)}#service`, name: lang === 'ar' ? SERVICE_AR[s.slug][0] : s.title, url: U(`services/${s.slug}.html`, lang) });
const maker = { '@type': 'Organization', '@id': ORG, name: SITE.name, url: SITE.url };
const personId = (p, lang) => `${U('about.html', lang)}#${p.photo}`;
function organization(lang = 'en', path = '') {
  return {
    '@type': 'Organization',
    '@id': ORG,
    name: SITE.name,
    alternateName: ['Cerevik', `${SITE.name} ${SITE.descriptor}`],
    slogan: lang === 'ar' ? translate(SITE.tagline) : SITE.tagline,
    description: lang === 'ar' ? 'CEREVIK استوديو متخصص في الإعلان والإنتاج بالذكاء الاصطناعي والهوية البصرية وتصميم المواقع والتصوير والمنصات الرقمية، لخدمة عملاء الإمارات والسعودية وقطر ودول أخرى حول العالم.' : 'CEREVIK is an AI advertising specialist media studio offering brand identity, web UI/UX design, graphic design, white label websites, motion design, 2D and 3D animation, AI video, social media, videography, photography, video editing and digital platforms.',
    url: SITE.url,
    logo: { '@type': 'ImageObject', url: `${SITE.url}/assets/brand/cerevik-logo-horizontal-light.png`, width: 1046, height: 276 },
    image: `${SITE.url}/assets/img/og/index.jpg`,
    email: SITE.email,
    telephone: SITE.phoneHref,
    address: { '@type': 'PostalAddress', addressCountry: 'PH' },
    areaServed: places(lang),
    knowsAbout: ['AI advertising', 'AI video production', 'Brand identity design', 'Web UI/UX design', 'Graphic design', 'Motion design', '2D animation', '3D animation', 'Videography', 'Photography', 'Video editing', 'Social media marketing', 'Digital platform development'],
    contactPoint: SITE.phones.map(p => ({ '@type': 'ContactPoint', contactType: 'sales', email: SITE.email, telephone: p.href, availableLanguage: ['en', 'ar'], areaServed: p.region })),
    sameAs: Object.values(SITE.social).filter(u => u && u !== '#'),
    // The page of the partnerships calls the CEO the founder.
    founder: { '@type': 'Person', '@id': personId(TEAM[0], lang), name: TEAM[0].name, jobTitle: lang === 'ar' ? TEAM[0].roleAr : TEAM[0].role, url: U('about.html', lang) },
    ...(path === 'about.html' ? { employee: TEAM.map(p => ({ '@id': personId(p, lang) })) } : {}),
    ...(WITH_LIST.includes(path) ? { hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lang === 'ar' ? 'خدمات CEREVIK' : 'CEREVIK services',
      itemListElement: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: serviceRef(s, lang) }))
    } } : {})
  };
}

function website() {
  return { '@type': 'WebSite', '@id': WEB, url: `${SITE.url}/`, name: SITE.name, alternateName: ['Cerevik', 'cerevik.com'], description: SITE.descriptor, inLanguage: ['en', 'ar'], publisher: { '@id': ORG } };
}

function service(s, lang = 'en') {
  const g = SERVICE_GROUPS.find(x => x.id === s.group);
  const translated = lang === 'ar' ? SERVICE_AR[s.slug] : null;
  if (translated) s = {...s,title:translated[0],deliverables:translated[3].map((t,i)=>[t,SERVICE_DETAILS[s.slug][i]])};
  const seo = translated ? {description:translated[2],keywords:[translated[0], 'خدمات إبداعية دبي والإمارات']} : SERVICE_SEO[s.slug];
  return {
    '@type': 'Service',
    '@id': `${U(`services/${s.slug}.html`, lang)}#service`,
    name: s.title,
    serviceType: s.title,
    category: lang === 'ar' ? translate(g.title) : g.title,
    description: seo.description,
    url: U(`services/${s.slug}.html`, lang),
    provider: { '@id': ORG },
    areaServed: places(lang),
    audience: { '@type': 'BusinessAudience', audienceType: 'Businesses and brands' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: lang === 'ar' ? `مخرجات ${s.title}` : `${s.title} deliverables`,
      itemListElement: s.deliverables.map(([t, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t, description: d } }))
    }
  };
}

function faq(items) {
  return { '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) };
}

/** Demos on another server open through /go/, which search engines may not read. Here they get the address of the page that shows them. */
const own = (address, page) => address.startsWith(`${SITE.url}/go/`) ? page : address;

// Names that stand only in the structured data, in Arabic.
const LIST_AR = {
  'CEREVIK services': 'خدمات CEREVIK', 'Digital platforms built by CEREVIK': 'منصات رقمية من تطوير CEREVIK', 'Client websites designed and built by CEREVIK': 'مواقع عملاء من تصميم وتطوير CEREVIK',
  'Logo presentations and brand books by CEREVIK': 'عروض الشعارات وأدلة الهوية من CEREVIK', 'Interactive screens by CEREVIK': 'الشاشات التفاعلية من CEREVIK', 'Work by CEREVIK': 'أعمال CEREVIK',
  'Interactive touch screen design': 'تصميم الشاشات التفاعلية', 'Logo design and branding': 'تصميم الشعارات والهوية', 'Motion design and motion graphics': 'تصميم الموشن جرافيك', 'Website design and development': 'تصميم وتطوير المواقع',
  'AI video, branding and web design': 'فيديو الذكاء الاصطناعي والهوية البصرية وتصميم المواقع', 'Creative studio services': 'خدمات استوديو إبداعي', 'Creative production partnerships': 'شراكات الإنتاج الإبداعي', 'Digital platform': 'منصة رقمية'
};
const named = (name, lang) => lang === 'ar' ? LIST_AR[name] || translate(name) : name;

function itemList(name, items) {
  return { '@type': 'ItemList', name, numberOfItems: items.length, itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, item: it })) };
}

// The trail a visitor reads at the top of the page, so both say the same.
const CRUMB = { 'work.html': 'Work', 'privacy.html': 'Privacy', 'terms.html': 'Terms' };
const PARENT = { 'blog.html': ['About', 'about.html'], 'partnerships.html': ['About', 'about.html'], 'case-studies.html': ['Work', 'work.html'], 'interactive-screens.html': ['Work', 'work.html'], 'logo-branding.html': ['Work', 'work.html'], 'pricing.html': ['Services', 'services.html'] };
function crumbs(page, lang = 'en') {
  const U = path => pageURL(path, lang);
  const short = CRUMB[page.path] || strip((page.crumb || page.title).split(/\s[|—:]\s/)[0]);
  const trail = [[lang === 'ar' ? 'الرئيسية' : 'Home', U('index.html')]];
  if (page.path.startsWith('services/')) trail.push([lang === 'ar' ? 'الخدمات' : 'Services', U('services.html')]);
  if (page.guide?.parent) trail.push([lang === 'ar' ? translate(page.guide.parent[0]) : page.guide.parent[0], U(page.guide.parent[1])]);
  else if (page.filmService || page.guide || page.path === 'films.html') trail.push([lang === 'ar' ? 'فيديو بالذكاء الاصطناعي' : 'AI Video', U('services/ai-video.html')]);
  if (page.film) trail.push([lang === 'ar' ? 'الأفلام' : 'Films', U('films.html')]);
  if (page.path.startsWith('platforms/')) trail.push([lang === 'ar' ? 'المنصات الرقمية' : 'Digital Platform', U('platforms.html')]);
  if (PARENT[page.path]) trail.push([lang === 'ar' ? translate(PARENT[page.path][0]) : PARENT[page.path][0], U(PARENT[page.path][1])]);
  if (page.path !== 'index.html') trail.push([lang === 'ar' ? translate(short) : short, U(page.path)]);
  return { '@type': 'BreadcrumbList', itemListElement: trail.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
}

const PAGE_TYPE = { 'blog.html': 'CollectionPage', 'where-we-work.html': 'WebPage', 'logo-branding.html': 'CollectionPage', 'interactive-screens.html': 'CollectionPage', 'about.html': 'AboutPage', 'contact.html': 'ContactPage', 'client-websites.html': 'CollectionPage', 'work.html': 'CollectionPage', 'films.html': 'CollectionPage', 'services.html': 'CollectionPage', 'platforms.html': 'CollectionPage' };

/** The Pricing page: one service for each group, with the packages and the prices that stand on the page. */
function priceList(url, lang) {
  const say = t => lang === 'ar' ? translate(t) : t;
  return PRICES.map(g => ({
    '@type': 'Service', '@id': `${url}#${g.id}-service`, name: say(g.title), serviceType: say(g.title), description: say(g.line), url: `${url}#${g.id}`, provider: { '@id': ORG }, areaServed: places(lang),
    offers: g.plans.map(p => ({
      '@type': 'Offer', name: `${say(g.title)}: ${say(p.name)}${p.size ? ` (${say(p.size)})` : ''}`, description: p.gives.map(say).join(', '), url: `${url}#${g.id}`, price: p.aed, priceCurrency: 'AED',
      ...(p.per === 'a month' ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.aed, priceCurrency: 'AED', unitCode: 'MON', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } } } : {})
    }))
  }));
}

export function schemaFor(page, seo) {
  const lang = page.lang || 'en';
  page = {...page,path:page.sourcePath || page.path};
  const U = path => pageURL(path, lang);
  const url = U(page.path);
  const slug = page.path.replace(/^(services|platforms|films|guides|blog)\//, '').replace(/\.html$/, '');
  const webpage = {
    '@type': PAGE_TYPE[page.path] || 'WebPage',
    '@id': `${url}#webpage`,
    url, name: seo.title, description: seo.description, inLanguage: lang,
    isPartOf: { '@id': WEB }, about: { '@id': ORG },
    primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE.url}/${socialImageFor(page).path}`, width: 1200, height: 630 },
    breadcrumb: { '@id': `${url}#breadcrumb` }, publisher: { '@id': ORG },
    // tools/build.mjs writes the date of the last change here, the same as in the sitemap.
    ...(page.noindex || page.path === '404.html' ? {} : { dateModified: 'LAST-CHANGE' })
  };
  const bc = { ...crumbs(page, lang), '@id': `${url}#breadcrumb` };
  const graph = [organization(lang, page.path), website(), webpage, bc], picture = webpage.primaryImageOfPage.url;
  /** A page that is mainly a list says so. */
  const listed = node => { graph.push({ '@id': `${url}#list`, ...node }); webpage.mainEntity = { '@id': `${url}#list` }; };

  // The landing pages and the film services bring their Arabic questions themselves, further down.
  if (page.faqs && (lang !== 'ar' || !(page.landing || page.filmService))) graph.push(faq(lang === 'ar' ? page.faqs.map(([q, a]) => [translate(q), translate(a)]) : page.faqs));
  if (page.path === 'services.html') listed(itemList(named('CEREVIK services', lang), SERVICES.map(s => ({ ...serviceRef(s, lang), description: lang === 'ar' ? translate(s.menu) : s.menu }))));
  if (page.filmService) {
    const s = page.filmService, say = t => lang === 'ar' ? translate(t) : t;
    graph.push({
      '@type': 'Service', '@id': `${url}#service`, name: say(s.name), serviceType: say(s.type), description: seo.description, url, image: picture,
      provider: { '@id': ORG }, areaServed: places(lang, s.slug === 'ai-video-dubai' ? [{ '@type': 'City', name: 'Dubai' }, ...['United Arab Emirates', 'Saudi Arabia', 'Qatar'].map(name => ({ '@type': 'Country', name }))] : PLACES),
      isRelatedTo: serviceRef(SERVICES.find(x => x.slug === 'ai-video'), lang),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: say(s.name), itemListElement: s.uses[2].map(([t, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: say(t), description: say(d) } })) }
    });
    if (lang === 'ar') graph.push(faq(s.faqs.map(([q, a]) => [translate(q), translate(a)])));
    webpage.mainEntity = { '@id': `${url}#service` };
  }
  if (page.landing) {
    const l = page.landing, say = t => lang === 'ar' ? translate(t) : t;
    graph.push({
      '@type': 'Service', '@id': `${url}#service`, name: named(l.service, lang), serviceType: named(l.service, lang), description: seo.description, url, image: picture, provider: { '@id': ORG }, areaServed: places(lang, l.dark ? [...PLACES, { '@type': 'Country', name: 'United Kingdom' }] : PLACES), // The campaign pages offer the United Kingdom in their list of countries.
      ...(l.plans.length ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: named(l.service, lang), itemListElement: l.plans.map(p => ({ '@type': 'Offer', ...(l.quote ? {} : { price: p.aed, priceCurrency: 'AED' }), url: `${url}#packages`, itemOffered: { '@type': 'Service', name: `${named(l.service, lang)}: ${p.name.split(', ').map(say).join(lang === 'ar' ? '، ' : ', ')}` } })) } } : {})
    });
    if (lang === 'ar') graph.push(faq(page.faqs.map(([q, a]) => [translate(q), translate(a)])));
    webpage.mainEntity = { '@id': `${url}#service` };
  }
  if (page.film) {
    const list = videoData(page.film).map(v => ({
      '@type': 'VideoObject', '@id': `${v.file}#video`, name: lang === 'ar' ? (translate(v.name) !== v.name ? translate(v.name) : v.name.split(': ').map(translate).join(': ')) : v.name, description: lang === 'ar' ? translate(v.description) : v.description,
      thumbnailUrl: v.thumbnail, uploadDate: v.published, duration: v.duration, contentUrl: v.file, encodingFormat: 'video/mp4', width: v.width, height: v.height, inLanguage: 'en',
      ...(v.script.length ? { transcript: v.script.join(' ') } : {}), publisher: { '@id': ORG }, creator: { '@id': ORG }, mainEntityOfPage: { '@id': `${url}#webpage` }
    }));
    graph.push(...list);
    webpage.mainEntity = list.length > 1 ? list.map(v => ({ '@id': v['@id'] })) : { '@id': list[0]['@id'] };
  }
  if (page.brandFilm) graph.push({ ...brandFilmData(), publisher: { '@id': ORG }, creator: { '@id': ORG }, ...(lang === 'ar' ? { name: translate(BRAND_FILM.title), description: translate(BRAND_FILM.description) } : {}) });
  if (page.talk) graph.push(...page.talk.map(talkFilmEntry).map(v => ({
    '@type': 'VideoObject', '@id': `${v.file}#video`, name: lang === 'ar' ? translate(v.name) : v.name, description: lang === 'ar' ? translate(v.description) : v.description, thumbnailUrl: v.thumbnail, uploadDate: v.published, duration: `PT${v.seconds}S`,
    contentUrl: v.file, encodingFormat: 'video/mp4', width: 1080, height: 1920, inLanguage: 'en', publisher: { '@id': ORG }, creator: { '@id': ORG }
  })));
  if (page.posts) graph.push(...page.films.filter(v => !page.talk?.some(t => talkFilmEntry(t).file === v.file)).map(v => ({
    '@type': 'VideoObject', '@id': `${v.file}#video`, name: lang === 'ar' ? translate(v.name) : v.name, description: lang === 'ar' ? translate(v.description) : v.description, thumbnailUrl: v.thumbnail, uploadDate: v.published, duration: `PT${v.seconds}S`,
    contentUrl: v.file, encodingFormat: 'video/mp4', width: 1080, height: 1350, inLanguage: 'en', publisher: { '@id': ORG }, creator: { '@id': ORG }
  })));
  if (page.path === 'films.html') listed(itemList(lang === 'ar' ? 'أفلام CEREVIK' : 'Films by CEREVIK', FILMS.map(f => ({ '@type': 'WebPage', '@id': `${U(`films/${f.slug}.html`)}#webpage`, name: lang === 'ar' ? translate(f.title) : f.title, url: U(`films/${f.slug}.html`), image: videoData(f)[0].thumbnail }))));
  if (page.guide) {
    graph.push({
      '@type': 'Article', '@id': `${url}#article`, headline: lang === 'ar' ? translate(page.guide.headline) : page.guide.headline, description: seo.description, url, inLanguage: lang, datePublished: page.guide.published, dateModified: 'LAST-CHANGE',
      image: picture, author: maker, publisher: { '@id': ORG }, mainEntityOfPage: { '@id': `${url}#webpage` }, about: (page.guide.topics || ['AI video production', 'Film production briefs']).map(x => lang === 'ar' ? translate(x) : x)
    });
    webpage.mainEntity = { '@id': `${url}#article` };
  }
  if (page.blogPosts) {
    const say = t => lang === 'ar' ? translate(t) : t;
    graph.push({ '@type': 'Blog', '@id': `${url}#blog`, name: seo.title, description: seo.description, url, inLanguage: lang, publisher: { '@id': ORG },
      blogPost: page.blogPosts.filter(p => lang !== 'ar' || !p.englishOnly).map(p => ({ '@type': 'BlogPosting', '@id': `${U(p.path)}#article`, headline: say(p.guide.headline), url: U(p.path), datePublished: p.guide.published, image: `${SITE.url}/${p.card}`, author: maker })) });
    webpage.mainEntity = { '@id': `${url}#blog` };
  }
  if (page.path.startsWith('services/') && !page.filmService) {
    const s = SERVICES.find(x => x.slug === slug);
    graph.push({ ...service(s, lang), image: picture });
    graph.push(faq(lang === 'ar' ? [...SERVICE_AR_FLOW[s.slug].faqs, FAQ_AR_REGION] : s.faqs));
    webpage.mainEntity = { '@id': `${url}#service` };
  }
  if (page.path === 'platforms.html') {
    listed(itemList(named('Digital platforms built by CEREVIK', lang), LIVE_PLATFORMS.map(p => ({
      '@type': 'CreativeWork', name: p.name, url: own(p.url, url), description: lang === 'ar' ? `${translate(p.tagline)}. ${translate(p.description)}` : `${p.tagline}. ${p.description}`, genre: 'Web platform', creator: { '@id': ORG }
    }))));
  }
  if (page.path.startsWith('platforms/')) {
    const p = PLATFORMS.find(x => x.slug === slug);
    graph.push({
      '@type': 'Service', '@id': `${url}#service`, name: p.title, serviceType: named('Digital platform', lang), url, image: picture, description: lang === 'ar' ? translate(p.intro) : p.intro,
      provider: { '@id': ORG }, areaServed: places(lang),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: p.title, itemListElement: p.features.map(f => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: lang === 'ar' ? translate(f[0]) : f[0] } })) }
    });
    webpage.mainEntity = { '@id': `${url}#service` };
  }
  if (page.path === 'client-websites.html') {
    listed(itemList(named('Client websites designed and built by CEREVIK', lang), CLIENT_SITES.map(c => ({ '@type': 'WebSite', name: c.name, url: c.url, description: lang === 'ar' ? translate(c.tags[0]) : c.tags[0], ...(c.shot ? { image: `${SITE.url}/assets/img/sites/${c.shot}.webp` } : {}), creator: { '@id': ORG } }))));
  }
  if (page.path === 'logo-branding.html') {
    listed(itemList(named('Logo presentations and brand books by CEREVIK', lang), [...LOGO_DECKS, ...BRAND_BOOKS].map(b => ({
      '@type': 'CreativeWork', name: lang === 'ar' ? `هوية ${b.name}` : `${b.name} brand identity`, about: lang === 'ar' ? translate(b.sector) : b.sector, creator: { '@id': ORG }, url
    }))));
  }
  if (page.path === 'interactive-screens.html') {
    listed(itemList(named('Interactive screens by CEREVIK', lang), INTERACTIVE_PROJECTS.map(p => ({ '@type': 'CreativeWork', name: p.name, description: lang === 'ar' ? translate(p.summary) : p.summary, url: own(p.url, url), creator: { '@id': ORG } }))));
  }
  if (page.path === 'work.html') {
    listed(itemList(named('Work by CEREVIK', lang), [...PIECES.filter(p => !['photo', 'social'].includes(p.kind)), ...COLLECTIONS].map(p => ({ '@type': p.open === 'link' && p.kind === 'site' ? 'WebSite' : p.kind === 'photo' ? 'ImageGallery' : 'CreativeWork', name: lang === 'ar' ? translate(p.title) : p.title, genre: lang === 'ar' ? translate(p.what) : p.what, ...(p.who ? { about: lang === 'ar' ? translate(p.who) : p.who } : {}), image: `${SITE.url}/assets/img/work/${p.id}.webp`, creator: { '@id': ORG }, ...(p.open === 'private' ? { copyrightHolder: { '@type': 'Organization', name: p.who } } : {}), url: p.open === 'link' ? own(p.url, `${url}#${p.id}`) : p.open === 'page' ? `${SITE.url}/${p.url.replace('.html', '')}` : `${url}#${p.id}` }))));
  }
  if (page.path === 'where-we-work.html') {
    const id = `${url}#remote-studio`;
    graph.push({ '@type': 'Service', '@id': id, name: named('AI video, branding and web design', lang), serviceType: named('Creative studio services', lang), description: seo.description, url, image: picture, provider: { '@id': ORG }, areaServed: places(lang) });
    webpage.mainEntity = { '@id': id };
  }
  if (page.path === 'pricing.html') { const list = priceList(url, lang); graph.push(...list); webpage.mainEntity = list.map(s => ({ '@id': s['@id'] })); }
  // Three ways to work together, as the page of the partnerships lists them.
  if (page.partnerModels) {
    const say = t => lang === 'ar' ? translate(t) : t;
    graph.push({ '@type': 'Service', '@id': `${url}#service`, name: named('Creative production partnerships', lang), serviceType: named('Creative production partnerships', lang), description: seo.description, url, image: picture, provider: { '@id': ORG }, areaServed: places(lang),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: named('Creative production partnerships', lang), itemListElement: page.partnerModels.map(([t, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: say(t), description: say(d) } })) } });
    webpage.mainEntity = { '@id': `${url}#service` };
  }
  if (page.cases) {
    const say = t => lang === 'ar' ? translate(t) : t;
    const list = page.cases.map(c => ({
      '@type': 'Article', '@id': `${url}#${c.id}-story`, headline: say(c.title), description: say(c.need), url: `${url}#${c.id}`, inLanguage: lang, datePublished: c.published, dateModified: 'LAST-CHANGE',
      image: `${SITE.url}/${c.films[0] ? `assets/img/films/${c.films[0].videos[0].file}.webp` : `assets/img/sites/${c.id}.webp`}`, author: maker, publisher: { '@id': ORG }, isPartOf: { '@id': `${url}#webpage` },
      about: { '@type': 'Organization', name: c.name, url: c.site }
    }));
    graph.push(...list);
    webpage.mainEntity = list.map(c => ({ '@id': c['@id'] }));
  }
  if (page.path === 'about.html') graph.push(...TEAM.map(p => ({
    '@type': 'Person', '@id': personId(p, lang), url, name: p.name, jobTitle: lang === 'ar' ? p.roleAr : p.role, image: `${SITE.url}/assets/img/team/${p.photo}-480.webp`, worksFor: { '@id': ORG }
  })));
  if (['index.html', 'about.html', 'contact.html'].includes(page.path)) webpage.mainEntity = { '@id': ORG };
  return { '@context': 'https://schema.org', '@graph': graph };
}


export function socialImageFor(page) {
  page = {...page,path:page.sourcePath || page.path};
  // An article of the Blog without a sharing card of its own is shared with the one of the Blog.
  if (page.path.startsWith('blog/') && !existsSync(new URL(`../assets/img/og/${page.path.replace(/\.html$/, '').replace(/\//g, '-')}.jpg`, import.meta.url))) page.path = 'blog.html';
  const filename = ({ 'terms.html': 'privacy', 'admin.html': 'index', 'trends.html': 'index', 'sales.html': 'index' })[page.path] || page.path.replace(/\.html$/, '').replace(/\//g, '-');
  return { path: `assets/img/og/${filename}.jpg`, width: 1200, height: 630, alt: `${strip(page.title)} — CEREVIK` };
}
