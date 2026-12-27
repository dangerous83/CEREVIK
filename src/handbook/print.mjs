// The sales handbook on paper: one HTML page per PDF, made of the same data as the panel (src/handbook.mjs). tools/handbook-pdf.mjs prints it.
// Pictures are named "/__pic/<width>x<height>/<path>": the tool cuts them to exactly this size, so the files stay small.
import { LABELS } from './labels.mjs';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pic = (path, w, h, cls = '') => `<img${cls && ` class="${cls}"`} src="/__pic/${w}x${h}/${path.split('?')[0]}" width="${w}" height="${h}" alt="">`;
const short = url => url.replace(/^https:\/\/(www\.)?/, '');
const link = (url, text = short(url)) => `<a href="${esc(url)}">${esc(text)}</a>`;
const TICK = '<svg viewBox="0 0 24 24" class="i"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>', CROSS = '<svg viewBox="0 0 24 24" class="i no"><path d="m7 7 10 10M17 7 7 17"/></svg>';
const MARK = '<svg class="mark" viewBox="-222 -172 304 334"><path d="M0 0 C -46 -8 -118 -26 -158 -46 C -196 -66 -214 -36 -198 -14 C -180 10 -112 12 0 0 Z"/><path d="M0 0 C -16 -36 -14 -104 14 -138 C 34 -162 64 -152 60 -122 C 56 -84 32 -30 0 0 Z"/><path d="M0 0 C -34 26 -84 66 -110 100 C -128 126 -104 152 -78 138 C -48 122 -20 66 0 0 Z"/></svg>';
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

