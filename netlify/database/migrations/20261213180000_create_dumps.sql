CREATE TABLE IF NOT EXISTS dumps (
  id SERIAL PRIMARY KEY,
  device_id TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'morning',
  dump_text TEXT NOT NULL,
  plan JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS dumps_device_created_idx ON dumps (device_id, created_at DESC);
