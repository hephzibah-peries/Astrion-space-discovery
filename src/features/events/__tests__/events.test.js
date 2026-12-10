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
  return {
    async getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async setItem(key, value) {
      store.set(key, String(value));
    },
  };
}

function createMockNotifications({ granted = true } = {}) {
  const scheduled = new Map();
  let nextId = 1;
  let permissionStatus = granted ? 'granted' : 'denied';
  const cancelledIds = [];

  return {
    AndroidImportance: { DEFAULT: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    setNotificationHandler() {},
    async setNotificationChannelAsync() {},
    async getPermissionsAsync() {
      return { status: permissionStatus };
    },
    async requestPermissionsAsync() {
      return { status: permissionStatus };
    },
    async scheduleNotificationAsync(request) {
      const id = `notif-${nextId++}`;
      scheduled.set(id, { identifier: id, content: request.content, trigger: request.trigger });
      return id;
    },
    async cancelScheduledNotificationAsync(id) {
      cancelledIds.push(id);
      scheduled.delete(id);
    },
    async getAllScheduledNotificationsAsync() {
      return Array.from(scheduled.values());
    },
    _scheduled: scheduled,
    _cancelledIds: cancelledIds,
    _setPermission(status) {
      permissionStatus = status;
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

describe('Astronomy Events Calendar, Persistence & Reminders', () => {
  let mockStorage;
  let mockNotifications;
  let eventsTypes;
  let eventsUtils;
  let notificationsMod;
  let eventsSliceMod;

  const fixedNow = new Date('2026-12-10T18:00:00Z');

  beforeEach(() => {
    mockStorage = createMockAsyncStorage();
    mockNotifications = createMockNotifications({ granted: true });

    const mocks = {
      '@react-native-async-storage/async-storage': {
        __esModule: true,
        default: mockStorage,
      },
      'react-native': {
        Platform: { OS: 'android' },
      },
      'expo-notifications': mockNotifications,
    };

    eventsTypes = loadTsGraph('src/features/events/types/events.types.ts', mocks);
    eventsUtils = loadTsGraph('src/features/events/utils/eventsUtils.ts', mocks);
    notificationsMod = loadTsGraph('src/features/events/services/eventNotifications.ts', mocks);
    eventsSliceMod = loadTsGraph('src/store/slices/eventsSlice.ts', mocks);
  });

  it('validates all events with explicit years, categories, sources, and Sri Lanka verification safety', () => {
    const events = eventsUtils.getAllAstronomyEvents();
    assert.ok(events.length >= 12);

    const categories = new Set(events.map((e) => e.category));
    for (const requiredCat of eventsTypes.EVENT_CATEGORIES) {
      assert.ok(categories.has(requiredCat), `Missing category ${requiredCat}`);
    }

    for (const event of events) {
      assert.ok(event.year === 2026 || event.year === 2027);
      assert.match(event.dateIso, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(event.displayDate.includes(String(event.year)));
      assert.ok(event.detailedExplanation.length > 20);
      assert.ok(event.whatHappens.length > 10);
      assert.ok(event.howToObserve.length > 10);
      assert.ok(event.interestingFacts.length >= 2);
      assert.strictEqual(event.isSriLankaVisibilityVerified, false);
      assert.match(event.sourceUrl, /^https:\/\//);
    }
  });

  it('separates upcoming and past events and filters by category and month', () => {
    const all = eventsUtils.getAllAstronomyEvents();
    const { upcoming, past } = eventsUtils.splitEventsByTimeline(all, fixedNow);

    assert.ok(upcoming.length > 0);
    assert.ok(past.length > 0);
    assert.ok(upcoming.every((e) => Date.parse(e.dateTimeUtcIso) >= fixedNow.getTime()));
    assert.ok(past.every((e) => Date.parse(e.dateTimeUtcIso) < fixedNow.getTime()));

    const dec2026 = eventsUtils.filterAstronomyEvents({
      monthKey: '2026-12',
      referenceDate: fixedNow,
    });
    assert.ok(dec2026.length >= 3);
    assert.ok(dec2026.every((e) => e.monthKey === '2026-12'));

    const solarUpcoming = eventsUtils.filterAstronomyEvents({
      category: 'Solar Eclipse',
      timeline: 'Upcoming',
      referenceDate: fixedNow,
    });
    assert.ok(solarUpcoming.some((e) => e.id === '2027-08-02-total-solar-eclipse'));
    assert.ok(!solarUpcoming.some((e) => e.id === '2026-08-12-total-solar-eclipse'));
  });

  it('saves and restores events via Redux and @orbit/astronomy-events', async () => {
    const store = configureStore({
      reducer: { events: eventsSliceMod.eventsReducer },
    });

    await store.dispatch(eventsSliceMod.hydrateEventsThunk());
    assert.deepStrictEqual(store.getState().events.savedEventIds, []);

    const eventId = '2026-12-14-geminids-meteor-shower';
    await store.dispatch(eventsSliceMod.toggleSavedEventThunk(eventId));
    assert.deepStrictEqual(store.getState().events.savedEventIds, [eventId]);

    // Simulate cold restart
    const restartedStore = configureStore({
      reducer: { events: eventsSliceMod.eventsReducer },
    });
    await restartedStore.dispatch(eventsSliceMod.hydrateEventsThunk());
    assert.deepStrictEqual(restartedStore.getState().events.savedEventIds, [eventId]);

    // Toggle off removes it
    await restartedStore.dispatch(eventsSliceMod.toggleSavedEventThunk(eventId));
    assert.deepStrictEqual(restartedStore.getState().events.savedEventIds, []);
  });

  it('schedules reminders without duplicates, cancels reminders, and handles denied permissions', async () => {
    const upcomingEvent = eventsUtils.getEventById('2027-08-02-total-solar-eclipse');
    const pastEvent = eventsUtils.getEventById('2026-03-03-total-lunar-eclipse');

    assert.strictEqual(notificationsMod.computeReminderTargetDate(pastEvent, fixedNow), null);
    assert.ok(notificationsMod.computeReminderTargetDate(upcomingEvent, fixedNow) instanceof Date);

    const store = configureStore({
      reducer: { events: eventsSliceMod.eventsReducer },
    });
    await store.dispatch(eventsSliceMod.hydrateEventsThunk());

    // Schedule first reminder
    const res1 = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(eventsSliceMod.scheduleEventReminderThunk.fulfilled.match(res1), true);
    const firstId = store.getState().events.reminders[upcomingEvent.id].notificationId;
    assert.strictEqual(mockNotifications._scheduled.size, 1);

    // Re-scheduling replaces without leaving duplicate notification
    await store.dispatch(eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id));
    assert.strictEqual(mockNotifications._scheduled.size, 1);
    assert.ok(mockNotifications._cancelledIds.includes(firstId));

    // Cancel reminder
    await store.dispatch(eventsSliceMod.cancelEventReminderThunk(upcomingEvent.id));
    assert.strictEqual(store.getState().events.reminders[upcomingEvent.id], undefined);
    assert.strictEqual(mockNotifications._scheduled.size, 0);

    // Permission denied fails gracefully
    mockNotifications._setPermission('denied');
    const deniedAction = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.rejected.match(deniedAction),
      true
    );
    assert.match(deniedAction.payload, /permission was not granted/i);
  });
});
