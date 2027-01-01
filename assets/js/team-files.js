/* Sends files of the team to the private storage of the website (server/team-files.mjs), for the team chat and every other part of the panel.
   const up = CEREVIK.teamFiles.send(file, part => bar(part)); up.done.then(({ id, name, size }) => …, error => …); up.stop();
   The answer of `done` is a file that belongs to nobody yet: the server of your part ties it to its owner. `link(id)` opens it. */
(() => {
  'use strict';
  const PART = 8 * 1048576, MOST = 200 * 1048576, HOME = '/api/admin/files';
  const link = (id, save) => `${HOME}?id=${id}${save ? '&save=1' : ''}`;
  const pause = ms => new Promise(done => setTimeout(done, ms));
  const wrong = (message, status) => Object.assign(new Error(message), { status });
  async function tell(data) {
    const r = await fetch(HOME, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }), answer = await r.json().catch(() => ({}));
    if (!r.ok) throw wrong(answer.error || 'Please try again.', r.status); return answer;
  }
  /** One piece. Only XMLHttpRequest says how much has already left this device. */
  const piece = (id, part, blob, moved, now) => new Promise((done, fail) => {
    const x = now.request = new XMLHttpRequest(); x.open('POST', `${HOME}?id=${id}&part=${part}`); x.setRequestHeader('Content-Type', 'application/octet-stream'); x.responseType = 'json';
    x.upload.onprogress = e => moved(e.loaded); x.onload = () => x.status === 200 ? done(x.response) : fail(wrong(x.response?.error || 'The file did not arrive.', x.status)); x.onerror = () => fail(wrong('The internet connection broke off.', 0)); x.onabort = () => fail(wrong('Stopped.', -1)); x.send(blob);
  });
  /** Tries again when the connection or the server had a short problem, not when the file was refused. */
  async function again(work, now) {
    for (let turn = 0; ; turn++) { if (now.stopped) throw wrong('Stopped.', -1); try { return await work(); } catch (e) { if (now.stopped || turn === 4 || e.status > 0 && e.status < 500 || e.status === -1) throw e; await pause(1000 * 2 ** turn); } }
  }
  /** `use` says what the file is for, when that part has less room than the whole storage ('library'). */
  function send(file, progress = () => {}, use = '') {
    const id = crypto.randomUUID(), now = { stopped: false, request: null };
    const done = (async () => {
      if (!file.size) throw wrong('This file is empty.', 400); if (file.size > MOST) throw wrong('This file is larger than 200 MB.', 413);
      const { name, size } = file; await again(() => tell({ action: 'start', id, name, size, ...(use ? { use } : {}) }), now);
      for (let part = 1, at = 0; at < size; part++, at += PART) await again(() => piece(id, part, file.slice(at, at + PART), n => progress(Math.min(1, (at + n) / size)), now), now);
      progress(1); return { id, name, size };
    })();
    return { id, done, stop() { now.stopped = true; now.request?.abort(); tell({ action: 'stop', id }).catch(() => {}); } };
  }
  (window.CEREVIK = window.CEREVIK || {}).teamFiles = { send, link, most: MOST };
})();
