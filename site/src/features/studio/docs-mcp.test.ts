import { describe, expect, it, vi } from 'vitest';
import { routeRequest } from '../../../worker/router';
import { parseLlmsComponents } from '../../../worker/docs-mcp';

const SAMPLE_LLMS = `# Revido Kit

> Themable React Aria component system.

## Components

### Actions

- [Button](https://kit.revido.co/components/button.md): Action or styled navigation pill.
- [SplitButton](https://kit.revido.co/components/split-button.md) [beta]: Primary action plus alternatives in one pill.

### Forms

- [TextField](https://kit.revido.co/components/text-field.md): Label + Input + description +
FieldError wired for accessibility.
- [DatePicker](https://kit.revido.co/components/date-picker.md): Select a single calendar date.
`;

const SAMPLE_ASSETS: Record<string, string> = {
  '/llms.txt': SAMPLE_LLMS,
  '/components/button.md': '# Button\n\nPrimary action component.',
  '/components/split-button.md': '# SplitButton\n\nPrimary action plus menu.',
};

function makeEnv() {
  const assetsFetch = vi.fn(async (request: Request) => {
    const path = new URL(request.url).pathname;
    const body = SAMPLE_ASSETS[path];
    if (!body) return new Response('Not found', { status: 404 });
    return new Response(body, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  });
  const builderFetch = vi.fn(async () => new Response('should not be called', { status: 500 }));
  return {
    assetsFetch,
    builderFetch,
    env: { ASSETS: { fetch: assetsFetch }, BUILDER: { fetch: builderFetch } },
  };
}

function mcpPost(body: unknown, origin = 'https://kit.revido.co') {
  return new Request(`${origin}/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('parseLlmsComponents', () => {
  it('parses categories, beta flags, and wrapped summaries', () => {
    const entries = parseLlmsComponents(SAMPLE_LLMS);
    expect(entries).toHaveLength(4);
    expect(entries[0]).toMatchObject({
      slug: 'button',
      name: 'Button',
      category: 'Actions',
      beta: false,
      url: 'https://kit.revido.co/components/button.md',
      docsUrl: 'https://kit.revido.co/components/button',
    });
    expect(entries[1]).toMatchObject({ slug: 'split-button', category: 'Actions', beta: true });
    expect(entries[2]?.summary).toBe('Label + Input + description + FieldError wired for accessibility.');
  });
});

describe('public @revido/kit docs MCP', () => {
  it('serves the MCP server card with CORS and no auth required', async () => {
    const { env, builderFetch } = makeEnv();
    const res = await routeRequest(new Request('https://kit.revido.co/.well-known/mcp/server-card.json'), env);
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    const card = (await res.json()) as Record<string, unknown>;
    expect(card.name).toBe('co.revido.kit/docs');
    expect(card.serverUrl).toBe('https://kit.revido.co/mcp');
    expect(card.authentication).toEqual({ required: false, type: 'none' });
    expect(builderFetch).not.toHaveBeenCalled();
  });

  it('handles OPTIONS preflight and GET discovery on /mcp', async () => {
    const { env } = makeEnv();
    const opt = await routeRequest(new Request('https://kit.revido.co/mcp', { method: 'OPTIONS' }), env);
    expect(opt.status).toBe(204);
    expect(opt.headers.get('access-control-allow-methods')).toContain('POST');

    const get = await routeRequest(new Request('https://kit.revido.co/mcp', { method: 'GET' }), env);
    expect(get.status).toBe(200);
    const meta = (await get.json()) as Record<string, unknown>;
    expect(meta.readOnly).toBe(true);
    expect(meta.authentication).toBe('none');

    const sse = await routeRequest(
      new Request('https://kit.revido.co/mcp', { method: 'GET', headers: { Accept: 'text/event-stream' } }),
      env,
    );
    expect(sse.status).toBe(405);
  });

  it('initializes with supported protocol version and instructions', async () => {
    const { env, builderFetch } = makeEnv();
    const res = await routeRequest(
      mcpPost({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } }),
      env,
    );
    expect(res.status).toBe(200);
    const payload = (await res.json()) as { result: Record<string, unknown> };
    expect(payload.result.protocolVersion).toBe('2025-06-18');
    expect(payload.result.instructions).toEqual(expect.any(String));
    expect(payload.result.serverInfo).toMatchObject({ name: 'revido-kit-docs' });
    expect(builderFetch).not.toHaveBeenCalled();
  });

  it('lists read-only tools with annotations and outputSchema', async () => {
    const { env } = makeEnv();
    const res = await routeRequest(mcpPost({ jsonrpc: '2.0', id: 2, method: 'tools/list' }), env);
    const payload = (await res.json()) as { result: { tools: Array<Record<string, unknown>> } };
    expect(payload.result.tools.map(t => t.name)).toEqual([
      'list_kit_components',
      'search_kit_docs',
      'get_kit_component',
      'get_kit_llms_txt',
    ]);
    for (const tool of payload.result.tools) {
      expect(tool.annotations).toEqual({
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      });
      expect(tool.outputSchema).toBeDefined();
    }
  });

  it('runs list_kit_components, search_kit_docs, get_kit_component, and get_kit_llms_txt', async () => {
    const { env } = makeEnv();

    const listRes = await routeRequest(
      mcpPost({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'list_kit_components', arguments: { category: 'Actions' } },
      }),
      env,
    );
    const listData = (await listRes.json()) as { result: { structuredContent: { total: number } } };
    expect(listData.result.structuredContent.total).toBe(2);

    const searchRes = await routeRequest(
      mcpPost({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: 'search_kit_docs', arguments: { query: 'button', limit: 5 } },
      }),
      env,
    );
    const searchData = (await searchRes.json()) as { result: { structuredContent: { matches: Array<{ slug: string }> } } };
    expect(searchData.result.structuredContent.matches[0]?.slug).toBe('button');

    const getRes = await routeRequest(
      mcpPost({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_kit_component', arguments: { slug: 'button' } },
      }),
      env,
    );
    const getData = (await getRes.json()) as { result: { structuredContent: { markdown: string } } };
    expect(getData.result.structuredContent.markdown).toContain('# Button');

    const badSlugRes = await routeRequest(
      mcpPost({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'get_kit_component', arguments: { slug: '../secret' } },
      }),
      env,
    );
    const badSlugData = (await badSlugRes.json()) as { result: { isError: boolean } };
    expect(badSlugData.result.isError).toBe(true);

    const llmsRes = await routeRequest(
      mcpPost({
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'get_kit_llms_txt', arguments: {} },
      }),
      env,
    );
    const llmsData = (await llmsRes.json()) as { result: { structuredContent: { markdown: string } } };
    expect(llmsData.result.structuredContent.markdown).toContain('# Revido Kit');
  });

  it('supports resources/list and resources/read', async () => {
    const { env } = makeEnv();
    const listRes = await routeRequest(mcpPost({ jsonrpc: '2.0', id: 1, method: 'resources/list' }), env);
    const listData = (await listRes.json()) as { result: { resources: Array<{ uri: string }> } };
    expect(listData.result.resources.map(r => r.uri)).toContain('kit://llms.txt');
    expect(listData.result.resources.map(r => r.uri)).toContain('kit://components/button');

    const readRes = await routeRequest(
      mcpPost({ jsonrpc: '2.0', id: 2, method: 'resources/read', params: { uri: 'kit://components/button' } }),
      env,
    );
    const readData = (await readRes.json()) as { result: { contents: Array<{ text: string; mimeType: string }> } };
    expect(readData.result.contents[0]).toEqual({
      uri: 'kit://components/button',
      mimeType: 'text/markdown',
      text: '# Button\n\nPrimary action component.',
    });
  });

  it('returns 202 for notifications and 400 for malformed JSON', async () => {
    const { env } = makeEnv();
    const notif = await routeRequest(mcpPost({ jsonrpc: '2.0', method: 'notifications/initialized' }), env);
    expect(notif.status).toBe(202);

    const invalid = await routeRequest(
      new Request('https://kit.revido.co/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{not-json',
      }),
      env,
    );
    expect(invalid.status).toBe(400);
    const err = (await invalid.json()) as { error: { code: number } };
    expect(err.error.code).toBe(-32700);
  });
});
