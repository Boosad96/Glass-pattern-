import schema from '../../lib/import-schema.json';
import manifest from '../../lib/production-archives.json';
// Temporary write-once migration. A deployment contains only the public verification key.
const key =
  'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEVp78kczSazEuyHcPz+u6sRIPcsM6X4xL9hzYohPZXa5p+PSUP3t1FXsYBuSXOC41LdVvusTiVMPSg4aT1OAETQ==';
const decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const onRequest: PagesFunction<{ ROUTE_B_MODE: string; ROUTE_B_DB: D1Database }> = async ({
  request,
  env,
}) => {
  const reject = () => new Response(null, { status: 403 });
  const db = env.ROUTE_B_DB;
  const sig = request.headers.get('X-Import-Signature') || '';
  if (
    !db ||
    env.ROUTE_B_MODE !== 'disabled' ||
    new URL(request.url).origin !== 'https://stainora.com' ||
    request.method !== 'POST' ||
    !/^[-A-Za-z0-9+/=]{88}$/.test(sig) ||
    !(Number(request.headers.get('content-length')) <= 800000)
  )
    return reject();
  const raw = await request.arrayBuffer();
  const pub = await crypto.subtle.importKey(
    'spki',
    decode(key),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify'],
  );
  if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, decode(sig), raw)))
    return reject();
  const { sku, start, parts, expires } = JSON.parse(new TextDecoder().decode(raw));
  if (expires < Date.now() || !Object.hasOwn(manifest, sku)) return reject();
  const m = manifest[sku as keyof typeof manifest];
  if (start === 0)
    await db.batch([
      ...schema.map((q) => db.prepare(q)),
      db
        .prepare('INSERT OR IGNORE INTO rb_archives(sku,revision,bytes,parts) VALUES(?,?,?,?)')
        .bind(sku, m.revision, m.bytes, m.parts),
    ]);
  const meta = await db.prepare('SELECT * FROM rb_archives WHERE sku=?').bind(sku).first();
  if (
    meta?.revision !== m.revision ||
    meta.bytes !== m.bytes ||
    meta.parts !== m.parts ||
    start + parts.length > m.parts
  )
    return reject();
  await db.batch(
    parts.map((p: string, i: number) =>
      db
        .prepare('INSERT OR IGNORE INTO rb_parts(sku,seq,content) VALUES(?,?,?)')
        .bind(sku, start + i, p),
    ),
  );
  const { results } = await db
    .prepare('SELECT seq,content FROM rb_parts WHERE sku=? AND seq>=? AND seq<? ORDER BY seq')
    .bind(sku, start, start + parts.length)
    .all();
  if (
    results.length !== parts.length ||
    results.some((r, i) => r.seq !== start + i || r.content !== parts[i])
  )
    return reject();
  const n = await db.prepare('SELECT count(*) AS n FROM rb_parts WHERE sku=?').bind(sku).first('n');
  return Response.json(
    { sku, verified: results.length, n },
    { headers: { 'Cache-Control': 'no-store' } },
  );
};
