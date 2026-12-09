import React from 'react';
import { StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { TabParamList } from './navigation.types';
import { HomeScreen } from '../screens/HomeScreen';
import { SolarSystemScreen } from '../screens/SolarSystemScreen';
import { QuizHomeScreen } from '../screens/QuizHomeScreen';
import { FavouritesScreen } from '../screens/FavouritesScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator<TabParamList>();

export const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Discoveries',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'planet' : 'planet-outline'}
              size={size + 1}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="SolarSystem"
        component={SolarSystemScreen}
        options={{
          tabBarLabel: 'Solar System',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'globe' : 'globe-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Quiz"
        component={QuizHomeScreen}
        options={{
          tabBarLabel: 'Quiz',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'school' : 'school-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{
          tabBarLabel: 'Favourites',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'bookmark' : 'bookmark-outline'}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 88 : 64,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
