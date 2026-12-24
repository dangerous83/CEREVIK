(async () => {
  await new Promise(r => setTimeout(r, 2500));
  const q = new URLSearchParams(location.search), f = document.getElementById('f'), o = document.getElementById('o');
  f.width = q.get('w') || 390; f.height = q.get('h') || 844; const theme = q.get('theme');
  const wait = ms => new Promise(r => setTimeout(r, ms)), log = t => { o.textContent += t + '\n'; };
  if (q.has('reset')) { localStorage.clear(); sessionStorage.clear(); document.cookie.split(';').forEach(c => { const n = c.split('=')[0].trim(); if (n) { document.cookie = `${n}=; Path=/; Max-Age=0; Secure`; document.cookie = `${n}=; Path=/; Max-Age=0; Domain=${location.hostname}`; document.cookie = `${n}=; Path=/; Max-Age=0; Domain=.cerevik.pages.dev`; } }); }
  if (theme) localStorage.setItem('cerevik-theme', theme); if (q.get('seed')) document.cookie = q.get('seed') + '; Path=/; Secure';
  const load = async p => { const done = new Promise(r => { f.onload = r; }); f.src = p; await done; };
  const T0 = () => performance.now(); let t = 0;
  const card = () => f.contentDocument.querySelector('[data-cookies]'), on = () => card()?.classList.contains('is-on') && !card().hidden;
  const google = () => [...f.contentWindow.performance.getEntriesByType('resource')].map(r => r.name).filter(n => /google/.test(n)).map(n => n.replace(/^https:\/\//, '').slice(0, 48) + (/[?&]en=([^&]+)/.exec(n)?.[1] ? ' en=' + /[?&]en=([^&]+)/.exec(n)[1] : ''));
  const state = name => log(`${name}: card=${!!on()} | store=${localStorage.getItem('cerevik-cookies')} | cookies=[${document.cookie.replace(/=[^;]*/g, m => m.length > 14 ? '=…' : m)}] | tab=${!!f.contentWindow.sessionStorage.getItem('cerevik-analytics-session')} | google=${JSON.stringify(google())}`);
  const ev = (type, x, y) => f.contentDocument.querySelector('[data-stage]')?.dispatchEvent(new f.contentWindow.PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerType: 'mouse' }));
  const root = () => f.contentDocument.documentElement;
  const until = async (test, max) => { const s = T0(); while (!test() && T0() - s < max) await wait(50); return Math.round(T0() - s); };
  for (const step of (q.get('do') || '').split(',')) {
    const [cmd, arg] = step.split(':');
    if (cmd === 'open') { await load(arg); t = T0(); }
    if (cmd === 'wake') { ev('pointermove', 100, 100); await wait(60); ev('pointermove', 120, 130); const ms = await until(() => root().classList.contains('studio-ready'), 9000); log(`engine ready after ${ms} ms`); }
    if (cmd === 'light') { f.contentDocument.querySelector('[data-enter]').click(); t = T0(); }
    if (cmd === 'card') { const ms = await until(on, +arg || 16000); log(`card ${on() ? 'came' : 'did NOT come'} after ${ms} ms (${Math.round(T0() - t)} since last mark), classes: ${root().className}`); }
    if (cmd === 'land') { t = T0(); const h = f.contentDocument.querySelector('[data-hero]'); f.contentWindow.scrollTo(0, (h.offsetHeight - f.contentWindow.innerHeight) * (+arg || .9)); }
    if (cmd === 'to') f.contentWindow.scrollTo(0, arg === 'end' ? f.contentDocument.body.scrollHeight : +arg);
    if (cmd === 'yes' || cmd === 'no') f.contentDocument.querySelector(`[data-cookies-${cmd}]`).click();
    if (cmd === 'settings') { const b = [...f.contentDocument.querySelectorAll('[data-cookies-open]')].at(-1); b.focus(); b.click(); await wait(1500); log(`focus: ${f.contentDocument.activeElement.className || f.contentDocument.activeElement.tagName}; note: ${f.contentDocument.querySelector('[data-cookies-note]').textContent}`); }
    if (cmd === 'esc') { card().dispatchEvent(new f.contentWindow.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(300); log(`after Esc: card=${!!on()} focus=${f.contentDocument.activeElement.textContent.slice(0, 30)}`); }
    if (cmd === 'touch') { for (let i = 0; i < 6; i++) f.contentWindow.dispatchEvent(new f.contentWindow.PointerEvent('pointermove', { clientX: i * 9, clientY: i })); }
    if (cmd === 'event') { f.contentWindow.gtag ? f.contentWindow.gtag('event', 'cookie_test') : log('no gtag here'); }
    if (cmd === 'state') state(arg || 'state');
    if (cmd === 'boxes') { const r = s => { const e = f.contentDocument.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(), v = getComputedStyle(e); return v.opacity === '0' || v.visibility === 'hidden' || v.display === 'none' ? 'hidden' : [b.left, b.top, b.right, b.bottom].map(Math.round).join(' '); }; for (const s of ['.ck', '.wa__fab', '.assistant__fab', '.song', '.to-top', '[data-hear]', '[data-dock]', '[data-signature]', '[data-word]', '.site-header']) log(`${s}: ${r(s)}`); }
    if (cmd === 'wait') await wait(+arg);
  }
  log('END'); document.title = 'done';
})().catch(e => { document.getElementById('o').textContent += 'ERROR ' + e.message; });
