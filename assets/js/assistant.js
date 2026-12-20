/* ==========================================================================
   CEREVIK — on-site assistant widget
   A fast, private, rule-based concierge: it matches intent locally (nothing
   typed is stored or sent anywhere) and routes visitors to the right page.
   To connect a real AI backend later, replace `reply()` with an API call.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-assistant]');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const panel = $('[data-assistant-panel]'), fab = $('[data-assistant-toggle]'), closeBtn = $('[data-assistant-close]');
  const log = $('[data-assistant-log]'), chipsEl = $('[data-assistant-chips]'), form = $('[data-assistant-form]'), input = $('[data-assistant-input]');
  const teaser = $('[data-assistant-teaser]');
  const R = document.documentElement.dataset.root || '';
  const EMAIL = root.dataset.email || 'info@cerevik.com';
  const PHONES = JSON.parse(root.dataset.phones || '[]');
  const ADDRESS = root.dataset.address || 'Pangasinan, Philippines';
  const CONTACT = `Email: ${EMAIL}. ${PHONES.map(p => `${p.label}: ${p.number}`).join('. ')}. Address: ${ADDRESS}.`;
  let opened = false, greeted = false;

  const L = (t, h) => [t, h];
  const INTENTS = [
    { k: ['hello', 'hi', 'hey', 'salam', 'marhaba', 'good morning', 'good evening', 'yo'], a: 'Hello! I can help you find the right service, explore our platforms or start a project. What are you working on?', c: ['AI video', 'Brand identity', 'Website', 'Pricing'] },
    { k: ['ai video', 'ai', 'generative', 'genai', 'artificial', 'prompt'], a: 'AI Video turns a single idea into a finished film using generative AI, directed and finished by our team: brand and product videos, image-to-video, AI scenes, voice-over and multilingual versions.', l: [L('AI Video', 'services/ai-video.html'), L('Start a brief', 'contact.html?interest=ai-video')] },
    { k: ['brand', 'branding', 'logo', 'identity', 'naming', 'guidelines', 'rebrand', 'brand book'], a: 'Brand Identity covers your logo, colours, typography and brand guidelines, a complete system that keeps everything you publish consistent.', l: [L('Brand Identity', 'services/brand-identity.html'), L('Start a brief', 'contact.html?interest=brand-identity')] },
    { k: ['ui', 'ux', 'interface', 'app design', 'mobile app', 'dashboard design', 'wireframe', 'prototype'], a: 'Web UI/UX Design creates clear, modern interfaces for websites, web apps and mobile, from wireframes and prototypes to a full design system.', l: [L('Web UI/UX Design', 'services/web-ui-ux-design.html')] },
    { k: ['graphic', 'poster', 'flyer', 'brochure', 'packaging', 'print', 'key visual', 'artwork', 'illustration', 'design'], a: 'Graphic Design covers campaign visuals, print, packaging, presentations and digital marketing graphics, clear and distinctive at a glance.', l: [L('Graphic Design', 'services/graphic-design.html')] },
    { k: ['white label', 'whitelabel', 'rebrand website', 'template', 'resell', 'reseller', 'agency website'], a: 'White Label gives you a ready-made website that we rebrand with your name, colours and content, so you can launch quickly or resell to your own clients.', l: [L('White Label', 'services/white-label.html')] },
    { k: ['motion', 'logo animation', 'animate', 'motion graphics', 'kinetic', 'titles'], a: 'Motion Design brings graphics to life: logo animations, motion-graphics videos, titles, social motion and effects.', l: [L('Motion Design', 'services/motion-design.html')] },
    { k: ['2d', 'explainer', 'cartoon', 'character', 'educational', 'whiteboard'], a: '2D Animation makes friendly explainer and educational videos with characters and clear storytelling.', l: [L('2D Animation', 'services/2d-animation.html')] },
    { k: ['3d', 'render', 'cgi', 'architectural', 'architecture', 'visualisation', 'visualization', 'walkthrough', 'product animation'], a: '3D Animation covers architectural visualisation and product animation, so people can see your idea before it exists.', l: [L('3D Animation', 'services/3d-animation.html')] },
    { k: ['social', 'instagram', 'tiktok', 'content', 'reels', 'shorts', 'youtube', 'posts', 'carousel', 'facebook', 'linkedin'], a: 'Social Media gives you a clear content strategy and a steady flow of on-brand posts, stories and short videos.', l: [L('Social Media', 'services/social-media.html')] },
    { k: ['videography', 'filming', 'film', 'shoot', 'commercial', 'event video', 'corporate video', 'cinematic'], a: 'Videography is cinematic video production for brands, events and products, planned, filmed and finished by our team.', l: [L('Videography', 'services/videography.html')] },
    { k: ['photo', 'photos', 'photography', 'photographer', 'product shoot', 'portrait', 'photoshoot'], a: 'Photography covers product, brand, portrait, food and interior shoots, with careful retouching so every image is ready to publish.', l: [L('Photography', 'services/photography.html')] },
    { k: ['video editing', 'edit', 'editing', 'post production', 'post-production', 'colour grading', 'color grading', 'subtitles'], a: 'Video Editing turns raw footage into a clear, engaging video, with story, colour, sound, titles and captions.', l: [L('Video Editing', 'services/video-editing.html')] },
    { k: ['tutorial', 'tutorials', 'workshop', 'workshops', 'learn', 'course', 'class', 'training', 'weekend'], a: 'Weekend Tutorials are friendly live creative workshops. Send us a message and we will share the next topics and dates.', l: [L('Weekend Tutorials', 'services/weekend-tutorials.html'), L('Ask about dates', 'contact.html?interest=weekend-tutorials')] },
    { k: ['website', 'websites', 'web', 'site', 'ecommerce', 'e-commerce', 'shop', 'store', 'landing', 'web app', 'seo', 'hosting'], a: 'We design websites and web apps (Web UI/UX Design) and offer ready-made rebrandable sites (White Label). You can also browse the client websites we have launched.', l: [L('Web UI/UX Design', 'services/web-ui-ux-design.html'), L('Client websites', 'client-websites.html')] },
    { k: ['platform', 'platforms', 'studio', 'app', 'creative lab', 'brand hub', 'dashboard', 'analytics', 'intelligence', 'client login', 'portal'], a: 'We have built platforms such as UIForge, Alvin~AI, WorshipPlatform, BuildFlow, Pixela, Global Harvest, ForgeSuite, ForgeCrypto and SecureVisa Marketing, plus the CEREVIK suite: Studio, AI Creative Lab, Brand Hub and Campaign Intelligence.', l: [L('Digital Platform', 'platforms.html'), L('CEREVIK Studio', 'platforms/studio.html')] },
    { k: ['portfolio', 'examples', 'case study', 'case studies', 'work', 'projects', 'showreel', 'clients', 'client websites'], a: 'You can explore selected work and the client websites we have launched.', l: [L('Selected work', 'work.html'), L('Client websites', 'client-websites.html')] },
    { k: ['price', 'pricing', 'cost', 'costs', 'budget', 'quote', 'how much', 'rate', 'rates', 'fee', 'package', 'packages'], a: 'Every project is scoped to its goals, so pricing depends on deliverables and timeline. Share a budget range in the project brief and we will send a clear proposal within one business day.', l: [L('Get a proposal', 'contact.html')] },
    { k: ['how long', 'timeline', 'turnaround', 'deadline', 'fast', 'quick', 'urgent', 'asap', 'when'], a: 'First AI concepts typically arrive within days. Campaigns, identities and websites run in clear phases over a few weeks. Mention your deadline in the brief and we will confirm what is possible.', l: [L('Start a brief', 'contact.html')] },
    { k: ['ai', 'artificial', 'generative', 'genai', 'model', 'models', 'tools', 'machine'], a: 'AI is part of our production method, not a replacement for craft. We orchestrate the right generative models for each task, and every output is reviewed and refined by our team.', l: [L('How we work', 'services.html')] },
    { k: ['secure', 'security', 'privacy', 'nda', 'confidential', 'data', 'gdpr', 'safe'], a: 'Your enquiry details are used to reply to you, and newsletter requests are used for the updates you choose. FormSubmit processes website forms for delivery to our inbox. We do not sell your details, and can discuss an NDA before detailed project conversations.', l: [L('Privacy notice', 'privacy.html')] },
    { k: ['contact', 'email', 'phone', 'number', 'numbers', 'call', 'talk', 'human', 'person', 'meeting', 'book', 'whatsapp', 'reach', 'address', 'location', 'located', 'where', 'pangasinan', 'philippines', 'uae'], a: `${CONTACT} Send us a short brief and our team will reply within one business day.`, l: [L('Email us', `mailto:${EMAIL}`), ...PHONES.map(p => L(`Call ${p.label}`, `tel:${p.href}`)), ...PHONES.map(p => L(`WhatsApp ${p.label}`, `https://wa.me/${p.href.replace('+', '')}`)), L('Start a project', 'contact.html')] },
    { k: ['job', 'jobs', 'career', 'careers', 'hiring', 'join', 'intern', 'internship', 'vacancy', 'freelance'], a: 'We love meeting talented people who combine craft with curiosity about intelligent tools. Send us your portfolio.', l: [L('Careers', 'about.html#careers')] },
    { k: ['who are you', 'about', 'cerevik', 'company', 'meaning', 'name', 'what do you do'], a: 'CEREVIK is an AI advertising specialist media studio. The name joins CERE — from cerebral: intelligence and ideas — with VIK, a distinctive ending. Our promise: intelligent brand experiences.', l: [L('About CEREVIK', 'about.html')] },
    { k: ['services', 'service', 'offer', 'capabilities', 'what can you'], a: 'We work across three areas: Design (brand identity, web UI/UX, graphic design, white label), Video & Animation (motion design, 2D and 3D animation, AI video) and Media & Production (social media, videography, photography, video editing and weekend tutorials). Which interests you?', c: ['Design', 'AI video', 'Photography', 'Weekend tutorials'], l: [L('All services', 'services.html')] },
    { k: ['thank', 'thanks', 'great', 'awesome', 'perfect', 'cool', 'nice'], a: 'Happy to help! Anything else you would like to explore?', c: ['Start a project', 'Our services'] }
  ];
  const START_CHIPS = ['Our services', 'AI video', 'Websites', 'Digital Platform', 'Pricing', 'Talk to a human'];
  const CHIP_MAP = { 'Start a project': 'contact', 'Talk to a human': 'contact human', 'AI video': 'ai video', 'Design': 'graphic design', 'Photography': 'photography', 'Weekend tutorials': 'tutorial', 'Websites': 'website', 'Website': 'website', 'Digital Platform': 'platform', 'Our services': 'services', 'Pricing': 'pricing', 'Graphic design': 'graphic design', 'Brand identity': 'brand identity' };

  const norm = s => ` ${String(s).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ')} `;
  function reply(text) {
    const q = norm(text); let best = null, score = 0;
    INTENTS.forEach(it => {
      let s = 0;
      it.k.forEach(k => { if (q.includes(` ${k} `) || (k.length > 4 && q.includes(k))) s += k.includes(' ') ? 2 : 1; });
      if (s > score) { score = s; best = it; }
    });
    if (best) return best;
    return { a: 'I may have missed that. I can tell you about our services, platforms, pricing or timelines, or connect you with a strategist.', c: ['Our services', 'Pricing', 'Talk to a human'], l: [L('Start a project', 'contact.html')] };
  }

  function addMsg(who, text, links) {
    const m = document.createElement('div');
    m.className = `msg msg--${who}`;
    const p = document.createElement('p'); p.textContent = text; m.appendChild(p);
    if (links && links.length) {
      const wrap = document.createElement('div'); wrap.className = 'msg__actions';
      links.forEach(([t, h]) => {
        const a = document.createElement('a');
        a.href = /^(mailto:|tel:|https?:|#)/.test(h) ? h : R + h; a.textContent = t;
        a.insertAdjacentHTML('beforeend', '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>');
        wrap.appendChild(a);
      });
      m.appendChild(wrap);
    }
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function setChips(list) {
    chipsEl.textContent = '';
    list.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => send(c)); chipsEl.appendChild(b); });
  }
  function botSay(res) {
    const typing = document.createElement('div'); typing.className = 'msg msg--bot msg--typing'; typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
    const delay = Math.min(1400, 450 + res.a.length * 9);
    setTimeout(() => { typing.remove(); addMsg('bot', res.a, res.l); setChips(res.c || START_CHIPS); }, delay);
  }
  function send(text) {
    const t = String(text || '').trim().slice(0, 240);
    if (!t) return;
    addMsg('user', t);
    botSay(reply(CHIP_MAP[t] || t));
  }

  function setOpen(open) {
    opened = open;
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    fab.setAttribute('aria-expanded', String(open));
    fab.setAttribute('aria-label', open ? 'Close CEREVIK assistant' : 'Open CEREVIK assistant');
    if (open) {
      if (teaser) teaser.hidden = true;
      try { sessionStorage.setItem('cerevik-teaser', '1'); } catch (e) { /* ignore */ }
      if (!greeted) { greeted = true; botSay({ a: 'Hi, I’m the CEREVIK assistant. Ask me about AI films, design, websites or our platforms — or start a project in minutes.', c: START_CHIPS }); }
      setTimeout(() => input.focus({ preventScroll: true }), 60);
    }
  }

  fab.addEventListener('click', () => setOpen(!opened));
  closeBtn.addEventListener('click', () => { setOpen(false); fab.focus(); });
  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); input.value = ''; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && opened) { setOpen(false); fab.focus(); } });
  document.querySelectorAll('[data-assistant-open]').forEach(b => b.addEventListener('click', () => setOpen(true)));

  // Gentle teaser bubble once per session
  let seen = false;
  try { seen = sessionStorage.getItem('cerevik-teaser') === '1'; } catch (e) { seen = true; }
  if (teaser && !seen) {
    setTimeout(() => { if (!opened) teaser.hidden = false; }, 14000);
    teaser.addEventListener('click', e => { if (!e.target.closest('[data-assistant-dismiss]')) setOpen(true); });
    $('[data-assistant-dismiss]').addEventListener('click', e => { e.stopPropagation(); teaser.hidden = true; try { sessionStorage.setItem('cerevik-teaser', '1'); } catch (err) { /* ignore */ } });
  }
})();
