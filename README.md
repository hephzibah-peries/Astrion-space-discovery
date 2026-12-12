# ASTRION – Space & Science Discovery Mobile Application

> **Explore the Universe, Discover Science.**

ASTRION is a cross-platform React Native + Expo + TypeScript discovery mobile application built for **IN3210 Mobile Applications Development (Assignment 2)** under the **Space & Science** domain with the **Offline-First** twist. Users authenticate via DummyJSON, explore NASA Astronomy Picture of the Day (APOD) discoveries, inspect full telemetry, manage persistent favourites, and continue using cached discoveries, favourites, and offline astronomy modules without an internet connection.

---

## 🛠️ Technology Stack

- **Framework:** [Expo](https://expo.dev/) (SDK 58) & React Native (`0.88`)
- **Language:** TypeScript (`strict: true`)
- **Navigation:** React Navigation v7 (Auth Stack, Main Native Stack, Bottom Tabs with typed route params)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) using `createAsyncThunk`
- **Authentication & Secure Storage:** DummyJSON (`/auth/login`, `/users/add`) + Expo `SecureStore` (`astrion_auth_token`, `astrion_refresh_token`, `astrion_auth_user`)
- **Offline Persistence & Connectivity:** `@react-native-async-storage/async-storage` (`@orbit/apod-cache`, `@orbit/favourites`, `@orbit/mission-favourites`, `@orbit/astronomy-events`) & `@react-native-community/netinfo`
- **UI & Icons:** Centralized theme tokens (`src/theme/`) and `@expo/vector-icons` **Feather** icons (`>= 44pt` touch targets)
- **Code Quality & Testing:** ESLint (`eslint-config-expo`), TypeScript (`tsc --noEmit`), Node unit/integration tests (`node --test`), and Jest + React Native Testing Library (`jest-expo`, `@testing-library/react-native`)

---

## ✨ Implemented Features

1. **Authentication & Secure Session Persistence:**
   - Validated Login & simulated Registration (`POST /auth/login` and `POST /users/add` via DummyJSON).
   - JWT tokens and profile metadata encrypted in Expo `SecureStore` (never AsyncStorage or Redux).
   - Automatic session restoration on startup, user greeting on `HomeHeader`, visible confirmation-guarded Logout clearing all three auth keys while preserving offline user data, and stack reset preventing Android Back navigation to Home after logout.
2. **Typed React Navigation Architecture:**
   - Separate `AuthNavigator` (`Login`, `Register`) and `MainNavigator` wrapping `TabNavigator` (`Home`, `SolarSystem`, `Quiz`, `Favourites`) and deep detail screens (`Details`, `PlanetDetail`, `MissionsExplorer`, `MissionDetail`, `AstronomyEvents`, `EventDetail`, `QuizGameplay`, `QuizResults`) with typed params in `src/navigation/navigation.types.ts`.
3. **NASA APOD Home & Details:**
   - Fetches real NASA APOD telemetry, handles loading (`ApodLoadingState`), error with retry (`ApodErrorState`), empty (`ApodEmptyState`), pull-to-refresh, video vs image media, HTML sanitization, and unavailable/invalid `itemId` fallbacks on `DetailsScreen` (`itemId`-driven resolution).
4. **Offline-First Twist (`@orbit/apod-cache` & `NetworkContext`):**
   - Live NetInfo connectivity monitoring with `ConnectivityBanner` (`Offline Mode Active` / `Back Online`), local persistence of APOD items + metadata under `@orbit/apod-cache`, safe startup hydration when offline, non-destructive error handling (never overwrites valid cached data), and automatic refresh upon reconnection.
5. **Persistent Favourites (`@orbit/favourites`):**
   - Add/remove favourites from Home cards (both image and video APODs) and `DetailsScreen`, deduplicated by APOD `date`, persisted in AsyncStorage (`@orbit/favourites`), and viewable offline in the `Favourites` tab.
