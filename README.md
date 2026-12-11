# ASTRION – Space & Science Discovery Mobile Application

> **Explore the Universe, Discover Science.**

ASTRION is an educational mobile application built with React Native and Expo, crafted to ignite curiosity and make astrophysics, space missions, and planetary science interactive and accessible.

---

## 🛠️ Technology Stack (Foundational Setup)

- **Framework:** [Expo](https://expo.dev/) (SDK 58)
- **Runtime:** [React Native](https://reactnative.dev/) (0.88)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (Strict Mode)
- **Package Manager:** `npm`
- **Navigation:** React Navigation (Auth Stack, Main Stack, Bottom Tabs)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) with `createAsyncThunk`
- **Offline-First Storage & Connectivity:** AsyncStorage (`@orbit/apod-cache`, `@orbit/favourites`), Expo `SecureStore`, `@react-native-community/netinfo`
- **Target Platform:** Android (tested on physical mobile via Expo Go) & iOS

---

## 📂 Project Structure

```text
ASTRION/
├── assets/                  # Icons, splash screens, and image assets
├── App.tsx                  # Root component (Welcome Screen & UI Foundation)
├── app.json                 # Expo project configuration and app metadata
├── index.ts                 # Expo application entry point (registerRootComponent)
├── package.json             # Project dependencies and npm scripts
├── tsconfig.json            # TypeScript compiler configuration (extends expo/tsconfig.base)
└── README.md                # Project documentation and developer guide
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js:** v20+ (recommended v22.x)
- **npm:** v10+
- **Expo Go App:** Installed on your physical Android mobile device from the Google Play Store.
- Both your development machine and your Android phone should be connected to the **same Wi-Fi network**.

### Running the Development Server

1. Open PowerShell or Terminal and navigate to the project root:
   ```bash
   cd D:\MyProjects\ASTRION
   ```

2. Start the Expo development server:
   ```bash
   npx expo start
   ```

3. Open the **Expo Go** application on your Android phone and scan the QR code displayed in your terminal.

---

## 🔍 Validation & Diagnostics

To run health and dependency compatibility checks across your project:

```bash
npx expo-doctor
```

To verify TypeScript types without emitting build artifacts:

```bash
npx tsc --noEmit
```

To run the unit test suite:

```bash
npm test
```

---

## 🛰️ Offline-First Architecture (Feature 005)

- **Connectivity Monitoring:** `NetworkProvider` (`@react-native-community/netinfo`) tracks live online/offline transitions and renders a status banner across screens.
- **Persistent APOD Cache:** Successfully fetched NASA APOD telemetry and recent catalog records are persisted in AsyncStorage under `@orbit/apod-cache`.
- **Safe Fallback:** Failed or offline refreshes never overwrite valid cached APOD entries, allowing seamless viewing of previously fetched discoveries without internet access.

---

## ⭐ Cosmic Favourites (Feature 006)

- **State Management:** `FavouritesProvider` and `useFavourites` manage saved APOD items with immediate UI updates and serialized AsyncStorage writes.
- **Persistent Archive:** Saved discoveries are stored under `@orbit/favourites`, deduplicated by APOD `date`, and restored automatically on app startup even offline.
- **Cross-Screen Integration:** Users can toggle favourites on `HomeScreen` and `DetailsScreen`, and browse or inspect saved items offline via the `Favourites` tab.

---

## 🪐 Interactive Solar System Explorer (Feature 007)

- **Offline Planetary Atlas:** Local TypeScript dataset covering the Sun and all eight planets (`Mercury` through `Neptune`) with NASA-aligned orbital, physical, atmospheric, and moon telemetry (no network required).
- **Interactive Overview & Scale Transparency:** `SolarSystemScreen` provides an interactive orbital strip, highlighted planet preview, Earth comparison, full directory, and an explicit illustrative non-to-scale notice.
- **Planet Details & Paging:** `PlanetDetailScreen` displays comprehensive planetary metrics, moon-count change disclaimers, a dedicated **Did You Know?** section, and boundary-safe Previous/Next navigation.

---

## 🧠 Offline Space Quiz (Feature 008)

- **Local Question Bank:** 50 scientifically accurate questions stored locally in `quizQuestions.ts` across five categories (`Solar System`, `Planets`, `Space Exploration`, `Astronomy`, `General Space Science`) and three difficulty levels (`Easy`, `Medium`, `Hard`).
- **Gameplay & Safeguards:** `useQuiz` (`quizReducer`) enforces single-submission locking, prevents accidental question skips or double scoring, reveals immediate feedback and explanations, and supports session restarts.
- **Screens & Navigation:** `QuizHomeScreen` (in `TabNavigator`), `QuizGameplayScreen`, and `QuizResultsScreen` (in `MainNavigator`) operate 100% offline.

---

## 🧠 Redux Toolkit State Management (Feature 009)

- **Why Redux Toolkit with `createAsyncThunk`:** ASTRION uses Redux Toolkit (`configureStore`) with `createAsyncThunk` rather than Redux-Saga or RTK Query. `createAsyncThunk` avoids the boilerplate and generator complexity of Redux-Saga while integrating directly with our existing offline-first `nasaApi` pipeline (which coordinates NetInfo connectivity checks, `@orbit/apod-cache` restoration, WordPress HTML sanitization, and non-destructive stale-cache fallback) and AsyncStorage `@orbit/favourites` write serialization.
- **Store Configuration:** `src/store/store.ts` configures the central store (`apod` and `favourites` reducers) with typed `RootState`, `AppDispatch`, and `useAppSelector` / `useAppDispatch` hooks in `src/store/hooks.ts`. `App.tsx` wraps the tree with `<Provider store={store}>` and dispatches `hydrateApodCacheThunk()` and `hydrateFavouritesThunk()` on startup.
- **Managed Shared State:**
  - `apod` slice (`src/store/slices/apodSlice.ts`): manages latest NASA APOD telemetry, `catalogByDate` lookup for `DetailsScreen`, loading/refreshing flags, cache timestamps, and offline fallback notices via `hydrateApodCacheThunk` and `fetchApodThunk`.
  - `favourites` slice (`src/store/slices/favouritesSlice.ts`): manages saved APOD discoveries, duplicate-prevention conditions, and synchronized AsyncStorage writes (`@orbit/favourites`) via `hydrateFavouritesThunk`, `addFavouriteThunk`, `removeFavouriteThunk`, and `toggleFavouriteThunk`.
- **Intentional Boundaries (Security & Simplicity):**
  - Authentication JWT tokens remain strictly isolated in Expo `SecureStore` via `AuthContext`—never persisted in AsyncStorage or Redux state.
  - Ephemeral screen-local state (such as active planet selection in `SolarSystemScreen` and single-session `useQuiz` gameplay state) remains local rather than polluting the global store.
- **Offline & Persistence Synergy:** Redux acts as the reactive in-memory source of truth across `HomeScreen`, `DetailsScreen`, and `FavouritesScreen`, while AsyncStorage (`@orbit/apod-cache` and `@orbit/favourites`) continues handling durable offline persistence. Failed refreshes preserve valid cached Redux APOD data instead of overwriting it with error states.

---

## 🚀 NASA Missions Explorer & Astronomy Events Calendar (Feature 010)

- **Space Missions Explorer (`MissionsExplorerScreen`, `MissionDetailScreen`):** Local NASA mission catalog covering Apollo 11, Artemis II, Artemis III, Mars Perseverance Rover, James Webb Space Telescope, Voyager 1 & 2, Hubble Space Telescope, and the International Space Station with search, category/status filters, offline image fallbacks, and Redux-backed persistent favourites (`@orbit/mission-favourites`).
- **Astronomy Events Calendar (`AstronomyEventsScreen`, `EventDetailScreen`):** Verified 2026–2027 eclipses, meteor shower peaks, lunar phases, and planetary conjunctions with month/date & category browsing, upcoming/past separation, clear regional visibility notes, and Redux-backed saved events (`@orbit/astronomy-events`).
- **Optional Local Event Reminders (`expo-notifications`):** On-demand notification permission request when enabling a reminder for an upcoming event, duplicate-notification prevention, graceful denial handling, and reminder cancellation.
- **Unified Favourites Hub:** `FavouritesScreen` includes segmented tabs (`APOD`, `Missions`, `Events`) so all saved items remain accessible offline.

---

## 📄 License

Academic / Educational Assignment - Information Technology Degree.
