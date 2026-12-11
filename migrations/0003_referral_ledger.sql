-- Additive referral storage. Existing payment tables and entitlements are untouched.
CREATE TABLE IF NOT EXISTS referral_principals (
 id TEXT PRIMARY KEY,
 recovery_hash TEXT NOT NULL UNIQUE,
 created_at INTEGER NOT NULL,
 revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1))
);
CREATE TABLE IF NOT EXISTS guest_sessions (
 token_hash TEXT PRIMARY KEY,
 principal_id TEXT NOT NULL REFERENCES referral_principals(id),
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1))
);
CREATE INDEX IF NOT EXISTS guest_sessions_principal ON guest_sessions(principal_id);
CREATE TABLE IF NOT EXISTS referral_invites (
 id TEXT PRIMARY KEY,
 inviter_id TEXT NOT NULL REFERENCES referral_principals(id),
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1))
);
CREATE INDEX IF NOT EXISTS referral_invites_owner ON referral_invites(inviter_id,created_at);
CREATE TABLE IF NOT EXISTS referral_actions (
 token_hash TEXT PRIMARY KEY,
 invite_id TEXT NOT NULL REFERENCES referral_invites(id),
 invitee_id TEXT NOT NULL REFERENCES referral_principals(id),
 session_hash TEXT NOT NULL REFERENCES guest_sessions(token_hash),
 pattern_id TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 consumed_at INTEGER
);
CREATE INDEX IF NOT EXISTS referral_actions_expiry ON referral_actions(expires_at);
CREATE TABLE IF NOT EXISTS referral_qualifications (
 id TEXT PRIMARY KEY,
 invite_id TEXT NOT NULL UNIQUE REFERENCES referral_invites(id),
 invitee_id TEXT NOT NULL UNIQUE REFERENCES referral_principals(id),
 action_hash TEXT NOT NULL UNIQUE REFERENCES referral_actions(token_hash),
 qualified_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reward_ledger (
 id TEXT PRIMARY KEY,
 principal_id TEXT NOT NULL REFERENCES referral_principals(id),
 delta INTEGER NOT NULL CHECK(delta IN (-1,1)),
 qualification_id TEXT UNIQUE REFERENCES referral_qualifications(id),
 pattern_id TEXT REFERENCES premium_patterns(id),
 pattern_version INTEGER,
 request_key TEXT UNIQUE,
 created_at INTEGER NOT NULL,
 CHECK((delta=1 AND qualification_id IS NOT NULL AND pattern_id IS NULL AND request_key IS NULL) OR
       (delta=-1 AND qualification_id IS NULL AND pattern_id IS NOT NULL AND pattern_version IS NOT NULL AND request_key IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS reward_ledger_owner ON reward_ledger(principal_id,created_at);
CREATE TABLE IF NOT EXISTS referral_entitlements (
 principal_id TEXT NOT NULL REFERENCES referral_principals(id),
 pattern_id TEXT NOT NULL REFERENCES premium_patterns(id),
 pattern_version INTEGER NOT NULL,
 ledger_id TEXT NOT NULL UNIQUE REFERENCES reward_ledger(id),
 created_at INTEGER NOT NULL,
 revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1)),
 PRIMARY KEY(principal_id,pattern_id,pattern_version)
);
-- Constraints and triggers execute in the same SQLite/D1 transaction as the insert.
CREATE TRIGGER IF NOT EXISTS referral_qualification_guard BEFORE INSERT ON referral_qualifications BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM referral_actions a JOIN referral_invites i ON i.id=a.invite_id
  JOIN guest_sessions s ON s.token_hash=a.session_hash
  JOIN referral_principals p ON p.id=a.invitee_id
  JOIN referral_principals owner ON owner.id=i.inviter_id
  WHERE a.token_hash=NEW.action_hash AND a.invite_id=NEW.invite_id AND a.invitee_id=NEW.invitee_id
  AND s.principal_id=p.id AND p.id!=i.inviter_id AND p.created_at>=i.created_at
  AND p.revoked=0 AND owner.revoked=0 AND s.revoked=0 AND i.revoked=0
  AND a.consumed_at IS NULL AND a.created_at<=NEW.qualified_at
  AND a.expires_at>NEW.qualified_at AND i.expires_at>NEW.qualified_at AND s.expires_at>NEW.qualified_at
 ) THEN RAISE(ABORT,'Referral action unavailable') END;
END;
CREATE TRIGGER IF NOT EXISTS referral_qualification_award AFTER INSERT ON referral_qualifications BEGIN
 UPDATE referral_actions SET consumed_at=NEW.qualified_at WHERE token_hash=NEW.action_hash;
 INSERT INTO reward_ledger(id,principal_id,delta,qualification_id,created_at)
 SELECT 'award:'||NEW.id,inviter_id,1,NEW.id,NEW.qualified_at FROM referral_invites WHERE id=NEW.invite_id;
END;
CREATE TRIGGER IF NOT EXISTS referral_credit_guard BEFORE INSERT ON reward_ledger WHEN NEW.delta=1 BEGIN
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM referral_qualifications q JOIN referral_invites i ON i.id=q.invite_id
  WHERE q.id=NEW.qualification_id AND i.inviter_id=NEW.principal_id
 ) THEN RAISE(ABORT,'Invalid credit') END;
END;
CREATE TRIGGER IF NOT EXISTS referral_redemption_guard BEFORE INSERT ON reward_ledger WHEN NEW.delta=-1 BEGIN
 SELECT CASE WHEN COALESCE((SELECT SUM(delta) FROM reward_ledger WHERE principal_id=NEW.principal_id),0)<1
 THEN RAISE(ABORT,'Insufficient credit') END;
 SELECT CASE WHEN NOT EXISTS (
  SELECT 1 FROM premium_patterns p JOIN pattern_approvals a ON a.pattern_id=p.id AND a.version=p.version
  JOIN referral_principals u ON u.id=NEW.principal_id
  WHERE p.id=NEW.pattern_id AND p.version=NEW.pattern_version AND length(trim(p.reviewed_at))>=10 AND u.revoked=0
 ) THEN RAISE(ABORT,'Pattern not approved') END;
END;
CREATE TRIGGER IF NOT EXISTS referral_redemption_grant AFTER INSERT ON reward_ledger WHEN NEW.delta=-1 BEGIN
 INSERT INTO referral_entitlements(principal_id,pattern_id,pattern_version,ledger_id,created_at)
 VALUES(NEW.principal_id,NEW.pattern_id,NEW.pattern_version,NEW.id,NEW.created_at);
END;
