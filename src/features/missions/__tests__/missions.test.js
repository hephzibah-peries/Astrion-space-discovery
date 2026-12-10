const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { configureStore } = require('@reduxjs/toolkit');

const ROOT_DIR = path.resolve(__dirname, '../../../..');

function createMockAsyncStorage() {
  const store = new Map();
  let setCalls = 0;
  return {
    async getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async setItem(key, value) {
      setCalls += 1;
      store.set(key, String(value));
    },
    getSetCalls() {
      return setCalls;
    },
    resetSetCalls() {
      setCalls = 0;
    },
  };
}

function loadTsGraph(entryRelativePath, mocks = {}) {
  const moduleCache = new Map();

  function resolveTsFile(baseRelPath, specifier) {
    const rawTarget = path.normalize(path.join(path.dirname(baseRelPath), specifier));
    const candidates = [`${rawTarget}.ts`, `${rawTarget}.tsx`, rawTarget];
    for (const candidate of candidates) {
      const abs = path.join(ROOT_DIR, candidate);
      if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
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

describe('NASA Missions Explorer Dataset, Filtering & Redux Persistence', () => {
  let mockStorage;
  let missionsData;
  let missionsUtils;
  let missionsSliceMod;

  beforeEach(() => {
    mockStorage = createMockAsyncStorage();
    const mocks = {
      '@react-native-async-storage/async-storage': {
        __esModule: true,
        default: mockStorage,
      },
    };
    missionsData = loadTsGraph('src/features/missions/data/missionsData.ts', mocks);
    missionsUtils = loadTsGraph('src/features/missions/utils/missionsUtils.ts', mocks);
    missionsSliceMod = loadTsGraph('src/store/slices/missionsSlice.ts', mocks);
  });

  it('validates the curated NASA mission dataset with required missions and statuses', () => {
    const missions = missionsUtils.getAllMissions();
    assert.ok(missions.length >= 8);

    const requiredIds = [
      'apollo-11',
      'artemis-2',
      'artemis-3',
      'perseverance',
      'jwst',
      'voyager-1',
      'voyager-2',
      'hubble',
      'iss',
    ];
    for (const id of requiredIds) {
      assert.ok(missionsUtils.getMissionById(id), `Missing required mission ${id}`);
    }

    const statuses = new Set(missions.map((m) => m.status));
    assert.ok(statuses.has('Active'));
    assert.ok(statuses.has('Completed'));
    assert.ok(statuses.has('Planned'));

    for (const mission of missions) {
      assert.ok(mission.name.length > 0);
      assert.ok(mission.launchDate.length > 0);
      assert.ok(mission.destination.length > 0);
      assert.ok(mission.objectives.length >= 2);
      assert.ok(mission.discoveries.length >= 2);
      assert.ok(mission.interestingFacts.length >= 2);
      assert.match(mission.officialUrl, /^https:\/\/.*nasa\.gov/);
    }
  });

  it('filters missions by search query, category, and status accurately', () => {
    const marsMissions = missionsUtils.filterMissions({ category: 'Mars Exploration' });
    assert.strictEqual(marsMissions.length, 1);
    assert.strictEqual(marsMissions[0].id, 'perseverance');

    const planned = missionsUtils.filterMissions({ status: 'Planned' });
    assert.strictEqual(planned.length, 1);
    assert.strictEqual(planned[0].id, 'artemis-3');

    const voyagers = missionsUtils.filterMissions({ searchQuery: 'interstellar' });
    assert.strictEqual(voyagers.length, 2);

    const empty = missionsUtils.filterMissions({ searchQuery: 'nonexistent-xyz' });
    assert.deepStrictEqual(empty, []);
  });

  it('resolves mission details safely and handles unknown IDs', () => {
    const featured = missionsUtils.getFeaturedMission();
    assert.ok(featured);
    assert.strictEqual(missionsUtils.getMissionById('  JWST ').id, 'jwst');
    assert.strictEqual(missionsUtils.getMissionById('unknown-mission'), undefined);
  });

  it('adds, prevents duplicates, removes, and persists mission favourites in Redux', async () => {
    const store = configureStore({
      reducer: { missions: missionsSliceMod.missionsReducer },
    });

    await store.dispatch(missionsSliceMod.hydrateMissionFavouritesThunk());
    assert.deepStrictEqual(store.getState().missions.favouriteIds, []);
    mockStorage.resetSetCalls();

    await store.dispatch(missionsSliceMod.addMissionFavouriteThunk('jwst'));
    assert.deepStrictEqual(store.getState().missions.favouriteIds, ['jwst']);
    assert.strictEqual(mockStorage.getSetCalls(), 1);

    // Duplicate add is prevented by condition
    await store.dispatch(missionsSliceMod.addMissionFavouriteThunk('jwst'));
    assert.deepStrictEqual(store.getState().missions.favouriteIds, ['jwst']);
    assert.strictEqual(mockStorage.getSetCalls(), 1);

    // Toggle adds another, then removes it
    await store.dispatch(missionsSliceMod.toggleMissionFavouriteThunk('apollo-11'));
    assert.strictEqual(store.getState().missions.favouriteIds.includes('apollo-11'), true);

    await store.dispatch(missionsSliceMod.removeMissionFavouriteThunk('apollo-11'));
    assert.strictEqual(store.getState().missions.favouriteIds.includes('apollo-11'), false);

    // Simulated restart restores persisted @orbit/mission-favourites
    const restartedStore = configureStore({
      reducer: { missions: missionsSliceMod.missionsReducer },
    });
    await restartedStore.dispatch(missionsSliceMod.hydrateMissionFavouritesThunk());
    assert.deepStrictEqual(restartedStore.getState().missions.favouriteIds, ['jwst']);
  });
});
