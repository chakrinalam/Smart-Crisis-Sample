const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8000;
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, 'data.json');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(value));
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname);
  } catch {
    return sendJson(res, 400, { error: 'Invalid URL' });
  }

  if (pathname === '/api/data') {
    if (req.method === 'GET') {
      return fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) return sendJson(res, 500, { error: 'Could not read data.json' });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(data);
      });
    }

    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => {
        body += chunk;
        if (body.length > 1_000_000) {
          sendJson(res, 413, { error: 'Request body is too large' });
          req.destroy();
        }
      });
      req.on('end', () => {
        if (res.writableEnded) return;
        let parsed;
        try {
          parsed = JSON.parse(body);
        } catch {
          return sendJson(res, 400, { error: 'Request body must be valid JSON' });
        }
        if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.complaints)) {
          return sendJson(res, 400, { error: 'Data must include users and complaints arrays' });
        }
        fs.writeFile(DATA_FILE, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8', err => {
          if (err) return sendJson(res, 500, { error: 'Could not save data.json' });
          sendJson(res, 200, { success: true });
        });
      });
      return;
    }

    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, relativePath);
  if (filePath !== ROOT && !filePath.startsWith(`${ROOT}${path.sep}`)) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      const status = err.code === 'ENOENT' || err.code === 'EISDIR' ? 404 : 500;
      res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(status === 404 ? 'Not found' : 'Could not read requested file');
    }
    const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    if (req.method === 'HEAD') return res.end();
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`AquaSmart is running at http://localhost:${PORT}`);
  console.log(`Data file: ${DATA_FILE}`);
});
