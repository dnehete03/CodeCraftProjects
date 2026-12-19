import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { StudentTabParamList } from '../types/navigation.types';
import { StudentHomeScreen } from '../screens/student/StudentHomeScreen';
import { StudentProjectsScreen } from '../screens/student/StudentProjectsScreen';
import { StudentWishlistScreen } from '../screens/student/StudentWishlistScreen';
import { StudentPurchasesScreen } from '../screens/student/StudentPurchasesScreen';
import { StudentProfileScreen } from '../screens/student/StudentProfileScreen';
import { ProjectDetailsScreen } from '../screens/student/ProjectDetailsScreen';
import { useTheme } from '../context/ThemeContext';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator<StudentTabParamList>();

export const StudentTabNavigator: React.FC = () => {
  const { themeColors } = useTheme();

  return (
    <Tab.Navigator
      initialRouteName="StudentHome"
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: themeColors.surface,
          borderTopColor: themeColors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.primary[500],
        tabBarInactiveTintColor: themeColors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="StudentHome"
        component={StudentHomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="StudentProjects"
        component={StudentProjectsScreen}
        options={{
          tabBarLabel: 'Projects',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>⚡</Text>,
        }}
      />
      <Tab.Screen
        name="StudentWishlist"
        component={StudentWishlistScreen}
        options={{
          tabBarLabel: 'Wishlist',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>❤️</Text>,
        }}
      />
      <Tab.Screen
        name="StudentPurchases"
        component={StudentPurchasesScreen}
        options={{
          tabBarLabel: 'Purchases',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📦</Text>,
        }}
      />
      <Tab.Screen
        name="StudentProfile"
        component={StudentProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>👤</Text>,
        }}
      />
      <Tab.Screen
        name="ProjectDetails"
        component={ProjectDetailsScreen}
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />
    </Tab.Navigator>
  );
};
