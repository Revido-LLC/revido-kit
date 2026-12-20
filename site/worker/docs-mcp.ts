import type { FetchBinding } from './router';

export const MCP_ENDPOINT_PATH = '/mcp';
export const MCP_SERVER_CARD_PATH = '/.well-known/mcp/server-card.json';

const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'] as const;
const DEFAULT_PROTOCOL_VERSION = '2025-03-26';
const SERVER_NAME = 'revido-kit-docs';
const SERVER_TITLE = 'Revido Kit Documentation';
const SERVER_VERSION = '1.0.0';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COMPONENT_LINE_PATTERN =
  /^- \[([^\]]+)\]\(https:\/\/kit\.revido\.co\/components\/([a-z0-9-]+)\.md\)(?:\s+\[beta\])?:\s*(.*)$/;

const SERVER_INSTRUCTIONS = [
  'Read-only documentation server for @revido/kit, Revido\'s open-source React Aria and Tailwind v4 design system.',
  'Use list_kit_components or search_kit_docs to discover components, then call get_kit_component with a slug to read its full Markdown API reference, props, tokens, and examples.',
  'Use get_kit_llms_txt for setup instructions, font loading, localization guidance, and styling rules.',
].join(' ');

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Max-Age': '86400',
};

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export interface KitComponentEntry {
  slug: string;
  name: string;
  category: string;
  beta: boolean;
  summary: string;
  url: string;
  docsUrl: string;
}

interface JsonRpcRequest {
  jsonrpc?: unknown;
  id?: string | number | null;
  method?: unknown;
  params?: Record<string, unknown>;
}

interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

export const MCP_TOOLS = [
  {
    name: 'list_kit_components',
    title: 'List Revido Kit components',
    description:
      'List all public @revido/kit components with their slug, name, category, beta status, and concise summary. Optionally filter by category or keyword query.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Optional category name filter (case-insensitive substring), e.g. Actions, Forms, Overlays.',
        },
        query: {
          type: 'string',
          description: 'Optional keyword filter matching component name, slug, or summary.',
        },
      },
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        categories: { type: 'array', items: { type: 'string' } },
        components: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              slug: { type: 'string' },
              name: { type: 'string' },
              category: { type: 'string' },
              beta: { type: 'boolean' },
              summary: { type: 'string' },
              url: { type: 'string' },
              docsUrl: { type: 'string' },
            },
            required: ['slug', 'name', 'category', 'beta', 'summary', 'url', 'docsUrl'],
          },
        },
      },
      required: ['total', 'categories', 'components'],
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'search_kit_docs',
    title: 'Search Revido Kit documentation',
    description:
      'Search @revido/kit components and summaries by keyword to find the right component slug before calling get_kit_component.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (e.g. "data table", "date range", "phone input", "toast").',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of matches to return (1 to 50, default 10).',
          minimum: 1,
          maximum: 50,
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        total: { type: 'number' },
        matches: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              slug: { type: 'string' },
              name: { type: 'string' },
              category: { type: 'string' },
              beta: { type: 'boolean' },
              summary: { type: 'string' },
              score: { type: 'number' },
              docsUrl: { type: 'string' },
            },
            required: ['slug', 'name', 'category', 'beta', 'summary', 'score', 'docsUrl'],
          },
        },
      },
      required: ['query', 'total', 'matches'],
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_kit_component',
    title: 'Get Revido Kit component docs',
    description:
      'Fetch the full Markdown documentation for a single @revido/kit component by slug (props, examples, tokens, accessibility notes).',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description: 'Kebab-case component slug, e.g. "button", "dialog", "combo-box", "data-table".',
        },
      },
      required: ['slug'],
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string' },
        url: { type: 'string' },
        docsUrl: { type: 'string' },
        markdown: { type: 'string' },
      },
      required: ['slug', 'url', 'docsUrl', 'markdown'],
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_kit_llms_txt',
    title: 'Get Revido Kit llms.txt index',
    description:
      'Return the full @revido/kit llms.txt guide including installation rules, font loading, localization guidance, and the complete component catalog.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    outputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string' },
        markdown: { type: 'string' },
      },
      required: ['url', 'markdown'],
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
] as const;

