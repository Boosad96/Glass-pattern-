#!/usr/bin/env bash
set -euo pipefail
# This review branch must never auto-publish a Pages preview.
if [[ "${CF_PAGES_BRANCH:-}" == route-b-auto-download-v1 ]]; then
  echo "Route B is under review. Automatic deployment is blocked." >&2
  exit 1
fi
cd "$(dirname "$0")/.."

# Wrangler vars configure Functions. Astro needs these values during the build.
export PUBLIC_SITE_URL=https://stainora.com
export PUBLIC_CONTACT_EMAIL=boosad.96.abhi@gmail.com
export PUBLIC_INDEXING_ENABLED=false
if [[ "${CF_PAGES_BRANCH:-}" == main ]]; then
  export PUBLIC_INDEXING_ENABLED=true
fi

npm run build
npm run check:site
if [[ "$PUBLIC_INDEXING_ENABLED" == true ]]; then
  node scripts/deploy-stainora.mjs build-check
fi
