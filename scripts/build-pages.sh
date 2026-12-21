#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Wrangler vars configure Functions. Astro needs these values during the build.
export PUBLIC_SITE_URL=https://stainora.com
export PUBLIC_CONTACT_EMAIL=boosad.96.abhi@gmail.com
export PUBLIC_INDEXING_ENABLED=false
if [[ "${CF_PAGES_BRANCH:-}" == main ]]; then
  export PUBLIC_INDEXING_ENABLED=true
  export PUBLIC_ROUTE_B_STAGE=disabled
  if grep -qx 'ROUTE_B_MODE = "live"' wrangler.toml; then
    export PUBLIC_ROUTE_B_STAGE=live
  fi
fi

npm run build
npm run check:site
if [[ "$PUBLIC_INDEXING_ENABLED" == true ]]; then
  node scripts/deploy-stainora.mjs build-check
fi
