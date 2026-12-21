import { ddl, samples } from '../../.preview-fixture/route-b.json';

type Sample = { revision: string; bytes: number; parts: string[] };
const initialized = new WeakSet<D1Database>();
// Only called after the exact preview host, test key and binding checks.
export async function initPreview(db: D1Database) {
  if (initialized.has(db)) return;
  const tables = await db
    .prepare(
      "SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('rb_orders','rb_limits','rb_downloads','rb_tokens','rb_archives','rb_parts')",
    )
    .first<{ n: number }>();
  if (tables?.n !== 6) await db.batch(ddl.map((query) => db.prepare(query)));
  initialized.add(db);
}

// The seed is built exclusively from watermarked public previews. No upload endpoint.
// The active version is keyed by ZIP digest, so a new bundle reaches existing buyers.
export async function ensureSample(db: D1Database, sku: string) {
  const sample: Sample = samples[sku as keyof typeof samples];
  if (!sample?.revision) throw Error('Unknown test edition');
  const current = await db
    .prepare('SELECT revision FROM rb_archives WHERE sku=?')
    .bind(sku)
    .first<{ revision: string }>();
  if (current?.revision === sample.revision) return;
  await db.batch([
    db.prepare('DELETE FROM rb_parts WHERE sku=?').bind(sku),
    db
      .prepare(
        `INSERT INTO rb_archives(sku,revision,bytes,parts) VALUES(?,?,?,?)
 ON CONFLICT(sku) DO UPDATE SET revision=excluded.revision,bytes=excluded.bytes,parts=excluded.parts`,
      )
      .bind(sku, sample.revision, sample.bytes, sample.parts.length),
    ...sample.parts.map((part, i) =>
      db.prepare('INSERT INTO rb_parts(sku,seq,content) VALUES(?,?,?)').bind(sku, i, part),
    ),
  ]);
}

export async function readArchive(db: D1Database, sku: string) {
  const { results } = await db
    .prepare(
      `SELECT a.revision,a.bytes,a.parts,p.seq,p.content
 FROM rb_archives a JOIN rb_parts p USING(sku) WHERE a.sku=? ORDER BY p.seq`,
    )
    .bind(sku)
    .all<{ revision: string; bytes: number; parts: number; seq: number; content: string }>();
  const meta = results[0];
  if (!meta || meta.parts !== results.length || meta.bytes > 8388608)
    throw Error('Incomplete archive');
  const body = new Uint8Array(meta.bytes);
  let offset = 0;
  for (const [i, row] of results.entries()) {
    if (row.seq !== i) throw Error('Missing archive segment');
    // Use native base64 decoding on Workers that support it.
    const native = (Uint8Array as unknown as { fromBase64?: (s: string) => Uint8Array }).fromBase64;
    if (native) {
      const bytes = native(row.content);
      body.set(bytes, offset);
      offset += bytes.length;
      continue;
    }
    const bytes = atob(row.content);
    if (offset + bytes.length > body.length) throw Error('Incorrect archive size');
    for (let j = 0; j < bytes.length; j++) body[offset++] = bytes.charCodeAt(j);
  }
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', body));
  const revision = Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('');
  if (offset !== meta.bytes || revision !== meta.revision)
    throw Error('Archive verification failed');
  return { revision, body };
}
