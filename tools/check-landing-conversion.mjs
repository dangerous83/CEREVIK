#!/usr/bin/env node
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { landings } from '../server/audience.mjs';
const sql = new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE analytics_events (ts INTEGER, event TEXT, session TEXT, path TEXT, target TEXT, referrer TEXT, visitor TEXT, human INTEGER);
CREATE VIEW analytics_people AS SELECT * FROM analytics_events WHERE human=1;
CREATE TABLE enquiries (kind TEXT, trashed INTEGER, delivery TEXT, created INTEGER, payload TEXT);`);
const db = {
  prepare(query) {
    let args = [];
    const statement = sql.prepare(query);
    return {bind(...params) { args = params; return this; }, async run() { return statement.run(...args); }, async result() { return {results:statement.all(...args)}; }};
  },
  async batch(statements) { return Promise.all(statements.map(s => s.result())); }
};
const now = Date.parse('2026-12-29T13:00:00Z'), page = '/platform-development', alt = '/ar/platform-development.html';
const event = (session, name, path = page, target = '', human = 1, offset = 0) => sql.prepare('INSERT INTO analytics_events VALUES (?,?,?,?,?,?,?,?)').run(now + offset, name, session, path, target, 'linkedin.com', session, human);
event('one','page_view',page,'campaign:linkedin'); event('one','page_view', alt,'campaign:linkedin'); event('one','contact_click',alt,'whatsapp'); event('one','contact_click',page,'whatsapp'); event('one','form_start');
event('two','page_view',page,'campaign:instagram'); event('two','contact_click',page,'email');
event('three','page_view');
event('unmatched','contact_click',page,'whatsapp');
event('bot','page_view',page,'campaign:facebook',0); event('bot','contact_click',page,'whatsapp',0);
event('old','page_view',page,'campaign:facebook',1,-40*86400000); event('old','contact_click',page,'whatsapp',1,-40*86400000);
event('one','page_view','/website-design'); event('one','form_start','/website-design');
const req = (source, trashed=0, delivery='accepted', kind='project-enquiry') => sql.prepare('INSERT INTO enquiries VALUES (?,?,?,?,?)').run(kind,trashed,delivery,now,JSON.stringify({source}));
req('Landing page: Digital platforms'); req('Landing page: Digital platforms'); req('Landing page: Digital platforms',1); req('Landing page: Digital platforms',0,'held'); req('Landing page: Digital platforms',0,'accepted','newsletter'); req('Landing page: Website services');
const rows = await landings(db,now,30); assert.equal(rows.length,13);
const p = rows.find(x=>x.page===page);
assert.deepEqual([p.visits,p.viewedStarts,p.whatsapp,p.other,p.interested,p.requests,p.audience,p.arabic],[3,1,1,1,2,2,3,1]);
assert.deepEqual(p.campaigns, [{channel:'instagram',count:1},{channel:'linkedin',count:1}]);
const w = rows.find(x=>x.page==='/website-design'); assert.deepEqual([w.visits,w.viewedStarts,w.whatsapp,w.interested,w.requests],[1,1,0,1,1]);
const no = rows.find(x=>x.page==='/logo-design'); assert.deepEqual([no.visits,no.interested,no.requests],[0,0,0]);
assert.equal((await landings(db,now,90)).find(x=>x.page===page).visits,4);
for (const f of ['case-studies.html','ar/case-studies.html']) {
 const html=readFileSync(f,'utf8'); assert.match(html,/id="malath-connect"/); assert.match(html,/malath-connect\.webp\?v=/); assert.match(html,/https:\/\/connect\.malathinvestment\.com\//);
}
assert.match(readFileSync('ar/case-studies.html','utf8'), /بوابة رقمية لمشاريع الاستثمار في أبوظبي/);
assert.match(readFileSync('admin.html','utf8'),/data-landing-overview/);
assert.match(readFileSync('partnerships.html','utf8'),/case-studies#malath-connect/);
console.log('PASS: thirteen landing pages; matched, deduplicated intent sessions and distinct saved requests; exclusions, range, bilingual case and dashboard.');
