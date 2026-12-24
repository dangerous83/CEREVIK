/* ==========================================================================
   CEREVIK — the search itself. Loaded by search.js when somebody opens the search.
   It reads the list of the whole website and searches it here in the browser: close words, typing mistakes, English and Arabic.
   ========================================================================== */
(() => {
  'use strict';
  const C = window.CEREVIK = window.CEREVIK || {};

  /* ---------- Words ------------------------------------------------------ */
  const fold = t => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640'’]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/[٠-٩]/g, n => n.charCodeAt(0) - 0x660);
  const WORD = /[\p{L}\p{N}][\p{L}\p{N}\p{M}'’]*/gu, words = t => (t.match(WORD) || []).map(fold);
  /** One form for "film" and "films", for "الفيلم" and "فيلم". */
  const stem = w => /[\u0600-\u06ff]/.test(w)
    ? w.replace(/^(?:وال|بال|فال|كال|لل|ال)(?=.{3})/, '').replace(/(?<=.{3})(?:ات|ون|ين|ه)$/, '')
    : w.replace(/ies$/, 'y').replace(/(?<=.{3})(?:ing|ed)$/, '').replace(/(?<=.{2})s$/, '').replace(/(?<=.{3})e$/, '');
  const COMMON = new Set(words('a an and are at be by can do does for from have how i in is it me my of on or our please show some the to us we what when where which who with you your هل ما ماذا من في على عن الى هو هي هذا هذه كيف اين او و مع لكم لي اريد عندكم'));
  // Words a visitor may use for the same thing. One line is one meaning, in both languages.
  const SAME = `ad ads advert advertising advertisement commercial commercials promo spot اعلان اعلانات دعاية ترويج
cartoon cartoons animation animations animated animate explainer 2d كرتون كارتون رسوم متحركة انيميشن تحريك
3d cgi render rendering visualisation visualization architectural villa ثلاثية الابعاد
logo logos emblem symbol mark identity شعار شعارات لوجو لوغو هوية
brand brands branding identity علامة علامات براند
website websites site sites web webpage homepage landing موقع مواقع ويب
price prices pricing cost costs quote quotation budget rate rates fee expensive cheap سعر اسعار تكلفة كلفة بكم ميزانية يكلف كلف
phone telephone call number whatsapp mobile هاتف رقم اتصال جوال موبايل واتساب واتس تلفون
email mail contact address reach بريد ايميل تواصل مراسلة اتصل
photo photos picture pictures photography photograph photographs photographer photoshoot image images صورة صور تصوير فوتوغرافي مصور
video videos film films movie movies clip clips reel reels footage فيديو فيديوهات فيلم افلام مقطع مقاطع
videography filming videographer camera shooting تصوير
event events exhibition expo conference summit hall معرض معارض فعالية فعاليات مؤتمر حفل
wedding weddings bride bridal marriage groom زفاف عرس اعراس عروس زواج
food restaurant menu dish meal cafe طعام اكل مطعم مطاعم اطعمة قائمة
social instagram facebook tiktok linkedin smm posts سوشيال ميديا تواصل اجتماعي انستغرام انستقرام انستجرام فيسبوك تيك
app apps application mobile ui ux interface تطبيق تطبيقات واجهة واجهات
workshop workshops course courses class classes tutorial tutorials lesson training learn دورة دورات ورشة ورش تدريب تعلم درس
job jobs career careers hiring vacancy employment وظيفة وظائف توظيف
team staff people crew فريق موظفين
portfolio work projects showcase samples examples اعمال اعمالكم مشاريع نماذج
crypto cryptocurrency bitcoin blockchain token عملات رقمية كريبتو بلوكتشين
edit editing editor montage cut postproduction مونتاج تحرير
subtitle subtitles caption captions ترجمة
screen screens kiosk touchscreen display interactive شاشة شاشات تفاعلية كشك
print printing poster flyer brochure packaging stationery طباعة مطبوعات بوستر تغليف
fashion runway dress gown clothes ازياء موضة فستان فساتين
pest pests insect insects bug bugs ant ants حشرات افات نمل
ai artificial intelligence ذكاء اصطناعي
uae emirates الامارات
music song sound audio موسيقى اغنية صوت
nda confidential confidentiality secret سرية
revision revisions change changes edits تعديل تعديلات
fast quick quickly speed deadline turnaround delivery timeline مدة وقت سرعة تسليم
template templates whitelabel قالب قوالب
start begin brief enquiry inquiry ابدا بدء موجز
government governmental ministry حكومي حكومية حكومة`.split('\n').map(line => [...new Set(words(line).map(stem))]);
  const KIN = new Map(); SAME.forEach(line => line.forEach(w => KIN.set(w, [...(KIN.get(w) || []), ...line.filter(x => x !== w)])));

  /** How many letters apart two words are; more than "most" counts as too far. Two swapped letters are one mistake. */
  function apart(a, b, most) {
    if (Math.abs(a.length - b.length) > most) return most + 1;
    let before = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
        best = Math.min(best, row[j]);
      }
      if (best > most) return most + 1; before = last; last = row;
    }
    return last[b.length];
  }

  const WORTH = { page: 1.4, film: 1.12, contact: 1.15, work: 1.05, question: .95, part: .72, design: .72, photo: .68 };
  /** Makes one list ready: every word knows the entries it stands in, and how much it counts there. */
  function shelf(data) {
    const rows = data.rows.map(([group, title, sub, text, url, image, page], id) => ({ id, group, title, sub, text, url, image, page: data.pages[page], name: fold(title).replace(/[^\p{L}\p{N}]+/gu, ' ').trim() })), vocab = new Map();
    for (const row of rows) {
      const own = new Map(), put = (text, worth) => words(text).forEach(w => { if ((own.get(w) || 0) < worth) own.set(w, worth); });
      put(row.title, 12); put(row.sub, 6); if (row.group !== 'contact') put(row.page, 4.5); put(row.text, row.group === 'contact' ? 9 : 2.2);
      if (row.group === 'part') put(row.url.split('#')[1]?.replace(/-|\b(?:title|part|h)\b/g, ' ') || '', 5);
      own.forEach((worth, w) => { if (!vocab.has(w)) vocab.set(w, { stem: stem(w), in: [] }); vocab.get(w).in.push([row.id, worth]); });
    }
    return { rows, vocab };
  }

  /** Every word of the list that fits one typed word, with how well it fits (1 is the word itself). */
  function fits({ vocab }, term, typing) {
    const out = new Map(), root = stem(term), kin = new Set(KIN.get(root) || []), give = (w, v) => { if ((out.get(w) || 0) < v) out.set(w, v); };
    vocab.forEach((entry, w) => {
      if (w === term) give(w, 1);
      else if (entry.stem === root) give(w, .94);
      else if (kin.has(entry.stem)) give(w, .7);
      else if (term.length > 1 && (w.startsWith(term) || entry.stem.startsWith(root) && root.length > 2)) give(w, typing ? .84 - Math.min(.2, (w.length - term.length) * .02) : .55);
      else if (term.length > 3 && w.includes(term)) give(w, .4);
    });
    // A typing mistake is only considered when the word as typed leads nowhere.
    if (term.length > 2 && ![...out.values()].some(v => v > .5)) {
      const most = term.length > 7 ? 2 : 1;
      vocab.forEach((entry, w) => { if (w.length < 3 || (term.length < 4 && (w[0] !== term[0] || w.length > 5))) return; const off = Math.min(apart(term, w, most), typing && w.length > term.length ? apart(term, w.slice(0, term.length), most) + .4 : 9, apart(root, entry.stem, most)); if (off <= most) give(w, .7 - off * .14); });
      // The mistake may also stand in one of the close words: "cartton", "advertisng".
      if (term.length > 3) KIN.forEach((list, w) => { if (w.length > 3 && apart(root, w, most) <= most) { const near = new Set([w, ...list]); vocab.forEach((entry, v) => { if (near.has(entry.stem)) give(v, .42); }); } });
    }
    return out;
  }

  /** → { hits: [row…], best first, marks: Set of words to show in the results } */
  function search(list, query) {
    const typed = words(query), useful = typed.filter(w => !COMMON.has(w)), terms = [...new Set(useful.length ? useful : typed)].slice(0, 8), marks = new Set();
    if (!terms.length) return { hits: [], marks };
    const open = !/[\s.,?!]$/.test(query), total = list.rows.length, score = new Float64Array(total), found = new Uint8Array(total), whole = typed.join(' ');
    terms.forEach((term, i) => {
      const best = new Map(), fit = fits(list, term, open && term === typed.at(-1));
      fit.forEach((v, w) => { const at = list.vocab.get(w).in, rare = 1 + Math.log(total / at.length) / 7; if (v > .39) marks.add(w); at.forEach(([id, worth]) => { const s = v * worth * rare; if ((best.get(id) || 0) < s) best.set(id, s); }); });
      best.forEach((s, id) => { score[id] += s; found[id]++; });
    });
    const most = found.reduce((a, b) => Math.max(a, b), 0); if (!most) return { hits: [], marks };
    const hits = [];
    for (const row of list.rows) {
      if (!found[row.id] || (found[row.id] < most) || most < Math.ceil(terms.length / 2)) continue;
      let s = score[row.id] / terms.length;
      if (row.name === whole) s += 14; else if (row.name.startsWith(whole)) s += 6; else if (whole.length > 3 && row.name.includes(whole)) s += 4; else if (typed.length > 1 && fold(row.text).includes(whole)) s += 2.5;
      s *= WORTH[row.group] || 1; if (/^(?:privacy|terms)/.test(row.url)) s *= .6;
      hits.push([s, row]);
    }
    hits.sort((a, b) => b[0] - a[0] || a[1].id - b[1].id);
    const floor = hits[0][0] * .16; return { hits: hits.filter(h => h[0] >= floor).map(h => Object.assign(h[1], { score: h[0] })), marks };
  }
  C.search = { shelf, search, fold, words };

  /* ---------- The window --------------------------------------------------- */
  const d = window.document, box = d?.querySelector('[data-find]'); if (!box) return;
  const arabic = d.documentElement.lang === 'ar', $ = s => box.querySelector(s), input = $('[data-find-input]'), out = $('[data-find-out]'), status = $('[data-find-status]'), clear = $('[data-find-clear]');
  const SAY = arabic ? {
    page: 'الصفحات', film: 'الأفلام', work: 'أعمالنا', question: 'أسئلة وإجابات', part: 'داخل الصفحات', design: 'تصاميم المواقع', photo: 'الصور', contact: 'التواصل', more: n => `عرض الكل (${n})`, try: 'جرّب البحث عن', none: q => `لم نجد شيئاً عن «${q}».`, help: 'قد تفيدك هذه الصفحات، أو أخبرنا بما تبحث عنه.', other: q => `لا نتائج بالعربية عن «${q}». هذا ما وجدناه بالإنجليزية:`, count: n => n ? `عدد النتائج: ${n}` : 'لا توجد نتائج', start: 'ابدأ مشروعك', fail: 'تعذر تحميل البحث. تحقق من الاتصال ثم حاول مرة أخرى.', again: 'حاول مرة أخرى', wait: 'جارٍ تحميل البحث…',
    ideas: ['إعلانات', 'كرتون', 'شعار', 'تصوير طعام', 'تكلفة الفيديو', 'واتساب'], links: [['الخدمات', 'services'], ['الأفلام', 'films'], ['أعمالنا', 'work'], ['تواصل معنا', 'contact']]
  } : {
    page: 'Pages', film: 'Films', work: 'Our work', question: 'Questions and answers', part: 'Inside our pages', design: 'Website designs', photo: 'Photographs', contact: 'Contact', more: n => `Show all ${n}`, try: 'Try', none: q => `We found nothing for “${q}”.`, help: 'These pages may help, or tell us what you are looking for.', other: q => `Nothing in English for “${q}”. This is what we found in Arabic:`, count: n => n ? `${n} result${n === 1 ? '' : 's'}` : 'No results', start: 'Start a project', fail: 'The search could not load. Please check your connection and try again.', again: 'Try again', wait: 'Loading the search…',
    ideas: ['AI ads', 'cartoon', 'logo', 'food photography', 'what does a video cost', 'WhatsApp'], links: [['Services', 'services'], ['Films', 'films'], ['Our work', 'work'], ['Contact', 'contact']]
  };
  const RANK = { page: 1.7, film: 2.2, work: 1.6, contact: 1.6, question: 1, part: .8, photo: 1, design: .9 }, LIMIT = { page: 4, film: 6, work: 5, question: 3, part: 3, design: 4, photo: 4, contact: 4 }, base = box.dataset.root, own = arabic ? 'ar' : 'en', other = arabic ? 'en' : 'ar';
  const ICON = { page: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', film: 'M8 5.5v13l10.5-6.5z', work: 'M4 7l8-4 8 4-8 4zM4 12l8 4 8-4M4 17l8 4 8-4', question: 'M9 9.2a3 3 0 1 1 4.2 2.7c-.8.4-1.2 1-1.2 1.9M12 17.4v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', part: 'M4 6h16M4 12h16M4 18h10', design: 'M3 5h18v14H3zM3 9h18', photo: 'M4 7h3l2-2.5h6L17 7h3v12H4zM12 16a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z', contact: 'M4 6h16v12H4zM4 7l8 6 8-6' };
  const make = (tag, cls, text) => { const e = d.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const icon = kind => { const NS = 'http://www.w3.org/2000/svg', s = d.createElementNS(NS, 'svg'), p = d.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[kind]); s.append(p); return s; };
  const shelves = {};
  const fetchList = lang => shelves[lang] ||= fetch(`${base}search/${lang}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(shelf).catch(error => { delete shelves[lang]; throw error; });
  /** Where a result leads. The pages of each language stay in their language. */
  const address = (url, lang) => /^(?:tel|mailto):/.test(url) ? url : (base + (lang === 'ar' ? 'ar/' : '') + url).replace(/^(?=#|$)/, './');

  /** A text with the found words marked. */
  function marked(el, text, marks) {
    let at = 0; for (const m of text.matchAll(WORD)) { if (!marks.has(fold(m[0]))) continue; el.append(text.slice(at, m.index), make('mark', '', m[0])); at = m.index + m[0].length; }
    el.append(text.slice(at)); return el;
  }
  /** The piece of the text where most of the found words stand together. */
  function piece(text, marks) {
    const LONG = 130; if (text.length <= LONG) return text;
    const spots = [...text.matchAll(WORD)].filter(m => marks.has(fold(m[0]))).map(m => m.index); if (!spots.length) return `${text.slice(0, LONG).replace(/\s\S*$/, '')}…`;
    let best = spots[0], most = 0; for (const s of spots) { const n = spots.filter(x => x >= s && x < s + LONG - 30).length; if (n > most) { most = n; best = s; } }
    const from = best < 40 ? 0 : text.indexOf(' ', best - 36) + 1, cut = text.slice(from, from + LONG);
    return `${from ? '…' : ''}${from + LONG < text.length ? `${cut.replace(/[\s.,;:،]+\S*$/, '')}…` : cut}`;
  }
  const holds = (text, marks) => words(text).some(w => marks.has(w));
  function result(row, marks, lang) {
    const li = make('li'), a = make('a', `find__hit find__hit--${row.group}`), pic = make('span', 'find__pic'), txt = make('span', 'find__txt'); a.href = address(row.url, lang);
    if (row.image) { const im = make('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 72; im.height = 48; im.onerror = () => { im.remove(); pic.append(icon(row.group)); }; im.src = base + row.image; pic.append(im); if (row.group === 'film') pic.append(icon('film')); } else pic.append(icon(row.group));
    const title = marked(make('b', 'find__title'), row.title, marks); title.dir = 'auto'; txt.append(title);
    const line = row.group === 'part' || row.group === 'question' || row.group === 'design' ? [row.sub, row.page].filter(Boolean).join(' · ') : row.sub;
    if (line) { const s = marked(make('span', 'find__sub'), line, marks); s.dir = 'auto'; txt.append(s); }
    if (/^(?:part|question)$/.test(row.group) || (/^(?:page|film)$/.test(row.group) && row.text && holds(row.text, marks) && !holds(row.title, marks))) { const s = marked(make('span', 'find__bit'), piece(row.text, marks), marks); s.dir = 'auto'; txt.append(s); }
    a.append(pic, txt); li.append(a); return li;
  }
  function groups(hits, marks, lang) {
    const sets = new Map(); hits.forEach(h => { if (!sets.has(h.group)) sets.set(h.group, []); sets.get(h.group).push(h); });
    // Pages, films and work come before questions, unless a question fits much better.
    return [...sets].sort(([a, x], [b, y]) => y[0].score * RANK[b] - x[0].score * RANK[a]).map(([kind, rows]) => {
      const s = make('section', 'find__set'), h = make('h3', 'find__head', SAY[kind]), ul = make('ul'), id = `find-${kind}`; h.id = id; s.setAttribute('aria-labelledby', id);
      const show = n => ul.replaceChildren(...rows.slice(0, n).map(r => result(r, marks, lang))); const few = rows.length > LIMIT[kind] + 1; show(few ? LIMIT[kind] : rows.length); s.append(h, ul);
      if (few) { const b = make('button', 'find__more', SAY.more(rows.length)); b.type = 'button'; b.onclick = () => { const at = ul.children.length; show(60); b.remove(); ul.children[at]?.firstChild.focus(); }; s.append(b); }
      return s;
    });
  }
  function chips(list) { const p = make('div', 'find__chips'); p.append(...list); return p; }
  function welcome() {
    const s = make('section', 'find__set'), ideas = SAY.ideas.map(t => { const b = make('button', 'find__chip', t); b.type = 'button'; b.onclick = () => { input.value = t; run(); input.focus(); }; return b; });
    s.append(make('h3', 'find__head', SAY.try), chips(ideas)); return s;
  }
  function links() { return chips([...SAY.links.map(([t, u]) => { const a = make('a', 'find__chip', t); a.href = address(u, own); return a; }), (() => { const a = make('a', 'find__chip find__chip--go', SAY.start); a.href = address('contact', own); return a; })()]); }

  let turn = 0, timer = 0;
  async function run() {
    const mine = ++turn, q = input.value.trim(); clear.hidden = !input.value; clearTimeout(timer);
    try {
      const list = await fetchList(own); if (mine !== turn) return;
      if (!q) { out.replaceChildren(welcome()); status.textContent = ''; return; }
      let { hits, marks } = search(list, input.value), lang = own; const parts = [];
      if (!hits.length) {
        const second = search(await fetchList(other).catch(() => shelf({ rows: [], pages: [] })), input.value); if (mine !== turn) return;
        const shown = q.length > 40 ? `${q.slice(0, 40)}…` : q;
        if (second.hits.length) { ({ hits, marks } = second); lang = other; parts.push(make('p', 'find__note', SAY.other(shown))); }
        else { const s = make('div', 'find__none'); s.append(make('p', 'find__none-title', SAY.none(shown)), make('p', '', SAY.help), links()); parts.push(s); }
      }
      out.replaceChildren(...parts, ...groups(hits, marks, lang)); out.scrollTop = 0; box.classList.toggle('is-other', lang !== own);
      timer = setTimeout(() => { status.textContent = SAY.count(hits.length); }, 500);
    } catch {
      if (mine !== turn) return; const s = make('div', 'find__none'), b = make('button', 'find__chip', SAY.again); b.type = 'button'; b.onclick = run; s.append(make('p', '', SAY.fail), chips([b])); out.replaceChildren(s);
    }
  }
  input.addEventListener('input', run);
  clear.addEventListener('click', () => { input.value = ''; run(); input.focus(); });

  /* The arrow keys walk through the results, Enter opens the first one. */
  const stops = () => [...out.querySelectorAll('.find__hit, .find__more, .find__chip')];
  box.addEventListener('keydown', e => {
    const at = stops(), i = at.indexOf(d.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); (at[i + 1] || at[0])?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) at[i - 1].focus(); else input.focus(); }
    else if (e.key === 'Enter' && d.activeElement === input && !e.isComposing) { e.preventDefault(); if (input.value.trim()) out.querySelector('.find__hit')?.click(); }
    else if (i >= 0 && e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) input.focus();
  });
  // A result on this page: the window closes, then the page glides there or opens it (search.js).
  box.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const to = new URL(a.href, location.href), clean = p => p.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (!/^http/.test(to.protocol)) return;
    if (clean(to.pathname) !== clean(location.pathname)) return;
    e.preventDefault(); box.dataset.leaving = '1'; box.close();
    if (!to.hash) { if (C.scroll) C.scroll.to(0); else scrollTo(0, 0); return; }
    const link = make('a'); link.href = to.hash; link.hidden = true; d.body.append(link);
    if (location.hash === to.hash) dispatchEvent(new HashChangeEvent('hashchange'));
    link.click(); link.remove();
  });
  run();
})();
