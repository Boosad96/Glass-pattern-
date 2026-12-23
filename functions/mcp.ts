// Stainora MCP server (streamable HTTP, read-only, no auth).
// Restored 23 Dec 2026: this file + functions/lib/pattern-catalog.json were
// lost from the repo, so redeploys dropped /mcp (404) while the OpenAI plugin
// and MCP Registry entry still pointed here. Keep both files in git.
import catalog from './lib/pattern-catalog.json';

type Pattern = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  pieceCount: number;
  widthMM: number;
  heightMM: number;
  validation: string;
  physicallyTested: boolean;
  url: string;
  preview: string;
};
const patterns = catalog as Pattern[];
const NOTE =
  'Patterns are digitally validated, not physically test-cut. Geometry checks do not establish fabrication safety; use your own judgement and safety practice.';
const papers: Record<string, [number, number]> = {
  A4: [210, 297],
  Letter: [215.9, 279.4],
  A3: [297, 420],
};
const palettes: Record<string, string[]> = {
  meadow: ['#e3b64b', '#f3dc91', '#85986b', '#426b58', '#eee7cc', '#d78340'],
  coastal: ['#347d86', '#78afb0', '#c6d8c5', '#eee7cc', '#315d70', '#d6ad68'],
  rose: ['#c27373', '#e7b4a2', '#e8d9bd', '#70856c', '#435c52', '#bb864e'],
  autumn: ['#be603a', '#db9342', '#f0ce6d', '#667345', '#ded5ae', '#8a4535'],
  winter: ['#315d70', '#78afb0', '#eef3f0', '#c6d8c5', '#8a4535', '#d6ad68'],
  sunset: ['#d78340', '#e3b64b', '#c27373', '#7a4a63', '#315d70', '#eee7cc'],
};
const num = (v: unknown, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

function tilePlan(width: number, height: number, paper: string, overlap = 10, landscape = false) {
  if (!(paper in papers)) throw new Error(`paper must be one of ${Object.keys(papers).join(', ')}`);
  if (width < 1 || height < 1 || width > 1200 || height > 1200)
    throw new Error('widthMM and heightMM must be between 1 and 1200');
  if (overlap < 0 || overlap > 20) throw new Error('overlapMM must be between 0 and 20');
  const [a, b] = papers[paper];
  const pageWidth = landscape ? b : a;
  const pageHeight = landscape ? a : b;
  const usableWidth = pageWidth - 30;
  const usableHeight = pageHeight - 65;
  const columns = Math.max(1, Math.ceil((width - overlap) / (usableWidth - overlap)));
  const rows = Math.max(1, Math.ceil((height - overlap) / (usableHeight - overlap)));
  return {
    paper,
    landscape,
    overlapMM: overlap,
    pageWidthMM: pageWidth,
    pageHeightMM: pageHeight,
    usableWidthMM: usableWidth,
    usableHeightMM: usableHeight,
    columns,
    rows,
    sheetCount: columns * rows,
    tiles: Array.from({ length: columns * rows }, (_, i) => ({
      col: i % columns,
      row: Math.floor(i / columns),
      xMM: round((i % columns) * (usableWidth - overlap), 1),
      yMM: round(Math.floor(i / columns) * (usableHeight - overlap), 1),
    })),
    printNote: 'Print at 100% / actual size, trim to the overlap guides and tape tiles together.',
  };
}

const tools = [
  {
    name: 'search_patterns',
    description:
      'Search the 54 free Stainora stained glass patterns by keyword, category, difficulty or maximum piece count. Returns titles, piece counts, sizes and pattern page URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword matched against title, description and category, e.g. "butterfly".' },
        category: { type: 'string', description: 'e.g. flowers, birds, christmas, geometric, botanical, coastal.' },
        difficulty: { type: 'string', enum: ['Beginner', 'Intermediate'] },
        maxPieces: { type: 'number', description: 'Only patterns with at most this many pieces.' },
        limit: { type: 'number', description: 'Max results (default 10, max 54).' },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_pattern_details',
    description: 'Get full details for one Stainora pattern by its id (from search_patterns), including size, piece count and download page.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', description: 'Pattern id, e.g. "golden-bloom".' } },
      required: ['id'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'plan_print_tiles',
    description:
      'Plan how many A4, Letter or A3 sheets an actual-size stained glass pattern print needs, using the same tile formula as stainora.com.',
    inputSchema: {
      type: 'object',
      properties: {
        widthMM: { type: 'number' },
        heightMM: { type: 'number' },
        paper: { type: 'string', enum: ['A4', 'Letter', 'A3'], description: 'Default A4.' },
        overlapMM: { type: 'number', description: 'Tile overlap in mm, 0-20 (default 10).' },
        landscape: { type: 'boolean' },
      },
      required: ['widthMM', 'heightMM'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'convert_measurements',
    description: 'Convert a stained glass pattern size between mm, cm and inches, and optionally scale it by a factor.',
    inputSchema: {
      type: 'object',
      properties: {
        widthMM: { type: 'number' },
        heightMM: { type: 'number' },
        scaleFactor: { type: 'number', description: 'Optional, e.g. 1.5 for 150%.' },
      },
      required: ['widthMM', 'heightMM'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'estimate_materials',
    description:
      'Rough glass area and copper foil estimate for a panel from its size and piece count. Planning estimate only, not a cutting list.',
    inputSchema: {
      type: 'object',
      properties: {
        widthMM: { type: 'number' },
        heightMM: { type: 'number' },
        pieceCount: { type: 'number' },
        wastePercent: { type: 'number', description: 'Extra glass for cutting waste (default 20).' },
      },
      required: ['widthMM', 'heightMM', 'pieceCount'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'suggest_palette',
    description: 'Suggest a six-colour stained glass palette by mood: meadow, coastal, rose, autumn, winter or sunset.',
    inputSchema: {
      type: 'object',
      properties: { mood: { type: 'string', enum: Object.keys(palettes) } },
      required: ['mood'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case 'search_patterns': {
      const q = String(args.query ?? '').toLowerCase();
      const cat = String(args.category ?? '').toLowerCase();
      const diff = String(args.difficulty ?? '').toLowerCase();
      const maxPieces = num(args.maxPieces, Infinity);
      const limit = Math.min(54, Math.max(1, num(args.limit, 10)));
      const hits = patterns.filter(
        (p) =>
          (!q || `${p.title} ${p.description} ${p.category} ${p.id}`.toLowerCase().includes(q)) &&
          (!cat || p.category.toLowerCase() === cat) &&
          (!diff || p.difficulty.toLowerCase() === diff) &&
          p.pieceCount <= maxPieces,
      );
      return {
        totalMatches: hits.length,
        patterns: hits.slice(0, limit).map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          difficulty: p.difficulty,
          pieceCount: p.pieceCount,
          widthMM: p.widthMM,
          heightMM: p.heightMM,
          url: p.url,
        })),
        note: NOTE,
      };
    }
    case 'get_pattern_details': {
      const p = patterns.find((x) => x.id === String(args.id ?? ''));
      if (!p) throw new Error(`No pattern with id "${String(args.id ?? '')}". Use search_patterns first.`);
      return { ...p, freeDownloadPage: p.url, note: NOTE };
    }
    case 'plan_print_tiles':
      return tilePlan(
        num(args.widthMM, 0),
        num(args.heightMM, 0),
        String(args.paper ?? 'A4'),
        num(args.overlapMM, 10),
        Boolean(args.landscape),
      );
    case 'convert_measurements': {
      const w = num(args.widthMM, 0);
      const h = num(args.heightMM, 0);
      const s = num(args.scaleFactor, 1);
      if (w <= 0 || h <= 0 || s <= 0) throw new Error('widthMM, heightMM and scaleFactor must be positive');
      const conv = (mm: number) => ({ mm: round(mm, 1), cm: round(mm / 10, 2), inches: round(mm / 25.4, 2) });
      return { original: { width: conv(w), height: conv(h) }, scaleFactor: s, scaled: { width: conv(w * s), height: conv(h * s) } };
    }
    case 'estimate_materials': {
      const w = num(args.widthMM, 0);
      const h = num(args.heightMM, 0);
      const pieces = num(args.pieceCount, 0);
      const waste = num(args.wastePercent, 20);
      if (w <= 0 || h <= 0 || pieces < 1) throw new Error('widthMM, heightMM and pieceCount must be positive');
      const areaM2 = (w * h) / 1e6;
      // Heuristic only: average piece perimeter from piece area, shared edges halved.
      const foilM = (Math.sqrt(areaM2 / pieces) * 4 * pieces) / 2 + (2 * (w + h)) / 1000;
      return {
        panelAreaM2: round(areaM2, 3),
        panelAreaSqFt: round(areaM2 * 10.7639, 2),
        glassToBuyM2WithWaste: round(areaM2 * (1 + waste / 100), 3),
        glassToBuySqFtWithWaste: round(areaM2 * (1 + waste / 100) * 10.7639, 2),
        wastePercent: waste,
        estimatedCopperFoilMetres: round(foilM, 1),
        note: `Rough planning estimate from size and piece count only — actual foil depends on the real seam lengths. ${NOTE}`,
      };
    }
    case 'suggest_palette': {
      const mood = String(args.mood ?? '').toLowerCase();
      if (!(mood in palettes)) throw new Error(`mood must be one of ${Object.keys(palettes).join(', ')}`);
      return { mood, colours: palettes[mood], tip: 'Use the palest colour for background glass and the strongest for the focal pieces; check colours against daylight before cutting.' };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
  'Cache-Control': 'no-store',
};
const rpc = (id: unknown, result: unknown) =>
  new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, result }), { headers });
const rpcError = (id: unknown, code: number, message: string) =>
  new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }), { headers });

