-- Generic schema only. 0007 is reserved for Muse's PRIVATE release import.
-- Apply through the existing migration runner; never include private 0007 in Git.
-- Anonymous contributions preserve OTHER guests' earned rights after a deletion.
ALTER TABLE referral_invites ADD COLUMN retired INTEGER NOT NULL DEFAULT 0 CHECK(retired IN (0,1));
CREATE TABLE referral_retained_credits (
 id TEXT PRIMARY KEY, principal_id TEXT NOT NULL REFERENCES referral_principals(id), amount INTEGER NOT NULL CHECK(amount=1)
);
CREATE INDEX retained_credits_owner ON referral_retained_credits(principal_id);
CREATE TABLE referral_retained_qualifications (
 id TEXT PRIMARY KEY, principal_id TEXT NOT NULL REFERENCES referral_principals(id), qualified_at INTEGER NOT NULL
);
CREATE INDEX retained_qualifications_owner ON referral_retained_qualifications(principal_id,qualified_at);
CREATE TABLE referral_participation (principal_id TEXT PRIMARY KEY REFERENCES referral_principals(id));
INSERT INTO referral_participation SELECT invitee_id FROM referral_qualifications;
CREATE TABLE referral_deletion_attempts (
 principal_id TEXT PRIMARY KEY REFERENCES referral_principals(id), attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL
);
-- Aggregate daily counts only: no principal IDs, tokens, codes, IPs or relationships.
CREATE TABLE referral_deletion_totals (day INTEGER PRIMARY KEY, deletions INTEGER NOT NULL);
-- This row exists only inside the atomic trigger and is removed before commit.
CREATE TABLE referral_deletion_requests (principal_id TEXT PRIMARY KEY, recovery_hash TEXT NOT NULL, session_hash TEXT NOT NULL, requested_at INTEGER NOT NULL);
CREATE TRIGGER deletion_ownership BEFORE INSERT ON referral_deletion_requests BEGIN
 SELECT CASE WHEN NOT EXISTS (
 SELECT 1 FROM referral_principals p JOIN guest_sessions s ON s.principal_id=p.id
 WHERE p.id=NEW.principal_id AND p.recovery_hash=NEW.recovery_hash AND p.revoked=0
 AND s.token_hash=NEW.session_hash AND s.revoked=0 AND s.expires_at>max(NEW.requested_at,unixepoch())
 ) THEN RAISE(ABORT,'Deletion ownership unavailable') END;
END;
CREATE TRIGGER deletion_execute AFTER INSERT ON referral_deletion_requests BEGIN
 INSERT INTO referral_retained_credits(id,principal_id,amount)
 SELECT lower(hex(randomblob(16))),l.principal_id,1 FROM reward_ledger l
 JOIN referral_qualifications q ON q.id=l.qualification_id
 JOIN referral_invites i ON i.id=q.invite_id
 WHERE (q.invitee_id=NEW.principal_id OR i.inviter_id=NEW.principal_id) AND l.principal_id!=NEW.principal_id AND l.delta=1;
 INSERT INTO referral_retained_qualifications(id,principal_id,qualified_at)
 SELECT lower(hex(randomblob(16))),i.inviter_id,q.qualified_at FROM referral_qualifications q JOIN referral_invites i ON i.id=q.invite_id
 WHERE q.invitee_id=NEW.principal_id AND i.inviter_id!=NEW.principal_id;
 DELETE FROM referral_entitlements WHERE principal_id=NEW.principal_id;
 DELETE FROM reward_ledger WHERE principal_id=NEW.principal_id OR qualification_id IN (
 SELECT q.id FROM referral_qualifications q JOIN referral_invites i ON i.id=q.invite_id WHERE q.invitee_id=NEW.principal_id OR i.inviter_id=NEW.principal_id);
 UPDATE referral_invites SET revoked=1,retired=1 WHERE id IN(SELECT invite_id FROM referral_qualifications WHERE invitee_id=NEW.principal_id);
 DELETE FROM referral_qualifications WHERE invitee_id=NEW.principal_id OR invite_id IN(SELECT id FROM referral_invites WHERE inviter_id=NEW.principal_id);
 DELETE FROM referral_actions WHERE invitee_id=NEW.principal_id OR invite_id IN(SELECT id FROM referral_invites WHERE inviter_id=NEW.principal_id);
 DELETE FROM referral_invites WHERE inviter_id=NEW.principal_id;
 DELETE FROM guest_sessions WHERE principal_id=NEW.principal_id;
 DELETE FROM referral_participation WHERE principal_id=NEW.principal_id;
 DELETE FROM referral_deletion_attempts WHERE principal_id=NEW.principal_id;
 DELETE FROM referral_retained_credits WHERE principal_id=NEW.principal_id;
 DELETE FROM referral_retained_qualifications WHERE principal_id=NEW.principal_id;
 DELETE FROM referral_principals WHERE id=NEW.principal_id;
 INSERT INTO referral_deletion_totals(day,deletions) VALUES(CAST(NEW.requested_at/86400 AS INTEGER),1) ON CONFLICT(day) DO UPDATE SET deletions=deletions+1;
 DELETE FROM referral_deletion_requests WHERE principal_id=NEW.principal_id;
