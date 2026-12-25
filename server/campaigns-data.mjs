/* What the ad maker knows: services with ready words, countries, films and pictures. Everything here already stands on the website.
   Limits: Google search ads (support.google.com/google-ads/answer/17092074), Demand Gen (17141078), Meta (the Instagram feed page of its Ads Guide),
   LinkedIn (single image and video pages of its Ads Guide, lowest budget on "Making the most of your budget"), TikTok (in-feed ad specifications,
   "About Budget", and the video rules of "Ad Format and Functionality"). Read on 25 December 2026. `least`: the smallest budget for a day in USD. */
export const FORMATS = {
  search: { name: 'Google Search', where: 'google', kind: 'Text ad', headlines: [3, 15, 30], descriptions: [2, 4, 90] },
  video: { name: 'YouTube and partner sites', where: 'google', kind: 'Film or picture ad', headlines: [1, 5, 40], descriptions: [1, 5, 90], long: 90 },
  meta: { name: 'Instagram and Facebook', where: 'meta', kind: 'Film or picture ad', headlines: [1, 5, 40], descriptions: [0, 1, 30], primary: 125 },
  linkedin: { name: 'LinkedIn', where: 'linkedin', kind: 'Film or picture ad', headlines: [1, 1, 70], descriptions: [0, 0, 70], primary: 150, least: 10, buttons: ['Learn more', 'View quote', 'Request demo', 'Sign up'] },
  tiktok: { name: 'TikTok', where: 'tiktok', kind: 'Film ad', headlines: [0, 0, 0], descriptions: [0, 0, 0], primary: 100, least: 20, buttons: ['Learn more', 'Contact us'] },
  email: { name: 'Email', where: 'email', kind: 'Email', headlines: [0, 0, 0], descriptions: [0, 0, 0], buttons: ['See our work', 'Tell us your idea', 'Learn more', 'Contact us'] }
};
/* Where a post can be pushed with money, and which kind of ad that is. */
export const BOOST = { instagram: 'meta', facebook: 'meta', linkedin: 'linkedin', tiktok: 'tiktok' };

/* cost: how the click price compares with the US (WordStream, no date given: a rough guide). geo: Google's number of the country. */
export const COUNTRIES = [
  { code: 'AE', name: 'UAE', geo: 2784, cost: 1.08, why: 'Your UAE number and your Dubai work' },
  { code: 'SG', name: 'Singapore', geo: 2702, cost: .42, why: 'English, your time zone, cheaper clicks' },
  { code: 'AU', name: 'Australia', geo: 2036, cost: .95, why: 'English, its day overlaps yours' },
  { code: 'NZ', name: 'New Zealand', geo: 2554, cost: .86, why: 'Like Australia, a smaller market' },
  { code: 'CA', name: 'Canada', geo: 2124, cost: .71, why: 'Its working day is your night' },
  { code: 'US', name: 'USA', geo: 2840, cost: 1, why: 'The biggest competition' },
  { code: 'PH', name: 'Philippines', geo: 2608, cost: .25, why: 'Very cheap clicks: give it a budget of its own' }
];

