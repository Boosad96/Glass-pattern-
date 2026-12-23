import type { APIRoute } from 'astro';
import { patterns } from '../data/patterns';
import { absolute } from '../config/site';
export const GET: APIRoute = () =>
  new Response(
    `# Stainora

Design. Color. Create.

Original stained glass patterns and a browser-based color planner. The ${patterns.length} pattern files in the free library are digitally validated, not physically tested. Geometry checks do not establish fabrication safety. No account is required for free downloads; PDF, SVG and PNG generation runs locally.

- [Premium patterns](${absolute('/premium/')}) — Exclusive AI-assisted glass panels, INR prices and manual email delivery terms.
- [Pattern library](${absolute('/patterns/')})
- [Printing and construction guides](${absolute('/guides/')})
- [Exclusive previews and access conditions](${absolute('/pricing/')})
- [License](${absolute('/license/')})
- [About the publisher](${absolute('/about/')})
- MCP server (read-only, no auth): https://stainora.com/mcp — search_patterns, get_pattern_details, plan_print_tiles, convert_measurements, estimate_materials, suggest_palette.

Public pages contain the authoritative specifications and cautions. This optional file is a navigation aid, not a promise of crawler support or citations. Private APIs and premium definitions are not public sources.
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
