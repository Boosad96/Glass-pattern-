-- Apply only to the separate Route B test D1 binding.
CREATE TABLE IF NOT EXISTS rb_orders (
  provider_id TEXT PRIMARY KEY,
  receipt TEXT NOT NULL UNIQUE,
  sku TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount IN (24900,84900,169900)),
  email_hash TEXT NOT NULL,
  payment_id TEXT UNIQUE,
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','paid','revoked')),
  callback_used INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rb_limits (
  bucket TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rb_expiry ON rb_limits(expires);
CREATE TABLE IF NOT EXISTS rb_downloads (
  provider_id TEXT NOT NULL REFERENCES rb_orders(provider_id),
  revision TEXT NOT NULL,
  uses INTEGER NOT NULL,
  PRIMARY KEY (provider_id,revision)
);
CREATE TABLE IF NOT EXISTS rb_tokens (
  digest TEXT PRIMARY KEY,
  provider_id TEXT NOT NULL REFERENCES rb_orders(provider_id),
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rb_token_expiry ON rb_tokens(expires);
