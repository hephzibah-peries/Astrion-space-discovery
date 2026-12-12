import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { render, fireEvent, waitFor } from '@testing-library/react-native';

import { ApodEmptyState } from '../features/home/components/ApodEmptyState';
import { ApodCard } from '../features/home/components/ApodCard';
import { HomeHeader } from '../features/home/components/HomeHeader';
import { FavouriteButton } from '../features/favourites/components/FavouriteButton';
import { ConnectivityBanner } from '../features/offline/components/ConnectivityBanner';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { DetailsScreen } from '../screens/DetailsScreen';
import { apodReducer } from '../store/slices/apodSlice';
import { favouritesReducer } from '../store/slices/favouritesSlice';
import { missionsReducer } from '../store/slices/missionsSlice';
import { eventsReducer } from '../store/slices/eventsSlice';
import { ApodItem } from '../features/home/types/apod.types';

const mockLogin = jest.fn();
const mockRefreshNetworkStatus = jest.fn(async () => ({ isOffline: false }));
let mockNetworkState = {
  isConnected: true,
  isInternetReachable: true,
  isOffline: false,
  justReconnected: false,
  lastCheckedAt: Date.now(),
  refreshNetworkStatus: mockRefreshNetworkStatus,
};

jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted', granted: true, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted', granted: true, canAskAgain: true })),
  scheduleNotificationAsync: jest.fn(async () => 'notif-1'),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
}));

jest.mock('@expo/vector-icons', () => {
  const ReactActual = require('react');
  const { Text } = require('react-native');
  return {
    Feather: ({ name }: { name: string }) =>
      ReactActual.createElement(Text, { testID: `feather-icon-${name}` }, name),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const ReactActual = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: any) =>
      ReactActual.createElement(View, props, children),
    SafeAreaProvider: ({ children }: any) => children,
  };
});

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

jest.mock('../features/offline/context/NetworkContext', () => ({
  useNetworkStatus: () => mockNetworkState,
}));

jest.mock('../features/auth/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    token: null,
    isLoading: false,
    isAuthenticated: false,
    isLoggingOut: false,
    login: mockLogin,
    register: jest.fn(),
    logout: jest.fn(),
  }),
}));

const sampleImageApod: ApodItem = {
  date: '2026-12-10',
  title: 'Pillars of Creation in Infrared',
  explanation: 'Star-forming elephant trunks captured in near-infrared light.',
  url: 'https://science.nasa.gov/wp-content/uploads/example.jpg',
  hdurl: 'https://science.nasa.gov/wp-content/uploads/example-hd.jpg',
  media_type: 'image',
  copyright: 'NASA, ESA, CSA',
  service_version: 'v1',
};

const sampleVideoApod: ApodItem = {
  date: '2026-12-09',
  title: 'Gaia Discovers Thousands of Potential Exoplanets',
  explanation: 'ESA Gaia mission stellar wobble transmission.',
  url: 'https://science.nasa.gov/apod/example-video',
  media_type: 'video',
  service_version: 'v1',
};

