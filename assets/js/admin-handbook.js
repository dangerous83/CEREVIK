/* The sales handbook in the panel and on the page of the sales team (/sales): the services, the guide, messages and downloads, in English and
   Tagalog. The texts come after the login from /api/admin/handbook or /api/sales/handbook and never stand in a public file. What somebody
   ticks stays on this device, what somebody types into a message is not kept at all. */
(() => {
  'use strict';
  const sheet = document.querySelector('[data-sheet="handbook"]'); if (!sheet) return;
  const room = sheet.querySelector('[data-hb]'), say = sheet.querySelector('[data-hb-say]'), lead = sheet.querySelector('.cr-lead'), turn = document.querySelector('[data-hb-lang]');
  const HOME = sheet.dataset.home || '#handbook', API = sheet.dataset.api || '/api/admin/handbook', LANGS = ['en', 'tl'];
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === false || v === undefined || v === null) continue; if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v); } n.append(...kids.flat(3).filter(x => x || x === 0)); return n; };
  const SIGNS = {
    go: 'M5 12h14M13 6l6 6-6 6', back: 'M19 12H5M11 6l-6 6 6 6', out: 'M7 17 17 7M9 7h8v8', tick: 'm5 12.5 4.5 4.5L19 7.5', cross: 'm7 7 10 10M17 7 7 17', copy: 'M9 9h10.5v10.5H9zM5 15V5h10', down: 'M12 4.5v11M7 11l5 5 5-5M5 19.5h14',
    search: 'M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l4.5 4.5', bulb: 'M9.6 17.8h4.8M10.4 20.5h3.2M12 3.5a6 6 0 0 0-3.7 10.7c.8.7 1.2 1.4 1.3 2.3h4.8c.1-.9.5-1.6 1.3-2.3A6 6 0 0 0 12 3.5z', clock: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 7.8V12l2.8 2',
    warn: 'M12 4.8 20.3 19H3.7zM12 10.3v3.9M12 16.5v.1', chat: 'M12 4.2a7.8 7.8 0 0 0-6.7 11.7L4.2 20l4.2-1A7.8 7.8 0 1 0 12 4.2z', mail: 'M4 6h16v12H4zM4 7l8 6 8-6', sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4', link: 'M10 14a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1.3 1.3M14 10a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.3-1.3'
  };
  const ico = name => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const [k, v] of Object.entries({ class: 'ico', viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v); p.setAttribute('d', SIGNS[name]); s.append(p); return s; };
  /** Northern lights and small sparks that drift behind the hint (assets/css/admin-handbook.css). */
  const aurora = () => el('span', { class: 'hb-aurora', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'), [...Array(9)].map(() => el('b')));

  // ── What stays on this device: the language and the ticks ──
  const KEY = 'cerevik-handbook', kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const store = { lang: LANGS.includes(kept.lang) ? kept.lang : 'en', known: Array.isArray(kept.known) ? kept.known : [], read: Array.isArray(kept.read) ? kept.read : [] };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* a private window */ } };
  const tick = (list, id, on) => { store[list] = store[list].filter(x => x !== id); if (on) store[list].push(id); keep(); };

  const books = {}, waiting = {}; let book = null, at = null, asked = 0;
  const t = (key, vars = {}) => String(key.split('.').reduce((o, k) => o?.[k], book.ui) ?? key).replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
  const load = lang => books[lang] ? Promise.resolve(books[lang]) : waiting[lang] ||= fetch(`${API}?lang=${lang}`).then(r => { if (r.status === 401) document.dispatchEvent(new Event('cerevik:out')); if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(b => (books[lang] = b)).finally(() => { delete waiting[lang]; });
  const pdf = (name, lang = store.lang) => `${API}/file?name=cerevik-${name}-${lang}.pdf`, fileOf = (name, lang = store.lang) => book.files[`cerevik-${name}-${lang}.pdf`];
  const short = url => url.replace(/^https:\/\/(www\.)?/, '');
  const service = id => book.services.find(s => s.id === id), known = id => store.known.includes(id), done = id => store.read.includes(id);

  // ── Small pieces ──
  const button = (text, props = {}, sign) => el('button', { type: 'button', ...props, class: `ops-button${props.class ? ` ${props.class}` : ''}` }, sign && ico(sign), el('span', { text }));
  const linkTo = (text, href, props = {}, sign) => el('a', { href, ...(href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener' }), ...props, class: `ops-button${props.class ? ` ${props.class}` : ''}` }, sign && sign !== 'go' && ico(sign), el('span', { text }), sign === 'go' && ico('go'));
  /** Copies a text and says so on the button itself. */
  function copier(text, what, props = {}) {
    const b = button(text, { ...props, onclick: async () => { const label = b.querySelector('span'); let ok = true; try { await navigator.clipboard.writeText(typeof what === 'function' ? what() : what); } catch { ok = false; } label.textContent = ok ? t('copied') : t('copy'); b.classList.toggle('is-done', ok); say.textContent = ok ? t('copied') : t('copyFailed'); clearTimeout(b.wait); b.wait = setTimeout(() => { label.textContent = text; b.classList.remove('is-done'); }, 1900); } }, 'copy');
    return b;
  }
  const head = (text, note, key) => el('div', { class: 'hb-head', 'data-k': key || false }, el('h3', { text }), note && el('p', { text: note }));
  const prose = list => el('div', { class: 'hb-prose' }, list.map(p => el('p', { text: p })));
  const block = (key, title, ...kids) => el('section', { class: `hb-block hb-block--${key}` }, head(title, '', key), kids);
  const pairs = (rows, cls = '', tag = 'ul') => el(tag, { class: `hb-pairs ${cls}` }, rows.map(([a, b]) => el('li', {}, el('b', { text: a }), b && el('p', { text: b }))));
  const samples = list => el('ul', { class: 'hb-samples' }, list.map(s => el('li', {}, el('a', { class: 'hb-samples__look', href: s.url, target: '_blank', rel: 'noopener', tabindex: '-1', 'aria-hidden': 'true' }, el('img', { src: s.picture, alt: '', width: 600, height: 375, loading: 'lazy', decoding: 'async' })), el('b', { text: s.title }), el('p', { text: s.text }), el('div', {}, linkTo(t('open'), s.url, {}, 'out'), copier(t('copyLink'), s.url)))));
  const pdfLink = (name, text = t('pdf'), lang = store.lang, cls = '') => { const f = fileOf(name, lang); return f && el('a', { class: `ops-button ${cls}`, href: pdf(name, lang), download: '' }, ico('down'), el('span', { text })); };
  const sizeOf = (name, lang) => { const f = fileOf(name, lang); return f ? `${t('pages', { n: f.pages })}, ${f.kb > 999 ? `${(f.kb / 1000).toFixed(1)} MB` : `${f.kb} KB`}` : ''; };
  const bar = (n, all) => el('span', { class: 'hb-bar', 'aria-hidden': 'true' }, el('i', { style: `--v:${all ? n / all : 0}` }));

  // ── Services: the front ──
  const cheapest = s => s.plans.map(p => [Number(p.aed.replace(/\D/g, '')), p.aed]).sort((a, b) => a[0] - b[0])[0][1];
  const card = (s, small) => el('a', { class: `hb-card${small ? ' hb-card--small' : ''}${known(s.id) ? ' is-known' : ''}`, href: `${HOME}/services/${s.id}` },
    el('span', { class: 'hb-card__look' }, el('img', { src: s.picture, alt: '', width: 1280, height: 800, loading: 'lazy', decoding: 'async' }), known(s.id) && el('i', { class: 'hb-tick', title: t('knownTick') }, ico('tick'))),
    el('b', { text: s.title }), el('span', { class: 'hb-card__line', text: s.line }), s.plans ? el('em', { class: 'hb-price', text: t('from', { price: cheapest(s) }) }) : null, known(s.id) && el('span', { class: 'sr-only', text: t('knownTick') }));
  const plain = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function find(q) {
    const words = plain(q).split(/[^a-z0-9]+/).filter(w => w.length > 1).map(w => w.length > 3 ? w.replace(/s$/, '') : w); if (!words.length) return null;
    return book.services.map(s => { const title = plain(s.title), near = plain([s.line, s.find, ...s.gets.map(x => x[0]), ...s.who.map(x => x[0])].join(' ')), far = plain(JSON.stringify([s.what, s.who, s.gets, s.words, s.show, s.plans]));
      return [words.reduce((n, w) => n + (title.includes(w) ? 12 : 0) + (near.includes(w) ? 6 : 0) + Math.min(4, far.split(w).length - 1), 0), s]; }).filter(([n]) => n > 1).sort((a, b) => b[0] - a[0]).slice(0, 6).map(([, s]) => s);
  }
  const faces = () => el('span', { class: 'hb-faces', 'aria-hidden': 'true' }, book.team.map(p => el('img', { src: p.photo, alt: '', width: 480, height: 600, loading: 'lazy', decoding: 'async' })));
  const nextChapter = () => book.guide.find(c => !done(c.id));
  const guideLink = () => { const next = nextChapter(), n = book.guide.filter(c => done(c.id)).length; return n === 0 ? [t('hintOpen'), `${HOME}/pro`] : next ? [t('hintGoOn', { n: next.number }), `${HOME}/pro/${next.id}`] : [t('hintDone'), `${HOME}/pro`]; };
  const hintOfToday = () => book.hints[Math.floor((Date.now() + 8 * 3600000) / 86400000) % book.hints.length];
  function servicesFront() {
    const all = book.services.length, n = book.services.filter(s => known(s.id)).length, next = book.services.find(s => !known(s.id)), [go, to] = guideLink();
    const field = el('input', { type: 'search', id: 'hb-find', autocomplete: 'off', spellcheck: 'false', placeholder: t('searchHint') }), results = el('div', { class: 'hb-results', hidden: '' }), groups = el('div');
    const look = () => { const list = find(field.value), typed = field.value.trim(); results.hidden = !list; groups.hidden = Boolean(list); if (!list) return; results.replaceChildren(el('div', { class: 'hb-head' }, el('h3', { text: list.length ? list.length === 1 ? t('found1') : t('found', { n: list.length }) : t('none', { name: typed }) }), button(t('clear'), { onclick: () => { field.value = ''; look(); field.focus(); } })), el('div', { class: 'hb-cards' }, list.map(s => card(s)))); };
    field.addEventListener('input', look);
    const list = (kind, title, note, cls, small) => el('section', { class: 'hb-group' }, head(title, note, kind), el('div', { class: `hb-cards${cls}` }, book.services.filter(s => s.kind === kind).map(s => card(s, small))));
    groups.append(list('price', t('fixed'), t('fixedText'), ''), list('quote', t('quote'), t('quoteText'), ' hb-cards--small', true));
    return [
      el('div', { class: 'hb-first', 'data-k': 'first' },
        el('a', { class: 'hb-hint', href: to }, aurora(), el('span', { class: 'hb-hint__sign' }, ico('bulb')), el('span', { class: 'hb-hint__text' }, el('span', { class: 'hb-hint__tag', text: t('hintTag') }), el('b', { text: t('hintTitle') }), el('span', { text: t('hintText') }), el('span', { class: 'ops-button ops-button--main' }, el('span', { text: go }), ico('go')))),
        el('section', { class: 'hb-know' }, el('p', { class: 'hb-know__tag', text: t('knowTitle') }), el('h3', { text: n === 0 ? t('know0') : n === all ? t('knowAll', { all }) : t('know', { n, all }) }), bar(n, all), el('p', { text: n === all ? t('knowAllText') : t(n ? 'knowText' : 'know0Text', { name: next.title }) }), next && linkTo(next.title, `${HOME}/services/${next.id}`, {}, 'go'))),
      el('label', { class: 'hb-find', for: 'hb-find' }, ico('search'), el('span', { class: 'sr-only', text: t('search') }), field), results, groups,
      el('p', { class: 'hb-today' }, ico('sun'), el('b', { text: t('today') }), el('span', { text: hintOfToday() }))
    ];
  }

  // ── One service, in three calm steps ──
  const STEPS = ['learn', 'offer', 'check'], NAMES = { learn: 'partA', offer: 'partB', check: 'partC' };
  const plans = s => el('div', { class: 'hb-plans' }, s.plans.map(p => el('div', { class: 'hb-plan' }, el('p', { class: 'hb-plan__name' }, el('b', { text: p.name }), p.size && el('span', { text: p.size })), el('p', { class: 'hb-plan__price' }, p.was && el('s', { text: p.was[0] }), el('strong', { text: p.aed }), p.per && el('span', { text: p.per })), p.was && p.was[1] !== t('beforeWord') && el('p', { class: 'hb-plan__was', text: `${p.was[0]} = ${p.was[1]}` }),
    el('ul', {}, p.gives.map(x => el('li', {}, ico('tick'), x)), p.not.map(x => el('li', { class: 'is-not' }, x))))));
  /** "On this page": the headings of a long page, beside the text. On a small window it is one line that opens. */
  const still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 1241px)'); let spy = null, frame = 0, picked = -1;
  // The entry somebody clicked stays marked until they scroll on themselves. The last parts of a page never reach the top of a tall window.
  for (const name of ['wheel', 'touchmove', 'mousedown', 'keydown']) addEventListener(name, () => { picked = -1; }, { passive: true, capture: true });
  function contents(parts) {
    const heads = parts.map(n => n.querySelector('h3')), links = heads.map((h, i) => el('button', { type: 'button', text: h.textContent, onclick: () => { picked = i; spy?.(); h.tabIndex = -1; h.focus({ preventScroll: true }); h.closest('section').scrollIntoView({ block: 'start', behavior: still.matches ? 'instant' : 'smooth' }); } }));
    spy = () => { const end = scrollY + innerHeight > document.documentElement.scrollHeight - 4, now = picked >= 0 ? picked : end ? heads.length - 1 : Math.max(0, heads.findLastIndex(h => h.getBoundingClientRect().top < 200)); links.forEach((b, i) => { if (i === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }; requestAnimationFrame(() => spy?.());
    return el('details', { class: 'hb-box hb-toc', open: wide.matches ? '' : false }, el('summary', { text: t('onPage') }), el('ul', {}, links.map(b => el('li', {}, b))));
  }
  // On a phone the head of the panel makes room while somebody reads down, and comes back with the first move up (admin-handbook.css).
  let last = 0;
  addEventListener('scroll', () => { if (!at || frame) return; frame = requestAnimationFrame(() => { frame = 0; spy?.(); const y = scrollY; if (Math.abs(y - last) > 6) { document.documentElement.classList.toggle('hb-down', y > last && y > 240); last = y; } }); }, { passive: true });
  function serviceSide(s, step, inner) {
    return el('aside', { class: 'hb-side' }, step === 'offer' && contents(inner),
      s.plans ? el('section', { class: 'hb-box' }, el('h3', { text: t('packages') }), plans(s)) : el('section', { class: 'hb-box' }, el('h3', { text: t('quoteTitle') }), el('p', { text: t('quoteBox') })),
      step === 'learn' && el('section', { class: 'hb-box hb-box--with' }, el('h3', { text: t('withIt') }), el('ul', {}, s.with.map(id => service(id)).map(x => el('li', {}, el('a', { href: `${HOME}/services/${x.id}` }, el('img', { src: x.picture, alt: '', width: 1280, height: 800, loading: 'lazy' }), el('span', { text: x.title }), ico('go')))))));
  }
  const ticks = rows => el('ul', { class: 'hb-gets' }, rows.map(([a, b]) => el('li', {}, ico('tick'), el('div', {}, el('b', { text: a }), b && el('p', { text: b })))));
  const quote = text => el('div', { class: 'hb-quote' }, el('p', { text }), copier(t('copy'), text.replace(/^“|”$/g, '')));
  const numbered = rows => el('ol', { class: 'hb-steps' }, rows.map(([a, b]) => el('li', {}, el('div', {}, el('b', { text: a }), b && el('p', { text: b })))));
  const talk = rows => el('ul', { class: 'hb-talk' }, rows.map(([a, b]) => el('li', {}, el('p', { class: 'hb-talk__them', text: a }), el('div', { class: 'hb-talk__you' }, el('span', { text: t('answer') }), el('p', { text: b })))));
  function quiz(s, finished) {
    const right = new Set(), end = el('p', { class: 'hb-quiz__end', role: 'status' });
    return el('div', { class: 'hb-quiz' }, el('p', { class: 'hb-quiz__how', text: t('quizStart') }), s.quiz.map((q, i) => {
      const why = el('p', { class: 'hb-q__why', role: 'status', hidden: '' }), answers = q.a.map((a, k) => el('button', { type: 'button', class: 'hb-q__answer', onclick: e => {
        const good = k === q.right; e.currentTarget.classList.add(good ? 'is-right' : 'is-wrong'); why.hidden = false; why.className = `hb-q__why ${good ? 'is-right' : 'is-wrong'}`; why.replaceChildren(el('b', { text: t(good ? 'right' : 'wrong') }), ' ', good ? q.why : t('retry'));
        if (good) { answers.forEach(b => { b.disabled = true; }); right.add(i); if (right.size === s.quiz.length) { end.textContent = t('quizDone'); finished?.(); } } else e.currentTarget.disabled = true;
      } }, el('i', { 'aria-hidden': 'true', text: 'ABC'[k] }), el('span', { text: a })));
      return el('section', { class: 'hb-q', 'data-k': `q${i}` }, el('h4', { text: q.q }), el('div', {}, answers), why);
    }), end);
  }
  function servicePage(s, step) {
    const i = book.services.indexOf(s), next = book.services[(i + 1) % book.services.length], all = book.services.length, base = `${HOME}/services/${s.id}`, name = `service-${s.id}`;
    const know = button(t(known(s.id) ? 'knowNot' : 'knowIt'), { class: known(s.id) ? '' : 'ops-button--main', 'aria-pressed': String(known(s.id)), onclick: () => { tick('known', s.id, !known(s.id)); say.textContent = known(s.id) ? t('knewIt', { n: store.known.length, all }) : ''; draw(true); } }, known(s.id) ? false : 'tick');
    const onward = step === 'learn' ? 'offer' : step === 'offer' ? 'check' : '';
    const parts = {
      learn: () => [block('what', t('what'), prose(s.what)), block('gets', t('gets'), ticks(s.gets)), block('who', t('who'), pairs(s.who, 'hb-pairs--two')), block('words', t('words'), el('dl', { class: 'hb-words' }, s.words.map(([a, b]) => el('div', {}, el('dt', { text: a }), el('dd', { text: b })))))],
      offer: () => [block('say', t('say'), quote(s.say)), block('money', t('money'), prose(s.money)), block('steps', t('steps'), numbered(s.steps)), block('ask', t('ask'), pairs(s.ask, 'hb-pairs--two')), block('if', t('if'), talk(s.if)), block('show', t('show'), samples(s.show)),
        block('message', t('message'), writer({ texts: { en: { text: s.message.en }, tl: { text: s.message.tl } }, fields: s.fields, way: ['chat', 'email'], given: { link: s.share } })), el('section', { class: 'hb-care', 'data-k': 'care' }, el('h3', {}, ico('warn'), t('care')), el('ul', {}, s.care.map(x => el('li', { text: x }))))],
      check: () => [block('quiz', t('quiz'), quiz(s, () => know.classList.add('is-ready')))]
    };
    const inner = parts[step]();
    return [
      el('a', { class: 'hb-back', href: HOME }, ico('back'), el('span', { text: t('all') })),
      el('header', { class: 'hb-service' },
        el('div', {}, el('h2', { tabindex: '-1', text: s.title }), el('p', { class: 'hb-service__line', text: s.line }), el('p', { class: 'hb-chips' }, el('em', { class: `hb-price${s.plans ? '' : ' hb-price--quote'}`, text: s.plans ? t('from', { price: cheapest(s) }) : t('byQuote') }), known(s.id) && el('em', { class: 'hb-price hb-price--known' }, ico('tick'), t('knownTick'))),
          el('div', { class: 'hb-client' }, el('p', {}, el('span', { text: t('linkFor') }), el('a', { href: s.share, target: '_blank', rel: 'noopener', text: short(s.share) })), copier(t('copyLink'), s.share, { class: 'ops-button--main' }), pdfLink(name))),
        el('img', { class: 'hb-service__look', src: s.picture, alt: '', width: 1280, height: 800, decoding: 'async' })),
      el('nav', { class: 'hb-steps-nav', 'aria-label': s.title, 'data-k': 'nav' }, STEPS.map((k, n) => el('a', { href: k === 'learn' ? base : `${base}/${k}`, 'aria-current': k === step ? 'step' : false }, el('i', { 'aria-hidden': 'true', text: String(n + 1) }), el('span', { text: t(NAMES[k]) })))),
      el('div', { class: `hb-page${step === 'check' ? ' hb-page--check' : ''}` }, el('div', { class: 'hb-main' }, inner,
        el('div', { class: 'hb-end' }, onward ? el('a', { class: 'ops-button ops-button--main', href: `${base}/${onward}` }, el('span', { text: t('nextPart', { name: t(NAMES[onward]) }) }), ico('go')) : know)), serviceSide(s, step, inner)),
      el('a', { class: 'hb-next', href: `${HOME}/services/${next.id}` }, el('img', { src: next.picture, alt: '', width: 1280, height: 800, loading: 'lazy' }), el('span', {}, el('i', { text: t('next') }), el('b', { text: next.title }), el('span', { text: next.line })), ico('go'))
    ];
  }

  // ── The guide ──
  function guideFront() {
    const all = book.guide.length, n = book.guide.filter(c => done(c.id)).length, next = nextChapter();
    return [
      el('section', { class: 'hb-hero', 'data-k': 'first' }, el('div', {}, el('p', { class: 'hb-hero__tag' }, ico('bulb'), t('proTag')), el('h2', { text: t('proTitle') }), el('p', { text: t('proText') }), el('div', { class: 'hb-hero__go' }, linkTo(!next ? t('proAgain') : n ? t('proOn', { n: next.number }) : t('proStart'), `${HOME}/pro/${(next || book.guide[0]).id}`, { class: 'ops-button--main' }), pdfLink('guide')), el('div', { class: 'hb-hero__bar' }, bar(n, all), el('span', { text: n === all ? t('proAll', { all }) : t('proRead', { n, all }) }))), faces()),
      el('ol', { class: 'hb-path' }, Object.entries(book.ui.groups).map(([id, title], i) => el('li', { 'data-k': id }, el('h3', {}, el('i', { 'aria-hidden': 'true', text: String(i + 1) }), title), el('ul', {}, book.guide.filter(c => c.group === id).map(c => el('li', {}, el('a', { href: `${HOME}/pro/${c.id}`, class: done(c.id) ? 'is-read' : '' }, el('i', { 'aria-hidden': 'true' }, done(c.id) ? ico('tick') : String(c.number)), el('span', {}, el('b', { text: c.title }), el('small', { text: done(c.id) ? t('readTick') : t('minutes', { n: c.minutes }) }))))))))),
      el('p', { class: 'hb-today' }, ico('sun'), el('b', { text: t('today') }), el('span', { text: hintOfToday() }))
    ];
  }
  const listOf = (rows, good) => el('ul', { class: `hb-list hb-list--${good ? 'do' : 'avoid'}` }, rows.map(([a, b]) => el('li', {}, ico(good ? 'tick' : 'cross'), el('div', {}, el('b', { text: a }), b && el('p', { text: b })))));
  function guideBlocks(c) {
    const out = []; for (let i = 0; i < c.blocks.length; i++) {
      const b = c.blocks[i], next = c.blocks[i + 1], key = `${b.type}${i}`;
      if (b.type === 'do' && next?.type === 'avoid') { out.push(el('div', { class: 'hb-both', 'data-k': key }, el('section', {}, el('h3', { text: b.title }), listOf(b.items, true)), el('section', {}, el('h3', { text: next.title }), listOf(next.items, false)))); i++; }
      else if (b.type === 'do' || b.type === 'avoid') out.push(block(key, b.title, listOf(b.items, b.type === 'do')));
      else if (c.id === 'company' && b.type === 'steps') out.push(block(key, b.title, el('ul', { class: 'hb-team' }, b.items.map(([name, role]) => el('li', {}, el('img', { src: book.team.find(p => p.name === name)?.photo || '', alt: '', width: 480, height: 600, loading: 'lazy' }), el('b', { text: name }), el('span', { text: role }))))));
      else if (b.type === 'steps') out.push(block(key, b.title, numbered(b.items)));
      else if (b.type === 'swap') out.push(block(key, b.title, el('ul', { class: 'hb-swap' }, b.items.map(([a, z]) => el('li', {}, el('p', {}, el('span', { class: 'sr-only', text: `${t('swapNo')}: ` }), ico('cross'), a), el('p', {}, el('span', { class: 'sr-only', text: `${t('swapYes')}: ` }), ico('tick'), z))))));
      else if (b.type === 'say') out.push(block(key, b.title, el('ul', { class: 'hb-says' }, b.items.map(([a, z]) => el('li', {}, el('b', { text: a }), quote(z))))));
      else if (b.type === 'facts') out.push(block(key, b.title, el('dl', { class: 'hb-facts' }, b.items.map(([a, z]) => el('div', {}, el('dt', { text: a }), el('dd', { text: z }))))));
    }
    if (c.show.length) out.push(block('show', t('showThis'), samples(c.show)));
    return out;
  }
  function chapterPage(c) {
    const all = book.guide.length, before = book.guide[c.number - 2], next = book.guide[c.number];
    const read = button(t(done(c.id) ? 'unread' : 'read'), { class: done(c.id) ? '' : 'ops-button--main', 'aria-pressed': String(done(c.id)), onclick: () => { const on = !done(c.id); tick('read', c.id, on); if (on && next) window.CEREVIK.pages.open(`${HOME}/pro/${next.id}`.slice(1)); else draw(true); } }, done(c.id) ? false : 'tick');
    return [
      el('a', { class: 'hb-back', href: `${HOME}/pro` }, ico('back'), el('span', { text: t('allChapters') })),
      el('div', { class: 'hb-page' }, el('div', { class: 'hb-main' }, el('header', { class: 'hb-chapter' }, el('p', { class: 'hb-chapter__at' }, el('b', { text: t('chapterOf', { n: c.number, all }) }), el('span', { text: t(`groups.${c.group}`) }), el('span', { text: t('minutes', { n: c.minutes }) }), done(c.id) && el('span', { class: 'is-read' }, ico('tick'), t('readTick'))), el('h2', { tabindex: '-1', text: c.title }), el('p', { class: 'hb-service__line', text: c.line })),
        el('section', { class: 'hb-block', 'data-k': 'text' }, prose(c.text)), guideBlocks(c),
        el('div', { class: 'hb-end' }, read, next && done(c.id) && linkTo(`${t('nextChapter')}: ${next.title}`, `${HOME}/pro/${next.id}`, { class: 'ops-button--main' }, 'go'), !next && el('p', { text: t('lastChapter') }))),
        el('aside', { class: 'hb-side hb-side--guide' }, el('section', { class: 'hb-tip', 'data-k': 'hint' }, el('h3', {}, ico('bulb'), t('hint')), el('p', { text: c.hint })), el('section', { class: 'hb-tip hb-tip--task' }, el('h3', {}, ico('sun'), t('task')), el('p', { text: c.today })),
          c.messages.length > 0 && el('section', { class: 'hb-box hb-box--with' }, el('h3', { text: t('fits') }), el('ul', {}, c.messages.map(id => book.messages.find(m => m.id === id)).map(m => el('li', {}, el('a', { href: `${HOME}/messages/${m.id}` }, ico(m.way.includes('email') ? 'mail' : 'chat'), el('span', { text: m.title }), ico('go')))))))),
      el('nav', { class: 'hb-turn', 'aria-label': t('allChapters') }, before ? el('a', { href: `${HOME}/pro/${before.id}` }, ico('back'), el('span', {}, el('i', { text: t('before') }), el('b', { text: before.title }))) : el('span'), next && el('a', { class: 'is-next', href: `${HOME}/pro/${next.id}` }, el('span', {}, el('i', { text: t('nextChapter') }), el('b', { text: next.title })), ico('go')))
    ];
  }

  // ── Messages: fill in the names, read it once more, copy it ──
  const typed = {}, ORDER = ['client', 'company', 'service', 'aim', 'price', 'number', 'date', 'liked', 'idea', 'link', 'greeting', 'me']; let clientLang = 'en';
  /** 9:00 to 18:00 in Dubai, Monday to Friday, with the prayer on Friday. The same hours as in chapter 5. */
  function dubai() {
    const now = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value])), h = Number(now.hour), day = now.weekday, friday = day === 'Fri';
    const key = day === 'Sat' || day === 'Sun' || friday && h >= 18 ? 'clockWeekend' : h < 9 ? 'clockEarly' : h >= 18 ? 'clockLate' : friday && h >= 12 && h < 14 ? 'clockPray' : 'clockGood';
    return el('p', { class: `hb-clock${key === 'clockGood' ? ' is-good' : ''}` }, ico('clock'), el('span', {}, el('b', { text: t('clock', { time: `${now.hour}:${now.minute}` }) }), ' ', t(key)));
  }
  function writer({ texts, fields, way, given = {} }) {
    const value = f => (typed[f] ?? '').trim() || given[f] || '', gap = f => `[${t(`fields.${f}`)}]`, raw = key => (texts[clientLang][key] || '').replace(/\{([a-z]+)\}/g, (m, f) => value(f) || gap(f));
    const box = el('div', { class: 'hb-letter', dir: 'auto' }), missing = el('p', { class: 'hb-letter__still', role: 'status' }), acts = el('div', { class: 'hb-letter__acts', onclick: e => { if (e.target.closest('a, button')) { asked = true; warn(); } } }); let asked = false;
    const warn = () => { const empty = asked ? used().filter(f => !value(f)) : []; missing.textContent = empty.length ? t('still', { name: empty.map(f => t(`fields.${f}`)).join(', ') }) : ''; };
    const chips = text => text.split(/(\{[a-z]+\})/).filter(Boolean).map(x => { const f = x.match(/^\{([a-z]+)\}$/)?.[1]; return !f ? x : value(f) ? el('mark', { class: 'is-in', text: value(f) }) : el('mark', { text: t(`fields.${f}`) }); });
    const used = () => fields.filter(f => `${texts[clientLang].subject || ''} ${texts[clientLang].text}`.includes(`{${f}}`));
    const whatsapp = way.includes('chat') && el('a', { class: 'ops-button', target: '_blank', rel: 'noopener' }, ico('chat'), el('span', { text: t('whatsapp') })), email = way.includes('email') && el('a', { class: 'ops-button' }, ico('mail'), el('span', { text: t('email') }));
    const subject = el('p', { class: 'hb-letter__subject' }), body = el('div', { class: 'hb-letter__text' });
    function look() {
      const x = texts[clientLang]; box.lang = clientLang; subject.hidden = !x.subject; subject.replaceChildren(el('span', { text: t('subject') }), el('b', {}, chips(x.subject || ''))); body.replaceChildren(...chips(x.text));
      warn();
      if (whatsapp) whatsapp.href = `https://wa.me/?text=${encodeURIComponent(raw('text'))}`; if (email) email.href = `mailto:?subject=${encodeURIComponent(raw('subject') || 'CEREVIK')}&body=${encodeURIComponent(raw('text').replace(/\n/g, '\r\n'))}`;
      seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === clientLang))); hint();
    }
    const inputs = fields.filter(f => !(f === 'link' && given.link)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map(f => { const id = `hb-f-${f}`; return el('p', { 'data-f': f }, el('label', { for: id, text: t(`fields.${f}`) }), el('input', { id, type: 'text', autocomplete: 'off', maxlength: 200, placeholder: t(`samples.${f}`), value: typed[f] || false, oninput: e => { typed[f] = e.target.value; look(); } })); });
    const hint = () => { const now = used(); inputs.forEach(p => { p.hidden = !now.includes(p.dataset.f); }); };
    const seg = el('div', { class: 'ops-seg', role: 'group', 'aria-label': t('forClient') }, LANGS.map(l => el('button', { type: 'button', 'data-l': l, onclick: () => { clientLang = l; look(); }, text: t(l === 'en' ? 'inEnglish' : 'inTagalog') })));
    acts.append(copier(t('copyMessage'), () => raw('text'), { class: 'ops-button--main' })); if (texts.en.subject) acts.append(copier(t('copySubject'), () => raw('subject'))); acts.append(...[whatsapp, email].filter(Boolean));
    box.append(subject, body); look();
    return el('div', { class: 'hb-writer' }, el('div', { class: 'hb-writer__form' }, el('h4', { text: t('fill') }), inputs, el('p', { class: 'hb-small', text: t('fillHint') })),
      el('div', { class: 'hb-writer__look' }, el('div', { class: 'hb-writer__top' }, el('h4', { text: t('forClient') }), seg), acts, missing, dubai(), box, whatsapp && el('p', { class: 'hb-small', text: t('whatsappHint') })));
  }
  function messagesPage(id) {
    const chosen = book.messages.find(m => m.id === id), m = chosen || book.messages[0];
    return [el('div', { class: `hb-mails${chosen ? ' has-one' : ''}` },
      el('nav', { class: 'hb-mails__list', 'aria-label': t('parts.messages') }, Object.entries(book.ui.messageGroups).map(([g, title]) => el('section', {}, el('h3', { text: title }), el('ul', {}, book.messages.filter(x => x.group === g).map(x => el('li', {}, el('a', { href: `${HOME}/messages/${x.id}`, 'aria-current': x === m ? 'page' : false }, el('span', { text: x.title }), x.way.map(w => ico(w === 'email' ? 'mail' : 'chat'))))))))),
      el('article', { class: 'hb-mails__one' }, el('a', { class: 'hb-back hb-back--phone', href: `${HOME}/messages` }, ico('back'), el('span', { text: t('parts.messages') })), el('h2', { tabindex: '-1', text: m.title }), el('p', { class: 'hb-mails__when' }, el('b', { text: t('when') }), ' ', m.when), writer({ texts: m.texts, fields: m.fields, way: m.way })))];
  }

  // ── Downloads: every file in both languages, and for every service a sample inside cerevik.com ──
  function downloadsPage() {
    const both = (name, main) => el('div', { class: 'hb-files' }, LANGS.map(l => pdfLink(name, t(l === 'en' ? 'english' : 'tagalog'), l, main && l === store.lang ? 'ops-button--main' : '')));
    const big = (name, title, text) => el('article', { class: 'hb-file', 'data-k': name }, el('img', { class: 'hb-cover', src: book.covers[name], alt: '', width: 420, height: 594, decoding: 'async' }), el('div', {}, el('p', { class: 'hb-file__for', text: t('forTeam') }), el('h3', { text: title }), el('p', { text }), el('p', { class: 'hb-small', text: sizeOf(name) }), both(name, true)));
    const profile = `${book.site}/assets/files/Cerevik-Company-Profile.pdf`;
    return [
      el('div', { class: 'hb-files-big' }, big('handbook', t('whole'), t('wholeText')), big('guide', t('guideFile'), t('guideText')), big('messages', t('messagesFile'), t('messagesText'))),
      el('section', { class: 'hb-profile' }, el('div', {}, el('p', { class: 'hb-file__for hb-file__for--client', text: t('forClients') }), el('h3', { text: t('profile') }), el('p', { text: t('profileText') })), el('a', { class: 'ops-button', href: profile, download: '' }, ico('down'), el('span', { text: t('profileOpen') }))),
      head(t('perService'), t('perServiceText'), 'each'),
      el('ul', { class: 'hb-each' }, book.services.map(s => el('li', { 'data-k': s.id }, el('a', { class: 'hb-each__look', href: `${HOME}/services/${s.id}`, tabindex: '-1', 'aria-hidden': 'true' }, el('img', { src: s.picture, alt: '', width: 1280, height: 800, loading: 'lazy', decoding: 'async' })), el('div', {}, el('h4', {}, el('a', { href: `${HOME}/services/${s.id}`, text: s.title })), both(`service-${s.id}`), el('p', { class: 'hb-each__links' }, el('a', { class: 'ops-link', href: s.show[0].url, target: '_blank', rel: 'noopener' }, t('openSample'), ico('out')), copier(t('copyLink'), s.share, { class: 'hb-bare' })))))),
      el('p', { class: 'hb-small', text: t('madeFrom') })
    ];
  }

  // ── Putting a page on the screen ──
  function pageOf({ part, more }) {
    const [id, step] = more.split('/');
    if (part === 'pro') { const c = book.guide.find(x => x.id === id); return c ? chapterPage(c) : guideFront(); }
    if (part === 'messages') return messagesPage(id);
    if (part === 'downloads') return downloadsPage();
    const s = service(id); return s ? servicePage(s, STEPS.includes(step) ? step : 'learn') : servicesFront();
  }
  /** Is this address a page of its own (a service, a chapter)? Everything else shows the front of its part. */
  const inner = () => { const id = at.more.split('/')[0]; return at.part === 'services' ? Boolean(service(id)) : at.part === 'pro' && book.guide.some(c => c.id === id); };
  function dress() {
    const lang = store.lang; turn.classList.toggle('is-tl', lang === 'tl'); turn.querySelector('span').textContent = book.ui.switch; turn.setAttribute('aria-label', book.ui.switchSay); turn.lang = lang === 'en' ? 'tl' : 'en';
    sheet.lang = lang; sheet.querySelectorAll('[data-part]').forEach(a => { a.textContent = book.ui.parts[a.dataset.part]; }); sheet.querySelector('.cr-parts').setAttribute('aria-label', book.ui.name); sheet.querySelectorAll('[data-hb-text]').forEach(n => { n.textContent = book.ui[n.dataset.hbText]; });
    lead.textContent = book.ui.leads[at.part]; lead.hidden = inner();
  }
  /** `calm`: the same page again (another language, a tick). Then nothing moves and the reader stays at the same paragraph. */
  function draw(calm = false) {
    // The box beside the text stands still on a wide window, so it says nothing about the paragraph somebody is reading.
    const side = room.querySelector('.hb-side'), stuck = side && getComputedStyle(side).position === 'sticky', spots = calm ? [...room.querySelectorAll('[data-k]')].filter(n => !stuck || !side.contains(n)) : [], mine = spots.filter(n => n.getBoundingClientRect().top <= 120).at(-1) || spots[0], y = mine?.getBoundingClientRect().top;
    book = books[store.lang]; spy = null; if (!calm) picked = -1; dress(); room.classList.toggle('is-calm', calm); room.replaceChildren(el('div', { class: 'hb-in' }, pageOf(at)));
    if (mine) { const same = room.querySelector(`[data-k="${CSS.escape(mine.dataset.k)}"]`); if (same) scrollBy({ top: same.getBoundingClientRect().top - y, behavior: 'instant' }); }
  }
  async function open(part, more, inside) {
    at = { part, more }; const mine = ++asked; lead.hidden = Boolean(more) && part !== 'messages';
    if (!books[store.lang]) {
      room.replaceChildren(el('p', { class: 'cr-wait' }, el('span'), book?.ui.wait || 'Opening your handbook'));
      try { await load(store.lang); } catch { if (mine !== asked) return; const ui = book?.ui; room.replaceChildren(el('p', { class: 'ops-empty', role: 'alert', text: ui?.failed || 'The handbook did not open. Please check your internet and try again.' }), el('button', { type: 'button', class: 'ops-button', onclick: () => open(at.part, at.more), text: ui?.again || 'Try again' })); return; }
      if (mine !== asked) return;
    }
    draw(); if (inside) { const [id, step] = more.split('/'), title = room.querySelector(step ? '.hb-steps-nav' : '.hb-in h2[tabindex]'); if (step || inside === id) room.querySelector('.hb-steps-nav')?.scrollIntoView({ block: 'start', behavior: 'instant' }); title?.focus?.({ preventScroll: true }); }
    (window.requestIdleCallback || setTimeout)(() => load(LANGS.find(l => l !== store.lang)).catch(() => {}));
  }
  turn.addEventListener('click', async () => {
    if (!at || !book) return; const to = store.lang === 'en' ? 'tl' : 'en'; turn.setAttribute('aria-busy', 'true');
    try { await load(to); } catch { say.textContent = book.ui.failed; turn.removeAttribute('aria-busy'); return; }
    turn.removeAttribute('aria-busy'); store.lang = to; keep(); draw(true); say.textContent = book.ui.name;
  });
  // `inside` is the page of the handbook somebody came from: only then the focus moves, and a step of the same service stays in view.
  document.addEventListener('cerevik:page', ({ detail: { page, part, more = '' } }) => {
    const mine = page === 'handbook'; turn.hidden = !mine; document.documentElement.classList.remove('hb-down'); if (!mine) { at = null; spy = null; return; }
    if (sheet.closest('.ops-room').hidden) return;
    const before = at && at.part === part ? at.more.split('/')[0] || 'front' : at ? 'front' : ''; open(part, more, before);
  });
})();