export function parseLlmsComponents(llmsText: string): KitComponentEntry[] {
  const entries: KitComponentEntry[] = [];
  const lines = llmsText.split(/\r?\n/);
  let category = 'General';
  let current: KitComponentEntry | null = null;

  for (const line of lines) {
    if (line.startsWith('### ')) {
      current = null;
      category = line.slice(4).trim();
      continue;
    }
    if (line.startsWith('## ')) {
      current = null;
      if (line.slice(3).trim() !== 'Components') {
        category = line.slice(3).trim();
      }
      continue;
    }
    const match = COMPONENT_LINE_PATTERN.exec(line);
    if (match) {
      const [, name = '', slug = '', summary = ''] = match;
      const beta = line.includes(') [beta]:');
      current = {
        slug,
        name,
        category,
        beta,
        summary: summary.trim(),
        url: `https://kit.revido.co/components/${slug}.md`,
        docsUrl: `https://kit.revido.co/components/${slug}`,
      };
      entries.push(current);
      continue;
    }
    if (current && line.trim() !== '' && !line.startsWith('- ') && !line.startsWith('#')) {
      current.summary = `${current.summary} ${line.trim()}`.trim();
    } else if (line.trim() === '') {
      current = null;
    }
  }

  return entries;
}

function scoreComponent(entry: KitComponentEntry, query: string): number {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return 0;
  const slug = entry.slug.toLowerCase();
  const name = entry.name.toLowerCase();
  const category = entry.category.toLowerCase();
  const summary = entry.summary.toLowerCase();
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  let score = 0;
  if (slug === normalizedQuery || name === normalizedQuery) score += 100;
  else if (slug.startsWith(normalizedQuery) || name.startsWith(normalizedQuery)) score += 40;
  else if (slug.includes(normalizedQuery) || name.includes(normalizedQuery)) score += 25;
  if (category.includes(normalizedQuery)) score += 12;
  if (summary.includes(normalizedQuery)) score += 10;

  for (const term of terms) {
    if (slug.includes(term)) score += 10;
    if (name.includes(term)) score += 10;
    if (category.includes(term)) score += 4;
    if (summary.includes(term)) score += 3;
  }

  return score;
}

async function fetchAssetText(assets: FetchBinding, path: string, origin: string): Promise<string | null> {
  const response = await assets.fetch(new Request(`${origin}${path}`, { method: 'GET' }));
  if (!response.ok) return null;
  return response.text();
}

function jsonResponse(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function rpcOk(id: string | number | null, result: unknown): JsonRpcResponse {
  return { jsonrpc: '2.0', id, result };
}

function rpcError(id: string | number | null, code: number, message: string, data?: unknown): JsonRpcResponse {
  return { jsonrpc: '2.0', id, error: data === undefined ? { code, message } : { code, message, data } };
}

function toolResult(structuredContent: Record<string, unknown>, text: string) {
  return {
    content: [{ type: 'text', text }],
    structuredContent,
  };
}

function toolError(message: string) {
  return {
    isError: true,
    content: [{ type: 'text', text: message }],
  };
}

export function buildServerCard(origin: string) {
  const endpoint = `${origin}${MCP_ENDPOINT_PATH}`;
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/2025-07-09/server.schema.json',
    name: 'co.revido.kit/docs',
    title: SERVER_TITLE,
    description:
      'Public read-only MCP server exposing documentation, component guides, and llms.txt for @revido/kit (open-source React Aria + Tailwind v4 design system by Revido).',
    version: SERVER_VERSION,
    repository: {
      url: 'https://github.com/Revido-LLC/revido-kit',
      source: 'github',
    },
    websiteUrl: 'https://kit.revido.co',
    serverUrl: endpoint,
    transport: {
      type: 'streamable-http',
      url: endpoint,
    },
    remotes: [
      {
        type: 'streamable-http',
        url: endpoint,
      },
    ],
    authentication: {
      required: false,
      type: 'none',
    },
    capabilities: {
      tools: { listChanged: false },
      resources: { listChanged: false },
    },
    tools: MCP_TOOLS.map(tool => ({
      name: tool.name,
      description: tool.description,
      annotations: tool.annotations,
    })),
  };
}

