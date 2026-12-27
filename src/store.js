'use strict';

/**
 * JSON File Persistence Store for The Museum of Almosts.
 * Writes atomically to disk (temp file + rename) and auto-seeds on first run.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { SEED_EXHIBITS, CATEGORIES } = require('./seed');

const DEFAULT_DATA_FILE = process.env.DATA_FILE
  ? path.resolve(process.env.DATA_FILE)
  : path.join(__dirname, '..', 'data', 'museum.json');

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createInitialState() {
  return {
    museumName: 'The Museum of Almosts',
    version: 1,
    lastRevivalAt: '2026-12-26T18:05:00.000Z',
    nextCatalogSeq: SEED_EXHIBITS.length + 1,
    exhibits: JSON.parse(JSON.stringify(SEED_EXHIBITS))
  };
}

function readState(dataFile = DEFAULT_DATA_FILE) {
  ensureDir(dataFile);
  if (!fs.existsSync(dataFile)) {
    const initial = createInitialState();
    writeState(initial, dataFile);
    return initial;
  }

  try {
    const raw = fs.readFileSync(dataFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.exhibits)) {
      throw new Error('Malformed museum state');
    }
    return parsed;
  } catch (_err) {
    const fallback = createInitialState();
    writeState(fallback, dataFile);
    return fallback;
  }
}

function writeState(state, dataFile = DEFAULT_DATA_FILE) {
  ensureDir(dataFile);
  const tmpFile = `${dataFile}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpFile, dataFile);
}

function computeStats(exhibits) {
  const total = exhibits.length;
  const revived = exhibits.filter((e) => e.status === 'revived').length;
  const almost = total - revived;
  const completionRate = total === 0 ? 0 : Math.round((revived / total) * 100);

  const byCategory = {};
  for (const key of Object.keys(CATEGORIES)) {
    byCategory[key] = {
      total: 0,
      almost: 0,
      revived: 0
    };
  }
  for (const ex of exhibits) {
    if (!byCategory[ex.category]) {
      byCategory[ex.category] = { total: 0, almost: 0, revived: 0 };
    }
    byCategory[ex.category].total += 1;
    if (ex.status === 'revived') {
      byCategory[ex.category].revived += 1;
    } else {
      byCategory[ex.category].almost += 1;
    }
  }

  return {
    total,
    almost,
    revived,
    completionRate,
    byCategory
  };
}

function addExhibit(input, dataFile = DEFAULT_DATA_FILE) {
  const state = readState(dataFile);
  const seq = state.nextCatalogSeq || state.exhibits.length + 1;
  const padded = String(seq).padStart(3, '0');
  const shortHash = crypto.randomBytes(2).toString('hex');

  const category = CATEGORIES[input.category] ? input.category : 'abandoned-ideas';
  const exhibit = {
    id: `moa-${padded}-${shortHash}`,
    catalogNumber: `MOA-${padded}`,
    title: String(input.title || '').trim().slice(0, 120),
    dateAlmostDone: String(input.dateAlmostDone || new Date().toISOString().slice(0, 10)).trim().slice(0, 20),
    category,
    status: 'almost',
    medium: String(input.medium || 'Personal Archive Submission').trim().slice(0, 90),
    story: String(input.story || '').trim().slice(0, 600),
    revivedAt: null,
    artifact: null
  };

  state.exhibits.unshift(exhibit);
  state.nextCatalogSeq = seq + 1;
  writeState(state, dataFile);

  return { exhibit, state };
}

function saveRevivedExhibit(updatedExhibit, dataFile = DEFAULT_DATA_FILE) {
  const state = readState(dataFile);
  const idx = state.exhibits.findIndex((e) => e.id === updatedExhibit.id);
  if (idx === -1) {
    return null;
  }
  state.exhibits[idx] = updatedExhibit;
  state.lastRevivalAt = updatedExhibit.revivedAt;
  writeState(state, dataFile);
  return state;
}

module.exports = {
  DEFAULT_DATA_FILE,
  readState,
  writeState,
  computeStats,
  addExhibit,
  saveRevivedExhibit
};