describe('ASTRION React Native Testing Library Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNetworkState = {
      isConnected: true,
      isInternetReachable: true,
      isOffline: false,
      justReconnected: false,
      lastCheckedAt: Date.now(),
      refreshNetworkStatus: mockRefreshNetworkStatus,
    };
  });

  it('renders ApodEmptyState (online and offline) and invokes onRefresh', async () => {
    const onRefresh = jest.fn();
    const { getByText, getByRole, rerender } = await render(
      <ApodEmptyState onRefresh={onRefresh} isOffline={false} />
    );

    expect(getByText('No Discovery Available Yet')).toBeTruthy();
    expect(getByText(/Tap below to fetch/i)).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Fetch NASA Astronomy Picture of the Day' }));
    expect(onRefresh).toHaveBeenCalledTimes(1);

    await rerender(<ApodEmptyState onRefresh={onRefresh} isOffline />);
    expect(getByText(/No cached Astronomy Picture of the Day was found/i)).toBeTruthy();
  });

  it('renders ConnectivityBanner offline/reconnected states and triggers retry', async () => {
    mockNetworkState = {
      ...mockNetworkState,
      isConnected: false,
      isInternetReachable: false,
      isOffline: true,
    };
    const onRetry = jest.fn();

    const { getByText, rerender } = await render(
      <ConnectivityBanner onRetry={onRetry} hasCachedData />
    );

    expect(getByText('Offline Mode Active')).toBeTruthy();
    expect(getByText(/Showing cached APOD/i)).toBeTruthy();

    await fireEvent.press(getByText('Retry'));
    await waitFor(() => {
      expect(mockRefreshNetworkStatus).toHaveBeenCalledTimes(1);
      expect(onRetry).toHaveBeenCalledTimes(1);
    });

    mockNetworkState = {
      ...mockNetworkState,
      isOffline: false,
      justReconnected: true,
    };
    await rerender(<ConnectivityBanner onRetry={onRetry} hasCachedData />);
    expect(getByText('Back Online')).toBeTruthy();
  });

  it('renders ApodCard and FavouriteButton for both image and video APODs and handles clicks', async () => {
    const onViewDetails = jest.fn();
    const onToggleFavourite = jest.fn();

    const { getByText, getAllByRole, rerender } = await render(
      <ApodCard
        item={sampleImageApod}
        onViewDetails={onViewDetails}
        isFavourite={false}
        onToggleFavourite={onToggleFavourite}
      />
    );

    expect(getByText('Pillars of Creation in Infrared')).toBeTruthy();
    await fireEvent.press(getByText(/Inspect Telemetry/i));
    expect(onViewDetails).toHaveBeenCalledWith('2026-12-10');

    const saveButtons = getAllByRole('button', { name: 'Save to favourites' });
    expect(saveButtons.length).toBe(2);
    await fireEvent.press(saveButtons[0]);
    expect(onToggleFavourite).toHaveBeenCalledWith(sampleImageApod);

    // Video APOD must still display visible star/favourite actions
    await rerender(
      <ApodCard
        item={sampleVideoApod}
        onViewDetails={onViewDetails}
        isFavourite
        onToggleFavourite={onToggleFavourite}
      />
    );
    expect(getByText('Gaia Discovers Thousands of Potential Exoplanets')).toBeTruthy();
    expect(getAllByRole('button', { name: 'Remove from favourites' }).length).toBe(2);

    const standalonePress = jest.fn();
    const standalone = await render(
      <FavouriteButton isFavourite={false} onPress={standalonePress} compact />
    );
    await fireEvent.press(standalone.getByRole('button', { name: 'Save to favourites' }));
    expect(standalonePress).toHaveBeenCalledTimes(1);
  });

  it('renders HomeHeader explorer details and triggers visible header Logout', async () => {
    const onLogout = jest.fn();
    const { getByText, getByRole } = await render(
      <HomeHeader
        user={{
          id: 1,
          username: 'emilys',
          email: 'emily.johnson@x.dummyjson.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        }}
        isOffline={false}
        onLogout={onLogout}
      />
    );

    expect(getByText('Emily Johnson')).toBeTruthy();
    expect(getByText(/@emilys/)).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Log out of ASTRION' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('validates LoginScreen inputs, supports password toggle, and submits DummyJSON login credentials', async () => {
    mockLogin.mockResolvedValueOnce({ success: true });
    const onNavigateToRegister = jest.fn();
    const { getByText, getByPlaceholderText, getByRole } = await render(
      <LoginScreen onNavigateToRegister={onNavigateToRegister} />
    );

    expect(getByText('ASTRION')).toBeTruthy();
    expect(getByText('Explore the Universe, Discover Science.')).toBeTruthy();
    expect(getByText('Welcome Back, Explorer!')).toBeTruthy();
    expect(getByText('Sign in to continue your journey through the universe.')).toBeTruthy();

    // Empty submission shows validation feedback and does not call login()
    await fireEvent.press(getByRole('button', { name: 'Sign In to ASTRION' }));
    expect(getByText(/Email or username is required/i)).toBeTruthy();
    expect(getByText(/Password is required/i)).toBeTruthy();
    expect(mockLogin).not.toHaveBeenCalled();

    // Password visibility toggle swaps Show -> Hide
    const toggleBtn = getByRole('button', { name: 'Show password' });
    await fireEvent.press(toggleBtn);
    expect(getByRole('button', { name: 'Hide password' })).toBeTruthy();

    await fireEvent.changeText(
      getByPlaceholderText('e.g. emilys or explorer@astrion.space'),
      'emilys'
    );
    await fireEvent.changeText(getByPlaceholderText('Enter your password'), 'emilyspass');
    await fireEvent.press(getByRole('button', { name: 'Sign In to ASTRION' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        identifier: 'emilys',
        password: 'emilyspass',
      });
    });

    await fireEvent.press(getByRole('button', { name: 'New to ASTRION? Create Account' }));
    expect(onNavigateToRegister).toHaveBeenCalledTimes(1);
  });

  it('renders DetailsScreen from Redux by itemId and handles invalid/unavailable IDs cleanly', async () => {
    const testStore = configureStore({
      reducer: {
        apod: apodReducer,
        favourites: favouritesReducer,
        missions: missionsReducer,
        events: eventsReducer,
      },
      preloadedState: {
        apod: {
          data: sampleImageApod,
          catalogByDate: { [sampleImageApod.date]: sampleImageApod },
          isLoading: false,
          isRefreshing: false,
          error: null,
          isFromCache: false,
          cachedAt: Date.now(),
          statusNotice: null,
          hasHydrated: true,
        },
        favourites: {
          items: [],
          isLoading: false,
          isHydrated: true,
          error: null,
        },
      },
    });

    const mockNav = {
      goBack: jest.fn(),
      navigate: jest.fn(),
    } as any;

    const validView = await render(
      <Provider store={testStore}>
        <DetailsScreen
          navigation={mockNav}
          route={{ key: 'Details-1', name: 'Details', params: { itemId: '2026-12-10' } }}
        />
      </Provider>
    );

    expect(validView.getByText('Pillars of Creation in Infrared')).toBeTruthy();
    expect(validView.getByRole('button', { name: 'Save to favourites' })).toBeTruthy();

    await fireEvent.press(validView.getByRole('button', { name: 'Save to favourites' }));
    expect(testStore.getState().favourites.items.length).toBe(1);

    // Invalid / unavailable itemId renders explicit unavailable state rather than fake telemetry
    const invalidView = await render(
      <Provider store={testStore}>
        <DetailsScreen
          navigation={mockNav}
          route={{ key: 'Details-2', name: 'Details', params: { itemId: 'invalid-999' } }}
        />
      </Provider>
    );

    expect(invalidView.getByText('Discovery Item Unavailable')).toBeTruthy();
    expect(invalidView.getByText(/matched ID "invalid-999"/i)).toBeTruthy();
    await fireEvent.press(invalidView.getByRole('button', { name: 'Return to Discoveries Feed' }));
    expect(mockNav.goBack).toHaveBeenCalledTimes(1);
  });
});
