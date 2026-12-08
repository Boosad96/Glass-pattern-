# AI search readiness
Official references checked December 8, 2026:
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.openai.com/api/docs/bots

Google describes ordinary search eligibility and helpful content as relevant to AI search features; there is no special required AI markup or guaranteed inclusion. OpenAI documents OAI-SearchBot and GPTBot as independent controls. This site allows general/search crawlers, including OAI-SearchBot and Bingbot, while disallowing GPTBot and Google-Extended training use. These preferences do not guarantee crawler behavior or erase content already accessed.

Useful visible content includes original geometry provenance, piece counts, physical sizes, difficulty, validation methods/limits, licensing and answer-first printing guidance. Public HTML and JSON metadata remain accessible without client JavaScript. Canonical URLs are stable and all factual dates refer to actual authoring/revision. There are no hidden AI instructions, cloaking or fabricated citations. An llms.txt file is intentionally omitted; it is not an established ranking requirement.

Keep private APIs protected regardless of crawler identity. Configure Cloudflare WAF/bot settings so ordinary legitimate search traffic can access public pages; verify crawler identity through official network guidance where appropriate, not user-agent alone. Do not weaken webhook/payment authentication for bots. Actual indexing, AI citation and referrals have not been observed in this local build.
