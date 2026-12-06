// Local static fixture only: production routing and Gate of Intention are tested separately.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve(new URL('..', import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.md': 'text/plain' };
const server = createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const path = resolve(root, '.' + (name === '/' ? '/index.html' : name));
    if (!path.startsWith(root + sep) || name.split('/').some(p => p.startsWith('.') || ['node_modules', 'test-results', 'playwright-report'].includes(p))) {
      res.writeHead(403).end(); return;
    }
    const file = await stat(path);
    if (!file.isFile()) { res.writeHead(404).end(); return; }
    let start = 0, end = file.size - 1, status = 200;
    const headers = { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
    if (req.headers.range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (!match || Number(match[1]) >= file.size || (match[2] && Number(match[2]) < Number(match[1]))) {
        res.writeHead(416, { 'Content-Range': `bytes */${file.size}` }).end(); return;
      }
      start = Number(match[1]); end = Math.min(match[2] ? Number(match[2]) : end, end); status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${file.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') res.end(); else createReadStream(path, { start, end }).pipe(res);
  } catch { res.writeHead(404).end(); }
});
server.listen(Number(process.env.PORT || 3001), '127.0.0.1');
