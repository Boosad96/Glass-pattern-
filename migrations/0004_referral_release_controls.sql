-- Private, versioned snapshots. Owner imports only reviewed distributions.
CREATE TABLE IF NOT EXISTS referral_releases (
 pattern_id TEXT NOT NULL REFERENCES premium_patterns(id),
 version INTEGER NOT NULL,
 definition TEXT NOT NULL,
 title TEXT NOT NULL,
 reviewer TEXT NOT NULL CHECK(length(trim(reviewer))>0),
 evidence TEXT NOT NULL CHECK(length(trim(evidence))>0),
 active INTEGER NOT NULL DEFAULT 0 CHECK(active IN(0,1)),
 PRIMARY KEY(pattern_id,version)
);
CREATE TRIGGER IF NOT EXISTS referral_release_immutable BEFORE UPDATE OF definition,pattern_id,version ON referral_releases
BEGIN SELECT RAISE(ABORT,'Create a new release version'); END;
CREATE TRIGGER IF NOT EXISTS referral_release_guard BEFORE INSERT ON reward_ledger WHEN NEW.delta=-1 BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM referral_releases WHERE pattern_id=NEW.pattern_id AND version=NEW.pattern_version AND active=1)
 THEN RAISE(ABORT,'Referral distribution not approved') END;
END;
CREATE TRIGGER IF NOT EXISTS referral_daily_cap BEFORE INSERT ON referral_qualifications BEGIN
 SELECT CASE WHEN (SELECT count(*) FROM reward_ledger WHERE principal_id=(SELECT inviter_id FROM referral_invites WHERE id=NEW.invite_id) AND delta=1 AND created_at>=NEW.qualified_at-86400)>=10
 THEN RAISE(ABORT,'Daily qualification limit reached') END;
END;