export const onRequest: PagesFunction = async ({ request }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method === 'GET')
    return new Response(
      JSON.stringify({
        name: 'stainora-patterns',
        version: '1.0.0',
        description: 'Search stained glass patterns, plan print tiles, estimate glass and copper foil. Read-only, no auth.',
        transport: 'streamable-http',
        tools: tools.map((t) => t.name),
        website: 'https://stainora.com/patterns/',
      }),
      { headers },
    );
  if (request.method !== 'POST') return rpcError(null, -32600, 'Method not allowed');
  let body: { id?: unknown; method?: string; params?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return rpcError(null, -32700, 'Parse error');
  }
  const { id, method, params = {} } = body;
  if (method?.startsWith('notifications/')) return new Response(null, { status: 202, headers });
  switch (method) {
    case 'initialize':
      return rpc(id, {
        protocolVersion: String(params.protocolVersion ?? '2025-03-26'),
        capabilities: { tools: {} },
        serverInfo: { name: 'stainora-patterns', version: '1.0.0' },
        instructions:
          'Search 54 free stained glass patterns on stainora.com, get pattern details, plan actual-size print tiles, convert measurements, estimate glass/foil and suggest palettes. Patterns are digitally validated, not physically test-cut.',
      });
    case 'ping':
      return rpc(id, {});
    case 'tools/list':
      return rpc(id, { tools });
    case 'tools/call': {
      try {
        const result = callTool(String(params.name ?? ''), (params.arguments as Record<string, unknown>) ?? {});
        return rpc(id, {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          structuredContent: result,
          isError: false,
        });
      } catch (e) {
        return rpc(id, {
          content: [{ type: 'text', text: e instanceof Error ? e.message : 'Tool error' }],
          isError: true,
        });
      }
    }
    default:
      return rpcError(id, -32601, `Method not found: ${String(method)}`);
  }
};
