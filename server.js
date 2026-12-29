'use strict';

/**
 * The Museum of Almosts — Zero-Dependency Node.js HTTP Server.
 * Built for Fly.io Sprites (listens on process.env.PORT || 8080).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const { CATEGORIES } = require('./src/seed');
const { pickDailyAlmost, reviveExhibit } = require('./src/reviver');
const { connectorStatus, archiveRevival } = require('./src/connector');
const {
  readState,
  computeStats,
  addExhibit,
  saveRevivedExhibit
} = require('./src/store');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY_BYTES = 64 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (_err) {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function serveStatic(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.resolve(PUBLIC_DIR, `.${safePath}`);

  // Prevent directory traversal outside public/
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      // Single-page fallback for non-API routes without an extension
      if (!path.extname(safePath)) {
        const indexFile = path.join(PUBLIC_DIR, 'index.html');
        fs.readFile(indexFile, (indexErr, content) => {
          if (indexErr) {
            sendJson(res, 404, { error: 'Not found' });
            return;
          }
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Content-Type-Options': 'nosniff'
          });
          res.end(content);
        });
        return;
      }
      sendJson(res, 404, { error: 'Not found' });
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(resolved, (readErr, data) => {
      if (readErr) {
        sendJson(res, 500, { error: 'Failed to read static asset' });
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': data.length,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end(data);
    });
  });
}

function buildMuseumPayload(state) {
  const stats = computeStats(state.exhibits);
  const dailyPick = pickDailyAlmost(state.exhibits);
  return {
    museumName: state.museumName,
    categories: CATEGORIES,
    exhibits: state.exhibits,
    stats,
    dailyPickId: dailyPick ? dailyPick.id : null,
    lastRevivalAt: state.lastRevivalAt,
    sprite: {
      runtime: `node ${process.version}`,
      port: PORT,
      persistence: 'local-json',
      boxConnector: 'sprites-gateway-ready'
    }
  };
}

async function handleRequest(req, res) {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  try {
    // Health endpoint for Fly.io Sprite probes
    if (method === 'GET' && pathname === '/health') {
      sendJson(res, 200, {
        ok: true,
        service: 'museum-of-almosts',
        port: PORT,
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Sprites connector status (which connectors this Sprite may use)
    if (method === 'GET' && pathname === '/api/connector/status') {
      sendJson(res, 200, await connectorStatus());
      return;
    }

    // Full museum state
    if (method === 'GET' && pathname === '/api/museum') {
      const state = readState();
      sendJson(res, 200, buildMuseumPayload(state));
      return;
    }

    // Single exhibit lookup
    if (method === 'GET' && pathname.startsWith('/api/exhibits/')) {
      const id = decodeURIComponent(pathname.slice('/api/exhibits/'.length));
      const state = readState();
      const exhibit = state.exhibits.find((e) => e.id === id);
      if (!exhibit) {
        sendJson(res, 404, { error: 'Exhibit not found' });
        return;
      }
      sendJson(res, 200, { exhibit });
      return;
    }

    // Add a new exhibit to the archive
    if (method === 'POST' && pathname === '/api/exhibits') {
      const body = await readJsonBody(req);
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const story = typeof body.story === 'string' ? body.story.trim() : '';
      const category = typeof body.category === 'string' ? body.category.trim() : '';
      const dateAlmostDone = typeof body.dateAlmostDone === 'string' ? body.dateAlmostDone.trim() : '';
      const medium = typeof body.medium === 'string' ? body.medium.trim() : '';

      if (!title || title.length < 2) {
        sendJson(res, 400, { error: 'Please provide an exhibit title (at least 2 characters).' });
        return;
      }
      if (!story || story.length < 10) {
        sendJson(res, 400, { error: 'Please share a short emotional story (at least 10 characters).' });
        return;
      }
      if (!CATEGORIES[category]) {
        sendJson(res, 400, { error: 'Please select a valid exhibit category.' });
        return;
      }

      const { exhibit, state } = addExhibit({
        title,
        story,
        category,
        dateAlmostDone: dateAlmostDone || new Date().toISOString().slice(0, 10),
        medium: medium || 'Personal Archive Submission'
      });

      const stats = computeStats(state.exhibits);
      const dailyPick = pickDailyAlmost(state.exhibits);

      sendJson(res, 201, {
        exhibit,
        stats,
        dailyPickId: dailyPick ? dailyPick.id : null
      });
      return;
    }

    // Revive today's chosen almost (or a specific exhibit id)
    if (method === 'POST' && pathname === '/api/revive') {
      const body = await readJsonBody(req);
      const state = readState();

      let target;
      if (body && typeof body.id === 'string' && body.id.trim()) {
        target = state.exhibits.find((e) => e.id === body.id.trim());
        if (!target) {
          sendJson(res, 404, { error: 'Exhibit not found in the archive.' });
          return;
        }
        if (target.status === 'revived') {
          sendJson(res, 409, { error: 'This exhibit has already been revived in the Completed Wing.' });
          return;
        }
      } else {
        target = pickDailyAlmost(state.exhibits);
        if (!target) {
          sendJson(res, 409, { error: 'Every exhibit in the museum has already been revived! Add a new almost to continue.' });
          return;
        }
      }

      const { exhibit: updated, boxManifest } = reviveExhibit(target);
      const nextState = saveRevivedExhibit(updated);
      const stats = computeStats(nextState.exhibits);
      const nextDailyPick = pickDailyAlmost(nextState.exhibits);
      // Archive the finished artifact through a Sprites connector when one
      // is connected (GitHub issue today; credential stays off the Sprite).
      const connectorArchive = await archiveRevival(updated);

      sendJson(res, 200, {
        exhibit: updated,
        stats,
        dailyPickId: nextDailyPick ? nextDailyPick.id : null,
        lastRevivalAt: nextState.lastRevivalAt,
        boxManifest,
        connectorArchive
      });
      return;
    }

    // Static assets (GET / HEAD)
    if (method === 'GET' || method === 'HEAD') {
      serveStatic(res, pathname);
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    const status = err.statusCode || 500;
    sendJson(res, status, { error: err.message || 'Internal server error' });
  }
}

const server = http.createServer(handleRequest);

server.listen(PORT, HOST, () => {
  // Ensure JSON store initializes cleanly on startup
  const initialState = readState();
  const stats = computeStats(initialState.exhibits);
  console.log(
    `[Museum of Almosts] Listening on http://${HOST}:${PORT} ` +
    `(${stats.total} exhibits · ${stats.revived} revived · ${stats.completionRate}% complete)`
  );
});

function shutdown(signal) {
  console.log(`[Museum of Almosts] Received ${signal}, closing gallery doors...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
