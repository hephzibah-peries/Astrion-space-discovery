const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const APOD_CACHE_STORAGE_KEY = '@orbit/apod-cache';
const APOD_CACHE_SCHEMA_VERSION = 1;
const MAX_PERSISTED_ITEMS = 30;

function createMockAsyncStorage() {
  const store = new Map();
  return {
    async getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async setItem(key, value) {
      store.set(key, String(value));
    },
    async removeItem(key) {
      store.delete(key);
    },
    _dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

function isValidApodItem(candidate) {
  if (!candidate || typeof candidate !== 'object') return false;
  return (
    typeof candidate.date === 'string' &&
    candidate.date.trim().length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.explanation === 'string' &&
    typeof candidate.url === 'string' &&
    candidate.url.trim().length > 0
  );
}

function parsePersistentApodCache(rawJson) {
  if (!rawJson || typeof rawJson !== 'string') return null;
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || !isValidApodItem(parsed.latest)) {
      return null;
    }
    const sanitizedItems = { [parsed.latest.date]: parsed.latest };
    if (parsed.items && typeof parsed.items === 'object') {
      for (const [key, value] of Object.entries(parsed.items)) {
        if (isValidApodItem(value)) {
          sanitizedItems[key] = value;
        }
      }
    }
    return {
      version: typeof parsed.version === 'number' ? parsed.version : APOD_CACHE_SCHEMA_VERSION,
      latest: parsed.latest,
      items: sanitizedItems,
      cachedAt:
        typeof parsed.cachedAt === 'number' && Number.isFinite(parsed.cachedAt)
          ? parsed.cachedAt
          : Date.now(),
    };
  } catch {
    return null;
  }
}

async function savePersistentApodCache(storage, latest, additionalItems = {}) {
  if (!isValidApodItem(latest)) return false;
  const rawExisting = await storage.getItem(APOD_CACHE_STORAGE_KEY);
  const existing = parsePersistentApodCache(rawExisting);
  const merged = { ...(existing?.items || {}) };

  for (const [key, item] of Object.entries(additionalItems)) {
    if (isValidApodItem(item)) {
      merged[item.date || key] = item;
    }
  }
  merged[latest.date] = latest;

  const sortedDates = Object.keys(merged)
    .sort((a, b) => b.localeCompare(a))
    .slice(0, MAX_PERSISTED_ITEMS);

  const boundedItems = {};
  for (const d of sortedDates) {
    boundedItems[d] = merged[d];
  }
  boundedItems[latest.date] = latest;

  await storage.setItem(
    APOD_CACHE_STORAGE_KEY,
    JSON.stringify({
      version: APOD_CACHE_SCHEMA_VERSION,
      latest,
      items: boundedItems,
      cachedAt: Date.now(),
    })
  );
  return true;
}

function deriveOfflineState(snapshot) {
  if (snapshot.isConnected === false) return true;
  if (snapshot.isInternetReachable === false) return true;
  return false;
}

async function fetchWithOfflineFallback({ storage, isOffline, fetcher }) {
  const raw = await storage.getItem(APOD_CACHE_STORAGE_KEY);
  const persisted = parsePersistentApodCache(raw);
  const cachedLatest = persisted?.latest || null;

  if (isOffline) {
    if (cachedLatest) {
      return { item: cachedLatest, fromCache: true };
    }
    throw new Error('No internet connection and no saved APOD telemetry found locally.');
  }

  try {
    const fresh = await fetcher();
    if (!isValidApodItem(fresh)) {
      throw new Error('Invalid APOD response');
    }
    await savePersistentApodCache(storage, fresh);
    return { item: fresh, fromCache: false };
  } catch (err) {
    if (cachedLatest) {
      return { item: cachedLatest, fromCache: true, staleReason: err.message };
    }
    throw err;
  }
}

