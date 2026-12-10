/** Reads owner-controlled geometry; never embeds or prints it in public source/logs. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { patterns } from '../src/data/patterns';
import { parseDefinition } from '../src/lib/definition';
const file = process.argv[2];
if (!file) throw Error('Supply an owner-controlled review package JSON path');
const data = JSON.parse(await readFile(file, 'utf8'));
const pattern = parseDefinition(data.pattern);
if (pattern.free || patterns.some((p) => p.id === pattern.id))
  throw Error('Previously free patterns cannot be imported as referral-gated products');
for (const key of ['reviewer', 'evidence', 'reviewedAt'])
  if (typeof data[key] !== 'string' || !data[key].trim())
    throw Error('Missing genuine review field: ' + key);
if (data.referralDistributionApproved !== true)
  throw Error('Explicit referral-distribution review is required');
if (!/^\d{4}-\d{2}-\d{2}$/.test(data.reviewedAt)) throw Error('Use an actual ISO review date');
const quote = (s: string) => "'" + s.replaceAll("'", "''") + "'";
const definition = JSON.stringify(pattern),
  id = quote(pattern.id),
  version = pattern.version;
// Apply as a D1 migration: its runner supplies the atomic transaction.
// A CHECK assertion aborts the migration on mismatched immutable geometry.
const sql = `CREATE TABLE stainora_private_import_assertion (ok INTEGER CHECK(ok=1));
INSERT INTO premium_patterns(id,definition,version,reviewed_at) VALUES(${id},${quote(definition)},${version},${quote(data.reviewedAt)})
ON CONFLICT(id) DO UPDATE SET definition=excluded.definition,version=excluded.version,reviewed_at=excluded.reviewed_at WHERE premium_patterns.version<excluded.version;
INSERT INTO stainora_private_import_assertion SELECT CASE WHEN EXISTS(SELECT 1 FROM premium_patterns WHERE id=${id} AND version=${version} AND definition=${quote(definition)}) THEN 1 ELSE 0 END;
INSERT INTO pattern_approvals(pattern_id,version,reviewer,evidence,approved_at) VALUES(${id},${version},${quote(data.reviewer)},${quote(data.evidence)},${quote(data.reviewedAt)}) ON CONFLICT(pattern_id,version) DO NOTHING;
INSERT INTO referral_releases(pattern_id,version,definition,title,reviewer,evidence,active) VALUES(${id},${version},${quote(definition)},${quote(pattern.title)},${quote(data.reviewer)},${quote(data.evidence)},1);
DROP TABLE stainora_private_import_assertion;
`;
await mkdir('.private-imports', { recursive: true });
await writeFile(resolve('.private-imports', pattern.id + '-v' + version + '.sql'), sql, {
  mode: 0o600,
});
console.log(
  'Private import prepared under .private-imports. It was NOT applied. Review in an isolated local database before applying as a numbered Cloudflare D1 migration (never raw SQL execution). Never commit this directory.',
);
