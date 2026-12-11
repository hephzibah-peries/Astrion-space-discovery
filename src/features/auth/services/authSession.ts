import { AuthState } from '../types/auth.types';
import { tokenStorage } from './tokenStorage';

export const UNAUTHENTICATED_AUTH_STATE: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,
};

export const isValidStoredToken = (token: string | null | undefined): token is string => {
  if (typeof token !== 'string') return false;
  const trimmed = token.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
    return false;
  }
  return true;
};

/**
 * Restores an existing authenticated session from Expo SecureStore.
 * Returns unauthenticated state when no valid token and user profile exist.
 */
export const restoreStoredAuthSession = async (): Promise<AuthState> => {
  try {
    const [storedToken, storedUser] = await Promise.all([
      tokenStorage.getAuthToken(),
      tokenStorage.getStoredUser(),
    ]);

    if (isValidStoredToken(storedToken) && storedUser) {
      return {
        user: storedUser,
        token: storedToken,
        isLoading: false,
        isAuthenticated: true,
      };
    }
  } catch (error) {
    console.warn('Session restoration failed:', error);
  }

  return { ...UNAUTHENTICATED_AUTH_STATE };
};

/**
 * Clears authentication tokens and stored user metadata from SecureStore
 * and returns a clean unauthenticated state. Never deletes AsyncStorage user data.
 */
export const clearStoredAuthSession = async (): Promise<AuthState> => {
  try {
    await tokenStorage.clearAuthSession();
  } catch (error) {
    console.warn('Failed to clear auth session cleanly:', error);
  }

  return { ...UNAUTHENTICATED_AUTH_STATE };
};

/**
 * Development-only manual helper for resetting the SecureStore auth session during testing.
 * Never clears AsyncStorage user data and is a strict no-op outside development mode.
 */
export const devResetStoredAuthSession = async (
  isDevMode: boolean = typeof __DEV__ !== 'undefined' && __DEV__
): Promise<AuthState | null> => {
  if (!isDevMode) {
    return null;
  }
  return clearStoredAuthSession();
};