describe('Offline-First Persistent APOD Cache (@orbit/apod-cache)', () => {
  let storage;
  const sampleApod = {
    date: '2026-12-09',
    title: 'Pillars of Creation in Infrared',
    explanation: 'Captured by JWST NIRCam.',
    media_type: 'image',
    url: 'https://assets.science.nasa.gov/pillars.jpg',
    hdurl: 'https://assets.science.nasa.gov/pillars_hd.jpg',
    permalink: 'https://science.nasa.gov/pillars/',
  };

  beforeEach(() => {
    storage = createMockAsyncStorage();
  });

  it('persists and restores APOD data under @orbit/apod-cache', async () => {
    const saved = await savePersistentApodCache(storage, sampleApod);
    assert.strictEqual(saved, true);

    const raw = await storage.getItem('@orbit/apod-cache');
    assert.ok(raw, 'Expected @orbit/apod-cache to be populated');

    const restored = parsePersistentApodCache(raw);
    assert.strictEqual(restored.latest.title, sampleApod.title);
    assert.strictEqual(restored.latest.hdurl, sampleApod.hdurl);
    assert.strictEqual(restored.items['2026-12-09'].permalink, sampleApod.permalink);
  });

  it('never overwrites valid cached APOD with invalid or empty payloads', async () => {
    await savePersistentApodCache(storage, sampleApod);

    const invalidSave = await savePersistentApodCache(storage, { title: '', date: '' });
    assert.strictEqual(invalidSave, false);

    const restored = parsePersistentApodCache(await storage.getItem(APOD_CACHE_STORAGE_KEY));
    assert.strictEqual(restored.latest.title, sampleApod.title);
  });

  it('handles corrupted AsyncStorage JSON gracefully without throwing', () => {
    assert.strictEqual(parsePersistentApodCache('{bad json'), null);
    assert.strictEqual(parsePersistentApodCache(null), null);
    assert.strictEqual(parsePersistentApodCache('{"latest": {"title": ""}}'), null);
  });

  it('filters malformed catalog entries while preserving valid latest APOD', () => {
    const partialCorrupt = JSON.stringify({
      version: 1,
      latest: sampleApod,
      items: {
        '2026-12-09': sampleApod,
        corrupt: { date: '2026-12-01' },
      },
      cachedAt: 1700000000000,
    });
    const parsed = parsePersistentApodCache(partialCorrupt);
    assert.ok(parsed);
    assert.ok(parsed.items['2026-12-09']);
    assert.strictEqual(parsed.items.corrupt, undefined);
  });

  it('restores cached APOD immediately when starting offline', async () => {
    await savePersistentApodCache(storage, sampleApod);

    const result = await fetchWithOfflineFallback({
      storage,
      isOffline: true,
      fetcher: async () => {
        throw new Error('Should not fetch while offline');
      },
    });

    assert.strictEqual(result.fromCache, true);
    assert.strictEqual(result.item.date, '2026-12-09');
  });

  it('falls back to valid cache when connection drops mid-request', async () => {
    await savePersistentApodCache(storage, sampleApod);

    const result = await fetchWithOfflineFallback({
      storage,
      isOffline: false,
      fetcher: async () => {
        throw new TypeError('Network request failed');
      },
    });

    assert.strictEqual(result.fromCache, true);
    assert.strictEqual(result.item.title, sampleApod.title);
    assert.match(result.staleReason, /Network request failed/);
  });

  it('throws friendly error when offline and no cache exists yet', async () => {
    await assert.rejects(
      () =>
        fetchWithOfflineFallback({
          storage,
          isOffline: true,
          fetcher: async () => sampleApod,
        }),
      /No internet connection/i
    );
  });
});

describe('NetInfo Offline State Derivation', () => {
  it('treats explicit disconnection or unreachable internet as offline', () => {
    assert.strictEqual(deriveOfflineState({ isConnected: false, isInternetReachable: false }), true);
    assert.strictEqual(deriveOfflineState({ isConnected: true, isInternetReachable: false }), true);
    assert.strictEqual(deriveOfflineState({ isConnected: false, isInternetReachable: null }), true);
  });

  it('treats connected and reachable (or initial null probe) as online', () => {
    assert.strictEqual(deriveOfflineState({ isConnected: true, isInternetReachable: true }), false);
    assert.strictEqual(deriveOfflineState({ isConnected: true, isInternetReachable: null }), false);
    assert.strictEqual(deriveOfflineState({ isConnected: null, isInternetReachable: null }), false);
  });
});
