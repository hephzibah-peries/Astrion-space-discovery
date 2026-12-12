# AI Tools Usage Disclosure (`AI_USAGE.md`)

This document describes how AI coding assistance was used during the development of **ASTRION – Space & Science Discovery Mobile Application** (IN3210 Assignment 2), and provides concrete examples where AI-generated code was reviewed, tested, and corrected.

---

## 1. AI Tools Used

- **Antigravity / AI Coding Assistants** (used inside the IDE for architectural scaffolding, TypeScript type generation, unit and React Native Testing Library test scaffolding, and debugging assistance).
- **Official Verification Sources:** Expo SDK 58 Documentation, React Navigation Documentation, Redux Toolkit Documentation, DummyJSON API specification, NASA Science APOD endpoint output, and direct physical Android testing via Expo Go.

---

## 2. Tasks Assisted by AI

1. **Feature-Based TypeScript Scaffolding:** Generating initial typed data models, service skeletons, and Redux Toolkit slices (`apodSlice`, `favouritesSlice`, `missionsSlice`, `eventsSlice`).
2. **Offline-First Caching & Storage Serialization:** Drafting schema-versioned AsyncStorage persistence helpers (`@orbit/apod-cache`, `@orbit/favourites`, `@orbit/mission-favourites`, `@orbit/astronomy-events`) and sequential write queues.
3. **UI Components & Accessibility Polish:** Accelerating dark space-themed screen layouts, Feather icon migration (`@expo/vector-icons/Feather`), centralized design tokens (`src/theme/`), and minimum `44pt` touch targets.
4. **Automated Testing Setup:** Authoring Node unit/integration test harnesses as well as Jest + `@testing-library/react-native` component tests (`src/__tests__/components.test.tsx`).
5. **Physical Device Debugging:** Inspecting `expo-notifications` Android SDK 58 behavior and Expo SecureStore session restoration / logout flows.

---

## 3. Examples of Corrected / Changed AI Output (and Why)

### Example 1: Fixing Android Notification Permissions & Channel Handling (`src/features/events/services/eventNotifications.ts`)

- **What AI initially generated:**  
  `ensureNotificationPermission()` initialized the Android channel with `sound: 'default'`, called `Notifications.requestPermissionsAsync()` with **no arguments**, checked only `current.status === 'granted'`, and wrapped the entire channel creation + permission flow inside a single `try { ... } catch { return false; }`.
- **What went wrong during real Android testing (Expo Go):**  
  1. In `expo-notifications` SDK 58 (`NotificationPermissions.js`), calling `requestPermissionsAsync()` without arguments defaults to `{ ios: ... }`, leaving `requestedPermissions['android']` as `undefined` when calling the native Android module.  
  2. Passing `sound: 'default'` caused Android's `NotificationChannelManagerModule` to treat `'default'` as a missing custom bundled sound resource instead of the system default sound (`Settings.System.DEFAULT_NOTIFICATION_URI`, which is used when `sound` is omitted).  
  3. Catching all exceptions into `false` masked channel/API failures as `"Notification permission was not granted"`, and failing to check `canAskAgain === false` prevented directing users to Expo Go's Android Settings when the OS prompt could no longer be shown.
- **How it was corrected and verified:**  
  Refactored into `ensureAstronomyNotificationChannel()` (omitting `sound: 'default'`) and `ensureNotificationPermissionStatus()` which separates channel errors from permission state, checks both `status` and `granted`, passes `{ ios: ..., android: {} }` explicitly to `requestPermissionsAsync`, detects `canAskAgain === false` (`'permission-blocked'`), and adds an **Open Expo Go Settings** action (`Linking.openSettings()`) in `EventDetailScreen.tsx`. Reverified with dedicated tests in `src/features/events/__tests__/events.test.js`.

### Example 2: Adapting NASA APOD Integration & Sanitizing WordPress HTML (`src/features/home/services/nasaApi.ts`)

- **What AI initially assumed:**  
  Early API code assumed the standard `api.nasa.gov/planetary/apod` JSON schema with plain-text `explanation` strings and single-object responses, which frequently fails under shared `DEMO_KEY` rate limits during mobile testing.
- **How it was corrected and verified:**  
  Switched to NASA's Science WordPress APOD endpoint (`https://science.nasa.gov/wp-json/wp/v2/apod-basic/`), implemented defensive array normalization (`selectLatestApodRecord`), `hdurl` and `permalink` extraction, HTML tag stripping and entity decoding (`stripHtml`, `cleanExplanation`, `cleanAttribution`), and safe in-memory + AsyncStorage caching so failed refreshes never overwrite valid saved data.

### Example 3: Replacing React 19 / ESLint `set-state-in-effect` and `useRef` Render Anti-Patterns

- **What AI initially generated:**  
  Components such as `ApodCard.tsx`, `MissionCard.tsx`, and `MissionDetailScreen.tsx` reset `imageError` inside a `useEffect`, and `PlanetSphere.tsx` accessed `useRef(new Animated.Value(1)).current` during render.
- **Why it was changed:**  
  Running ESLint with `eslint-config-expo` (`eslint@9` + `eslint-plugin-react-hooks`) flagged cascading `react-hooks/set-state-in-effect` and `react-hooks/refs` violations. These were refactored to derive error/loading states directly against the active image URI (`failedUri === displayImageUri`) and initialize the `Animated.Value` with `useState(() => new Animated.Value(1))`, eliminating cascading renders and passing `npm run lint` cleanly.
