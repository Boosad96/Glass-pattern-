# Search strategy and launch
The site provides useful server-delivered pages for original stained glass patterns, a pattern color planner and practical printing guidance. The strategy is a usable free product plus original explanatory content, not traffic promises.

## Implementation
Descriptive page titles/H1s, original descriptions and previews, category navigation, related patterns, breadcrumbs, self-canonicals, consistent trailing slashes, image sitemap, robots.txt, OG metadata, WebSite/Organization, ImageObject, Article, WebApplication and BreadcrumbList schemas where applicable. No Product/Offer markup for unavailable premium products, no reviews or invented ratings. Public metadata catalog contains only free entries. Editor variants and operator sandbox are noindex and excluded from sitemap. Staging noindex remains readable to crawlers so they can see the directive; sitemap is empty until indexing is enabled.

## Publish deliberately
1. Configure the actual origin and public support/legal information. Inspect rendered HTML without JavaScript and test missing URLs return 404.
2. Verify ownership in Google Search Console and Bing Webmaster Tools (DNS verification preferred; optional metadata fields are central config). Submit the final canonical sitemap once.
3. Inspect representative home/category/detail/guide URLs and images. Monitor indexing/exclusions rather than assuming submission means inclusion.
4. Review genuine query impressions, clicks, CTR and referral sessions. No invented keyword volumes, rankings or conversion rates. Add content only where it answers a distinct useful question.
5. Create original Pinterest assets and share only with explicit owner approval on relevant accounts. No bulk unsolicited posting, traffic exchanges or artificial engagement.
6. Optional IndexNow should notify supported engines only after genuine changes; no Google Indexing API workaround. IndexNow is not configured here.

## Performance and monetization
Static pages carry no React runtime unless needed for an interactive island. Images have intrinsic dimensions; editor/PDF work loads separately. Premium and ads remain disabled. See TEST_REPORT.md for measured lab results; real-user Web Vitals require real traffic and consent-aware measurement, so are not claimed.
