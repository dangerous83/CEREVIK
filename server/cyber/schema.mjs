/* The tables of Cyber Intelligence. They are made by themselves the first time the owner opens the page, like the tables of every other part
   of the panel (desk.mjs, hours.mjs, library.mjs), so a release needs no step in Cloudflare. Only adds: nothing that is there is changed.
   0001.sql holds the same statements for a preview database; tools/check-cyber.mjs compares the two. */
const KEPT = ['authorizations', 'integrations', 'reviews', 'controls', 'evidence', 'findings', 'scores', 'events', 'incidents', 'remediation_tasks', 'reports', 'notifications', 'service_packages', 'audit_logs', 'settings'];
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS cyber_clients (
 mode TEXT NOT NULL CHECK(mode IN ('demo','real')), id TEXT NOT NULL,
 owner TEXT NOT NULL, name TEXT NOT NULL, ref TEXT NOT NULL, created INTEGER NOT NULL,
 PRIMARY KEY(mode,id), UNIQUE(mode,owner,ref)
)`,
  `CREATE TABLE IF NOT EXISTS cyber_websites (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, domain TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0), updated INTEGER NOT NULL,
 data TEXT NOT NULL CHECK(json_valid(data)), PRIMARY KEY(mode,client,site), UNIQUE(mode,domain),
 FOREIGN KEY (mode,client) REFERENCES cyber_clients(mode,id)
)`,
  'CREATE INDEX IF NOT EXISTS cyber_client_access ON cyber_clients(owner,mode,id)',
  ...KEPT.flatMap(name => [`CREATE TABLE IF NOT EXISTS cyber_${name} (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
)`, `CREATE INDEX IF NOT EXISTS cyber_${name}_time ON cyber_${name}(mode,client,site,at DESC)`])
];
const ready = new WeakMap();
export function prepareCyber(db) {
  if (!ready.has(db)) ready.set(db, db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}
