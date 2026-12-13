const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spots, places } = require('./spots');
const { matchSpot, keywordExtract } = require('./match');
const { answerFor } = require('./answer');

const HOST = '0.0.0.0';
const PORT = 3000;
const MAX_BODY_BYTES = 10 * 1024;
const REPORTS_PATH = path.join(__dirname, 'reports.json');

const VALID_STATUSES = new Set(['blocked', 'one-way', 'open']);
const VALID_HIGHWAYS = new Set(['prithvi', 'mugling-narayanghat', 'araniko']);
const SPOT_IDS = new Set(spots.map((s) => s.id));

// strict whitelist so .env, server.js and reports.json never leak
const STATIC_FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/operator.html': ['operator.html', 'text/html; charset=utf-8'],
  '/traveller.js': ['traveller.js', 'application/javascript; charset=utf-8'],
  '/operator.js': ['operator.js', 'application/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/operator.css': ['operator.css', 'text/css; charset=utf-8'],
  '/sw.js': ['sw.js', 'application/javascript; charset=utf-8'],
};

const SYSTEM_PROMPT = `You read Nepal road-status posts written in English, Nepali, or mixed Nepali-English.
Return ONLY a JSON object, no other text:
{"place": string|null, "highway": "prithvi"|"mugling-narayanghat"|"araniko"|null, "status": "blocked"|"one-way"|"open"|null, "time": string|null}
Rules:
- place: the landslide spot name exactly as written in the post, in Latin letters if the post has them, otherwise as written. Never invent a place.
- highway: Prithvi Highway / पृथ्वी राजमार्ग = "prithvi". Narayangadh/Narayanghat-Muglin/Mugling road = "mugling-narayanghat". Araniko/Arniko/अरनिको = "araniko". Otherwise null.
- status: blocked/closed/अवरुद्ध/बन्द/block = "blocked". one-way/एकतर्फी/ekatarfi = "one-way". open/resumed/reopened/खुल्यो/सञ्चालन/चालु/two-way = "open".
- time: the time as written in the post, else null.
- Anything not in the post is null.`;

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

function ensureReportsFile() {
  if (!fs.existsSync(REPORTS_PATH) || !fs.readFileSync(REPORTS_PATH, 'utf8').trim()) {
    fs.writeFileSync(REPORTS_PATH, '[]\n', 'utf8');
  }
}

function readReports() {
  ensureReportsFile();
  try {
    const data = JSON.parse(fs.readFileSync(REPORTS_PATH, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeReports(reports) {
  fs.writeFileSync(REPORTS_PATH, JSON.stringify(reports, null, 2) + '\n', 'utf8');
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

function validateAiResult(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;

  const place = obj.place ?? null;
  const highway = obj.highway ?? null;
  const status = obj.status ?? null;
  const time = obj.time ?? null;

  if (place !== null && typeof place !== 'string') return null;
  if (time !== null && typeof time !== 'string') return null;
  if (status !== null && !VALID_STATUSES.has(status)) return null;
  if (highway !== null && !VALID_HIGHWAYS.has(highway)) return null;

  return {
    place: place && place.trim() ? place.trim() : null,
    highway,
    status,
    time: time && time.trim() ? time.trim() : null,
  };
}

async function callClaude(text) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: text }],
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return null;

    const payload = await response.json();
    const raw = payload && payload.content && payload.content[0] && payload.content[0].text;
    if (typeof raw !== 'string') return null;

    const cleaned = raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
    return validateAiResult(JSON.parse(cleaned));
  } catch {
    return null;
  }
}

async function callGemini(text) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.log('gemini said no:', response.status);
      return null;
    }

    const payload = await response.json();
    const raw = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof raw !== 'string') return null;

    const cleaned = raw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
    return validateAiResult(JSON.parse(cleaned));
  } catch {
    return null;
  }
}

async function handleExtract(req, res) {
  const body = await readJsonBody(req);
  if (typeof body.text !== 'string' || !body.text.trim() || body.text.length > 2000) {
    sendError(res, 400, 'text is required and must be 1-2000 chars');
    return;
  }

  const aiResult = (await callGemini(body.text)) || (await callClaude(body.text));
  // ai flopped so keywords carry the team
  const extracted = aiResult || keywordExtract(body.text);
  const source = aiResult ? 'ai' : 'keywords';

  const matched = matchSpot(extracted.place) || matchSpot(body.text);
  const spotId = matched ? matched.id : null;

  sendJson(res, 200, {
    place: extracted.place ?? null,
    highway: extracted.highway ?? null,
    status: extracted.status ?? null,
    time: extracted.time ?? null,
    spotId,
    verified: spotId !== null,
    source,
  });
}

function handleGetSpots(res) {
  const reports = readReports();
  const latestBySpot = new Map();

  for (const report of reports) {
    if (!report.verified || !report.spotId) continue;
    const current = latestBySpot.get(report.spotId);
    if (!current || Date.parse(report.createdAt) > Date.parse(current.createdAt)) {
      latestBySpot.set(report.spotId, report);
    }
  }

  const result = spots.map((spot) => {
    const latest = latestBySpot.get(spot.id);
    return {
      id: spot.id,
      name: spot.name,
      highway: spot.highway,
      lat: spot.lat,
      lng: spot.lng,
      status: latest ? latest.status : null,
      updatedAt: latest ? latest.createdAt : null,
    };
  });

  sendJson(res, 200, result);
}

async function handleCreateReport(req, res) {
  const body = await readJsonBody(req);
  if (!VALID_STATUSES.has(body.status)) {
    sendError(res, 400, 'invalid status');
    return;
  }

  const highway = body.highway === '' || body.highway === undefined ? null : body.highway;
  if (highway !== null && !VALID_HIGHWAYS.has(highway)) {
    sendError(res, 400, 'invalid highway');
    return;
  }

  // never trust the client on verified
  const knownSpot = typeof body.spotId === 'string' && SPOT_IDS.has(body.spotId);
  const report = {
    id: `r_${Date.now()}`,
    spotId: knownSpot ? body.spotId : null,
    place: typeof body.place === 'string' && body.place.trim() ? body.place.trim() : null,
    highway,
    status: body.status,
    time: typeof body.time === 'string' && body.time.trim() ? body.time.trim() : null,
    verified: knownSpot,
    text: typeof body.text === 'string' ? body.text : '',
    createdAt: new Date().toISOString(),
  };

  const reports = readReports();
  reports.unshift(report);
  writeReports(reports);
  sendJson(res, 201, report);
}

function handleAnswer(res, url) {
  const from = url.searchParams.get('from') || 'kathmandu';
  const to = url.searchParams.get('to') || '';
  const answer = answerFor(from, to, readReports(), Date.now());
  if (!answer) {
    sendError(res, 404, 'unknown destination');
    return;
  }
  sendJson(res, 200, answer);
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
      handleGetSpots(res);
      return;
    }
    if (req.method === 'GET' && pathname === '/api/places') {
      sendJson(res, 200, Object.entries(places).map(([id, place]) => ({ id, ...place })));
      return;
    }
    if (req.method === 'GET' && pathname === '/api/reports') {
      sendJson(res, 200, readReports());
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

ensureReportsFile();

const server = http.createServer(handleRequest);

server.listen(PORT, HOST, () => {
  console.log(`Bato Khulla? server running at http://localhost:${PORT}`);
});
