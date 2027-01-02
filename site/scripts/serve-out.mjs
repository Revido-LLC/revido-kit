// Serves the production export (out/) the way Cloudflare's static assets do: /x is out/x.html, and a missing
// file answers 404 with out/404.html (`not_found_handling: "404-page"` in wrangler.jsonc). Used by the Playwright suite for
// checks that need real, fast pages (scanning every component page against `next dev` is too slow for CI).
// Run `pnpm build` first. Usage: node scripts/serve-out.mjs <port>
import {createServer} from 'node:http';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {extname, join, normalize, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(fileURLToPath(new URL('../out', import.meta.url)));
const port = Number(process.argv[2] ?? 3188);
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon'};

function find(pathname) {
  const clean = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  for (const candidate of [clean, `${clean}.html`, join(clean, 'index.html')]) {
    const file = join(root, candidate);
    if (file.startsWith(root) && existsSync(file) && statSync(file).isFile()) return file;
  }
  return null;
}

createServer((request, response) => {
  const file = find(new URL(request.url ?? '/', 'http://localhost').pathname);
  if (!file) {
    const page = join(root, '404.html');
    const found = existsSync(page);
    response.writeHead(404, {'content-type': found ? types['.html'] : types['.txt']});
    response.end(found ? readFileSync(page) : 'Not found');
    return;
  }
  // Hashed build assets never change, so the browser may keep them (and their compiled code) while a test scans many pages.
  const cache = file.startsWith(join(root, '_next', 'static')) ? {'cache-control': 'public, max-age=31536000, immutable'} : {};
  response.writeHead(200, {'content-type': types[extname(file)] ?? 'application/octet-stream', ...cache});
  response.end(readFileSync(file));
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