6. **Educational Space Modules (Fully Offline):**
   - **Interactive Solar System Explorer:** Sun + 8 planets, illustrative non-to-scale notice, animated `PlanetSphere`, Earth comparison metrics, and Previous/Next navigation.
   - **Offline Space Quiz:** 5 categories across 3 difficulties with single-submission locking, immediate feedback, score tracking, and restart.
   - **NASA Missions Explorer & Astronomy Events Calendar:** Searchable offline NASA missions with persistent favourites (`@orbit/mission-favourites`) and 2026–2027 celestial events (`@orbit/astronomy-events`) with optional local reminders via `expo-notifications`.

---

## 🌌 NASA APOD API Justification

Instead of `api.nasa.gov/planetary/apod` (whose shared `DEMO_KEY` hits tight 30 req/hr & 50 req/day rate limits during evaluation and classroom demos) or Spaceflight News API, ASTRION uses the official public **NASA Science WordPress APOD endpoint**:

`https://science.nasa.gov/wp-json/wp/v2/apod-basic/`

- **Why this API fits the Space & Science domain:** It provides official daily NASA Astronomy Picture of the Day entries including `hdurl`, `thumbnail_url` / video links, publication dates, attribution credits, and NASA article `permalink` URLs without exposing private API secrets in the mobile client.
- **Sanitization & normalization:** `src/features/home/services/nasaApi.ts` strips WordPress HTML tags/entities (`stripHtml`, `cleanExplanation`, `cleanAttribution`), sorts records chronologically (`selectLatestApodRecord`), and maps each entry to ASTRION's `ApodItem` model.

---

## 🧠 State Management & Redux Toolkit Decisions

ASTRION uses **Redux Toolkit (`configureStore`) with `createAsyncThunk`** (`src/store/store.ts`) rather than Redux-Saga or RTK Query:

- **Why `createAsyncThunk` over Redux-Saga / RTK Query:** `createAsyncThunk` integrates directly with TypeScript (`RootState`, `AppDispatch`, `useAppSelector`, `useAppDispatch`) without generator boilerplate (Redux-Saga) and gives fine-grained control over ASTRION's multi-step offline-first pipeline—checking `NetworkContext`, hydrating `@orbit/apod-cache` on cold start, sanitizing WordPress HTML, preserving stale valid cache on failure, and serializing `@orbit/*` AsyncStorage writes.
- **Store Slices:**
  - `apod` (`src/store/slices/apodSlice.ts`): manages featured APOD, `catalogByDate` lookup for `DetailsScreen`, loading/refresh flags, cache timestamps, and status notices.
  - `favourites` (`src/store/slices/favouritesSlice.ts`): manages saved APOD discoveries, deduplication, and `@orbit/favourites` synchronization.
  - `missions` (`src/store/slices/missionsSlice.ts`): manages saved NASA missions (`@orbit/mission-favourites`).
  - `events` (`src/store/slices/eventsSlice.ts`): manages saved celestial events and local reminder state (`@orbit/astronomy-events`).
- **Security Boundary:** Auth JWT tokens (`astrion_auth_token`, `astrion_refresh_token`) and user metadata live strictly in Expo `SecureStore` (`AuthContext`), never in Redux state or AsyncStorage.

---

## 🎯 Key Decisions

1. **Dual-Tier Persistence (SecureStore vs AsyncStorage):**
   Authentication tokens are isolated in encrypted OS keychain/keystore storage via `expo-secure-store`, whereas non-sensitive offline catalog data (`@orbit/apod-cache`, `@orbit/favourites`, `@orbit/mission-favourites`, `@orbit/astronomy-events`) uses schema-validated AsyncStorage payloads. Logging out clears only the three SecureStore auth keys so user favourites and cached discoveries remain intact.
2. **Feature-Based Folder Structure & Separation of Concerns:**
   Domain models, API services, persistence helpers, reusable UI components, and tests are grouped under `src/features/<feature>/`, while React Navigation screens live in `src/screens/`, navigation graphs in `src/navigation/`, central store logic in `src/store/`, and shared design tokens (`colors`, `spacing`, `radii`, `touchTargets`, `typography`) in `src/theme/`.