const REPLY = 'Send us your idea. A real person replies within one business day, with no obligation.';
const PLAN = 'You get a clear proposal with scope and timeline before any work begins.';
const BLOCK = ['free', 'template', 'templates', 'course', 'courses', 'tutorial', 'tutorials', 'how to', 'job', 'jobs', 'salary', 'internship', 'crypto', 'trading'];
export const SERVICES = {
  film: { name: 'AI film and video', page: '/services/ai-video', path: ['ai-film', 'studio'],
    headlines: ['Cerevik AI Film Studio', 'AI Video Production Team', 'AI Films, Directed by People', 'AI Commercials for Brands', 'AI Brand Films', 'Product Films Made With AI', 'Every Frame Reviewed by People', 'Wide, Square and Vertical Cuts', '4K Masters as Standard', 'Multilingual Versions', 'Reply in One Business Day', 'Start Your Film Project'],
    descriptions: ['Brand films, commercials and product videos made with AI and finished by human editors.', REPLY, 'One idea, cut for wide, square and vertical screens. See a storyboard before we begin.', PLAN],
    social: ['AI Films, Directed by People', 'Your Brand Film, Made With AI', 'Ideas Turned Into Films', 'See What AI Film Can Do'],
    long: 'Brand films and commercials made with AI and finished by people. See our work.',
    primary: ['Your brand has a story. Cerevik turns it into a film, made with AI and directed by people. Tell us your idea.', 'AI can make a picture. It takes people to tell a story. See the brand films of Cerevik and tell us yours.'],
    keywords: ['ai video production', 'ai video production company', 'ai video production agency', 'ai film production', 'ai film studio', 'ai commercial production', 'ai brand film', 'ai product video production', 'ai video production dubai', 'ai video production singapore'],
    blocked: ['free', 'app', 'apps', 'tool', 'tools', 'generator', 'generators', 'maker', 'software', 'template', 'templates', 'download', 'prompt', 'prompts', 'course', 'courses', 'tutorial', 'tutorials', 'training', 'how to', 'job', 'jobs', 'career', 'careers', 'salary', 'internship', 'sora', 'veo', 'runway', 'kling', 'capcut', 'canva', 'heygen', 'invideo', 'deepfake', 'crypto', 'trading'], media: 'ai-film' },
  web: { name: 'Websites', page: '/services/web-ui-ux-design', path: ['websites', 'design'],
    headlines: ['Cerevik Web Design Studio', 'Custom Website Design', 'We Design and Build Websites', 'Website Redesign Service', 'Planned for Phones First', 'Landing Pages and Online Shops', 'See Websites We Have Launched', 'Clickable Preview Before Build', 'Reply in One Business Day', 'Start Your Website Project'],
    descriptions: ['Websites that look great and are simple to use, designed around your brand and your goals.', 'See a clickable version of your new site first. Then we build it, or your developers do.', 'Already have a website? We review what works today, then improve how it looks and feels.', 'Send a short brief. A real person replies within one business day, with no obligation.'],
    social: ['Websites That Work', 'A New Website for Your Brand', 'See It Before We Build It', 'We Design and Build Websites'],
    long: 'Websites that are simple to use and designed around your brand and your goals.',
    primary: ['People look you up before they call you. Cerevik designs websites that are easy to use and feel like your brand.', 'See a clickable version of your new website before it is built. Tell Cerevik what your site should do.'],
    keywords: ['website design company', 'web design agency', 'custom website design', 'website redesign services', 'ui ux design agency', 'landing page design service', 'ecommerce website design', 'website design company dubai', 'web design agency singapore'],
    blocked: ['free', 'template', 'templates', 'theme', 'themes', 'builder', 'wix', 'hosting', 'domain', 'ideas', 'examples', 'inspiration', 'course', 'courses', 'tutorial', 'how to', 'job', 'jobs', 'salary', 'internship', 'crypto', 'casino'], media: 'websites' },
  brand: { name: 'Brand identity and logo', page: '/services/brand-identity', path: ['branding', 'logo'],
    headlines: ['Cerevik Branding Studio', 'Brand Identity Design', 'Logo and Brand Guidelines', 'A Brand People Remember', 'Rebrand With a Clear Idea', 'One Look for Everything', 'Reply in One Business Day', 'Start Your Brand Project'],
    descriptions: ['We start with the idea behind your business and turn it into a logo and clear guidelines.', 'From your first business card to your website, everything you publish looks like you.', PLAN, REPLY],
    social: ['A Brand People Remember', 'Logo, Look and Guidelines', 'Does Your Brand Still Fit?'], long: 'A logo, a visual language and clear guidelines, built on the idea behind your business.',
    primary: ['A good business deserves a brand people remember. Cerevik turns the idea behind it into a logo and clear guidelines.'],
    keywords: ['brand identity design', 'branding agency', 'logo design company', 'brand guidelines design', 'rebranding agency', 'branding agency dubai', 'branding agency singapore'], blocked: [...BLOCK, 'maker', 'generator', 'ideas', 'font', 'download', 'png'], media: 'identity' },
  social: { name: 'Social media', page: '/services/social-media', path: ['social-media', 'content'],
    headlines: ['Cerevik Social Media Team', 'Social Media Management', 'Content That Fits Your Brand', 'A Steady Flow of Content', 'Posts, Reels and Stories', 'You Run the Business', 'Reply in One Business Day', 'Talk to Our Team'],
    descriptions: ['We plan your social media and keep content coming that fits your brand.', 'Your audience sees you regularly, while you run your business.', PLAN, REPLY],
    social: ['No Time to Post?', 'Content That Fits Your Brand', 'Posts, Reels and Stories'], long: 'We plan your social media and keep content coming that fits your brand.',
    primary: ['Posting is easy in the first week. Then work gets busy. Cerevik plans your content and keeps it coming.'],
    keywords: ['social media management company', 'social media management services', 'social media agency', 'social media content creation agency', 'social media agency dubai', 'social media management singapore'], blocked: [...BLOCK, 'app', 'apps', 'tool', 'tools', 'followers', 'likes', 'login'], media: 'social' },
  motion: { name: 'Animation and motion design', page: '/services/motion-design', path: ['animation', 'motion'],
    headlines: ['Cerevik Motion Design', 'Explainer Video Production', '2D and 3D Animation', 'Motion Graphics Studio', 'Complex Ideas, Made Clear', 'Animation for Products', 'Reply in One Business Day', 'Start Your Animation'],
    descriptions: ['Motion graphics, 2D and 3D animation for explainer videos, products and campaigns.', 'A complex idea becomes something anyone can follow.', PLAN, REPLY],
    social: ['Hard to Explain? Animate It', 'Complex Ideas, Made Clear', '2D and 3D Animation'], long: 'Motion graphics, 2D and 3D animation for explainer videos, products and campaigns.',
    primary: ['Some ideas are hard to explain and easy to show. Cerevik makes 2D, 3D and motion graphics that people can follow.'],
    keywords: ['explainer video production', 'motion graphics company', 'animation studio', '3d product animation', '2d animation company', 'animation company dubai'], blocked: [...BLOCK, 'software', 'maker', 'app', 'download', 'anime', 'cartoon'], media: 'ideas' },
  edit: { name: 'Video editing', page: '/services/video-editing', path: ['video', 'editing'],
    headlines: ['Cerevik Video Editing', 'Video Editing for Brands', 'Story, Pacing and Sound', 'Event and Product Videos', 'Finished and Ready to Share', 'Reply in One Business Day', 'Send Us Your Footage'],
    descriptions: ['You get a clear, finished video, with story, pacing and sound working together.', 'We edit videos for brands, events and products, ready to share.', PLAN, REPLY],
    social: ['Your Footage, Finished', 'Story, Pacing and Sound', 'Video Editing for Brands'], long: 'A clear, finished video with story, pacing and sound working together.',
    primary: ['Good editing is knowing what to leave out. Send Cerevik your footage and get a finished video, ready to share.'],
    keywords: ['video editing services', 'video editing company', 'corporate video editing', 'event video editing', 'product video editing'], blocked: [...BLOCK, 'software', 'app', 'apps', 'online', 'capcut', 'premiere', 'download'], media: 'editing' },
  photo: { name: 'Photography', page: '/services/photography', path: ['photography'],
    headlines: ['Cerevik Photography', 'Product Photography', 'Photos for Shop and Ads', 'Styling and Retouching', 'People, Places and Products', 'Reply in One Business Day', 'Plan Your Shoot'],
    descriptions: ['Products, people and places, with careful styling and retouching.', 'Finished pictures you can use in your shop, on your website and in your ads.', PLAN, REPLY],
    social: ['Pictures Ready to Use', 'Product Photography', 'Show It Before They Try It'], long: 'Finished pictures you can use in your shop, on your website and in your ads.',
    primary: ['People see your product before they try it. Cerevik photographs, styles and retouches it, ready for your shop.'],
    keywords: ['product photography services', 'commercial photography', 'food photography services', 'brand photography', 'corporate photography'], blocked: [...BLOCK, 'camera', 'stock', 'wallpaper', 'app', 'download'], media: 'photo' },
  design: { name: 'Graphic design', page: '/services/graphic-design', path: ['graphic-design'],
    headlines: ['Cerevik Graphic Design', 'Campaign and Print Design', 'Packaging and Brochures', 'One Clear Idea per Design', 'Understood at a Glance', 'Reply in One Business Day', 'Start Your Design Project'],
    descriptions: ['Campaigns, print pieces and digital graphics, each with one clear idea.', 'Your message is understood at a glance, on a poster as much as on a phone.', PLAN, REPLY],
    social: ['Understood at a Glance', 'One Clear Idea per Design', 'Campaign and Print Design'], long: 'Campaigns, print pieces and digital graphics, each with one clear idea.',
    primary: ['If people have to think twice, they scroll on. Cerevik designs campaigns and print with one clear idea.'],
    keywords: ['graphic design agency', 'graphic design services', 'brochure design service', 'packaging design company', 'campaign design agency'], blocked: [...BLOCK, 'canva', 'photoshop', 'software', 'degree', 'app', 'download'], media: 'print' }
};

