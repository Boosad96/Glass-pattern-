## December 11 coastal/release continuation

See artifacts/coastal-review.json and scripts/review-coastal.ts for the three new compositions and explicit digital review limits. Thirty pattern files validate; originality accounting groups them into 20 composition families. Geometry fingerprints alone do not establish independent originality: source-template review now also groups minor variations. No existing download was removed.

## December 10 continuation update

Exact geometry fingerprints now normalize scale/translation, quarter turns, mirrors, ring direction/start, piece ordering and colors. The 27 published patterns have no duplicates under these transforms. This does not detect all near-duplicates or certify physical construction; the 12 repetitive studies remain unpublished.

## December 10 referral update (supersedes earlier counts)

27 published patterns remain free and digitally validated, none physically tested. 12 additional generated free studies pass polygon checks but failed the distinct-composition publication review and remain drafts. No new premium release approved. See COLLECTION_CATALOG_REPORT.md for exact counts and deduplication limits. Current geometric heuristics are not structural certification or cutting feasibility proof.

# Pattern validation and fabrication boundaries
## Data and algorithm
The library contains 27 original candidates: radial floral partitions, curated Voronoi mosaics and simple geometric grids. Layouts are normalized to a 100 × 100 bounding box, with coordinates quantized to 1e-6 design units. Polygon rings are explicitly closed when submitted to polygon-clipping. Boolean union/difference checks use a 0.001 square-design-unit area tolerance to accommodate floating-point arithmetic. Preview and export use identical points.

Each build checks finite coordinates, at least three vertices, duplicate vertices, nonzero area, self-crossings, pairwise aggregate overlap, union coverage of the boundary and geometry outside the boundary. A failed design prevents assets/build generation. Shared boundaries are assessed through union coverage and overlap; the system does not require equal vertex subdivision along collinear edges. No arbitrary SVG input, scripts, external resources or unsupported hole-bearing piece definitions are accepted by project import.

Bounding span under 8 mm and interior angles below 25 degrees generate cautions. These are heuristics, not a complete local-feature-width or fracture simulation. Concave pieces, narrow necks and multiple-line junctions need human review. The 250 mm minimum is a conservative screening recommendation, not a verified minimum fabrication size.

## Reports
`npm run validate` writes `artifacts/geometry-validation.json`; build writes per-pattern `/reports/SLUG.json`. Detail pages expose the reports and relevant warnings. Status is “Digitally validated”, always paired with “not physically tested.” There are no craft-ready claims.

## Print standard
The geometry bounding box maps to the chosen physical width. One inch = 25.4 mm; one PDF inch = 72 points. PDFs reserve 15 mm horizontal margins, 28 mm top workspace offset, plus labeling/calibration space; clip original coordinates into overlapping tiles without fit-to-page scaling. Numbering uses the area centroid when inside the piece, with an interior scanline fallback for concave geometry. Boolean tile intersections retain disconnected components. Output has a 25.4 mm calibration square, labels, alignment marks and material reference. SVG has physical millimeter dimensions. PDF boundaries are 0.25 mm centerlines, not manufacturing allowances.

## Premium review gate
Before putting any definition into private paid storage: independent geometry review; printed measurement in two dimensions; physical fabrication review and recorded sample where appropriate; complete cut/assembly notes; corrected minimum dimensions; accurate photos if used; license/provenance review; versioned signoff. All existing geometry is free. No reviewed premium collection currently exists.

## December 10 audit
All 27 patterns were rerun through the geometry checker. No errors; cautions are preserved. Regression tests cover concave labels and split tile intersections. PDF construction pages now include pattern notes and warnings recalculated at the chosen width. All physical-testing claims remain false. Premium listing, purchase and download require documented approval of the current version through migration 0002.

| Pattern | Digital result | Cautions | Physically tested |
|---|---|---:|---|
| golden-bloom | Pass | 0 | No |
| alpine-morning | Pass | 6 | No |
| painted-wings | Pass | 7 | No |
| fern-and-light | Pass | 0 | No |
| daisy-day | Pass | 0 | No |
| blue-hour | Pass | 6 | No |
| rose-window | Pass | 0 | No |
| little-wren | Pass | 0 | No |
| amber-leaf | Pass | 0 | No |
| monarch-study | Pass | 7 | No |
| winter-star | Pass | 0 | No |
| petal-pink | Pass | 0 | No |
| tidal-window | Pass | 0 | No |
| garden-orbit | Pass | 0 | No |
| sunflower-hour | Pass | 0 | No |
| swallow-sky | Pass | 0 | No |
| solstice | Pass | 0 | No |
| copper-wings | Pass | 0 | No |
| desert-ridge | Pass | 5 | No |
| clover-circle | Pass | 0 | No |
| festival-light | Pass | 0 | No |
| dove-at-dawn | Pass | 2 | No |
| prairie-grid | Pass | 0 | No |
| spring-wings | Pass | 0 | No |
| heart-of-light | Pass | 6 | No |
| winter-fir | Pass | 2 | No |
| deco-fanfare | Pass | 8 | No |

## Stainora update
Stainora rebrand, December 10: all 27 pattern geometries, piece IDs, dimensions and fabrication warnings are unchanged. Displayed provenance/publisher and PDF branding now use Stainora. Digital validation is still not physical testing.
