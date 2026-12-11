import * as SecureStore from 'expo-secure-store';
import { User } from '../types/auth.types';

export const AUTH_STORAGE_KEYS = {
  TOKEN_KEY: 'astrion_auth_token',
  REFRESH_TOKEN_KEY: 'astrion_refresh_token',
  USER_KEY: 'astrion_auth_user',
} as const;

const { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } = AUTH_STORAGE_KEYS;

export const tokenStorage = {
  /**
   * Securely saves JWT tokens and user session data in encrypted storage.
   * Passwords are never stored.
   */
  async saveAuthSession(token: string, refreshToken: string, user: User): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.warn('SecureStore: Failed to save authentication session', error);
    }
  },

  /**
   * Retrieves the stored JWT authentication token.
   */
  async getAuthToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.warn('SecureStore: Failed to retrieve auth token', error);
      return null;
    }
  },

  /**
   * Retrieves the stored user metadata.
   */
  async getStoredUser(): Promise<User | null> {
    try {
      const rawUser = await SecureStore.getItemAsync(USER_KEY);
      if (!rawUser) {
        return null;
      }
      const parsed = JSON.parse(rawUser) as Partial<User> | null;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        typeof parsed.username !== 'string' ||
        parsed.username.trim().length === 0
      ) {
        return null;
      }
      return parsed as User;
    } catch (error) {
      console.warn('SecureStore: Failed to retrieve user session', error);
      return null;
    }
  },

  /**
   * Clears all stored tokens and session data on logout.
   * Only deletes authentication keys in SecureStore; AsyncStorage user data is untouched.
   */
  async clearAuthSession(): Promise<void> {
    const results = await Promise.allSettled([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);

    const rejected = results.filter((result) => result.status === 'rejected');
    if (rejected.length > 0) {
      console.warn('SecureStore: Failed to clear one or more auth session keys');
    }
  },
};
