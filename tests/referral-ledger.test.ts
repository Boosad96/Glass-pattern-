import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { beforeEach, afterEach, expect, it } from 'vitest';
let db: DatabaseSync;
beforeEach(() => {
  db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON');
  for (const file of ['0001_initial.sql', '0002_quality_approval.sql', '0003_referral_ledger.sql'])
    db.exec(readFileSync('migrations/' + file, 'utf8'));
  db.exec(`INSERT INTO referral_principals VALUES('owner','recovery-owner',1,0),('friend','recovery-friend',11,0);
 INSERT INTO guest_sessions VALUES('session','friend',11,1000,0);
 INSERT INTO referral_invites VALUES('invite','owner',10,1000,0);
 INSERT INTO referral_actions VALUES('action','invite','friend','session','golden-bloom',11,100,NULL);
 INSERT INTO premium_patterns VALUES('private','{}',1,'2026-12-10');
 INSERT INTO pattern_approvals VALUES('private',1,'fixture','test only','2026-12-10');`);
});
afterEach(() => db.close());
const qualify = () =>
  db.exec("INSERT INTO referral_qualifications VALUES('q','invite','friend','action',12)");
const redeem = (id = 'r') =>
  db
    .prepare(
      "INSERT INTO reward_ledger(id,principal_id,delta,pattern_id,pattern_version,request_key,created_at) VALUES(?,'owner',-1,'private',1,?,13)",
    )
    .run(id, id);
const balance = () =>
  db
    .prepare("SELECT COALESCE(SUM(delta),0) AS n FROM reward_ledger WHERE principal_id='owner'")
    .get()!.n;
it('awards once and atomically redeems a permanent entitlement', () => {
  qualify();
  expect(balance()).toBe(1);
  expect(() => qualify()).toThrow();
  redeem();
  expect(balance()).toBe(0);
  expect(db.prepare('SELECT count(*) AS n FROM referral_entitlements').get()!.n).toBe(1);
  expect(() => redeem('other')).toThrow();
  expect(balance()).toBe(0);
});
it('rejects self referrals', () => {
  db.exec("UPDATE referral_invites SET inviter_id='friend'");
  expect(() => qualify()).toThrow();
  expect(balance()).toBe(0);
});
it('rejects expired, revoked and previously known participants', () => {
  db.exec('UPDATE referral_invites SET expires_at=12');
  expect(() => qualify()).toThrow();
  db.exec('UPDATE referral_invites SET expires_at=1000,revoked=1');
  expect(() => qualify()).toThrow();
  db.exec('UPDATE referral_invites SET revoked=0');
  db.exec("UPDATE referral_principals SET created_at=1 WHERE id='friend'");
  expect(() => qualify()).toThrow();
});
it('rolls back failed redemption without spending credit', () => {
  qualify();
  db.exec('DELETE FROM pattern_approvals');
  expect(() => redeem()).toThrow();
  expect(balance()).toBe(1);
  expect(db.prepare('SELECT count(*) AS n FROM referral_entitlements').get()!.n).toBe(0);
});
it('does not accept mismatched session or forged action', () => {
  db.exec("UPDATE guest_sessions SET principal_id='owner'");
  expect(() => qualify()).toThrow();
  expect(balance()).toBe(0);
});
it('is additive and idempotent', () => {
  db.exec(readFileSync('migrations/0003_referral_ledger.sql', 'utf8'));
  expect(db.prepare('SELECT count(*) AS n FROM orders').get()!.n).toBe(0);
});
