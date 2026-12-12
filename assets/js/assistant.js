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
  const EMAIL = root.dataset.email || 'hello@cerevik.com';
  let opened = false, greeted = false;

  const L = (t, h) => [t, h];
  const INTENTS = [
    { k: ['hello', 'hi', 'hey', 'salam', 'marhaba', 'good morning', 'good evening', 'yo'], a: 'Hello! I can help you find the right service, explore our platforms or start a secure brief. What are you working on?', c: ['AI video', 'Brand identity', 'Website', 'Pricing'] },
    { k: ['video', 'videos', 'ugc', 'explainer', 'product video', 'reel video'], a: 'AI Video Production takes a single brief to a finished cut — brand and product videos, social video systems, AI-generated scenes, voice-over and multilingual versions. Every frame is finished by our team.', l: [L('AI Video Production', 'services/ai-video-production.html'), L('Start a brief', 'contact.html?interest=ai-video-production')] },
    { k: ['film', 'films', 'commercial', 'commercials', 'tvc', 'cinematic', 'movie', 'trailer', 'television', 'tv ad'], a: 'We write, direct and produce cinematic brand films and commercials with AI at the core of the pipeline — mastered to broadcast specifications.', l: [L('AI Films & Commercials', 'services/ai-films-commercials.html'), L('Watch the showreel', 'work.html')] },
    { k: ['motion', '3d', 'logo animation', 'animate', 'animation', 'render', 'cgi', 'kinetic'], a: 'Our Motion & 3D team creates animated logos, 3D product renders, kinetic typography and complete motion systems.', l: [L('AI Motion & 3D', 'services/motion-3d.html')] },
    { k: ['graphic', 'design', 'poster', 'flyer', 'brochure', 'packaging', 'print', 'key visual', 'artwork', 'illustration'], a: 'Graphic Design covers campaign key visuals, social creative, print, packaging and pitch decks — clear, distinctive and recognisable at a glance.', l: [L('Graphic Design', 'services/graphic-design.html')] },
    { k: ['brand', 'branding', 'logo', 'identity', 'naming', 'guidelines', 'rebrand', 'brand book'], a: 'We build complete identity systems — strategy, naming, logo and symbol design, colour, type and guidelines your teams can actually use.', l: [L('Brand Identity Systems', 'services/brand-identity.html'), L('Start a brief', 'contact.html?interest=brand-identity')] },
    { k: ['advertising', 'campaign', 'campaigns', 'ads', 'ad', 'marketing', 'performance', 'meta', 'google ads', 'media'], a: 'AI Advertising & Campaigns combines creative strategy, big ideas and AI-powered production — built to perform on every channel and get smarter each round.', l: [L('AI Advertising', 'services/ai-advertising.html')] },
    { k: ['social', 'instagram', 'tiktok', 'content', 'reels', 'shorts', 'youtube', 'posts', 'carousel', 'influencer', 'avatar'], a: 'Our Social & Content Studio is an always-on engine for reels, shorts, carousels and AI presenters — planned strategically, produced monthly.', l: [L('Social & Content Studio', 'services/social-content.html')] },
    { k: ['website', 'websites', 'web', 'site', 'ecommerce', 'e-commerce', 'shop', 'store', 'landing', 'web app', 'seo', 'hosting'], a: 'We design and engineer fast, secure, accessible websites, e-commerce and custom platforms. Every build ships with security headers and hardened forms.', l: [L('Websites & Platforms', 'services/web-platforms.html'), L('Client websites', 'client-websites.html')] },
    { k: ['platform', 'platforms', 'studio', 'app', 'creative lab', 'brand hub', 'dashboard', 'analytics', 'intelligence', 'client login', 'portal'], a: 'The CEREVIK Digital Platform includes CEREVIK Studio (client workspace app), AI Creative Lab, Brand Hub and Campaign Intelligence.', l: [L('Digital Platform', 'platforms.html'), L('CEREVIK Studio', 'platforms/studio.html')] },
    { k: ['portfolio', 'examples', 'case study', 'case studies', 'work', 'projects', 'showreel', 'clients', 'client websites'], a: 'You can explore selected work and the client websites we have launched.', l: [L('Selected work', 'work.html'), L('Client websites', 'client-websites.html')] },
    { k: ['price', 'pricing', 'cost', 'costs', 'budget', 'quote', 'how much', 'rate', 'rates', 'fee', 'package', 'packages'], a: 'Every project is scoped to its goals, so pricing depends on deliverables and timeline. Share a budget range in the secure brief and we will send a clear proposal within one business day.', l: [L('Get a proposal', 'contact.html')] },
    { k: ['how long', 'timeline', 'turnaround', 'deadline', 'fast', 'quick', 'urgent', 'asap', 'when'], a: 'First AI concepts typically arrive within days. Campaigns, identities and websites run in clear phases over a few weeks. Mention your deadline in the brief and we will confirm what is possible.', l: [L('Start a brief', 'contact.html')] },
    { k: ['ai', 'artificial', 'generative', 'genai', 'model', 'models', 'tools', 'machine'], a: 'AI is part of our production method, not a replacement for craft. We orchestrate the right generative models for each task, and every output is reviewed and refined by our team.', l: [L('How we work', 'services.html')] },
    { k: ['secure', 'security', 'privacy', 'nda', 'confidential', 'data', 'gdpr', 'safe'], a: 'Your brief travels over HTTPS, is filtered for bots and is used only to reply to you. We are happy to sign an NDA before detailed discussions.', l: [L('Privacy notice', 'privacy.html')] },
    { k: ['contact', 'email', 'phone', 'call', 'talk', 'human', 'person', 'meeting', 'book', 'whatsapp', 'reach'], a: `You can reach a real person at ${EMAIL}, or send a secure brief and a strategist will reply within one business day.`, l: [L('Secure brief', 'contact.html'), L('Email us', `mailto:${EMAIL}`)] },
    { k: ['job', 'jobs', 'career', 'careers', 'hiring', 'join', 'intern', 'internship', 'vacancy', 'freelance'], a: 'We love meeting talented people who combine craft with curiosity about intelligent tools. Send us your portfolio.', l: [L('Careers', 'about.html#careers')] },
    { k: ['who are you', 'about', 'cerevik', 'company', 'meaning', 'name', 'what do you do'], a: 'CEREVIK is an AI advertising specialist media studio. The name joins CERE — from cerebral: intelligence and ideas — with VIK, a distinctive ending. Our promise: intelligent brand experiences.', l: [L('About CEREVIK', 'about.html')] },
    { k: ['services', 'service', 'offer', 'capabilities', 'what can you'], a: 'We master AI film and graphic design, and deliver campaigns, identities, websites and platforms. Which area interests you?', c: ['AI video', 'AI films', 'Graphic design', 'Brand identity', 'Website'], l: [L('All services', 'services.html')] },
    { k: ['thank', 'thanks', 'great', 'awesome', 'perfect', 'cool', 'nice'], a: 'Happy to help! Anything else you would like to explore?', c: ['Start a project', 'Our services'] }
  ];
  const START_CHIPS = ['Our services', 'AI films', 'Websites', 'Digital Platform', 'Pricing', 'Talk to a human'];
  const CHIP_MAP = { 'Start a project': 'contact', 'Talk to a human': 'contact human', 'AI films': 'film', 'AI video': 'video', 'Websites': 'website', 'Website': 'website', 'Digital Platform': 'platform', 'Our services': 'services', 'Pricing': 'pricing', 'Graphic design': 'graphic design', 'Brand identity': 'brand identity' };

  const norm = s => ` ${String(s).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ')} `;
  function reply(text) {
    const q = norm(text); let best = null, score = 0;
    INTENTS.forEach(it => {
      let s = 0;
      it.k.forEach(k => { if (q.includes(` ${k} `) || (k.length > 4 && q.includes(k))) s += k.includes(' ') ? 2 : 1; });
      if (s > score) { score = s; best = it; }
    });
    if (best) return best;
    return { a: 'I may have missed that. I can tell you about our services, platforms, pricing or timelines — or connect you with a strategist.', c: ['Our services', 'Pricing', 'Talk to a human'], l: [L('Start a secure brief', 'contact.html')] };
  }

  function addMsg(who, text, links) {
    const m = document.createElement('div');
    m.className = `msg msg--${who}`;
    const p = document.createElement('p'); p.textContent = text; m.appendChild(p);
    if (links && links.length) {
      const wrap = document.createElement('div'); wrap.className = 'msg__actions';
      links.forEach(([t, h]) => {
        const a = document.createElement('a');
        a.href = /^(mailto:|https?:|#)/.test(h) ? h : R + h; a.textContent = t;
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
