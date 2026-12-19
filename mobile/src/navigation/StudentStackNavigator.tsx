import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StudentTabParamList } from '../types/navigation.types';
import { StudentTabNavigator } from './StudentTabNavigator';
import { StudentProfileScreen } from '../screens/student/StudentProfileScreen';
import { StudentPurchasesScreen } from '../screens/student/StudentPurchasesScreen';
import { NotificationsScreen } from '../screens/student/NotificationsScreen';
import { PreferencesScreen } from '../screens/student/PreferencesScreen';
import { ProjectDetailsScreen } from '../screens/student/ProjectDetailsScreen';

const Stack = createNativeStackNavigator<StudentTabParamList>();

export const StudentStackNavigator: React.FC = () => {
  return (
    <Stack.Navigator initialRouteName="StudentHome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StudentHome" component={StudentTabNavigator} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Preferences" component={PreferencesScreen} />
      <Stack.Screen name="ProjectDetails" component={ProjectDetailsScreen} />
      <Stack.Screen name="StudentPurchases" component={StudentPurchasesScreen} />
      <Stack.Screen name="Orders" component={StudentPurchasesScreen} />
      <Stack.Screen name="Downloads" component={StudentPurchasesScreen} />
      <Stack.Screen name="MyPurchases" component={StudentPurchasesScreen} />
      <Stack.Screen name="StudentProfile" component={StudentProfileScreen} />
    </Stack.Navigator>
  );
};
