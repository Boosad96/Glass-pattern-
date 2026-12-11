Legacy variation detail pages also remain accessible with self-canonicals, but are noindex and excluded from the sitemap. Representative compositions remain indexable; existing free downloads and URLs are preserved.

## December 11 coastal and release audit — current status

Added three hand-authored, digitally/visually reviewed free panels: Harbor lantern (17 pieces), Quiet sail (13) and Sunlit inlet (12), each at a 300 mm screening size. The sail division producing a 21.4° tip was removed. All three now pass geometry checks without heuristic warnings; framing, long seams and the narrow mast still require maker review. Real browser PDF exports pass. No physical testing or professional craft certification is claimed.

Current SOURCE BUILD catalog: 30 free pattern files, conservatively grouped into 20 independent composition families, and eight collections with at least three independent compositions. Source review identified seven legacy variation families; ten minor variants no longer count as additional originals toward the target. All existing free files/URLs remain available. Thin variant-only category pages remain navigable but noindex. The 330/110 target still requires 310 independent compositions and 102 qualifying collections. The 110 theme plans and 12 held geometric drafts remain unpublished. These counts describe source/build inclusion, not a deployed update.

Added safe static premium-preview infrastructure (strict metadata schema, PNG-only artwork, specifications/license/access conditions, sitemap support). The real preview manifest is empty. The private import tool now requires explicit publicPreviewApproved and referralDistributionApproved attestations, prepares separate public metadata/PNG plus private SQL, and was rehearsed in fresh local D1 using a clearly synthetic fixture. No real private product or owner approval was invented. Recovery now ties session issuance to its own atomic secret replacement; real local D1 admits exactly one winner for concurrent identical replacement requests. Migration 0006 adds aggregate visibility to existing short-lived rate counters with no additional per-request writes.

Read-only live checks observed stainora.com HTTPS 200, the intended title/canonical, public robots/sitemap, and www 301 preserving path/query. Googlebot/Bingbot/OAI-SearchBot user-agent probes returned 200; generic Python returned 403. These are not verified crawler-origin/WAF-console checks. Removed an invalid absolute-host rule from the source _redirects file (it was rejected by Wrangler); no live DNS/Cloudflare settings changed. This branch has not been merged or deployed.

## December 10 continuation update

Quarter-turn, reflection and normalized-resizing deduplication now passes for all 27 published designs. Near-duplicate visual judgement remains an independent release gate; draft counts are unchanged. Discovery now supports real difficulty/piece-count filters, sorting and client pagination while preserving static crawlable links.

# Collection quality report

See `artifacts/collection-catalog.json` for machine counts. 27 published original free patterns pass geometry validation; 10 distinct collection memberships each have at least three existing patterns. Designs can appear in multiple collections, but count once overall. No referral-only products are published. No physical testing is claimed.

`catalog/collection-plan.json` has 110 DRAFT themes with unverified demand, not live pages. `node --import tsx scripts/generate-candidates.ts` creates 12 deterministic free geometric studies and a contact sheet under ignored `.private-candidates/`. All validate mathematically; visual review found too much compositional similarity. Zero new approvals or releases. The generator is not a private premium library: its geometry can be reconstructed from public source.

Remaining: 303 unique quality designs and 100 meaningful collections; intentional botanical/animal/landscape compositions, representative craft review and release records. Exact ring/topology deduplication ignores colors, piece order and ring direction/start, but does not establish visual originality or detect every rotated/scaled/near-duplicate design. Do not promote generated counts to released counts. Draft keyword volumes are unknown; no fabricated search statistics.