END;
CREATE TRIGGER participation_guard BEFORE INSERT ON referral_qualifications BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM referral_participation WHERE principal_id=NEW.invitee_id)
 THEN RAISE(ABORT,'Guest has already qualified') END;
END;
CREATE TRIGGER participation_record AFTER INSERT ON referral_qualifications BEGIN
 INSERT INTO referral_participation(principal_id) VALUES(NEW.invitee_id);
END;
DROP TRIGGER referral_qualification_award;
CREATE TRIGGER referral_qualification_award AFTER INSERT ON referral_qualifications BEGIN
 UPDATE referral_actions SET consumed_at=NEW.qualified_at WHERE token_hash=NEW.action_hash;
 INSERT INTO reward_ledger(id,principal_id,delta,qualification_id,created_at)
 SELECT 'award:'||NEW.id,p.id,1,NEW.id,NEW.qualified_at FROM referral_invites i JOIN referral_principals p ON p.id=i.inviter_id
 WHERE i.id=NEW.invite_id AND (
 (SELECT count(*) FROM referral_qualifications q JOIN referral_invites owned ON owned.id=q.invite_id WHERE owned.inviter_id=p.id)+
 (SELECT count(*) FROM referral_retained_qualifications WHERE principal_id=p.id)
 )%p.referrals_per_credit=0;
END;
DROP TRIGGER referral_daily_cap;
CREATE TRIGGER referral_daily_cap BEFORE INSERT ON referral_qualifications BEGIN
 SELECT CASE WHEN (
 (SELECT count(*) FROM referral_qualifications q JOIN referral_invites i ON i.id=q.invite_id WHERE i.inviter_id=(SELECT inviter_id FROM referral_invites WHERE id=NEW.invite_id) AND q.qualified_at>=NEW.qualified_at-86400)+
 (SELECT count(*) FROM referral_retained_qualifications WHERE principal_id=(SELECT inviter_id FROM referral_invites WHERE id=NEW.invite_id) AND qualified_at>=NEW.qualified_at-86400)
 ) >= (SELECT p.daily_qualification_limit FROM referral_principals p JOIN referral_invites i ON i.inviter_id=p.id WHERE i.id=NEW.invite_id)
 THEN RAISE(ABORT,'Daily qualification limit reached') END;
END;
DROP TRIGGER referral_redemption_guard;
CREATE TRIGGER referral_redemption_guard BEFORE INSERT ON reward_ledger WHEN NEW.delta=-1 BEGIN
 SELECT CASE WHEN COALESCE((SELECT SUM(delta) FROM reward_ledger WHERE principal_id=NEW.principal_id),0)+COALESCE((SELECT SUM(amount) FROM referral_retained_credits WHERE principal_id=NEW.principal_id),0)<1
 THEN RAISE(ABORT,'Insufficient credit') END;
 SELECT CASE WHEN NOT EXISTS (
 SELECT 1 FROM premium_patterns p JOIN pattern_approvals a ON a.pattern_id=p.id AND a.version=p.version JOIN referral_principals u ON u.id=NEW.principal_id
 WHERE p.id=NEW.pattern_id AND p.version=NEW.pattern_version AND length(trim(p.reviewed_at))>=10 AND u.revoked=0
 ) THEN RAISE(ABORT,'Pattern not approved') END;
END;
