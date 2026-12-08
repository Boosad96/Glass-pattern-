# Pattern validation and fabrication boundaries
## Data and algorithm
The library contains 24 original candidates: radial floral partitions, curated Voronoi mosaics and simple geometric grids. Layouts are normalized to a 100 × 100 bounding box, with coordinates quantized to 1e-6 design units. Polygon rings are explicitly closed when submitted to polygon-clipping. Boolean union/difference checks use a 0.001 square-design-unit area tolerance to accommodate floating-point arithmetic. Preview and export use identical points.

Each build checks finite coordinates, at least three vertices, duplicate vertices, nonzero area, self-crossings, pairwise aggregate overlap, union coverage of the boundary and geometry outside the boundary. A failed design prevents assets/build generation. Shared boundaries are assessed through union coverage and overlap; the system does not require equal vertex subdivision along collinear edges. No arbitrary SVG input, scripts, external resources or unsupported hole-bearing piece definitions are accepted by project import.

Bounding span under 8 mm and interior angles below 25 degrees generate cautions. These are heuristics, not a complete local-feature-width or fracture simulation. Concave pieces, narrow necks and multiple-line junctions need human review. The 250 mm minimum is a conservative screening recommendation, not a verified minimum fabrication size.

## Reports
`npm run validate` writes `artifacts/geometry-validation.json`; build writes per-pattern `/reports/SLUG.json`. Detail pages expose the reports and relevant warnings. Status is “Digitally validated”, always paired with “not physically tested.” There are no craft-ready claims.

## Print standard
The geometry bounding box maps to the chosen physical width. One inch = 25.4 mm; one PDF inch = 72 points. PDFs reserve 15 mm horizontal margins, 28 mm top workspace offset, plus labeling/calibration space; clip original coordinates into overlapping tiles without fit-to-page scaling. Numbering follows actual transformed piece centroids. Output has a 25.4 mm calibration square, labels, alignment marks and material reference. SVG has physical millimeter dimensions. PDF boundaries are 0.25 mm centerlines, not manufacturing allowances.

## Premium review gate
Before putting any definition into private paid storage: independent geometry review; printed measurement in two dimensions; physical fabrication review and recorded sample where appropriate; complete cut/assembly notes; corrected minimum dimensions; accurate photos if used; license/provenance review; versioned signoff. All existing geometry is free. No reviewed premium collection currently exists.
