/* ==========================================================================
   CEREVIK — the chat of the assistant (assistant.js loads this file when a visitor opens the panel)
   A question in the visitor's own words goes to /api/chat, where an AI on Cloudflare answers from the
   texts of this website (server/chat.mjs). The buttons, and every question when the AI is off, busy or
   over its daily amount, get the ready-made replies below. The chat lives in this tab and is never saved.
   The names of the team come from TEAM in src/site.mjs.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-assistant]');
  const $ = s => root.querySelector(s);
  const log = $('[data-assistant-log]'), chipsEl = $('[data-assistant-chips]'), form = $('[data-assistant-form]'), input = $('[data-assistant-input]');
  const R = document.documentElement.dataset.root || '';
  const EMAIL = root.dataset.email || 'info@cerevik.com';
  const PHONES = JSON.parse(root.dataset.phones || '[]');
  const ADDRESS = root.dataset.address || 'Philippines';
  const CONTACT = `Email: ${EMAIL}. ${PHONES.map(p => `${p.label}: ${p.number}`).join('. ')}. Address: ${ADDRESS}.`;
  const isArabic = document.documentElement.lang === 'ar';
  const tr = text => isArabic && window.CEREVIK_TRANSLATE ? window.CEREVIK_TRANSLATE(text) : text;
  const TEAM = JSON.parse(root.dataset.team || '[]'), AI = root.dataset.ai || '';
  const WA = PHONES.map(p => [`WhatsApp ${p.label}`, `https://wa.me/${p.href.replace('+', '')}`]);
  let aiPause = 0;

  const L = (t, h) => [t, h];
  const INTENTS = [
    { w: 3, k: ['robot', 'bot', 'chatbot', 'real person', 'a person', 'are you human', 'are you an ai', 'are you ai', 'are you real', 'human or'], n: ['Yes, I am still the automated assistant. For a person, WhatsApp is the quickest way.'], a: 'I am an automated assistant, not a person. I can answer questions about CEREVIK, and our team is happy to talk to you on WhatsApp.', l: WA },
    { k: ['hello', 'hi', 'hey', 'salam', 'marhaba', 'good morning', 'good evening', 'good afternoon', 'yo'], n: ['Hello again! What would you like to know?', 'Hi! I am still here. Ask me anything about our work.'], a: 'Hello! I can help you find the right service, explore our platforms or start a project. What are you working on?', c: ['AI video', 'Brand identity', 'Website', 'Pricing'] },
    { k: ['commercial', 'commercials', 'advert', 'video ad', 'video ads', 'tvc', 'product film', 'product video'], a: 'We make AI commercials, video ads and product films: one idea in a few seconds, cut for every screen. You can watch ads we made for SecureVisa Group and ITSEC.', l: [L('AI commercials', 'services/ai-commercials.html'), L('Watch films', 'films.html'), L('Start a brief', 'contact.html?interest=ai-video')] },
    { k: ['brand film', 'founder', 'cinematic', 'short film', 'movie', 'story film'], a: 'We write, direct and produce brand films with generative AI, from a founder story to a launch film. Our own films play in full on the site.', l: [L('AI brand films', 'services/ai-brand-films.html'), L('Watch films', 'films.html')] },
    { k: ['ai video', 'ai', 'generative', 'genai', 'artificial', 'prompt', 'film', 'films'], a: 'AI Video turns a single idea into a finished film using generative AI, directed and finished by our team: brand films, commercials, product films, voice-over and multilingual versions.', l: [L('AI Video', 'services/ai-video.html'), L('Watch films', 'films.html'), L('Start a brief', 'contact.html?interest=ai-video')] },
    { k: ['brand', 'branding', 'logo', 'identity', 'naming', 'guidelines', 'rebrand', 'brand book'], a: 'Brand Identity covers your logo, colours, typography and brand guidelines, a complete system that keeps everything you publish consistent.', l: [L('Brand Identity', 'services/brand-identity.html'), L('Start a brief', 'contact.html?interest=brand-identity')] },
    { k: ['ui', 'ux', 'interface', 'app design', 'mobile app', 'dashboard design', 'wireframe', 'prototype'], a: 'Web UI/UX Design creates clear, modern interfaces for websites, web apps and mobile, from wireframes and prototypes to a full design system.', l: [L('Web UI/UX Design', 'services/web-ui-ux-design.html')] },
    { w: 2, k: ['seo', 'search engine', 'search engine optimisation', 'search engine optimization', 'google', 'ranking', 'rank', 'keyword', 'keywords', 'lighthouse', 'found on google'], a: 'SEO helps people find your website on Google and in AI answers. We check your site, research the words your customers type, improve titles, content and speed, and report in plain words. Nobody can honestly promise first place. The page shows how one search works, step by step.', l: [L('SEO', 'services/seo.html'), L('Start a brief', 'contact.html?interest=seo')] },
    { k: ['graphic', 'poster', 'flyer', 'brochure', 'packaging', 'print', 'key visual', 'artwork', 'illustration', 'design'], a: 'Graphic Design covers campaign visuals, print, packaging, presentations and digital marketing graphics, clear and distinctive at a glance.', l: [L('Graphic Design', 'services/graphic-design.html')] },
    { k: ['white label', 'whitelabel', 'rebrand website', 'template', 'resell', 'reseller', 'agency website'], a: 'White Label gives you a ready-made website that we rebrand with your name, colours and content, so you can launch quickly or resell to your own clients.', l: [L('White Label', 'services/white-label.html')] },
    { k: ['motion', 'logo animation', 'animate', 'motion graphics', 'kinetic', 'titles'], a: 'Motion Design brings graphics to life: logo animations, motion-graphics videos, titles, social motion and effects.', l: [L('Motion Design', 'services/motion-design.html')] },
    { k: ['2d', 'explainer', 'cartoon', 'character', 'educational', 'whiteboard'], a: '2D Animation makes friendly explainer and educational videos with characters and clear storytelling.', l: [L('2D Animation', 'services/2d-animation.html')] },
    { k: ['3d', 'render', 'cgi', 'architectural', 'architecture', 'visualisation', 'visualization', 'walkthrough', 'product animation'], a: '3D Animation covers architectural visualisation and product animation, so people can see your idea before it exists.', l: [L('3D Animation', 'services/3d-animation.html')] },
    { k: ['social', 'instagram', 'tiktok', 'content', 'reels', 'shorts', 'youtube', 'posts', 'carousel', 'facebook', 'linkedin'], a: 'Social Media gives you a clear content strategy and a steady flow of on-brand posts, stories and short videos.', l: [L('Social Media', 'services/social-media.html')] },
    { k: ['videography', 'filming', 'shoot', 'camera', 'event video', 'corporate video'], a: 'Videography is cinematic video production for brands, events and products, planned, filmed and finished by our team.', l: [L('Videography', 'services/videography.html')] },
    { k: ['photo', 'photos', 'photography', 'photographer', 'product shoot', 'portrait', 'photoshoot'], a: 'Photography covers product, brand, portrait, food and interior shoots, with careful retouching so every image is ready to publish.', l: [L('Photography', 'services/photography.html')] },
    { k: ['video editing', 'edit', 'editing', 'post production', 'post-production', 'colour grading', 'color grading', 'subtitles'], a: 'Video Editing turns raw footage into a clear, engaging video, with story, colour, sound, titles and captions.', l: [L('Video Editing', 'services/video-editing.html')] },
    { k: ['tutorial', 'tutorials', 'workshop', 'workshops', 'learn', 'course', 'class', 'training', 'weekend'], a: 'Weekend Tutorials are friendly live creative workshops. Send us a message and we will share the next topics and dates.', l: [L('Weekend Tutorials', 'services/weekend-tutorials.html'), L('Ask about dates', 'contact.html?interest=weekend-tutorials')] },
    { k: ['website', 'websites', 'web', 'site', 'ecommerce', 'e-commerce', 'shop', 'store', 'landing', 'web app', 'hosting'], a: 'We design websites and web apps (Web UI/UX Design) and offer ready-made rebrandable sites (White Label). You can also browse the client websites we have launched.', l: [L('Web UI/UX Design', 'services/web-ui-ux-design.html'), L('Client websites', 'client-websites.html')] },
    { k: ['alvin ai', 'platform', 'platforms', 'studio', 'app', 'creative lab', 'brand hub', 'dashboard', 'analytics', 'intelligence', 'client login', 'portal'], a: 'We have built platforms such as UIForge, Alvin~AI, WorshipPlatform, BuildFlow, Pixela, Global Harvest, ForgeSuite and ForgeCrypto, plus the CEREVIK suite: Studio, AI Creative Lab, Brand Hub and Campaign Intelligence.', l: [L('Digital Platform', 'platforms.html'), L('CEREVIK Studio', 'platforms/studio.html')] },
    { k: ['portfolio', 'examples', 'case study', 'case studies', 'work', 'projects', 'showreel', 'clients', 'client websites'], a: 'You can explore selected work and the client websites we have launched.', l: [L('Selected work', 'work.html'), L('Client websites', 'client-websites.html')] },
    { w: 3, n: ['The Pricing page shows three packages for every service. Tell us which one fits, and you get the scope and price in writing.'], k: ['price', 'prices', 'pricing', 'cost', 'costs', 'budget', 'quote', 'how much', 'rate', 'rates', 'fee', 'package', 'packages'], a: 'A 15-second AI video is AED 450, a one-page website AED 850, a logo AED 450, 15 days of social media AED 900 and an interactive screen AED 2,400. Bigger packages are on the Pricing page.', l: [L('Pricing', 'pricing.html'), L('Get a proposal', 'contact.html')] },
    { w: 3, k: ['how long', 'timeline', 'turnaround', 'deadline', 'fast', 'quick', 'urgent', 'asap'], a: 'First AI concepts typically arrive within days. Campaigns, identities and websites run in clear phases over a few weeks. Mention your deadline in the brief and we will confirm what is possible.', l: [L('Start a brief', 'contact.html')] },
    { k: ['ai', 'artificial', 'generative', 'genai', 'model', 'models', 'tools', 'machine'], a: 'AI is part of our production method, not a replacement for craft. We orchestrate the right generative models for each task, and every output is reviewed and refined by our team.', l: [L('How we work', 'services.html')] },
    { k: ['secure', 'security', 'privacy', 'nda', 'confidential', 'data', 'gdpr', 'safe'], a: 'Your enquiry details are used to reply to you, and newsletter requests are used for the updates you choose. FormSubmit processes website forms for delivery to our inbox. We do not sell your details, and can discuss an NDA before detailed project conversations.', l: [L('Privacy notice', 'privacy.html')] },
    { k: ['contact', 'email', 'phone', 'number', 'numbers', 'call', 'talk', 'human', 'person', 'meeting', 'book', 'whatsapp', 'reach', 'address', 'location', 'located', 'where', 'philippines', 'uae'], n: [CONTACT], a: `${CONTACT} Send us a short brief and our team will reply within one business day.`, l: [L('Email us', `mailto:${EMAIL}`), ...PHONES.map(p => L(`Call ${p.label}`, `tel:${p.href}`)), ...WA, L('Start a project', 'contact.html')] },
    { k: ['job', 'jobs', 'career', 'careers', 'hiring', 'join', 'intern', 'internship', 'vacancy', 'freelance'], a: 'We love meeting talented people who combine craft with curiosity about intelligent tools. Send us your portfolio.', l: [L('Careers', 'about.html#careers')] },
    { w: 1, k: ['who are you', 'your name', 'who is this', 'who is this one', 'who are they', 'about', 'about you', 'cerevik', 'company', 'meaning', 'what do you do', 'what is this'], n: ['In short: ideas and direction by people, production helped by AI. We are based in the Philippines and work remotely with clients in the UAE, the Gulf, Asia, the Pacific, North America and Europe.'], a: 'I am the CEREVIK assistant. CEREVIK is an AI advertising specialist media studio: we make AI films, brand identities, websites and social media content. The name joins CERE — from cerebral: intelligence and ideas — with VIK, a distinctive ending. Our promise: intelligent brand experiences.', l: [L('About CEREVIK', 'about.html')] },
    { w: 1, k: ['services', 'service', 'offer', 'capabilities', 'what can you', 'what you do'], n: ['The services people ask for most are AI video, brand identity and websites. If you tell me what you want to achieve, I can suggest where to start.'], a: 'We work across three areas: Design (brand identity, web UI/UX, SEO, graphic design, white label), Video & Animation (motion design, 2D and 3D animation, AI video) and Media & Production (social media, videography, photography, video editing and weekend tutorials). Which interests you?', c: ['Design', 'AI video', 'Photography', 'Weekend tutorials'], l: [L('All services', 'services.html')] },
    { k: ['thank', 'thanks', 'thank you', 'great', 'awesome', 'perfect', 'cool', 'nice', 'ok', 'okay'], n: ['You are welcome!', 'My pleasure. I am here if you need anything else.'], a: 'Happy to help! Anything else you would like to explore?', c: ['Start a project', 'Our services'] }
  ];
  const AR_GROUPS = [
    [['روبوت', 'انت انسان', 'انت ذكاء', 'شخص حقيقي', 'هل انت'], 'أنا مساعد آلي ولست شخصاً. يمكنني الإجابة عن أسئلتك حول CEREVIK، ويسعد فريقنا التحدث معك عبر واتساب.', WA],
    [['سعر', 'اسعار', 'تكلفه', 'بكم', 'ميزانيه', 'عرض سعر'], 'فيديو بالذكاء الاصطناعي لمدة 15 ثانية بسعر 450 درهماً، وموقع من صفحة واحدة بسعر 850 درهماً، وشعار بسعر 450 درهماً، وإدارة السوشيال ميديا لمدة 15 يوماً بسعر 900 درهم، وشاشة تفاعلية بسعر 2,400 درهم. والباقات الأكبر في صفحة الأسعار.', [L('Pricing', 'pricing.html'), L('Start a brief', 'contact.html')], ['تعرض صفحة الأسعار المبلغ الذي يبدأ منه كل عرض. أما عدد القطع والمدة والنسخ والموعد فهي ما يحدد السعر الدقيق، وتستلمه مكتوباً.']],
    [['كم يستغرق', 'المده', 'مده', 'موعد', 'مستعجل', 'متي'], 'غالباً ما تصل الأفكار الأولى لأفلام الذكاء الاصطناعي خلال أيام، بينما تمتد الحملات والهويات والمواقع على بضعة أسابيع. نؤكد الجدول في العرض المكتوب.', [L('Start a brief', 'contact.html')]],
    [['تواصل', 'اتواصل', 'نتواصل', 'اتصل', 'بريد', 'رقم', 'عنوان', 'هاتف', 'اتصال', 'واتساب', 'موقعكم', 'اين انتم'], '', [L('Email', `mailto:${EMAIL}`), ...WA, L('Start a project', 'contact.html')]],
    [['من انتم', 'من انت', 'من هذا', 'عن الشركه', 'ما هي cerevik', 'cerevik', 'الشركه', 'سيريفيك'], 'أنا مساعد CEREVIK. نحن استوديو متخصص في الإعلان بالذكاء الاصطناعي: ننتج الأفلام ونصمم الهويات البصرية والمواقع ومحتوى التواصل الاجتماعي.', [L('About CEREVIK', 'about.html')], ['باختصار: الفكرة والإخراج من البشر، والإنتاج بمساعدة الذكاء الاصطناعي. مقرنا الفلبين ونعمل عن بُعد مع عملاء في الإمارات والخليج وآسيا وأمريكا الشمالية وأوروبا.']],
    [['خدمات', 'خدماتكم', 'خدمه', 'ماذا تقدمون', 'ماذا تفعلون'], 'نعمل في ثلاثة مجالات: التصميم (الهوية البصرية والمواقع والجرافيك)، والفيديو والرسوم المتحركة (الموشن وثنائي وثلاثي الأبعاد وفيديو الذكاء الاصطناعي)، والإنتاج الإعلامي (التواصل الاجتماعي والتصوير والمونتاج والورش). أيها يهمك؟', [L('All services', 'services.html')], ['أكثر ما يُطلب منا فيديو الذكاء الاصطناعي والهوية البصرية والمواقع. أخبرني بهدفك وسأقترح عليك نقطة البداية.']],
    [['منصه', 'منصات', 'تطبيق'], 'طورنا منصات رقمية من الفكرة إلى الإطلاق، إلى جانب أدوات CEREVIK لتنظيم العمل الإبداعي.', [L('Digital Platform', 'platforms.html')]],
    [['شكرا', 'ممتاز', 'رائع', 'تمام'], 'على الرحب والسعة! هل ترغب في معرفة شيء آخر؟', [], ['يسعدني ذلك. أنا هنا إن احتجت أي شيء.']],
    ...[
      [['ذكاء', 'اصطناعي', 'فيلم', 'افلام', 'اعلان'], 'ai-video', 'ننتج أفلاماً وإعلانات واقعية بالذكاء الاصطناعي، بإخراج ومونتاج وتلوين بشري. يمكنك مشاهدة أفلامنا كاملة على الموقع.'],
      [['هويه', 'شعار', 'لوجو', 'علامه'], 'brand-identity', 'نصمم الشعارات والهويات البصرية والألوان والخطوط وأدلة الهوية، لتواصل متسق يعبر عن علامتك.'],
      [['seo', 'سيو', 'محركات', 'البحث', 'جوجل', 'غوغل'], 'seo', 'نساعد الناس على العثور على موقعك في Google وإجابات الذكاء الاصطناعي: فحص الموقع، والبحث عن الكلمات المفتاحية، وتحسين العناوين والمحتوى والسرعة، وتقارير واضحة. ولا يستطيع أحد أن يعد بصدق بالمركز الأول.'],
      [['موقع', 'مواقع', 'واجهه', 'متجر'], 'web-ui-ux-design', 'نصمم مواقع وواجهات رقمية واضحة ومتجاوبة، مع إمكانية دعم العربية والإنجليزية بحسب نطاق المشروع.'],
      [['وايت', 'قالب', 'قوالب'], 'white-label', 'يمكنك تصفح 97 مرجعاً لتصميم المواقع واختيار الاتجاه المناسب لنخصصه لعلامتك ومحتواك.'],
      [['موشن'], 'motion-design', 'نحرك الشعارات والرسومات والعناوين وننتج محتوى بصرياً متحركاً للحملات.'],
      [['ثنائيه'], '2d-animation', 'ننتج رسوماً متحركة ثنائية الأبعاد وفيديوهات توضيحية وتعليمية مع شخصيات وسرد واضح.'],
      [['ثلاثيه'], '3d-animation', 'نقدم تحريكاً ثلاثي الأبعاد للمنتجات والتصور المعماري والجولات الافتراضية.'],
      [['اجتماعي', 'سوشيال', 'انستغرام'], 'social-media', 'نخطط ونصمم محتوى المنشورات والقصص والفيديوهات القصيرة بهوية متسقة.'],
      [['فوتوغرافي', 'صور', 'طعام'], 'photography', 'نصور المنتجات والأشخاص والطعام والأماكن، مع تنقيح دقيق لتكون كل صورة جاهزة للنشر.'],
      [['مونتاج', 'تحرير'], 'video-editing', 'نرتب اللقطات ونصقل الألوان والصوت والترجمة ونجهز نسخاً للمنصات المختلفة.'],
      [['تصوير'], 'videography', 'نقدم تصوير فيديو للشركات والمنتجات والفعاليات والمقابلات مع المونتاج والتسليم.'],
      [['ورش', 'ورشه', 'تعلم', 'دوره'], 'weekend-tutorials', 'نقدم ورشاً إبداعية مباشرة عبر الإنترنت في التصميم والمونتاج وأدوات الذكاء الاصطناعي.'],
      [['جرافيك', 'تصميم', 'بوستر'], 'graphic-design', 'نقدم تصاميم للمطبوعات والحملات والتغليف والعروض والمنصات الرقمية.']
    ].map(([k, slug, a]) => [k, a, [L('Explore', `services/${slug}.html`), L('Start a project', `contact.html?interest=${slug}`)]]),
    [['مرحبا', 'السلام', 'اهلا', 'صباح', 'مساء', 'هلا'], 'مرحباً! أساعدك في اختيار خدمات التصميم وأفلام الذكاء الاصطناعي والمواقع والمنصات. كيف يمكنني مساعدتك؟', [L('All services', 'services.html')], ['أهلاً بك من جديد! ماذا تود أن تعرف؟']]
  ].map(([k, a, l, n]) => ({ k, a: a || `البريد: ${EMAIL}. ${PHONES.map(p => `${p.region === 'AE' ? 'الإمارات' : 'الفلبين'}: ${p.number}`).join('. ')}. مقرنا الفلبين، ونرد خلال يوم عمل واحد.`, l, n }));
  const SAY = {
    en: { sep: ', ', and: ' and ', of: (n, r) => / admin$/i.test(r) ? `${n} is the ${r}.` : / manager$/.test(r) ? `${n} is our ${r[0].toLowerCase() + r.slice(1)}.` : `${n} ${/ and /.test(n) ? 'look' : 'looks'} after ${r[0].toLowerCase() + r.slice(1)} at CEREVIK.`, ceo: n => `${n} is the CEO of CEREVIK.`, team: 'This is the CEREVIK team:', reach: 'You can reach the team directly on WhatsApp.',
      miss: ['I am not sure about that one. I can tell you about our services, team, pricing or timing, and the team can answer everything else on WhatsApp.', 'Sorry, I do not have an answer to that here. Could you say it in other words, or ask the team directly?', 'That is one for the team. Write to them on WhatsApp or send a short brief, and you get a reply within one business day.'],
      again: ['That is all I have on it here. Tell me a little about your project and I can point you to the right place, or ask the team directly.', 'The team can go deeper than I can. WhatsApp reaches them directly, and a short brief gets a reply within one business day.', 'I do not want to repeat myself, so here is the quickest way to more detail: the page below, or a message to the team.'] },
    ar: { sep: '، ', and: ' و', of: (n, r) => `${r}: ${n}.`, ceo: n => `الرئيس التنفيذي لـ CEREVIK: ${n}.`, team: 'هذا فريق CEREVIK:', reach: 'يمكنك التواصل مع الفريق مباشرة عبر واتساب.',
      miss: ['لست متأكداً من ذلك. يمكنني إخبارك عن خدماتنا وفريقنا والأسعار والمواعيد، ويجيبك الفريق عن غير ذلك عبر واتساب.', 'عذراً، لا أملك إجابة عن هذا هنا. هل يمكنك صياغة السؤال بطريقة أخرى أو سؤال الفريق مباشرة؟', 'هذا سؤال للفريق. راسلهم عبر واتساب أو أرسل موجزاً قصيراً، وسيصلك الرد خلال يوم عمل واحد.'],
      again: ['هذا كل ما لدي هنا عن الموضوع. أخبرني قليلاً عن مشروعك لأرشدك، أو اسأل الفريق مباشرة.', 'يستطيع الفريق أن يشرح أكثر مني. راسلهم عبر واتساب، أو أرسل موجزاً قصيراً ليصلك الرد خلال يوم عمل واحد.', 'حتى لا أكرر كلامي، هذه أسرع طريقة لمعرفة المزيد: الصفحة أدناه أو رسالة إلى الفريق.'] }
  };
  const START_CHIPS = ['Our services', 'AI video', 'Websites', 'Digital Platform', 'Pricing', 'Talk to a human'];
  const CHIP_MAP = { 'Start a project': 'contact', 'Talk to a human': 'contact human', 'AI video': 'ai video', 'Design': 'graphic design', 'Photography': 'photography', 'Weekend tutorials': 'tutorial', 'Websites': 'website', 'Website': 'website', 'Digital Platform': 'platform', 'Our services': 'services', 'Pricing': 'pricing', 'Graphic design': 'graphic design', 'Brand identity': 'brand identity' };


  const norm = s => ` ${String(s).toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ')} `;
  const arabicText = t => /[\u0600-\u06ff]/.test(t);
  const told = new Map(), turn = list => { const n = told.get(list) || 0; told.set(list, n + 1); return list[n % list.length]; };

  /** Questions about people: "who is the CEO?", "who is on the team?", "who is Connie?", "who does your marketing?" */
  function people(q, ar) {
    const say = SAY[ar ? 'ar' : 'en'], role = p => ar ? p[2] : p[1], has = w => ar ? q.includes(` ${w}`) || q.includes(` ال${w}`) : q.includes(` ${w} `);
    const links = [L('About CEREVIK', 'about.html'), ...WA];
    const all = names => names.length > 1 ? names.slice(0, -1).join(say.sep) + say.and + names.at(-1) : names[0];
    const named = TEAM.filter(p => q.includes(` ${p[0].split(' ')[0].toLowerCase()} `) && !/ alvin ?-?ai /.test(q));
    if (named.length) return { id: named[0][0], a: named.map(p => p === TEAM[0] ? say.ceo(p[0]) : say.of(p[0], role(p))).join(' ') + ` ${say.reach}`, l: links };
    const who = ar ? / من | مين /.test(q) : / who | whos | who s | name | your | team /.test(q), chief = TEAM[0];
    if (chief && (/ ceo | c-e-o | chief executive /.test(q) || / الرييس | الرئيس | المدير /.test(q) || (who && chief[3].split(' ').some(has)))) return { id: 'ceo', a: say.ceo(chief[0]), l: links };
    const asked = who && !/ who are you | who is this | من انتم | من انت /.test(q) ? TEAM.slice(1).filter(p => p[3].split(' ').some(has)) : [];
    if (asked.length && (ar || / who | whos | who s | manager /.test(q))) return { id: asked[0][1], a: say.of(all(asked.map(p => p[0])), role(asked[0])) + ` ${say.reach}`, l: links };
    if (/ team | teams | staff | employees | who works | people behind | فريق| الفريق | فريقكم | الموظفين /.test(q)) {
      const roles = new Map(); TEAM.forEach(p => roles.set(role(p), [...(roles.get(role(p)) || []), p[0]]));
      return { id: 'team', a: `${say.team}\n${[...roles].map(([r, n]) => `${r}: ${all(n)}`).join('\n')}`, l: links };
    }
    return null;
  }
  function match(q, ar) {
    const person = people(q, ar); if (person) return person;
    let best = null, score = 0;
    (ar ? AR_GROUPS : INTENTS).forEach(it => {
      let s = 0;
      it.k.forEach(k => { if (ar ? q.includes(` ${k}`) || q.includes(` ال${k}`) || q.includes(` بال${k}`) : q.includes(` ${k} `) || (k.length > 4 && q.includes(k))) s += k.includes(' ') ? 2 : 1; });
      if (s) s += it.w || 0;
      if (s > score) { score = s; best = it; }
    });
    return best;
  }
  /** Up to two answers for a message with two questions: "who are you and what services do you offer?" */
  function matches(text) {
    const ar = arabicText(text), found = [];
    String(text).split(ar ? /[.؟?!,،;]+|\sو(?=(?:كم|ما|هل|متى|كيف|أين|من|بكم)\s)/ : /[.?!,;]+|\s(?:and|also|plus)\s/i).forEach(part => { const m = part.trim() && match(norm(part), ar); if (m && !found.some(f => (f.id || f) === (m.id || m))) found.push(m); });
    if (!found.length) { const m = match(norm(text), ar); if (m) found.push(m); }
    return (found.length > 1 ? found.filter(m => m !== INTENTS[0] && m !== AR_GROUPS.at(-1)) : found).slice(0, 2);
  }
  const isNew = text => { const found = matches(text); return found.length > 0 && found.every(m => !told.has(m.id || m)); };
  /** The ready-made reply. The same words never come twice in a row: a second time it says something new. */
  function reply(text) {
    const ar = arabicText(text) || (isArabic && !/[a-z]{3}/i.test(text)), say = SAY[ar ? 'ar' : 'en'], found = matches(text);
    if (!found.length) return { a: turn(say.miss), c: ['Our services', 'Pricing', 'Talk to a human'], l: [...WA, L('Start a project', 'contact.html')] };
    let again = false;
    const parts = found.map(m => {
      const key = m.id || m, n = told.get(key) || 0; told.set(key, n + 1);
      if (!n || m.id) return m.a; // Names stay the same however often somebody asks.
      again ||= !!m.l;
      return m.n?.[n - 1] || (m.l ? turn(say.again) : turn(m.n || [m.a]));
    }), links = found.flatMap(m => m.l || []);
    return { a: parts.join(found.length > 1 ? '\n\n' : ' '), c: found[0].c, l: [...links, ...(again ? WA : [])].filter((x, i, all) => all.findIndex(y => y[1] === x[1]) === i).slice(0, found.length > 1 ? 4 : 6) };
  }

  /** An answer from the AI, or nothing. Then the ready-made reply steps in. */
  const history = [];
  async function ask() {
    if (!AI || Date.now() < aiPause) return null;
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const res = await fetch(AI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-7) }), signal: stop.signal });
      if (res.status === 429 || res.status === 503) aiPause = Date.now() + 300000;
      return res.ok ? (await res.json()).answer || null : null;
    } catch { return null; } finally { clearTimeout(timer); }
  }
  /** The buttons under an AI answer: the page that fits the question, and WhatsApp when the answer speaks of it. */
  function linksFor(question, answer) {
    const m = matches(question)[0], list = [...(m && !m.id ? (m.l || []).slice(0, 2) : []), ...(/whats ?app|واتس/i.test(answer) ? WA : []), ...(/brief|contact|موجز|تواصل/i.test(answer) ? [L('Start a project', 'contact.html')] : [])];
    return list.filter((x, i) => list.findIndex(y => y[1] === x[1]) === i).slice(0, 4);
  }

  function addMsg(who, text, links) {
    const m = document.createElement('div');
    m.className = `msg msg--${who}`; if (who === 'user') m.dataset.noTranslate = '';
    const p = document.createElement('p'); p.textContent = text; p.dir = 'auto'; p.style.whiteSpace = 'pre-line'; m.appendChild(p);
    if (links && links.length) {
      const wrap = document.createElement('div'); wrap.className = 'msg__actions';
      links.forEach(([t, h]) => {
        const a = document.createElement('a');
        a.href = /^(mailto:|tel:|https?:|#)/.test(h) ? h : R + (isArabic && !h.startsWith('guides/') ? 'ar/' : '') + h.replace('.html', '').replace('?interest=', '#interest='); a.textContent = tr(t);
        a.insertAdjacentHTML('beforeend', '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>');
        wrap.appendChild(a);
      });
      m.appendChild(wrap);
    }
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function setChips(list) {
    chipsEl.textContent = '';
    list.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = tr(c); b.addEventListener('click', () => send(c)); chipsEl.appendChild(b); });
  }
  /* Before every answer the dots show for at least a second, a little longer for a longer text, as in a normal conversation. */
  let line = Promise.resolve();
  function botSay(getting) {
    line = line.then(async () => {
      const typing = document.createElement('div'); typing.className = 'msg msg--bot msg--typing'; typing.setAttribute('aria-label', tr('Assistant is typing'));
      typing.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
      const from = Date.now(), res = await getting();
      await new Promise(done => setTimeout(done, Math.max(0, Math.min(2200, 1000 + res.a.length * 4) - (Date.now() - from))));
      typing.remove(); history.push({ role: 'assistant', content: res.a }); addMsg('bot', res.a, res.l); setChips(res.c || START_CHIPS);
    }).catch(() => {});
  }
  function send(text) {
    const t = String(text || '').trim().slice(0, 240);
    if (!t) return;
    const chip = CHIP_MAP[t];
    addMsg('user', t);
    botSay(async () => {
      history.push({ role: 'user', content: chip ? tr(t) : t });
      if (chip && isNew(chip)) return isArabic ? arabicChip(chip) : reply(chip);
      const one = !chip && t.length < 60 ? matches(t) : []; // Names come straight from our list, so they are always right.
      if (one.length === 1 && one[0].id && /\bwho|\bceo\b|\bteam\W*$|من|مين|فريق/i.test(t)) return reply(t);
      const answer = await ask();
      return answer ? { a: answer, l: linksFor(chip || t, answer) } : isArabic && chip ? arabicChip(chip) : reply(chip || t);
    });
  }
  /** The buttons carry English names on the Arabic pages too. */
  const arabicChip = chip => reply({ services: 'خدمات', 'ai video': 'ذكاء اصطناعي', website: 'مواقع', platform: 'منصات', pricing: 'سعر', 'contact human': 'تواصل', contact: 'تواصل', 'brand identity': 'هوية', 'graphic design': 'جرافيك', photography: 'فوتوغرافي', tutorial: 'ورش' }[chip] || 'مرحبا');

  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });
  botSay(async () => isArabic ? { ...reply('مرحبا'), c: START_CHIPS } : { a: 'Hi, and welcome! I’m the CEREVIK assistant. Ask me anything about our work, our team or your project idea.', c: START_CHIPS });
})();