const CSS = foot => `
@font-face { font-family: 'Open Sans'; src: url(/assets/fonts/open-sans-latin-wght-normal.woff2) format('woff2'); font-weight: 300 800; }
@page { size: A4; margin: 16mm 17mm 19mm; @bottom-left { content: "${foot}"; font: 400 7.5pt 'Open Sans'; color: #5E756C; } @bottom-right { content: counter(page); font: 600 8.5pt 'Open Sans'; color: #0B5D47; } }
@page dark { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
* { box-sizing: border-box; margin: 0; padding: 0; } html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font: 400 10pt/1.62 'Open Sans', sans-serif; color: #16261F; } img { display: block; max-width: 100%; height: auto; } ul, ol { list-style: none; } a { color: #0B6B52; text-decoration-color: #9CCBBB; text-underline-offset: 2px; }
h1, h2, h3, h4, b { font-weight: 600; } h1, h2, h3 { letter-spacing: -.02em; line-height: 1.2; break-after: avoid; text-wrap: balance; }
.i { flex: none; width: 4.4mm; height: 4.4mm; padding: .7mm; border-radius: 50%; background: #DDF1EA; fill: none; stroke: #0B6B52; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; } .i.no { background: #FBE6E0; stroke: #A9452F; } .mark { width: 9mm; height: 9.9mm; fill: currentColor; }
/* the dark pages: covers and the first page of a part */
.cover, .part { page: dark; position: relative; width: 210mm; height: 297mm; overflow: hidden; background: #04150F; color: #F2FBF7; } .cover__look { height: 132mm; overflow: hidden; } .mosaic { display: grid; grid-template-columns: repeat(4, 1fr); } .mosaic img { width: 100%; } .faces { display: grid; grid-template-columns: repeat(4, 1fr); } .faces img { width: 100%; }
.cover__text { position: absolute; inset: 132mm 0 0; padding: 17mm 20mm 16mm; display: flex; flex-direction: column; } .brand { display: flex; align-items: center; gap: 3.5mm; font-weight: 600; font-size: 13pt; letter-spacing: .2em; } .cover .mark { fill: #51D9B8; } .cover h1 { margin: 13mm 0 5mm; font-size: 42pt; letter-spacing: -.035em; line-height: 1.08; max-width: 165mm; } .cover--long h1 { font-size: 34pt; } .cover p { max-width: 140mm; font-size: 13.5pt; line-height: 1.5; color: #CFE3DB; } .cover__foot { display: flex; justify-content: space-between; margin-top: auto; padding-top: 5mm; border-top: .3mm solid rgba(153, 239, 214, .3); font-size: 10pt; color: #B9CEC6; } .cover__foot b { color: #F6CF79; }
.cover__letter { height: 132mm; padding: 17mm 30mm 0; overflow: hidden; background: linear-gradient(150deg, #1B7A60, #0B3B2D); } .cover__letter .letter { height: 130mm; padding: 9mm 11mm; border: 0; border-radius: 4mm; background: #fff; } .cover .letter p { max-width: none; font-size: 12.5pt; line-height: 1.6; color: #16261F; } .cover .letter p + p { margin-top: 3.4mm; }
.part { padding: 95mm 20mm 0; } .part i { font-style: normal; font-size: 13pt; color: #F6CF79; } .part h1 { margin: 3mm 0 6mm; font-size: 40pt; letter-spacing: -.035em; } .part p { max-width: 135mm; font-size: 14pt; line-height: 1.55; color: #CFE3DB; }
/* contents */
.inside { break-before: page; } .inside h1, .inside h2:first-child { font-size: 25pt; margin-bottom: 7mm; } .inside__cols { columns: 2; column-gap: 12mm; } .inside section { margin-bottom: 7mm; } .inside h3 { padding-bottom: 2mm; margin-bottom: 1mm; border-bottom: .4mm solid #0B5D47; font-size: 12.5pt; color: #0B5D47; } .inside li { break-inside: avoid; } .inside li a { display: flex; justify-content: space-between; gap: 5mm; padding: 1.25mm 0; border-bottom: .2mm solid #DBE7E2; color: inherit; text-decoration: none; line-height: 1.45; } .inside li i { font-style: normal; font-weight: 600; color: #0B5D47; } .inside--one .inside__cols { columns: 1; } .inside--one li a { padding: 2.1mm 0; font-size: 11pt; }
/* a service or a chapter */
.sheet { break-before: page; } .sheet:first-child { break-before: auto; } .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 7mm; color: #0B5D47; } .top .brand { font-size: 10.5pt; } .top .mark { width: 7mm; height: 7.7mm; fill: #0E8E6C; } .top span:last-child { font-size: 8.5pt; color: #5E756C; } .band { width: 100%; border-radius: 4mm; margin-bottom: 8mm; }
.title { font-size: 27pt; letter-spacing: -.032em; line-height: 1.12; } .line { margin-top: 2.5mm; max-width: 150mm; font-size: 13pt; line-height: 1.5; color: #35493F; } .chips { display: flex; flex-wrap: wrap; align-items: center; gap: 2mm 5mm; margin-top: 4.5mm; } .chips b { padding: 1mm 3.4mm; border-radius: 2mm; background: #0B5D47; color: #fff; font-size: 10.5pt; } .chips span { color: #4B6259; } .at { font-size: 10.5pt; color: #0B5D47; margin-bottom: 1.5mm; } .at b { margin-right: 4mm; }
.head { margin: 7.5mm 0 2.6mm; font-size: 14.5pt; } .prose p { margin-bottom: 2.6mm; max-width: 165mm; } .line + .prose { margin-top: 6mm; } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 3.6mm 9mm; } .two li, .talk li, .steps li, .words div, .facts div, .swap li, .says li, .shows li, .q { break-inside: avoid; } li p { color: #40554C; font-size: 9.5pt; line-height: 1.55; } li b { display: block; line-height: 1.4; }
.ticks li { display: flex; gap: 2.8mm; } .steps { counter-reset: s; display: grid; gap: 3.2mm 9mm; } .steps--two { grid-template-columns: 1fr 1fr; } .steps li { counter-increment: s; position: relative; padding-left: 10.5mm; min-height: 7mm; } .steps li::before { content: counter(s); position: absolute; left: 0; top: 0; width: 7mm; height: 7mm; border-radius: 50%; background: #0B5D47; color: #fff; font-weight: 700; font-size: 9.5pt; line-height: 7mm; text-align: center; } .steps li b { padding-top: .9mm; }
.words div, .facts div { display: grid; grid-template-columns: 48mm 1fr; gap: 5mm; padding: 1.9mm 0; border-top: .2mm solid #D5E3DD; } .words dt, .facts dd { font-weight: 600; } .words dd, .facts dt { color: #40554C; } .quote { padding: 5mm 6.5mm; border-radius: 3.5mm; background: #E6F4EE; font-size: 11.5pt; line-height: 1.65; break-inside: avoid; }
.talk { display: grid; gap: 2.6mm; } .talk li { display: grid; grid-template-columns: 58mm 1fr; gap: 3mm; align-items: start; } .talk b { padding: 3mm 4mm; border-radius: 3mm 3mm 3mm .8mm; background: #EEF2F0; } .talk p { padding: 3mm 4mm; border-radius: 3mm 3mm .8mm 3mm; background: #E6F4EE; color: #16261F; font-size: 9.8pt; }
.plans { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; break-inside: avoid; } .plans > div { padding: 4.5mm; border: .3mm solid #BCD5CB; border-radius: 3.5mm; } .plans h4 { font-size: 11pt; line-height: 1.3; } .plans small { font-size: 8.5pt; line-height: 1.4; color: #4B6259; } .plans strong { display: block; margin-top: 2mm; font-size: 16pt; font-weight: 700; letter-spacing: -.02em; line-height: 1.25; color: #0B5D47; } .plans strong small { font-weight: 400; letter-spacing: 0; } .plans ul { margin-top: 2.5mm; font-size: 8.8pt; line-height: 1.5; } .plans li { padding-left: 3.4mm; text-indent: -3.4mm; } .plans li::before { content: '•'; display: inline-block; width: 3.4mm; text-indent: 0; color: #0E8E6C; } .plans li.not { color: #8A5A00; font-weight: 600; }
.shows { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm 8mm; } .shows li { display: grid; grid-template-columns: 34mm 1fr; gap: 4mm; align-items: start; } .shows img { width: 34mm; border-radius: 2mm; } .shows p { font-size: 9pt; line-height: 1.45; } .shows a { font-size: 8.8pt; word-break: break-word; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; align-items: start; break-inside: avoid; } .pair h4 { margin-bottom: 1.4mm; font-size: 9pt; font-weight: 400; color: #4B6259; } .letter { padding: 4mm 4.6mm; border: .3mm solid #BCD5CB; border-radius: 3mm; background: #FBFDFC; font-size: 9pt; line-height: 1.55; } .letter p { white-space: pre-line; overflow-wrap: anywhere; } .letter p + p { margin-top: 1.9mm; } .letter .sub { padding-bottom: 1.9mm; border-bottom: .2mm solid #D5E3DD; font-weight: 600; } mark { padding: 0 1.2mm; border-radius: 1mm; background: #FFE3A0; color: #4A3603; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.care { margin-top: 7.5mm; padding: 5mm 6.5mm; border-radius: 3.5mm; background: #FCF1D6; color: #503A06; break-inside: avoid; } .care h3 { margin-bottom: 1.6mm; font-size: 13pt; } .care li { position: relative; padding-left: 4mm; } .care li::before { content: '•'; position: absolute; left: 0; }
.quiz { display: grid; gap: 4mm; } .q b { display: block; margin-bottom: 1mm; } .q span { display: block; padding-left: 5mm; text-indent: -5mm; } .right { margin-top: 4.5mm; padding: 4mm 5.5mm; border-radius: 3.5mm; background: #EEF2F0; font-size: 9pt; line-height: 1.6; break-inside: avoid; } .right h4 { font-size: 9.5pt; }
.team { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5mm; } .team li { break-inside: avoid; } .team img { width: 100%; border-radius: 2.5mm; margin-bottom: 1.6mm; } .team b { font-size: 10pt; } .both { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; } .both .head { font-size: 13.5pt; } .list { display: grid; gap: 2.8mm; } .list li { display: flex; gap: 2.8mm; } .list--two { grid-template-columns: 1fr 1fr; gap: 3.2mm 9mm; }
.swap { display: grid; gap: 1.8mm; } .swap li { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; } .swap p { display: flex; gap: 2.4mm; padding: 2.4mm 3.4mm; border-radius: 2.5mm; background: #FCEEE9; color: #5C2B1E; line-height: 1.45; } .swap p + p { background: #E6F4EE; color: #16261F; font-weight: 600; } .swap .i { width: 4mm; height: 4mm; margin-top: .3mm; } .says { display: grid; gap: 3.6mm; } .says b { margin-bottom: 1mm; } .says .quote { padding: 3.2mm 4.6mm; font-size: 10.3pt; color: #16261F; }
.tips { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; margin-top: 7.5mm; break-inside: avoid; } .tips div { padding: 4.6mm 5.5mm; border-radius: 3.5mm; background: #FCF1D6; color: #503A06; } .tips div + div { background: #E6F4EE; color: #133A2D; } .tips h3 { margin-bottom: 1mm; font-size: 12pt; }
.mail { break-inside: avoid; margin-bottom: 8mm; } .mail h3 { font-size: 14.5pt; } .mail > p { margin: 1mm 0 3mm; color: #40554C; } .mail > p b { color: #0B5D47; } .group { margin: 0 0 4mm; font-size: 10.5pt; color: #0B5D47; } .mails { break-before: page; }
`;

