-- Preview DB only. An archive and its parts are replaced in one transaction.
CREATE TABLE IF NOT EXISTS rb_archives (
  sku TEXT PRIMARY KEY,
  revision TEXT NOT NULL CHECK(length(revision)=64),
  bytes INTEGER NOT NULL CHECK(bytes BETWEEN 1 AND 8388608),
  parts INTEGER NOT NULL CHECK(parts BETWEEN 1 AND 171)
);
CREATE TABLE IF NOT EXISTS rb_parts (
  sku TEXT NOT NULL REFERENCES rb_archives(sku),
  seq INTEGER NOT NULL CHECK(seq BETWEEN 0 AND 170),
  content TEXT NOT NULL CHECK(length(content) BETWEEN 1 AND 65536),
  PRIMARY KEY(sku,seq)
);
