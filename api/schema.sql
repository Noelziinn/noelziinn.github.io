-- Banco D1: registros de acesso ao portfólio
-- Aplicar: npx wrangler d1 execute portfolio-visits --remote --file=api/schema.sql

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_id TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  ip_masked TEXT NOT NULL,
  country TEXT,
  browser TEXT,
  os TEXT,
  device TEXT,
  referrer TEXT,
  path TEXT,
  visit_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_visits_visit_at ON visits(visit_at DESC);
CREATE INDEX IF NOT EXISTS idx_visits_visitor ON visits(visitor_id, visit_at DESC);
CREATE INDEX IF NOT EXISTS idx_visits_ip_hash ON visits(ip_hash, visit_at DESC);
