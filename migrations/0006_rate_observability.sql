-- Reuse existing short-lived rate counters; no new per-request writes or IDs.
ALTER TABLE api_limits ADD COLUMN max_allowed INTEGER CHECK(max_allowed BETWEEN 1 AND 1000);
ALTER TABLE api_limits ADD COLUMN scope TEXT CHECK(scope IN ('session','recovery','read','action'));
