const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '../../..');

function createMockAsyncStorage() {
  const store = new Map();
  let setCalls = 0;
  let shouldFailSet = false;

  return {
    async getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async setItem(key, value) {
      setCalls += 1;
      if (shouldFailSet) {
        throw new Error('Disk write failure');
      }
      store.set(key, String(value));
    },
    async removeItem(key) {
      store.delete(key);
    },
    getSetCalls() {
      return setCalls;
    },
    resetSetCalls() {
      setCalls = 0;
    },
    setFailWrites(fail) {
      shouldFailSet = fail;
    },
  };
}

function loadTsGraph(entryRelativePath, mocks = {}) {
  const moduleCache = new Map();

  function resolveTsFile(baseRelPath, specifier) {
    const rawTarget = path.normalize(path.join(path.dirname(baseRelPath), specifier));
    const candidates = [`${rawTarget}.ts`, `${rawTarget}.tsx`, rawTarget];
    for (const candidate of candidates) {
      if (fs.existsSync(path.join(ROOT_DIR, candidate)) && fs.statSync(path.join(ROOT_DIR, candidate)).isFile()) {
        return candidate;
      }
    }
    return null;
  }

  function loadModule(relPath) {
    if (moduleCache.has(relPath)) {
      return moduleCache.get(relPath).exports;
    }

    const fullPath = path.join(ROOT_DIR, relPath);
    const source = fs.readFileSync(fullPath, 'utf8');
    const transpiled = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    });

    const mod = { exports: {} };
    moduleCache.set(relPath, mod);

    const localRequire = (specifier) => {
      if (Object.prototype.hasOwnProperty.call(mocks, specifier)) {
        return mocks[specifier];
      }
      if (specifier.startsWith('.')) {
        const resolved = resolveTsFile(relPath, specifier);
        if (resolved) {
          return loadModule(resolved);
        }
      }
      return require(specifier);
    };

    const wrapped = `(function(exports, require, module) {\n${transpiled.outputText}\n})`;
    const compiledFn = vm.runInThisContext(wrapped, { filename: fullPath });
    compiledFn(mod.exports, localRequire, mod);
    return mod.exports;
  }

  return loadModule(entryRelativePath);
}

