import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  AuthContextType,
  AuthState,
  LoginCredentials,
  RegisterData,
  SimulatedRegisterResponse,
  User,
} from '../types/auth.types';
import { authApi } from '../services/authApi';
import { tokenStorage } from '../services/tokenStorage';
import {
  clearStoredAuthSession,
  restoreStoredAuthSession,
  UNAUTHENTICATED_AUTH_STATE,
} from '../services/authSession';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isLoggingOutRef = useRef(false);

  // Restore authenticated session from SecureStore on startup
  useEffect(() => {
    let mounted = true;
    const restoreSession = async () => {
      const restored = await restoreStoredAuthSession();
      if (mounted) {
        setState(restored);
      }
    };

    restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await authApi.login(credentials);
      const user: User = {
        id: response.id,
        username: response.username,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        gender: response.gender,
        image: response.image,
      };

      // Persist to SecureStore (never storing plain passwords)
      await tokenStorage.saveAuthSession(response.accessToken, response.refreshToken, user);

      setState({
        user,
        token: response.accessToken,
        isLoading: false,
        isAuthenticated: true,
      });

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Login failed. Please try again.',
      };
    }
  };

  const register = async (
    data: RegisterData
  ): Promise<{ success: boolean; data?: SimulatedRegisterResponse; error?: string }> => {
    try {
      const result = await authApi.register(data);
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Registration simulation failed. Please try again.',
      };
    }
  };

  const logout = async (): Promise<void> => {
    if (isLoggingOutRef.current) {
      return;
    }

    isLoggingOutRef.current = true;
    setIsLoggingOut(true);

    try {
      const nextState = await clearStoredAuthSession();
      setState(nextState);
    } catch {
      setState({ ...UNAUTHENTICATED_AUTH_STATE });
    } finally {
      isLoggingOutRef.current = false;
      setIsLoggingOut(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isLoggingOut,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
