import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  EventReminderRecord,
  loadPersistedEventsState,
  savePersistedEventsState,
} from '../../features/events/services/eventStorage';
import { getEventById } from '../../features/events/utils/eventsUtils';
import {
  cancelAstronomyEventReminder,
  scheduleAstronomyEventReminder,
  ScheduleReminderFailureReason,
} from '../../features/events/services/eventNotifications';

export interface ReminderFailureInfo {
  eventId: string;
  reason: ScheduleReminderFailureReason;
  canOpenSettings: boolean;
  message: string;
}

export interface EventsReduxState {
  savedEventIds: string[];
  reminders: Record<string, EventReminderRecord>;
  isLoading: boolean;
  isHydrated: boolean;
  error: string | null;
  lastReminderFailure: ReminderFailureInfo | null;
}

export const initialEventsState: EventsReduxState = {
  savedEventIds: [],
  reminders: {},
  isLoading: true,
  isHydrated: false,
  error: null,
  lastReminderFailure: null,
};

interface EventsSliceRootState {
  events: EventsReduxState;
}

let eventsWriteQueue: Promise<boolean> = Promise.resolve(true);

const enqueueEventsSave = (
  savedEventIds: string[],
  reminders: Record<string, EventReminderRecord>
): Promise<boolean> => {
  const nextWrite = eventsWriteQueue.then(() =>
    savePersistedEventsState(savedEventIds, reminders)
  );
  eventsWriteQueue = nextWrite.catch(() => false);
  return nextWrite;
};

export const hydrateEventsThunk = createAsyncThunk<
  { savedEventIds: string[]; reminders: Record<string, EventReminderRecord> },
  void,
  { rejectValue: string }
>('events/hydrate', async (_, { rejectWithValue }) => {
  try {
    return await loadPersistedEventsState();
  } catch {
    return rejectWithValue('Unable to restore saved astronomy events.');
  }
});

export const toggleSavedEventThunk = createAsyncThunk<
  { isSaved: boolean; persisted: boolean },
  string,
  { state: EventsSliceRootState; rejectValue: string }
>('events/toggleSaved', async (eventId, { dispatch, getState, rejectWithValue }) => {
  if (!getState().events.isHydrated) {
    await dispatch(hydrateEventsThunk());
  }

  const event = getEventById(eventId);
  if (!event) {
    return rejectWithValue('Unknown astronomy event.');
  }

  const { savedEventIds, reminders } = getState().events;
  const isSaved = savedEventIds.includes(event.id);
  const persisted = await enqueueEventsSave(savedEventIds, reminders);
  return { isSaved, persisted };
});

export const setEventReminderRecordThunk = createAsyncThunk<
  { persisted: boolean },
  { eventId: string; record: EventReminderRecord | null },
  { state: EventsSliceRootState }
>('events/setReminderRecord', async (_, { getState }) => {
  const { savedEventIds, reminders } = getState().events;
  const persisted = await enqueueEventsSave(savedEventIds, reminders);
  return { persisted };
});

export const scheduleEventReminderThunk = createAsyncThunk<
  { eventId: string; record: EventReminderRecord },
  string,
  { state: EventsSliceRootState; rejectValue: string }
>('events/scheduleReminder', async (eventId, { dispatch, getState, rejectWithValue }) => {
  const event = getEventById(eventId);
  if (!event) {
    return rejectWithValue('Unknown astronomy event.');
  }

  const existing = getState().events.reminders[event.id];
  const result = await scheduleAstronomyEventReminder(event, existing?.notificationId);

  if (!result.ok || !result.record) {
    const message = result.message || 'Unable to schedule event reminder.';
    dispatch(
      setReminderFailure({
        eventId: event.id,
        reason: result.reason || 'scheduling-error',
        canOpenSettings: Boolean(result.canOpenSettings),
        message,
      })
    );
    return rejectWithValue(message);
  }

  await dispatch(setEventReminderRecordThunk({ eventId: event.id, record: result.record }));
  return { eventId: event.id, record: result.record };
});

export const cancelEventReminderThunk = createAsyncThunk<
  { eventId: string },
  string,
  { state: EventsSliceRootState }
>('events/cancelReminder', async (eventId, { dispatch, getState }) => {
  const event = getEventById(eventId);
  const normalizedId = event?.id || eventId.trim().toLowerCase();
  const existing = getState().events.reminders[normalizedId];

  await cancelAstronomyEventReminder(normalizedId, existing?.notificationId);
  await dispatch(setEventReminderRecordThunk({ eventId: normalizedId, record: null }));
  return { eventId: normalizedId };
});

const eventsSlice = createSlice({
  name: 'events',
  initialState: initialEventsState,
  reducers: {
    clearEventsError(state) {
      state.error = null;
    },
    setEventError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    setReminderFailure(state, action: PayloadAction<ReminderFailureInfo | null>) {
      state.lastReminderFailure = action.payload;
    },
    clearReminderFailure(state) {
      state.lastReminderFailure = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scheduleEventReminderThunk.pending, (state) => {
        state.lastReminderFailure = null;
      })
      .addCase(scheduleEventReminderThunk.fulfilled, (state) => {
        state.lastReminderFailure = null;
      })
      .addCase(cancelEventReminderThunk.fulfilled, (state) => {
        state.lastReminderFailure = null;
      })
      .addCase(hydrateEventsThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(hydrateEventsThunk.fulfilled, (state, action) => {
        state.savedEventIds = action.payload.savedEventIds;
        state.reminders = action.payload.reminders;
        state.isLoading = false;
        state.isHydrated = true;
        state.error = null;
      })
      .addCase(hydrateEventsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.isHydrated = true;
        state.error = action.payload || 'Unable to restore saved astronomy events.';
      })
      .addCase(toggleSavedEventThunk.pending, (state, action) => {
        const event = getEventById(action.meta.arg);
        if (!event) return;
        const exists = state.savedEventIds.includes(event.id);
        state.savedEventIds = exists
          ? state.savedEventIds.filter((id) => id !== event.id)
          : [event.id, ...state.savedEventIds];
        state.error = null;
      })
      .addCase(toggleSavedEventThunk.fulfilled, (state, action) => {
        if (!action.payload.persisted) {
          state.error = 'Saved in session, but failed to persist event state.';
        }
      })
      .addCase(setEventReminderRecordThunk.pending, (state, action) => {
        const event = getEventById(action.meta.arg.eventId);
        if (!event) return;
        if (action.meta.arg.record) {
          state.reminders[event.id] = action.meta.arg.record;
        } else {
          delete state.reminders[event.id];
        }
      })
      .addCase(setEventReminderRecordThunk.fulfilled, (state, action) => {
        if (!action.payload.persisted) {
          state.error = 'Reminder updated in session, but failed to persist preferences.';
        }
      });
  },
});

export const {
  clearEventsError,
  setEventError,
  setReminderFailure,
  clearReminderFailure,
} = eventsSlice.actions;
export const eventsReducer = eventsSlice.reducer;
