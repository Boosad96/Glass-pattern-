#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Replacing the sentinel is the final, owner-approved preview setup step.
if [[ "${CF_PAGES_BRANCH:-}" == route-b-auto-download-v1 ]]; then
  if ! grep -Eq '^database_id = "[[:xdigit:]]{8}(-[[:xdigit:]]{4}){3}-[[:xdigit:]]{12}"$' wrangler.toml ||
     grep -Fq '00000000-0000-0000-0000-000000000000' wrangler.toml; then
    echo "Route B preview blocked until the approved test D1 UUID is configured." >&2
    exit 1
  fi
fi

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
