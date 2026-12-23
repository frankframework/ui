// Serves a folder of static files: `node serve.mjs <folder> <port>`.
import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const [folder, port] = process.argv.slice(2);
const root = resolve(import.meta.dirname, folder);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

if (!existsSync(join(root, 'index.html'))) throw new Error(`${root} is empty: run \`pnpm build:apps\` first`);

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = join(root, normalize(pathname === '/' ? '/index.html' : decodeURIComponent(pathname)));
  if (!file.startsWith(root) || !existsSync(file)) return response.writeHead(404).end();
  response.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
  createReadStream(file).pipe(response);
}).listen(Number(port), 'localhost');