3. **Resilient Offline-First & Non-Destructive Fallback:**
   When an API refresh fails or the device starts in Airplane mode, `fetchApodThunk` and `persistentApodCache` preserve previously cached APOD entries and surface actionable retry banners (`ConnectivityBanner`) rather than wiping valid cached discoveries. Upon reconnection (`justReconnected`), `HomeScreen` automatically refreshes telemetry.

---

## 📂 Project Architecture

```text
ASTRION/
├── App.tsx                  # Redux Provider, startup cache hydration, Auth & Network providers
├── app.json                 # Expo SDK 58 configuration & plugins
├── eslint.config.js         # Flat ESLint configuration (eslint-config-expo)
├── jest.config.js           # Jest + jest-expo preset configuration
├── src/
│   ├── __tests__/           # Jest + React Native Testing Library component tests
│   ├── features/            # Feature modules (auth, home, offline, favourites, solarSystem, quiz, missions, events)
│   ├── navigation/          # RootNavigator, AuthNavigator, MainNavigator, TabNavigator, typed route params
│   ├── screens/             # Screen components for Home, Details, Favourites, Solar System, Quiz, Missions, Events
│   ├── store/               # Redux Toolkit store, typed hooks, slices, and Redux thunk tests
│   └── theme/               # Centralized colors, spacing, radii, touchTargets, and typography tokens
├── AI_USAGE.md              # AI tool usage disclosure and corrected examples
└── README.md                # Documentation, setup, key decisions, and validation guide
```

---

## 🚀 Setup & Running Locally

### Prerequisites

- **Node.js:** v20+ (v22 recommended)
- **npm:** v10+
- **Expo Go** installed on Android / iOS device on the same Wi-Fi network

### Environment Variables

Optional local configuration template is provided in `.env.example`:

```bash
# Optional NASA Open API key (falls back to DEMO_KEY if omitted)
EXPO_PUBLIC_NASA_API_KEY=DEMO_KEY
```

*(Never commit `.env` files containing real secrets; `.env` is ignored by `.gitignore`.)*

### Installation & Start

```powershell
cd D:\MyProjects\ASTRION
npm install
npx expo start -c
```

Scan the QR code in Expo Go on your physical Android device.

---

## 🔍 Validation, Linting & Testing

- **Run all automated tests (Node unit/integration suites + Jest React Native Testing Library component tests):**
  ```powershell
  npm test
  ```
- **Run only Jest + RNTL component tests (Bonus suite):**
  ```powershell
  npm run test:jest
  ```
- **Run TypeScript strict type checking:**
  ```powershell
  npx tsc --noEmit
  ```
- **Run ESLint:**
  ```powershell
  npm run lint
  ```
- **Validate Expo configuration & project diagnostics:**
  ```powershell
  npx expo config --type public
  npx expo-doctor
  ```

---

## 📸 Screenshots

| Login | Home | Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/01-login.jpg) | ![Home](docs/screenshots/02-home.jpg) | ![Details](docs/screenshots/03-details.jpg) |

| Favourites | Offline-First Twist | Solar System Explorer |
| :---: | :---: | :---: |
| ![Favourites](docs/screenshots/04-favourites.jpg) | ![Offline Mode](docs/screenshots/05-offline-twist.jpg) | ![Solar System Explorer](docs/screenshots/06-solar-system.jpg) |

| Space Quiz | Astronomy Events | Space Missions |
| :---: | :---: | :---: |
| ![Space Quiz](docs/screenshots/07-space-quiz.jpg) | ![Astronomy Events](docs/screenshots/08-astronomy-events.jpg) | ![Space Missions](docs/screenshots/09-space-missions.jpg) |

---

## 📄 License

Academic / Educational Assignment — IN3210 Mobile Applications Development.
