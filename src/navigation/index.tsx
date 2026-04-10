import React from 'react';
import {
  DefaultTheme,
  NavigationContainer,
  Theme,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {RootStackParamList} from './types';
import {TodayScreen} from '@/features/pet-medication/screens/TodayScreen';
import {AddMedicationScreen} from '@/features/pet-medication/screens/AddMedicationScreen';
import {MedicationHistoryScreen} from '@/features/pet-medication/screens/MedicationHistoryScreen';
import {AddPetScreen} from '@/features/pet-medication/screens/AddPetScreen';
import {colors} from '@/shared/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    notification: colors.secondary,
  },
};

export const AppNavigator = () => {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Today"
        screenOptions={{
          headerShown: false,
          contentStyle: {backgroundColor: colors.background},
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="Today" component={TodayScreen} />
        <Stack.Screen name="AddMedication" component={AddMedicationScreen} />
        <Stack.Screen
          name="MedicationHistory"
          component={MedicationHistoryScreen}
        />
        <Stack.Screen name="AddPet" component={AddPetScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