const DRIVE = id => `https://drive.google.com/file/d/${id}/view`, still = (id, file, name) => ({ id, type: 'image', name, thumb: `assets/img/editorial/${file}.webp`, shape: '16:9', size: '1680 x 945' });
/* Only films and pictures that belong to CEREVIK and suit an ad. Left out on purpose: the NEXO TV films (not ours), films with other
   brands or fights in them, crypto and visa ads, and the three posters with a flag. */
export const MEDIA = [
  { id: 'ai-film', type: 'video', name: 'AI film, directed by people', shape: '9:16', seconds: 30, thumb: 'assets/img/motion-stories/ai-film.webp', play: '/media/moment-story-ai-film.mp4', get: DRIVE('1JOjtKYlXH2wTehj4kpnR40tAit0oTNg9') },
  { id: 'brand-film', type: 'video', name: 'CEREVIK Brand Film', shape: '16:9', seconds: 60, thumb: 'assets/img/editorial/brand-film-cover.webp', play: '/media/cerevik-brand-film.mp4', get: '/media/cerevik-brand-film.mp4' },
  { id: 'websites', type: 'video', name: 'Websites that work', shape: '9:16', seconds: 30, thumb: 'assets/img/motion-stories/websites.webp', play: '/media/moment-story-websites.mp4', get: DRIVE('1yaMk9qdKzxSLw_LVukFKxeIwkHDxZE-A') },
  { id: 'ideas', type: 'video', name: 'Ideas, intelligence, impact', shape: '9:16', seconds: 30, thumb: 'assets/img/motion-stories/ideas.webp', play: '/media/moment-story-ideas.mp4', get: DRIVE('16ku8UfZ5nzL99IQI46Lboi5S-tLavBq1') },
  still('film-still', 'brand-film-cover', 'Brand film still'), still('product-shoe', 'ai-commercial-cover', 'Product film still'), still('screens', 'web-showcase', 'Websites on screens'), still('laptop', 'web-experience', 'Website on a laptop'),
  still('identity', 'identity-system', 'Brand identity set'), still('social', 'social-campaign', 'Social campaign'), still('sphere', 'animation-capability', 'Glass and light'), still('headphones', 'phone-campaign', 'Headphones'),
  still('jar', 'product-3d', 'Product in water'), still('editing', 'editing', 'At the editing desk'), still('camera', 'production', 'Film camera'), still('photo', 'photo-studio', 'Photo studio'), still('print', 'graphic-print', 'Printed pieces'), still('storyboard', 'storyboard', 'Storyboard')
];

/** The first campaign, from the plan "Cerevik first Google ads" (25 December 2026). The budget is the owner's choice and stays open. */
export const FIRST = { name: 'AI film, UAE and Singapore', format: 'search', goal: 'leads', service: 'film', page: SERVICES.film.page, countries: ['AE', 'SG'], budget: 0, currency: 'USD', start: '', end: '', media: 'ai-film',
  headlines: SERVICES.film.headlines, descriptions: SERVICES.film.descriptions, primary: SERVICES.film.primary[0], long: SERVICES.film.long, button: 'Contact us', keywords: SERVICES.film.keywords, blocked: SERVICES.film.blocked, path: SERVICES.film.path };