async function handleToolCall(
  name: string,
  args: Record<string, unknown>,
  assets: FetchBinding,
  origin: string,
) {
  if (name === 'get_kit_llms_txt') {
    const markdown = await fetchAssetText(assets, '/llms.txt', origin);
    if (!markdown) return toolError('llms.txt is currently unavailable.');
    return toolResult({ url: 'https://kit.revido.co/llms.txt', markdown }, markdown);
  }

  if (name === 'get_kit_component') {
    const rawSlug = typeof args.slug === 'string' ? args.slug.trim().toLowerCase() : '';
    if (!rawSlug || !SLUG_PATTERN.test(rawSlug)) {
      return toolError('Invalid component slug. Use kebab-case (for example: "button" or "data-table").');
    }
    const markdown = await fetchAssetText(assets, `/components/${rawSlug}.md`, origin);
    if (!markdown) {
      return toolError(`Component "${rawSlug}" was not found. Call list_kit_components or search_kit_docs to find valid slugs.`);
    }
    const url = `https://kit.revido.co/components/${rawSlug}.md`;
    const docsUrl = `https://kit.revido.co/components/${rawSlug}`;
    return toolResult({ slug: rawSlug, url, docsUrl, markdown }, markdown);
  }

  if (name === 'list_kit_components') {
    const llms = await fetchAssetText(assets, '/llms.txt', origin);
    if (!llms) return toolError('Component catalog is currently unavailable.');
    const all = parseLlmsComponents(llms);
    const categoryFilter = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
    const queryFilter = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
    const filtered = all.filter(entry => {
      if (categoryFilter && !entry.category.toLowerCase().includes(categoryFilter)) return false;
      if (queryFilter) {
        const haystack = `${entry.slug} ${entry.name} ${entry.category} ${entry.summary}`.toLowerCase();
        return haystack.includes(queryFilter);
      }
      return true;
    });
    const categories = Array.from(new Set(filtered.map(entry => entry.category)));
    const lines = filtered.map(entry => `- ${entry.slug} (${entry.category}${entry.beta ? ', beta' : ''}): ${entry.summary}`);
    return toolResult(
      { total: filtered.length, categories, components: filtered },
      lines.length > 0 ? lines.join('\n') : 'No components matched your filter.',
    );
  }

  if (name === 'search_kit_docs') {
    const query = typeof args.query === 'string' ? args.query.trim() : '';
    if (!query) return toolError('Parameter "query" is required.');
    const rawLimit = typeof args.limit === 'number' && Number.isFinite(args.limit) ? Math.trunc(args.limit) : 10;
    const limit = Math.max(1, Math.min(50, rawLimit));
    const llms = await fetchAssetText(assets, '/llms.txt', origin);
    if (!llms) return toolError('Documentation index is currently unavailable.');
    const matches = parseLlmsComponents(llms)
      .map(entry => ({ entry, score: scoreComponent(entry, query) }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.slug.localeCompare(b.entry.slug))
      .slice(0, limit)
      .map(({ entry, score }) => ({
        slug: entry.slug,
        name: entry.name,
        category: entry.category,
        beta: entry.beta,
        summary: entry.summary,
        score,
        docsUrl: entry.docsUrl,
      }));
    const text =
      matches.length > 0
        ? matches.map(m => `- ${m.slug} [${m.category}] (score ${m.score}): ${m.summary}\n  Docs: ${m.docsUrl}`).join('\n')
        : `No @revido/kit components matched "${query}".`;
    return toolResult({ query, total: matches.length, matches }, text);
  }

  return null;
}

async function handleRpcMessage(
  message: unknown,
  assets: FetchBinding,
  origin: string,
): Promise<JsonRpcResponse | null> {
  if (!message || typeof message !== 'object' || Array.isArray(message)) {
    return rpcError(null, -32600, 'Invalid JSON-RPC request.');
  }
  const req = message as JsonRpcRequest;
  const hasId = Object.hasOwn(req, 'id') && req.id !== undefined;
  const id = (typeof req.id === 'string' || typeof req.id === 'number' || req.id === null) ? req.id : null;
  if (req.jsonrpc !== '2.0' || typeof req.method !== 'string') {
    return rpcError(id, -32600, 'Invalid JSON-RPC 2.0 request.');
  }

  const params = req.params && typeof req.params === 'object' && !Array.isArray(req.params) ? req.params : {};

  // Notifications have no id and require no response body.
  if (!hasId || req.method.startsWith('notifications/')) {
    return null;
  }

  switch (req.method) {
    case 'initialize': {
      const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
      const protocolVersion = (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
        ? requested
        : DEFAULT_PROTOCOL_VERSION;
      return rpcOk(id, {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { listChanged: false },
        },
        serverInfo: {
          name: SERVER_NAME,
          title: SERVER_TITLE,
          version: SERVER_VERSION,
        },
        instructions: SERVER_INSTRUCTIONS,
      });
    }
    case 'ping':
      return rpcOk(id, {});
    case 'tools/list':
      return rpcOk(id, { tools: MCP_TOOLS });
    case 'tools/call': {
      const name = typeof params.name === 'string' ? params.name : '';
      const args = params.arguments && typeof params.arguments === 'object' && !Array.isArray(params.arguments)
        ? (params.arguments as Record<string, unknown>)
        : {};
      const result = await handleToolCall(name, args, assets, origin);
      if (result === null) {
        return rpcError(id, -32602, `Unknown tool: ${name}`);
      }
      return rpcOk(id, result);
    }
    case 'resources/list': {
      const llms = await fetchAssetText(assets, '/llms.txt', origin);
      const components = llms ? parseLlmsComponents(llms) : [];
      const resources = [
        {
          uri: 'kit://llms.txt',
          name: 'llms.txt',
          title: 'Revido Kit LLM Index',
          description: 'Setup instructions, styling rules, localization guide, and full component index.',
          mimeType: 'text/markdown',
        },
        ...components.map(component => ({
          uri: `kit://components/${component.slug}`,
          name: component.name,
          title: `${component.name} (${component.category})`,
          description: component.summary,
          mimeType: 'text/markdown',
        })),
      ];
      return rpcOk(id, { resources });
    }
    case 'resources/read': {
      const uri = typeof params.uri === 'string' ? params.uri.trim() : '';
      if (uri === 'kit://llms.txt') {
        const text = await fetchAssetText(assets, '/llms.txt', origin);
        if (!text) return rpcError(id, -32002, 'Resource kit://llms.txt is unavailable.');
        return rpcOk(id, { contents: [{ uri, mimeType: 'text/markdown', text }] });
      }
      if (uri.startsWith('kit://components/')) {
        const slug = uri.slice('kit://components/'.length);
        if (!SLUG_PATTERN.test(slug)) return rpcError(id, -32602, 'Invalid component resource URI.');
        const text = await fetchAssetText(assets, `/components/${slug}.md`, origin);
        if (!text) return rpcError(id, -32002, `Resource not found: ${uri}`);
        return rpcOk(id, { contents: [{ uri, mimeType: 'text/markdown', text }] });
      }
      return rpcError(id, -32002, `Resource not found: ${uri}`);
    }
    default:
      return rpcError(id, -32601, `Method not found: ${req.method}`);
  }
}

export async function handleDocsMcpRequest(
  request: Request,
  assets: FetchBinding,
): Promise<Response> {
  const url = new URL(request.url);
  const origin = url.origin;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (url.pathname === MCP_SERVER_CARD_PATH) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return jsonResponse({ error: 'Method not allowed' }, 405, { Allow: 'GET, HEAD, OPTIONS' });
    }
    const card = buildServerCard(origin);
    return new Response(request.method === 'HEAD' ? null : JSON.stringify(card, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        ...CORS_HEADERS,
      },
    });
  }

  if (request.method === 'GET') {
    const accept = request.headers.get('Accept') ?? '';
    if (accept.includes('text/event-stream')) {
      return new Response(null, { status: 405, headers: { ...CORS_HEADERS, Allow: 'POST, OPTIONS' } });
    }
    return jsonResponse({
      name: SERVER_NAME,
      title: SERVER_TITLE,
      version: SERVER_VERSION,
      description: SERVER_INSTRUCTIONS,
      transport: 'streamable-http',
      endpoint: `${origin}${MCP_ENDPOINT_PATH}`,
      serverCard: `${origin}${MCP_SERVER_CARD_PATH}`,
      authentication: 'none',
      readOnly: true,
      tools: MCP_TOOLS.map(tool => tool.name),
    }, 200, { 'Cache-Control': 'public, max-age=300' });
  }

  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { ...CORS_HEADERS, Allow: 'GET, POST, OPTIONS' } });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(rpcError(null, -32700, 'Parse error: request body must be valid JSON.'), 400);
  }

  if (Array.isArray(body)) {
    if (body.length === 0) {
      return jsonResponse(rpcError(null, -32600, 'Invalid empty batch request.'), 400);
    }
    const responses = (await Promise.all(body.map(item => handleRpcMessage(item, assets, origin)))).filter(
      (item): item is JsonRpcResponse => item !== null,
    );
    if (responses.length === 0) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }
    return jsonResponse(responses, 200);
  }

  const response = await handleRpcMessage(body, assets, origin);
  if (response === null) {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }
  return jsonResponse(response, 200);
}