describe('Redux Toolkit Store, Slices & Async Thunks', () => {
  let mockStorage;
  let mockFetchMode;
  let storeMod;
  let apodSliceMod;
  let favouritesSliceMod;

  const sampleApod = {
    date: '2026-12-10',
    title: 'Horsehead Nebula in Infrared',
    explanation: 'Captured by NASA space observatories.',
    media_type: 'image',
    url: 'https://assets.science.nasa.gov/horsehead.jpg',
    hdurl: 'https://assets.science.nasa.gov/horsehead_hd.jpg',
    permalink: 'https://science.nasa.gov/horsehead/',
  };

  const secondApod = {
    date: '2026-12-09',
    title: 'Gaia Exoplanet Map',
    explanation: 'Exoplanet transit detections across the Milky Way.',
    media_type: 'video',
    url: 'https://assets.science.nasa.gov/gaia.jpg',
    hdurl: 'https://assets.science.nasa.gov/gaia.jpg',
    permalink: 'https://science.nasa.gov/gaia/',
  };

  beforeEach(() => {
    mockStorage = createMockAsyncStorage();
    mockFetchMode = { behavior: 'success', payload: sampleApod };

    global.fetch = async () => {
      if (mockFetchMode.behavior === 'network-error') {
        throw new TypeError('Network request failed');
      }
      if (mockFetchMode.behavior === 'http-500') {
        return {
          ok: false,
          status: 500,
          headers: { get: () => 'application/json' },
          text: async () => JSON.stringify({ message: 'Server error' }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        text: async () => JSON.stringify([mockFetchMode.payload]),
      };
    };

    const mocks = {
      '@react-native-async-storage/async-storage': {
        __esModule: true,
        default: mockStorage,
      },
      'react-redux': {
        useDispatch: Object.assign(() => () => {}, { withTypes: () => () => {} }),
        useSelector: Object.assign(() => ({}), { withTypes: () => () => {} }),
      },
      'react-native': {
        Platform: { OS: 'android' },
      },
      'expo-notifications': {
        AndroidImportance: { DEFAULT: 3 },
        SchedulableTriggerInputTypes: { DATE: 'date' },
        setNotificationHandler() {},
        async setNotificationChannelAsync() {},
        async getPermissionsAsync() {
          return { status: 'granted' };
        },
        async requestPermissionsAsync() {
          return { status: 'granted' };
        },
        async scheduleNotificationAsync() {
          return 'mock-id';
        },
        async cancelScheduledNotificationAsync() {},
        async getAllScheduledNotificationsAsync() {
          return [];
        },
      },
    };

    storeMod = loadTsGraph('src/store/store.ts', mocks);
    apodSliceMod = loadTsGraph('src/store/slices/apodSlice.ts', mocks);
    favouritesSliceMod = loadTsGraph('src/store/slices/favouritesSlice.ts', mocks);
  });

  it('configures Redux store with apod and favourites slices and excludes auth tokens', () => {
    const store = storeMod.createAppStore();
    const state = store.getState();

    assert.ok(state.apod);
    assert.ok(state.favourites);
    assert.strictEqual(state.auth, undefined);
    assert.strictEqual(state.apod.data, null);
    assert.strictEqual(state.apod.isLoading, true);
    assert.deepStrictEqual(state.favourites.items, []);
    assert.strictEqual(state.favourites.isHydrated, false);
  });

  it('hydrates APOD cache and executes fetchApodThunk success and failure transitions', async () => {
    await mockStorage.setItem(
      '@orbit/apod-cache',
      JSON.stringify({
        version: 1,
        latest: secondApod,
        items: { [secondApod.date]: secondApod },
        cachedAt: 1700000000000,
      })
    );

    const store = storeMod.createAppStore();
    await store.dispatch(apodSliceMod.hydrateApodCacheThunk());

    let state = store.getState().apod;
    assert.strictEqual(state.hasHydrated, true);
    assert.strictEqual(state.isFromCache, true);
    assert.strictEqual(state.data.date, secondApod.date);
    assert.strictEqual(state.catalogByDate[secondApod.date].title, secondApod.title);

    // Live fetch succeeds and updates Redux APOD state
    await store.dispatch(apodSliceMod.fetchApodThunk({ forceRefresh: true, isOffline: false }));
    state = store.getState().apod;
    assert.strictEqual(state.data.date, sampleApod.date);
    assert.strictEqual(state.isFromCache, false);
    assert.strictEqual(state.error, null);
    assert.strictEqual(state.isRefreshing, false);

    // Failed refresh preserves valid cached data without replacing it with an error state
    mockFetchMode = { behavior: 'network-error' };
    await store.dispatch(apodSliceMod.fetchApodThunk({ forceRefresh: true, isOffline: false }));
    state = store.getState().apod;
    assert.strictEqual(state.data.date, sampleApod.date);
    assert.strictEqual(state.error, null);
    assert.strictEqual(state.isFromCache, true);
    assert.ok(state.statusNotice);
  });

  it('sets APOD error when initial fetch fails with empty cache', async () => {
    mockFetchMode = { behavior: 'http-500' };
    const store = storeMod.createAppStore();

    await store.dispatch(apodSliceMod.fetchApodThunk({ forceRefresh: false, isOffline: false }));
    const state = store.getState().apod;

    assert.strictEqual(state.data, null);
    assert.strictEqual(state.isLoading, false);
    assert.match(state.error, /planetary servers/i);

    store.dispatch(apodSliceMod.clearApodError());
    assert.strictEqual(store.getState().apod.error, null);
  });

  it('hydrates favourites from @orbit/favourites and handles corrupt JSON safely', async () => {
    await mockStorage.setItem('@orbit/favourites', '{corrupt-json');
    const store1 = storeMod.createAppStore();
    await store1.dispatch(favouritesSliceMod.hydrateFavouritesThunk());
    assert.deepStrictEqual(store1.getState().favourites.items, []);
    assert.strictEqual(store1.getState().favourites.isHydrated, true);

    await mockStorage.setItem(
      '@orbit/favourites',
      JSON.stringify({
        version: 1,
        items: [{ ...sampleApod, savedAt: 1700000001000 }],
        updatedAt: 1700000001000,
      })
    );
    const store2 = storeMod.createAppStore();
    await store2.dispatch(favouritesSliceMod.hydrateFavouritesThunk());
    assert.strictEqual(store2.getState().favourites.items.length, 1);
    assert.strictEqual(store2.getState().favourites.items[0].date, sampleApod.date);
  });

  it('adds, prevents duplicates, toggles, and removes favourites while syncing AsyncStorage', async () => {
    const store = storeMod.createAppStore();
    await store.dispatch(favouritesSliceMod.hydrateFavouritesThunk());
    mockStorage.resetSetCalls();

    // Add first favourite
    await store.dispatch(favouritesSliceMod.addFavouriteThunk(sampleApod));
    assert.strictEqual(store.getState().favourites.items.length, 1);
    assert.strictEqual(mockStorage.getSetCalls(), 1);

    // Duplicate add is prevented by thunk condition without writing to AsyncStorage
    await store.dispatch(favouritesSliceMod.addFavouriteThunk(sampleApod));
    assert.strictEqual(store.getState().favourites.items.length, 1);
    assert.strictEqual(mockStorage.getSetCalls(), 1);

    // Toggle adds second item, then removes it
    const addedResult = await store.dispatch(favouritesSliceMod.toggleFavouriteThunk(secondApod));
    assert.strictEqual(addedResult.payload, true);
    assert.strictEqual(store.getState().favourites.items.length, 2);

    const removedResult = await store.dispatch(favouritesSliceMod.toggleFavouriteThunk(secondApod));
    assert.strictEqual(removedResult.payload, false);
    assert.strictEqual(store.getState().favourites.items.length, 1);

    // Remove remaining item
    await store.dispatch(favouritesSliceMod.removeFavouriteThunk(sampleApod.date));
    assert.strictEqual(store.getState().favourites.items.length, 0);
  });

  it('records non-fatal error notice when AsyncStorage write fails', async () => {
    const store = storeMod.createAppStore();
    await store.dispatch(favouritesSliceMod.hydrateFavouritesThunk());
    mockStorage.setFailWrites(true);

    await store.dispatch(favouritesSliceMod.addFavouriteThunk(sampleApod));
    const state = store.getState().favourites;
    assert.strictEqual(state.items.length, 1);
    assert.match(state.error, /failed to persist/i);
  });
});
