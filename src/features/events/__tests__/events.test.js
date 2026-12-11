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

function createMockNotifications({ granted = true, canAskAgain = true } = {}) {
  const scheduled = new Map();
  let nextId = 1;
  let permissionState = {
    status: granted ? 'granted' : 'denied',
    granted,
    canAskAgain,
  };
  let nextRequestState = null;
  let getPermissionsError = null;
  let scheduleError = null;
  const cancelledIds = [];
  const callLog = [];

  return {
    AndroidImportance: { DEFAULT: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    setNotificationHandler() {},
    async setNotificationChannelAsync(channelId, config) {
      callLog.push({ method: 'setNotificationChannelAsync', channelId, config });
    },
    async getPermissionsAsync() {
      callLog.push({ method: 'getPermissionsAsync' });
      if (getPermissionsError) {
        throw getPermissionsError;
      }
      return { ...permissionState };
    },
    async requestPermissionsAsync(permissionsArg) {
      callLog.push({ method: 'requestPermissionsAsync', permissionsArg });
      if (nextRequestState) {
        permissionState = { ...nextRequestState };
        nextRequestState = null;
      }
      return { ...permissionState };
    },
    async scheduleNotificationAsync(request) {
      callLog.push({ method: 'scheduleNotificationAsync', request });
      if (scheduleError) {
        throw scheduleError;
      }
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
    _callLog: callLog,
    _setPermission(statusOrState, maybeCanAskAgain = true, maybeGranted) {
      if (typeof statusOrState === 'object' && statusOrState !== null) {
        permissionState = {
          status: statusOrState.status ?? 'denied',
          granted:
            typeof statusOrState.granted === 'boolean'
              ? statusOrState.granted
              : statusOrState.status === 'granted',
          canAskAgain: statusOrState.canAskAgain ?? true,
        };
        return;
      }
      const isGranted =
        typeof maybeGranted === 'boolean' ? maybeGranted : statusOrState === 'granted';
      permissionState = {
        status: statusOrState,
        granted: isGranted,
        canAskAgain: maybeCanAskAgain,
      };
    },
    _setNextRequestPermission(nextState) {
      nextRequestState = nextState;
    },
    _setGetPermissionsError(error) {
      getPermissionsError = error;
    },
    _setScheduleError(error) {
      scheduleError = error;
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

    // Permission denied with canAskAgain=true prompts and fails gracefully
    mockNotifications._callLog.length = 0;
    mockNotifications._setPermission({ status: 'denied', granted: false, canAskAgain: true });
    const deniedAction = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.rejected.match(deniedAction),
      true
    );
    assert.match(deniedAction.payload, /permission was not granted/i);
    assert.strictEqual(store.getState().events.lastReminderFailure.reason, 'permission-denied');

    const channelIdx = mockNotifications._callLog.findIndex(
      (entry) => entry.method === 'setNotificationChannelAsync'
    );
    const getPermIdx = mockNotifications._callLog.findIndex(
      (entry) => entry.method === 'getPermissionsAsync'
    );
    const reqPermIdx = mockNotifications._callLog.findIndex(
      (entry) => entry.method === 'requestPermissionsAsync'
    );
    assert.ok(channelIdx !== -1);
    assert.ok(getPermIdx > channelIdx);
    assert.ok(reqPermIdx > getPermIdx);
    const reqCall = mockNotifications._callLog[reqPermIdx];
    assert.deepStrictEqual(reqCall.permissionsArg.android, {});
  });

  it('handles undetermined->granted prompts, permanently denied settings guidance, and retry after enabling in Android Settings', async () => {
    const upcomingEvent = eventsUtils.getEventById('2027-08-02-total-solar-eclipse');
    const store = configureStore({
      reducer: { events: eventsSliceMod.eventsReducer },
    });
    await store.dispatch(eventsSliceMod.hydrateEventsThunk());

    // Keep saved event offline working regardless of notification state
    await store.dispatch(eventsSliceMod.toggleSavedEventThunk(upcomingEvent.id));
    assert.deepStrictEqual(store.getState().events.savedEventIds, [upcomingEvent.id]);

    // 1. Undetermined -> prompt grants permission -> schedules cleanly
    mockNotifications._setPermission({ status: 'undetermined', granted: false, canAskAgain: true });
    mockNotifications._setNextRequestPermission({
      status: 'granted',
      granted: true,
      canAskAgain: true,
    });
    const promptGranted = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.fulfilled.match(promptGranted),
      true
    );
    assert.strictEqual(store.getState().events.lastReminderFailure, null);
    await store.dispatch(eventsSliceMod.cancelEventReminderThunk(upcomingEvent.id));

    // 2. Permanently denied (canAskAgain=false): skips OS prompt and directs user to Expo Go settings
    mockNotifications._callLog.length = 0;
    mockNotifications._setPermission({ status: 'denied', granted: false, canAskAgain: false });
    const blockedAction = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.rejected.match(blockedAction),
      true
    );
    assert.match(blockedAction.payload, /expo go/i);
    assert.strictEqual(
      store.getState().events.lastReminderFailure.reason,
      'permission-blocked'
    );
    assert.strictEqual(store.getState().events.lastReminderFailure.canOpenSettings, true);
    assert.strictEqual(
      mockNotifications._callLog.some((entry) => entry.method === 'requestPermissionsAsync'),
      false
    );

    // 3. User enables notifications in Android Settings and retries: getPermissionsAsync recognizes granted state immediately
    mockNotifications._callLog.length = 0;
    mockNotifications._setPermission({ status: 'granted', granted: true, canAskAgain: true });
    const retryGranted = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.fulfilled.match(retryGranted),
      true
    );
    assert.strictEqual(store.getState().events.lastReminderFailure, null);
    assert.strictEqual(
      mockNotifications._callLog.some((entry) => entry.method === 'getPermissionsAsync'),
      true
    );
    assert.strictEqual(
      mockNotifications._callLog.some((entry) => entry.method === 'requestPermissionsAsync'),
      false
    );
    assert.strictEqual(mockNotifications._scheduled.size, 1);
    assert.deepStrictEqual(store.getState().events.savedEventIds, [upcomingEvent.id]);
  });

  it('distinguishes permission check errors and scheduling errors without breaking saved events', async () => {
    const upcomingEvent = eventsUtils.getEventById('2027-08-02-total-solar-eclipse');
    const store = configureStore({
      reducer: { events: eventsSliceMod.eventsReducer },
    });
    await store.dispatch(eventsSliceMod.hydrateEventsThunk());
    await store.dispatch(eventsSliceMod.toggleSavedEventThunk(upcomingEvent.id));

    // Permission check throws native error -> permission-error (not masked as permission-denied)
    mockNotifications._setGetPermissionsError(new Error('Permissions module busy'));
    const permErrorAction = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.rejected.match(permErrorAction),
      true
    );
    assert.strictEqual(
      store.getState().events.lastReminderFailure.reason,
      'permission-error'
    );
    mockNotifications._setGetPermissionsError(null);

    // Scheduling throws -> scheduling-error while saved event stays persisted
    mockNotifications._setPermission({ status: 'granted', granted: true, canAskAgain: true });
    mockNotifications._setScheduleError(new Error('Alarm scheduler unavailable'));
    const schedErrorAction = await store.dispatch(
      eventsSliceMod.scheduleEventReminderThunk(upcomingEvent.id)
    );
    assert.strictEqual(
      eventsSliceMod.scheduleEventReminderThunk.rejected.match(schedErrorAction),
      true
    );
    assert.strictEqual(
      store.getState().events.lastReminderFailure.reason,
      'scheduling-error'
    );
    assert.deepStrictEqual(store.getState().events.savedEventIds, [upcomingEvent.id]);
  });
});
