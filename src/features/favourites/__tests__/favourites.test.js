const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const FAVOURITES_STORAGE_KEY = '@orbit/favourites';
const FAVOURITES_SCHEMA_VERSION = 1;

function createMockAsyncStorage() {
  const store = new Map();
  let writeCount = 0;

  return {
    async getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async setItem(key, value) {
      writeCount += 1;
      store.set(key, String(value));
    },
    async removeItem(key) {
      store.delete(key);
    },
    getWriteCount() {
      return writeCount;
    },
    resetWriteCount() {
      writeCount = 0;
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

function matchesFavouriteId(item, itemId) {
  if (!itemId) return false;
  return item.date === itemId || `apod-${item.date}` === itemId;
}

function toFavouriteApodItem(candidate, fallbackSavedAt = Date.now()) {
  if (!isValidApodItem(candidate)) return null;
  const savedAt =
    typeof candidate.savedAt === 'number' && Number.isFinite(candidate.savedAt)
      ? candidate.savedAt
      : fallbackSavedAt;
  return { ...candidate, savedAt };
}

function deduplicateFavourites(candidates) {
  const byDate = new Map();
  for (const entry of candidates) {
    const normalized = toFavouriteApodItem(entry);
    if (!normalized) continue;
    if (!byDate.has(normalized.date)) {
      byDate.set(normalized.date, normalized);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => b.savedAt - a.savedAt);
}

function parseFavouritesPayload(rawJson) {
  if (!rawJson || typeof rawJson !== 'string') return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (Array.isArray(parsed)) return deduplicateFavourites(parsed);
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
      return deduplicateFavourites(parsed.items);
    }
    return [];
  } catch {
    return [];
  }
}

function addFavouriteToList(current, item) {
  if (!isValidApodItem(item)) return { items: current, changed: false };
  if (current.some((existing) => existing.date === item.date)) {
    return { items: current, changed: false };
  }
  return {
    items: [{ ...item, savedAt: Date.now() }, ...current],
    changed: true,
  };
}

function removeFavouriteFromList(current, itemId) {
  const next = current.filter((item) => !matchesFavouriteId(item, itemId));
  if (next.length === current.length) return { items: current, changed: false };
  return { items: next, changed: true };
}

function createFavouritesManager(storage) {
  let items = [];
  let writeQueue = Promise.resolve(true);

  const persist = (nextItems) => {
    writeQueue = writeQueue.then(async () => {
      await storage.setItem(
        FAVOURITES_STORAGE_KEY,
        JSON.stringify({
          version: FAVOURITES_SCHEMA_VERSION,
          items: deduplicateFavourites(nextItems),
          updatedAt: Date.now(),
        })
      );
      return true;
    });
    return writeQueue;
  };

  return {
    async hydrate() {
      const raw = await storage.getItem(FAVOURITES_STORAGE_KEY);
      items = parseFavouritesPayload(raw);
      return items;
    },
    getItems() {
      return items;
    },
    isFavourite(itemId) {
      return items.some((entry) => matchesFavouriteId(entry, itemId));
    },
    getFavouriteById(itemId) {
      return items.find((entry) => matchesFavouriteId(entry, itemId));
    },
    async addFavourite(item) {
      const { items: next, changed } = addFavouriteToList(items, item);
      if (!changed) return false;
      items = next;
      return persist(next);
    },
    async removeFavourite(itemId) {
      const { items: next, changed } = removeFavouriteFromList(items, itemId);
      if (!changed) return false;
      items = next;
      return persist(next);
    },
  };
}

describe('Favourites Feature (@orbit/favourites)', () => {
  let storage;
  const apodOne = {
    date: '2026-12-08',
    title: 'Andromeda Galactic Core',
    explanation: 'High-resolution mosaic of M31.',
    media_type: 'image',
    url: 'https://assets.science.nasa.gov/m31.jpg',
    hdurl: 'https://assets.science.nasa.gov/m31_hd.jpg',
    permalink: 'https://science.nasa.gov/m31/',
  };

  const apodTwo = {
    date: '2026-12-09',
    title: 'Saturn Hexagon Storm',
    explanation: 'Polar jet stream on Saturn.',
    media_type: 'image',
    url: 'https://assets.science.nasa.gov/saturn.jpg',
    hdurl: 'https://assets.science.nasa.gov/saturn_hd.jpg',
    permalink: 'https://science.nasa.gov/saturn/',
  };

  beforeEach(() => {
    storage = createMockAsyncStorage();
  });

  it('starts with an empty favourites list when storage is empty', async () => {
    const manager = createFavouritesManager(storage);
    const loaded = await manager.hydrate();
    assert.deepStrictEqual(loaded, []);
    assert.strictEqual(manager.getItems().length, 0);
  });

  it('adds a favourite and persists it under @orbit/favourites', async () => {
    const manager = createFavouritesManager(storage);
    await manager.hydrate();

    const added = await manager.addFavourite(apodOne);
    assert.strictEqual(added, true);
    assert.strictEqual(manager.isFavourite('2026-12-08'), true);
    assert.strictEqual(manager.isFavourite('apod-2026-12-08'), true);

    const raw = await storage.getItem('@orbit/favourites');
    assert.ok(raw);
    const parsed = JSON.parse(raw);
    assert.strictEqual(parsed.items.length, 1);
    assert.strictEqual(parsed.items[0].title, apodOne.title);
  });

  it('prevents duplicate favourites and avoids unnecessary storage writes', async () => {
    const manager = createFavouritesManager(storage);
    await manager.hydrate();

    await manager.addFavourite(apodOne);
    assert.strictEqual(storage.getWriteCount(), 1);

    const duplicateResult = await manager.addFavourite(apodOne);
    assert.strictEqual(duplicateResult, false);
    assert.strictEqual(manager.getItems().length, 1);
    assert.strictEqual(storage.getWriteCount(), 1);
  });

  it('removes a favourite and synchronizes AsyncStorage without writing on no-op', async () => {
    const manager = createFavouritesManager(storage);
    await manager.hydrate();

    await manager.addFavourite(apodOne);
    await manager.addFavourite(apodTwo);
    storage.resetWriteCount();

    const removed = await manager.removeFavourite('2026-12-08');
    assert.strictEqual(removed, true);
    assert.strictEqual(manager.getItems().length, 1);
    assert.strictEqual(manager.isFavourite('2026-12-08'), false);
    assert.strictEqual(storage.getWriteCount(), 1);

    const noopRemove = await manager.removeFavourite('2099-01-01');
    assert.strictEqual(noopRemove, false);
    assert.strictEqual(storage.getWriteCount(), 1);
  });

  it('restores favourites after simulated app restart offline', async () => {
    const sessionOne = createFavouritesManager(storage);
    await sessionOne.hydrate();
    await sessionOne.addFavourite(apodOne);
    await sessionOne.addFavourite(apodTwo);

    // Simulate cold restart offline with a new manager reading same AsyncStorage
    const sessionTwo = createFavouritesManager(storage);
    const restored = await sessionTwo.hydrate();

    assert.strictEqual(restored.length, 2);
    const detailsItem = sessionTwo.getFavouriteById('2026-12-09');
    assert.ok(detailsItem);
    assert.strictEqual(detailsItem.title, apodTwo.title);
    assert.strictEqual(detailsItem.explanation, apodTwo.explanation);
  });

  it('handles corrupted storage JSON and malformed entries safely', async () => {
    await storage.setItem(FAVOURITES_STORAGE_KEY, '{not-valid-json');
    const manager1 = createFavouritesManager(storage);
    assert.deepStrictEqual(await manager1.hydrate(), []);

    await storage.setItem(
      FAVOURITES_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        items: [
          { date: '', title: 'Broken Item' },
          { ...apodOne, savedAt: 1000 },
          { ...apodOne, savedAt: 900 }, // duplicate date
        ],
      })
    );
    const manager2 = createFavouritesManager(storage);
    const recovered = await manager2.hydrate();
    assert.strictEqual(recovered.length, 1);
    assert.strictEqual(recovered[0].date, apodOne.date);
  });

  it('saves and removes video APOD entries without thumbnail_url using @orbit/favourites', async () => {
    const videoApod = {
      date: '2026-12-09',
      title: 'Gaia Discovers Thousands of Potential Exoplanets',
      explanation: 'Video depicting 963 twinkling lights across the Milky Way.',
      media_type: 'video',
      url: 'https://assets.science.nasa.gov/dynamicimage/gaia_4k.jpg',
      hdurl: 'https://assets.science.nasa.gov/dynamicimage/gaia_4k.jpg',
      permalink: 'https://science.nasa.gov/image-article/apod-2026-december-9-gaia/',
    };

    const manager = createFavouritesManager(storage);
    await manager.hydrate();

    const saved = await manager.addFavourite(videoApod);
    assert.strictEqual(saved, true);
    assert.strictEqual(manager.isFavourite('2026-12-09'), true);

    const restoredManager = createFavouritesManager(storage);
    const restored = await restoredManager.hydrate();
    assert.strictEqual(restored.length, 1);
    assert.strictEqual(restored[0].media_type, 'video');
    assert.strictEqual(restored[0].title, videoApod.title);

    const removed = await restoredManager.removeFavourite('2026-12-09');
    assert.strictEqual(removed, true);
    assert.strictEqual(restoredManager.isFavourite('2026-12-09'), false);
  });

  it('keeps rapid add/remove sequences synchronized with persistent storage', async () => {
    const manager = createFavouritesManager(storage);
    await manager.hydrate();

    await Promise.all([
      manager.addFavourite(apodOne),
      manager.addFavourite(apodTwo),
      manager.removeFavourite(apodOne.date),
    ]);

    const restarted = createFavouritesManager(storage);
    const persisted = await restarted.hydrate();
    assert.strictEqual(persisted.length, 1);
    assert.strictEqual(persisted[0].date, apodTwo.date);
  });
});
