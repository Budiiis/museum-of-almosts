'use strict';

/**
 * Sprites connector wiring (zero keys in the Sprite).
 *
 * Inside a Fly.io Sprite, connectors are reached through the gateway at
 * http://sprite.internal/v1/gateway — the gateway identifies this Sprite,
 * checks the connector access policy, and attaches the stored credential.
 * This code never sees or stores a provider token.
 *
 * When a curator revival finishes, the artifact is archived through the
 * first connected connector we know how to use:
 *   1. GitHub — opens an issue in the museum repo with the finished artifact.
 *   2. Box    — reserved path (manifest only until a Box connection exists).
 * Outside a Sprite (local dev, plain Fly app) every call degrades gracefully
 * to { status: 'unavailable' } instead of failing the revival.
 */

const GATEWAY = process.env.SPRITES_GATEWAY_URL || 'http://sprite.internal/v1/gateway';
const GITHUB_REPO = process.env.MUSEUM_GITHUB_REPO || 'Budiiis/museum-of-almosts';
const TIMEOUT_MS = 8000;

async function gatewayFetch(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${GATEWAY}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
    });
    const text = await res.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch (_e) { body = { raw: text.slice(0, 300) }; }
    return { ok: res.ok, status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

/** List connectors this Sprite may use. Returns null outside a Sprite. */
async function listConnections() {
  try {
    const { ok, body } = await gatewayFetch('/list');
    if (!ok || !body) return null;
    return Array.isArray(body.connections) ? body.connections : [];
  } catch (_err) {
    return null;
  }
}

async function connectorStatus() {
  const connections = await listConnections();
  if (connections === null) {
    return { inSprite: false, connected: [], status: 'unavailable-outside-sprite' };
  }
  return {
    inSprite: true,
    connected: connections.map((c) => ({
      provider: c.provider,
      displayName: c.display_name || c.provider,
      gatewayBaseUrl: c.gateway_base_url || null
    })),
    status: connections.length ? 'connected' : 'no-connector-connected-yet'
  };
}

function artifactMarkdown(exhibit) {
  const a = exhibit.artifact || {};
  return [
    `# ${a.title || exhibit.title}`,
    '',
    `**Exhibit:** ${exhibit.catalogNumber} — ${exhibit.title}`,
    `**Category:** ${exhibit.category}`,
    `**Revived:** ${exhibit.revivedAt || new Date().toISOString()}`,
    '',
    a.content || '',
    '',
    a.curatorNote ? `> ${a.curatorNote}` : '',
    '',
    '_Archived by The Museum of Almosts curator agent running on a Fly.io Sprite, via a Sprites connector (credential never entered the Sprite)._'
  ].join('\n');
}

/**
 * Archive a revived exhibit through a connected Sprites connector.
 * Never throws: returns a status object describing what happened.
 */
async function archiveRevival(exhibit) {
  const connections = await listConnections();
  if (connections === null) {
    return { status: 'unavailable-outside-sprite', provider: null };
  }
  const github = connections.find((c) => c.provider === 'github' && c.gateway_base_url);
  if (github) {
    try {
      const base = github.gateway_base_url.replace(/\/$/, '');
      const res = await fetch(`${base}/repos/${GITHUB_REPO}/issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/vnd.github+json' },
        body: JSON.stringify({
          title: `[Completed Wing] ${exhibit.catalogNumber} — ${exhibit.title}`,
          body: artifactMarkdown(exhibit),
          labels: ['completed-wing']
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      const body = await res.json().catch(() => null);
      if (res.ok && body && body.html_url) {
        return { status: 'archived', provider: 'github', url: body.html_url };
      }
      return { status: 'connector-error', provider: 'github', httpStatus: res.status, detail: (body && body.message) || null };
    } catch (err) {
      return { status: 'connector-error', provider: 'github', detail: err.message };
    }
  }
  const box = connections.find((c) => c.provider === 'box');
  if (box) {
    return { status: 'box-connected-upload-pending', provider: 'box' };
  }
  return { status: 'no-connector-connected-yet', provider: null };
}

module.exports = { connectorStatus, archiveRevival, GATEWAY };
