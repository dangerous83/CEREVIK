-- Apply only to the selected isolated D1 database. Safe to re-apply.
CREATE TABLE IF NOT EXISTS cyber_clients (
 mode TEXT NOT NULL CHECK(mode IN ('demo','real')), id TEXT NOT NULL,
 owner TEXT NOT NULL, name TEXT NOT NULL, ref TEXT NOT NULL, created INTEGER NOT NULL,
 PRIMARY KEY(mode,id), UNIQUE(mode,owner,ref)
);
CREATE TABLE IF NOT EXISTS cyber_websites (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, domain TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0), updated INTEGER NOT NULL,
 data TEXT NOT NULL CHECK(json_valid(data)), PRIMARY KEY(mode,client,site), UNIQUE(mode,domain),
 FOREIGN KEY (mode,client) REFERENCES cyber_clients(mode,id)
);
CREATE INDEX IF NOT EXISTS cyber_client_access ON cyber_clients(owner,mode,id);
CREATE TABLE IF NOT EXISTS cyber_authorizations (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_authorizations_time ON cyber_authorizations(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_integrations (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_integrations_time ON cyber_integrations(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_reviews (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_reviews_time ON cyber_reviews(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_controls (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_controls_time ON cyber_controls(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_evidence (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_evidence_time ON cyber_evidence(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_findings (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_findings_time ON cyber_findings(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_scores (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_scores_time ON cyber_scores(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_events (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_events_time ON cyber_events(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_incidents (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_incidents_time ON cyber_incidents(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_remediation_tasks (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_remediation_tasks_time ON cyber_remediation_tasks(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_reports (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_reports_time ON cyber_reports(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_notifications (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_notifications_time ON cyber_notifications(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_service_packages (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_service_packages_time ON cyber_service_packages(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_audit_logs (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_audit_logs_time ON cyber_audit_logs(mode,client,site,at DESC);
CREATE TABLE IF NOT EXISTS cyber_settings (
 mode TEXT NOT NULL, client TEXT NOT NULL, site TEXT NOT NULL, id TEXT NOT NULL,
 at INTEGER NOT NULL, data TEXT NOT NULL CHECK(json_valid(data)),
 PRIMARY KEY(mode,client,site,id),
 FOREIGN KEY(mode,client,site) REFERENCES cyber_websites(mode,client,site)
);
CREATE INDEX IF NOT EXISTS cyber_settings_time ON cyber_settings(mode,client,site,at DESC);
