// Development-only edge proxy. The local dev server has no /api/* routes of
// its own, and the production builder allowlists the live site's Origin, so
// Next dev rewrites forward API and studio-asset traffic here. This proxy
// sets Origin/Referer to the site origin before forwarding (the builder
// rejects browser-origin localhost calls), and strips cookies so dev
// sessions never leak upstream. It exposes no routes of its own.
//
// Used only by `pnpm dev`. `output: 'export'` means production builds never
// see it. Override the target with STUDIO_ORIGIN and the port with
// STUDIO_PROXY_PORT.
import http from 'node:http';
import https from 'node:https';

const ORIGIN = process.env.STUDIO_ORIGIN ?? 'https://kit.revido.co';
const PORT = Number(process.env.STUDIO_PROXY_PORT ?? 3123);
const base = new URL(ORIGIN);
const HOP_BY_HOP = new Set(['connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailer', 'transfer-encoding', 'upgrade']);

http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', ORIGIN);
  const headers = {};
  for (const [key, value] of Object.entries(req.headers)) {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP.has(lower) || lower === 'host' || lower === 'origin' || lower === 'referer' || lower === 'cookie') continue;
    headers[lower] = Array.isArray(value) ? value.join(', ') : value;
  }
  headers.origin = ORIGIN;
  headers.referer = `${ORIGIN}/`;
  headers.host = base.host;

  const upstream = https.request(
    { hostname: base.hostname, port: base.port || 443, path: url.pathname + url.search, method: req.method, headers },
    (up) => {
      const outHeaders = {};
      for (const [key, value] of Object.entries(up.headers)) {
        if (HOP_BY_HOP.has(key.toLowerCase())) continue;
        outHeaders[key] = value;
      }
      res.writeHead(up.statusCode ?? 502, outHeaders);
      up.pipe(res);
    },
  );
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end('{"error":"studio-proxy"}');
  });
  req.pipe(upstream);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`[studio-proxy] 127.0.0.1:${PORT} -> ${ORIGIN} (origin rewritten; cookies stripped)`);
});