/** One PDF as a page. `pages` are the page numbers of the contents, known after the first print. `zoom` makes a service (s-seo) or a chapter
    (c-polite) a little smaller, when only a few lines would stand on its last page. */
export function print({ book, kind, id = '', date = '', pages = {}, zoom = {} }) {
  const lang = book.lang, U = LABELS[lang], t = (key, vars = {}) => fill(key.split('.').reduce((o, k) => o?.[k], U) ?? key, vars);
  const H = (level, text, cls = 'head', key = '') => `<h${level} class="${cls}"${key && ` id="${key}"`}>${esc(text)}</h${level}>`;
  const prose = list => `<div class="prose">${list.map(p => `<p>${esc(p)}</p>`).join('')}</div>`, li = (rows, inner) => rows.map(r => `<li>${inner(r)}</li>`).join(''), bp = ([a, b]) => `<b>${esc(a)}</b>${b ? `<p>${esc(b)}</p>` : ''}`;
  const chips = (text, given = {}) => esc(text).replace(/\{([a-z]+)\}/g, (m, f) => given[f] ? link(given[f], given[f]) : `<mark>${esc(U.fields[f])}</mark>`);
  const letter = (x, given) => `<div class="letter">${x.subject ? `<p class="sub">${esc(t('subject'))}: ${chips(x.subject, given)}</p>` : ''}${x.text.split(/\n{2,}/).map(p => `<p>${chips(p, given)}</p>`).join('')}</div>`;
  const pair = (texts, given) => `<div class="pair"><div><h4>${esc(t('inEnglish'))}</h4>${letter(texts.en, given)}</div><div><h4>${esc(t('inTagalog'))}</h4>${letter(texts.tl, given)}</div></div>`;
  const steps = rows => `<ol class="steps${rows.length > 3 ? ' steps--two' : ''}">${li(rows, bp)}</ol>`, quote = text => `<p class="quote">${esc(text)}</p>`, shows = list => `<ul class="shows">${li(list, s => `${pic(s.picture, 400, 250)}<div><b>${esc(s.title)}</b><p>${esc(s.text)}</p>${link(s.url)}</div>`)}</ul>`;
  const list = (rows, good, cls = '') => `<ul class="list ${cls}">${li(rows, r => `${good ? TICK : CROSS}<div>${bp(r)}</div>`)}</ul>`;
  const sized = key => zoom[key] && zoom[key] !== 1 ? ` style="zoom:${zoom[key]}"` : '';
  const top = `<header class="top"><span class="brand">${MARK}CEREVIK</span><span>${esc(U.name)}, ${esc(t('forTeam'))}</span></header>`;

  function service(s, level, first) {
    const h = level + 1, low = s.plans && s.plans.map(p => [Number(p.aed.replace(/\D/g, '')), p.aed]).sort((a, b) => a[0] - b[0])[0][1];
    return `<article class="sheet"${sized(`s-${s.id}`)}>${first ? top : ''}${pic(s.picture, 1056, 422, 'band')}${H(level, s.title, 'title', `s-${s.id}`)}<p class="line">${esc(s.line)}</p>
      <p class="chips"><b>${esc(s.plans ? t('from', { price: low }) : t('byQuote'))}</b><span>${esc(t('linkFor'))}: ${link(s.share)}</span></p>
      ${H(h, t('what'))}${prose(s.what)}${H(h, t('gets'))}<ul class="two ticks">${li(s.gets, r => `${TICK}<div>${bp(r)}</div>`)}</ul>${H(h, t('who'))}<ul class="two">${li(s.who, bp)}</ul>
      ${H(h, t('words'))}<dl class="words">${s.words.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      ${s.plans ? `${H(h, t('packages'))}<div class="plans">${s.plans.map(p => `<div><h4>${esc(p.name)}</h4>${p.size ? `<small>${esc(p.size)}</small>` : ''}<strong>${esc(p.aed)}${p.per ? ` <small>${esc(p.per)}</small>` : ''}</strong>${p.was ? `<small>${p.was[1] === t('beforeWord') ? `${esc(p.was[1])}: <s>${esc(p.was[0])}</s>` : `<s>${esc(p.was[0])}</s> (${esc(p.was[1])})`}</small>` : ''}<ul>${p.gives.map(x => `<li>${esc(x)}</li>`).join('')}${p.not.map(x => `<li class="not">${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}
      ${H(h, t('say'))}${quote(s.say)}${H(h, t('money'))}${prose(s.money)}${H(h, t('steps'))}${steps(s.steps)}${H(h, t('ask'))}<ul class="two">${li(s.ask, bp)}</ul>
      ${H(h, t('if'))}<ul class="talk">${li(s.if, bp)}</ul>${H(h, t('show'))}${shows(s.show)}${H(h, t('message'))}${pair({ en: { text: s.message.en }, tl: { text: s.message.tl } }, { link: s.share })}
      <section class="care">${H(h, t('care'), '')}<ul>${li(s.care, esc)}</ul></section>
      ${H(h, t('quiz'))}<div class="quiz">${s.quiz.map((q, i) => `<div class="q"><b>${i + 1}. ${esc(q.q)}</b>${q.a.map((a, k) => `<span>${'ABC'[k]}&ensp;${esc(a)}</span>`).join('')}</div>`).join('')}</div><div class="right"><h4>${esc(t('answers'))}</h4>${s.quiz.map((q, i) => `<p>${i + 1} ${'ABC'[q.right]}. ${esc(q.why)}</p>`).join('')}</div></article>`;
  }
  function blocks(c, h) {
    let out = ''; for (let i = 0; i < c.blocks.length; i++) {
      const b = c.blocks[i], next = c.blocks[i + 1], head = H(h, b.title);
      if (b.type === 'do' && next?.type === 'avoid') { out += `<div class="both"><div>${head}${list(b.items, true)}</div><div>${H(h, next.title)}${list(next.items, false)}</div></div>`; i++; }
      else if (b.type === 'do' || b.type === 'avoid') out += head + list(b.items, b.type === 'do', 'list--two');
      else if (c.id === 'company' && b.type === 'steps') out += `${head}<ul class="team">${li(b.items, ([name, role]) => `${pic(book.team.find(p => p.name === name).photo, 300, 375)}<b>${esc(name)}</b><p>${esc(role)}</p>`)}</ul>`;
      else if (b.type === 'steps') out += head + steps(b.items);
      else if (b.type === 'swap') out += `${head}<ul class="swap">${li(b.items, ([a, z]) => `<p>${CROSS}<span>${esc(a)}</span></p><p>${TICK}<span>${esc(z)}</span></p>`)}</ul>`;
      else if (b.type === 'say') out += `${head}<ul class="says">${li(b.items, ([a, z]) => `<b>${esc(a)}</b>${quote(z)}`)}</ul>`;
      else if (b.type === 'facts') out += `${head}<dl class="facts">${b.items.map(([a, z]) => `<div><dt>${esc(a)}</dt><dd>${esc(z)}</dd></div>`).join('')}</dl>`;
    }
    return out + (c.show.length ? H(h, t('showThis')) + shows(c.show) : '');
  }
  const chapter = (c, level) => `<article class="sheet"${sized(`c-${c.id}`)}><p class="at"><b>${esc(t('chapterOf', { n: c.number, all: book.guide.length }))}</b> ${esc(U.groups[c.group])}</p>${H(level, c.title, 'title', `c-${c.id}`)}<p class="line">${esc(c.line)}</p>${prose(c.text)}${blocks(c, level + 1)}
    <div class="tips"><div><h${level + 1}>${esc(t('hint'))}</h${level + 1}><p>${esc(c.hint)}</p></div><div><h${level + 1}>${esc(t('task'))}</h${level + 1}><p>${esc(c.today)}</p></div></div></article>`;
  const mails = level => Object.entries(U.messageGroups).map(([g, title]) => `<section class="mails"><p class="group"><b>${esc(title)}</b></p>${book.messages.filter(m => m.group === g).map(m => `<article class="mail"><h${level} id="m-${m.id}">${esc(m.title)}</h${level}><p><b>${esc(t('when'))}</b> ${esc(m.when)}</p>${pair(m.texts)}</article>`).join('')}</section>`).join('');

  const LISTS = { services: [U.parts.services, book.services.map(s => [`s-${s.id}`, s.title])], guide: [U.parts.pro, book.guide.map(c => [`c-${c.id}`, `${c.number}. ${c.title}`])], messages: [U.parts.messages, book.messages.map(m => [`m-${m.id}`, m.title])] };
  const inside = keys => `<nav class="inside${keys.length === 1 ? ' inside--one' : ''}"><h2>${esc(t('contents'))}</h2><div class="inside__cols">${keys.map(k => `<section>${keys.length > 1 ? `<h3>${esc(LISTS[k][0])}</h3>` : ''}<ul>${LISTS[k][1].map(([key, title]) => `<li><a href="#${key}"><span>${esc(title)}</span><i>${pages[key] || '&ensp;'}</i></a></li>`).join('')}</ul></section>`).join('')}</div></nav>`;
  const cover = (look, title, text, long) => `<section class="cover${long ? ' cover--long' : ''}">${look}<div class="cover__text"><span class="brand">${MARK}CEREVIK</span><h1>${esc(title)}</h1><p>${esc(text)}</p><div class="cover__foot"><b>${esc(t('forTeam'))}</b><span>${esc(t(lang === 'en' ? 'english' : 'tagalog'))}</span><span class="date">${esc(date)}</span></div></div></section>`;
  const mosaic = `<div class="cover__look mosaic">${book.services.map(s => pic(s.picture, 420, 264)).join('')}</div>`, faces = `<div class="cover__look faces">${book.team.map(p => pic(p.photo, 420, 528)).join('')}</div>`;
  const part = (n, title, text) => `<section class="part"><i>${n}</i><h1>${esc(title)}</h1><p>${esc(text)}</p></section>`;

  const FILES = {
    service: () => { const s = book.services.find(x => x.id === id); return [s.title, service(s, 1, true)]; },
    // One service or chapter alone, as it stands in the big files: only to count its pages.
    alone: () => ['', id.startsWith('s-') ? service(book.services.find(s => `s-${s.id}` === id), 2) : chapter(book.guide.find(c => `c-${c.id}` === id), 1)],
    guide: () => [t('proTitle'), cover(faces, t('proTitle'), t('leads.pro'), true) + inside(['guide']) + book.guide.map(c => chapter(c, 1)).join('')],
    messages: () => [U.parts.messages, cover(`<div class="cover__letter">${letter(book.messages.find(m => m.id === 'finished').texts[lang])}</div>`, U.parts.messages, t('messagesText')) + inside(['messages']) + mails(1)],
    handbook: () => [U.name, cover(mosaic, U.name, t('coverText')) + inside(['services', 'guide', 'messages']) + part(1, U.parts.services, t('leads.services')) + book.services.map(s => service(s, 2)).join('') + part(2, U.parts.pro, t('leads.pro')) + book.guide.map(c => chapter(c, 2)).join('') + part(3, U.parts.messages, t('messagesText')) + mails(2)]
  };
  const [title, body] = FILES[kind]();
  return `<!DOCTYPE html><html lang="${lang === 'tl' ? 'fil' : 'en'}"><head><meta charset="utf-8"><title>${esc(`CEREVIK, ${title}`)}</title><style>${CSS(`CEREVIK ${U.name}, ${t('forTeam').toLowerCase()}`)}</style></head><body>${body}</body></html>`;
}

/** Every PDF of the handbook: [name without language, kind, id]. */
export const FILES = book => [['handbook', 'handbook'], ['guide', 'guide'], ['messages', 'messages'], ...book.services.map(s => [`service-${s.id}`, 'service', s.id])];
