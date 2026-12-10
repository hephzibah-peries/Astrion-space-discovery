import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from './navigation.types';
import { TabNavigator } from './TabNavigator';
import { DetailsScreen } from '../screens/DetailsScreen';
import { PlanetDetailScreen } from '../screens/PlanetDetailScreen';
import { MissionsExplorerScreen } from '../screens/MissionsExplorerScreen';
import { MissionDetailScreen } from '../screens/MissionDetailScreen';
import { AstronomyEventsScreen } from '../screens/AstronomyEventsScreen';
import { EventDetailScreen } from '../screens/EventDetailScreen';
import { QuizGameplayScreen } from '../screens/QuizGameplayScreen';
import { QuizResultsScreen } from '../screens/QuizResultsScreen';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="PlanetDetail"
        component={PlanetDetailScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="MissionsExplorer"
        component={MissionsExplorerScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="MissionDetail"
        component={MissionDetailScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="AstronomyEvents"
        component={AstronomyEventsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="EventDetail"
        component={EventDetailScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="QuizGameplay"
        component={QuizGameplayScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="QuizResults"
        component={QuizResultsScreen}
        options={{
          animation: 'slide_from_right',
        }}
      />
    </Stack.Navigator>
  );
};
