const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const ROOT_DIR = path.resolve(__dirname, '../../../..');

function createMockSecureStore() {
  const store = new Map();
  let failingDeleteKey = null;

  return {
    async setItemAsync(key, value) {
      store.set(key, String(value));
    },
    async getItemAsync(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async deleteItemAsync(key) {
      if (failingDeleteKey && key === failingDeleteKey) {
        throw new Error(`Delete failure for ${key}`);
      }
      store.delete(key);
    },
    _store: store,
    _setFailingDeleteKey(key) {
      failingDeleteKey = key;
    },
  };
}

function createMockAsyncStorage() {
  const store = new Map();
  return {
    async setItem(key, value) {
      store.set(key, String(value));
    },
    async getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async removeItem(key) {
      store.delete(key);
    },
    async clear() {
      store.clear();
    },
    _store: store,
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
        jsx: ts.JsxEmit.React,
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

describe('Authentication Logout, Session Clearing & Navigation Flow', () => {
  let mockSecureStore;
  let mockAsyncStorage;
  let tokenStorageMod;
  let authSessionMod;
  let authApiMod;
  let rootNavigatorMod;

  const sampleUser = {
    id: 1,
    username: 'emilys',
    email: 'emily.johnson@x.dummyjson.com',
    firstName: 'Emily',
    lastName: 'Johnson',
  };

  beforeEach(() => {
    mockSecureStore = createMockSecureStore();
    mockAsyncStorage = createMockAsyncStorage();

    const mocks = {
      'expo-secure-store': mockSecureStore,
      '@react-native-async-storage/async-storage': {
        __esModule: true,
        default: mockAsyncStorage,
      },
      react: {
        __esModule: true,
        default: { createElement: () => null },
      },
      'react-native': {
        View: 'View',
        Text: 'Text',
        ActivityIndicator: 'ActivityIndicator',
        StyleSheet: { create: (styles) => styles },
      },
      '@react-navigation/native': {
        DarkTheme: { colors: {} },
        NavigationContainer: 'NavigationContainer',
      },
      './AuthNavigator': { AuthNavigator: 'AuthNavigator' },
      './MainNavigator': { MainNavigator: 'MainNavigator' },
      '../features/auth/context/AuthContext': {
        useAuth: () => ({ isLoading: false, isAuthenticated: false }),
      },
    };

    tokenStorageMod = loadTsGraph('src/features/auth/services/tokenStorage.ts', mocks);
    authSessionMod = loadTsGraph('src/features/auth/services/authSession.ts', mocks);
    authApiMod = loadTsGraph('src/features/auth/services/authApi.ts', mocks);
    rootNavigatorMod = loadTsGraph('src/navigation/RootNavigator.tsx', mocks);
  });

  it('opens Home automatically on startup when a valid stored session exists and opens Login when missing or invalid', async () => {
    // 1. Startup with no stored session -> displays Login ('auth')
    const emptyStartup = await authSessionMod.restoreStoredAuthSession();
    assert.deepStrictEqual(emptyStartup, {
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
    assert.strictEqual(
      rootNavigatorMod.resolveRootNavigatorTarget(emptyStartup.isLoading, emptyStartup.isAuthenticated),
      'auth'
    );

    // 2. Startup with valid stored session -> opens Home ('main')
    await tokenStorageMod.tokenStorage.saveAuthSession('jwt-access', 'jwt-refresh', sampleUser);

    assert.strictEqual(mockSecureStore._store.get('astrion_auth_token'), 'jwt-access');
    assert.strictEqual(mockSecureStore._store.get('astrion_refresh_token'), 'jwt-refresh');
    assert.ok(mockSecureStore._store.has('astrion_auth_user'));

    const restored = await authSessionMod.restoreStoredAuthSession();
    assert.strictEqual(restored.isAuthenticated, true);
    assert.strictEqual(restored.isLoading, false);
    assert.strictEqual(restored.token, 'jwt-access');
    assert.deepStrictEqual(restored.user, sampleUser);
    assert.strictEqual(
      rootNavigatorMod.resolveRootNavigatorTarget(restored.isLoading, restored.isAuthenticated),
      'main'
    );

    // 3. Invalid placeholder tokens ('null' / whitespace) reject session restoration
    await mockSecureStore.setItemAsync('astrion_auth_token', 'null');
    const nullTokenRestored = await authSessionMod.restoreStoredAuthSession();
    assert.strictEqual(nullTokenRestored.isAuthenticated, false);
    assert.strictEqual(
      rootNavigatorMod.resolveRootNavigatorTarget(nullTokenRestored.isLoading, nullTokenRestored.isAuthenticated),
      'auth'
    );

    // 4. Malformed user JSON safely rejects session restoration
    await mockSecureStore.setItemAsync('astrion_auth_token', 'jwt-access');
    await mockSecureStore.setItemAsync('astrion_auth_user', '{broken-json');
    const invalidRestored = await authSessionMod.restoreStoredAuthSession();
    assert.strictEqual(invalidRestored.isAuthenticated, false);
    assert.strictEqual(invalidRestored.token, null);
    assert.strictEqual(invalidRestored.user, null);
  });

  it('clears all SecureStore auth keys on logout and keeps user logged out on restart', async () => {
    await tokenStorageMod.tokenStorage.saveAuthSession('jwt-access', 'jwt-refresh', sampleUser);

    const loggedOutState = await authSessionMod.clearStoredAuthSession();
    assert.deepStrictEqual(loggedOutState, {
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });

    assert.strictEqual(mockSecureStore._store.has('astrion_auth_token'), false);
    assert.strictEqual(mockSecureStore._store.has('astrion_refresh_token'), false);
    assert.strictEqual(mockSecureStore._store.has('astrion_auth_user'), false);

    // Simulated cold restart after logout remains unauthenticated on Login screen
    const afterRestart = await authSessionMod.restoreStoredAuthSession();
    assert.deepStrictEqual(afterRestart, {
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
    assert.strictEqual(
      rootNavigatorMod.resolveRootNavigatorTarget(afterRestart.isLoading, afterRestart.isAuthenticated),
      'auth'
    );
  });

  it('still clears remaining keys and resets auth state if one SecureStore delete rejects', async () => {
    await tokenStorageMod.tokenStorage.saveAuthSession('jwt-access', 'jwt-refresh', sampleUser);
    mockSecureStore._setFailingDeleteKey('astrion_refresh_token');

    const loggedOutState = await authSessionMod.clearStoredAuthSession();
    assert.strictEqual(loggedOutState.isAuthenticated, false);
    assert.strictEqual(loggedOutState.token, null);
    assert.strictEqual(loggedOutState.user, null);
    assert.strictEqual(mockSecureStore._store.has('astrion_auth_token'), false);
    assert.strictEqual(mockSecureStore._store.has('astrion_auth_user'), false);
  });

  it('preserves APOD cache, favourites, saved missions, and saved events across logout', async () => {
    await tokenStorageMod.tokenStorage.saveAuthSession('jwt-access', 'jwt-refresh', sampleUser);

    await mockAsyncStorage.setItem('@orbit/apod-cache', JSON.stringify({ title: 'Orion' }));
    await mockAsyncStorage.setItem('@orbit/favourites', JSON.stringify([{ date: '2026-12-10' }]));
    await mockAsyncStorage.setItem('@orbit/missions-favourites', JSON.stringify(['apollo-11']));
    await mockAsyncStorage.setItem(
      '@orbit/astronomy-events',
      JSON.stringify({ savedEventIds: ['2026-12-14-geminids-meteor-shower'], reminders: {} })
    );

    await authSessionMod.clearStoredAuthSession();

    assert.ok(await mockAsyncStorage.getItem('@orbit/apod-cache'));
    assert.ok(await mockAsyncStorage.getItem('@orbit/favourites'));
    assert.ok(await mockAsyncStorage.getItem('@orbit/missions-favourites'));
    assert.ok(await mockAsyncStorage.getItem('@orbit/astronomy-events'));
  });

  it('resets navigation root to AuthNavigator (Login) on logout and exposes confirmation-guarded Home logout UI', () => {
    assert.strictEqual(rootNavigatorMod.resolveRootNavigatorTarget(true, false), 'loading');
    assert.strictEqual(rootNavigatorMod.resolveRootNavigatorTarget(false, true), 'main');
    assert.strictEqual(rootNavigatorMod.resolveRootNavigatorTarget(false, false), 'auth');

    const rootSource = fs.readFileSync(path.join(ROOT_DIR, 'src/navigation/RootNavigator.tsx'), 'utf8');
    const authNavSource = fs.readFileSync(path.join(ROOT_DIR, 'src/navigation/AuthNavigator.tsx'), 'utf8');
    const homeSource = fs.readFileSync(path.join(ROOT_DIR, 'src/screens/HomeScreen.tsx'), 'utf8');
    const headerSource = fs.readFileSync(
      path.join(ROOT_DIR, 'src/features/home/components/HomeHeader.tsx'),
      'utf8'
    );

    // Keying NavigationContainer by auth target ensures MainNavigator unmounts and cannot be returned to via Back button
    assert.match(rootSource, /<NavigationContainer\s+key=\{target\}/);
    assert.match(authNavSource, /initialRouteName="Login"/);
    assert.doesNotMatch(authNavSource, /MainTabs|HomeScreen|DetailsScreen/);

    // HomeScreen confirms logout before calling logout(), HomeHeader renders a visible Logout action,
    // and dev-only reset control is strictly gated behind __DEV__
    assert.match(homeSource, /Alert\.alert\(/);
    assert.match(homeSource, /onLogout=\{handleLogout\}/);
    assert.match(homeSource, /__DEV__/);
    assert.match(headerSource, /onPress=\{onLogout\}/);
    assert.match(headerSource, /Log Out/);
  });

  it('supports logging back in with DummyJSON credentials after logout and persists the new session', async () => {
    await tokenStorageMod.tokenStorage.saveAuthSession('old-access', 'old-refresh', sampleUser);
    await authSessionMod.clearStoredAuthSession();

    const afterLogout = await authSessionMod.restoreStoredAuthSession();
    assert.strictEqual(afterLogout.isAuthenticated, false);

    const originalFetch = global.fetch;
    global.fetch = async (url) => {
      assert.match(String(url), /dummyjson\.com\/auth\/login$/);
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            ...sampleUser,
            accessToken: 'fresh-jwt-access',
            refreshToken: 'fresh-jwt-refresh',
          };
        },
      };
    };

    try {
      const response = await authApiMod.authApi.login({
        identifier: 'emilys',
        password: 'emilyspass',
      });
      await tokenStorageMod.tokenStorage.saveAuthSession(
        response.accessToken,
        response.refreshToken,
        sampleUser
      );

      const reauthenticated = await authSessionMod.restoreStoredAuthSession();
      assert.strictEqual(reauthenticated.isAuthenticated, true);
      assert.strictEqual(reauthenticated.token, 'fresh-jwt-access');
      assert.strictEqual(
        mockSecureStore._store.get('astrion_refresh_token'),
        'fresh-jwt-refresh'
      );
      assert.strictEqual(
        rootNavigatorMod.resolveRootNavigatorTarget(
          reauthenticated.isLoading,
          reauthenticated.isAuthenticated
        ),
        'main'
      );
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('gates dev-only session reset to development mode and preserves AsyncStorage data', async () => {
    await tokenStorageMod.tokenStorage.saveAuthSession('jwt-access', 'jwt-refresh', sampleUser);
    await mockAsyncStorage.setItem('@orbit/favourites', JSON.stringify([{ date: '2026-12-10' }]));

    // Production mode must never clear the session
    const prodResult = await authSessionMod.devResetStoredAuthSession(false);
    assert.strictEqual(prodResult, null);
    assert.strictEqual(mockSecureStore._store.has('astrion_auth_token'), true);

    // Development mode clears all 3 SecureStore auth keys without deleting AsyncStorage user data
    const devResult = await authSessionMod.devResetStoredAuthSession(true);
    assert.strictEqual(devResult.isAuthenticated, false);
    assert.strictEqual(mockSecureStore._store.has('astrion_auth_token'), false);
    assert.strictEqual(mockSecureStore._store.has('astrion_refresh_token'), false);
    assert.strictEqual(mockSecureStore._store.has('astrion_auth_user'), false);
    assert.ok(await mockAsyncStorage.getItem('@orbit/favourites'));
  });
});
