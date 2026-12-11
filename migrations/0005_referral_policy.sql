-- Existing guests retain their original one-referral rule. New guests receive a
-- validated policy snapshot on creation. Never retroactively change earned terms.
ALTER TABLE referral_principals ADD COLUMN referrals_per_credit INTEGER NOT NULL DEFAULT 1 CHECK(referrals_per_credit BETWEEN 1 AND 10);
ALTER TABLE referral_principals ADD COLUMN daily_invite_limit INTEGER NOT NULL DEFAULT 5 CHECK(daily_invite_limit BETWEEN 1 AND 50);
ALTER TABLE referral_principals ADD COLUMN daily_qualification_limit INTEGER NOT NULL DEFAULT 10 CHECK(daily_qualification_limit BETWEEN 1 AND 100);
CREATE TRIGGER referral_policy_immutable BEFORE UPDATE OF referrals_per_credit,daily_invite_limit,daily_qualification_limit ON referral_principals
BEGIN SELECT RAISE(ABORT,'Existing referral policy is immutable'); END;
CREATE INDEX referral_qualifications_time ON referral_qualifications(qualified_at,invite_id);
CREATE INDEX IF NOT EXISTS api_limits_expiry ON api_limits(expires_at);
DROP TRIGGER referral_qualification_award;
CREATE TRIGGER referral_qualification_award AFTER INSERT ON referral_qualifications BEGIN
 UPDATE referral_actions SET consumed_at=NEW.qualified_at WHERE token_hash=NEW.action_hash;
 INSERT INTO reward_ledger(id,principal_id,delta,qualification_id,created_at)
 SELECT 'award:'||NEW.id,p.id,1,NEW.id,NEW.qualified_at
 FROM referral_invites i JOIN referral_principals p ON p.id=i.inviter_id
 WHERE i.id=NEW.invite_id AND
 (SELECT count(*) FROM referral_qualifications q JOIN referral_invites owned ON owned.id=q.invite_id WHERE owned.inviter_id=p.id)%p.referrals_per_credit=0;
END;
DROP TRIGGER referral_daily_cap;
CREATE TRIGGER referral_daily_cap BEFORE INSERT ON referral_qualifications BEGIN
 SELECT CASE WHEN (
 SELECT count(*) FROM referral_qualifications q JOIN referral_invites i ON i.id=q.invite_id
 WHERE i.inviter_id=(SELECT inviter_id FROM referral_invites WHERE id=NEW.invite_id)
 AND q.qualified_at>=NEW.qualified_at-86400
 ) >= (SELECT p.daily_qualification_limit FROM referral_principals p JOIN referral_invites i ON i.inviter_id=p.id WHERE i.id=NEW.invite_id)
 THEN RAISE(ABORT,'Daily qualification limit reached') END;
END;
