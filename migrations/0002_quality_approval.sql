-- Explicit, version-specific commercial release approval. No default approvals.
-- Digital validation and physical testing are separate claims; record genuine evidence only.
CREATE TABLE IF NOT EXISTS pattern_approvals (
  pattern_id TEXT NOT NULL REFERENCES premium_patterns(id),
  version INTEGER NOT NULL CHECK(version > 0),
  reviewer TEXT NOT NULL CHECK(length(trim(reviewer)) > 0),
  evidence TEXT NOT NULL CHECK(length(trim(evidence)) > 0),
  approved_at TEXT NOT NULL CHECK(length(approved_at) >= 10),
  PRIMARY KEY(pattern_id, version)
);
