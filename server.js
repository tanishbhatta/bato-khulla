const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const HOST = '0.0.0.0';
const PORT = 3000;
const MAX_BODY_BYTES = 10 * 1024;

const VALID_STATUSES = new Set(['blocked', 'one-way', 'open']);
const VALID_DESTINATIONS = new Set(['pokhara', 'chitwan', 'kodari', 'dhulikhel']);

// strict whitelist so .env, server.js and reports.json never leak
const STATIC_FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/operator.html': ['operator.html', 'text/html; charset=utf-8'],
  '/traveller.js': ['traveller.js', 'application/javascript; charset=utf-8'],
  '/operator.js': ['operator.js', 'application/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/operator.css': ['operator.css', 'text/css; charset=utf-8'],
};

const STUB_EXTRACT = {
  place: 'Ghoptebhir',
  highway: 'prithvi',
  status: 'blocked',
  time: null,
  spotId: 'ghoptebhir',
  verified: true,
  source: 'ai',
};

const STUB_SPOTS = [
  {
    id: 'ghoptebhir',
    name: 'Ghoptebhir',
    highway: 'prithvi',
    lat: 27.0,
    lng: 84.0,
    status: 'blocked',
    updatedAt: '2026-12-13T08:15:00.000Z',
  },
  {
    id: 'sanga',
    name: 'Sanga',
    highway: 'araniko',
    lat: null,
    lng: null,
    status: null,
    updatedAt: null,
  },
];

const STUB_REPORT = {
  id: 'r_1734078900000',
  spotId: 'ghoptebhir',
  place: 'Ghoptebhir',
  highway: 'prithvi',
  status: 'blocked',
  time: null,
  verified: true,
  text: 'सुख्खा पहिरो ...',
  createdAt: '2026-12-13T08:15:00.000Z',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let rejected = false;

    req.on('data', (chunk) => {
      if (rejected) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejected = true;
        reject({ status: 413, message: 'body too large' });
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (rejected) return;
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject({ status: 400, message: 'invalid json' });
          return;
        }
        resolve(parsed);
      } catch {
        reject({ status: 400, message: 'invalid json' });
      }
    });

    req.on('error', () => {
      if (rejected) return;
      rejected = true;
      reject({ status: 400, message: 'request failed' });
    });
  });
}

function serveStatic(res, pathname) {
  const entry = Object.hasOwn(STATIC_FILES, pathname) ? STATIC_FILES[pathname] : null;
  if (!entry) {
    sendError(res, 404, 'not found');
    return;
  }

  const [filename, contentType] = entry;
  const filePath = path.join(__dirname, filename);
  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendError(res, 404, 'not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

async function handleExtract(req, res) {
  const body = await readJsonBody(req);
  if (typeof body.text !== 'string' || !body.text.trim() || body.text.length > 2000) {
    sendError(res, 400, 'text is required and must be 1-2000 chars');
    return;
  }
  sendJson(res, 200, STUB_EXTRACT);
}

async function handleCreateReport(req, res) {
  const body = await readJsonBody(req);
  if (!VALID_STATUSES.has(body.status)) {
    sendError(res, 400, 'invalid status');
    return;
  }
  sendJson(res, 201, STUB_REPORT);
}

function handleAnswer(res, url) {
  const to = url.searchParams.get('to');
  if (!to || !VALID_DESTINATIONS.has(to)) {
    sendError(res, 404, 'unknown destination');
    return;
  }
  sendJson(res, 200, {
    to,
    state: 'blocked',
    message: 'Blocked at Ghoptebhir. Wait, or use Tribhuvan Highway via Hetauda.',
    spotIds: ['ghoptebhir'],
    updatedAt: '2026-12-13T08:15:00.000Z',
    stale: false,
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;

  try {
    if (req.method === 'POST' && pathname === '/api/extract') {
      await handleExtract(req, res);
      return;
    }
    if (req.method === 'GET' && pathname === '/api/spots') {
      sendJson(res, 200, STUB_SPOTS);
      return;
    }
    if (req.method === 'GET' && pathname === '/api/reports') {
      sendJson(res, 200, [STUB_REPORT]);
      return;
    }
    if (req.method === 'POST' && pathname === '/api/reports') {
      await handleCreateReport(req, res);
      return;
    }
    if (req.method === 'GET' && pathname === '/api/answer') {
      handleAnswer(res, url);
      return;
    }
    if (req.method === 'GET') {
      serveStatic(res, pathname);
      return;
    }
    sendError(res, 404, 'not found');
  } catch (err) {
    const status = err && err.status ? err.status : 500;
    const message = err && err.message ? err.message : 'server error';
    sendError(res, status, message);
  }
}

const server = http.createServer(handleRequest);

server.listen(PORT, HOST, () => {
  console.log(`Bato Khulla? server running at http://localhost:${PORT}`);
});
