#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Keep this test checkout out of all other Pages deployments.
if [[ -n "${CF_PAGES_BRANCH:-}" && "$CF_PAGES_BRANCH" != route-b-auto-download-v1 ]]; then
  echo "Route B is preview-only." >&2
  exit 1
fi

# Wrangler vars configure Functions. Astro needs these values during the build.
export PUBLIC_SITE_URL=https://stainora.com
export PUBLIC_CONTACT_EMAIL=boosad.96.abhi@gmail.com
export PUBLIC_INDEXING_ENABLED=false
npm run build
npm run check:site
