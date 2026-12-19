import React, { useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation.types';
import { useAuth } from '../context/AuthContext';
import { SplashScreen } from '../screens/common/SplashScreen';
import { AuthNavigator } from './AuthNavigator';
import { StudentStackNavigator } from './StudentStackNavigator';
import { AdminTabNavigator } from './AdminTabNavigator';
import { ErrorBoundary } from '../components/ErrorBoundary';
import ExpoNotificationService from '../services/notification/ExpoNotification.service';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigationRef = useRef<NavigationContainerRef<any>>(null);

  useEffect(() => {
    // Set navigation dispatcher for background / foreground notification tap routing
    ExpoNotificationService.setNavigationDispatcher((routeName: string, params?: any) => {
      if (navigationRef.current?.isReady()) {
        try {
          navigationRef.current.navigate(routeName, params);
        } catch (e: any) {
          console.warn('[RootNavigator] Failed to dispatch notification route:', e.message);
        }
      }
    });
  }, []);

  if (isLoading) {
    return <SplashScreen />;
  }

  const isStudent = user?.role === 'Student';

  const linking = {
    prefixes: ['codecraft://', 'https://codecraftprojects.com'],
    config: {
      screens: {
        Auth: {
          screens: {
            Login: 'login',
            Register: 'register',
            ForgotPassword: 'forgot-password',
            OTPVerification: 'otp-verify',
          },
        },
        StudentApp: {
          screens: {
            StudentHome: 'home',
            Notifications: 'notifications',
            Preferences: 'preferences',
            ProjectDetails: 'project/:slug',
            StudentPurchases: 'purchases',
            Orders: 'orders',
            Downloads: 'downloads',
            StudentProfile: 'profile',
          },
        },
        AdminApp: {
          screens: {
            AdminHome: 'admin/home',
            AdminProjects: 'admin/projects',
            AdminStudents: 'admin/students',
            AdminProfile: 'admin/profile',
          },
        },
      },
    },
  };

  return (
    <ErrorBoundary>
      <NavigationContainer ref={navigationRef} linking={linking}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated || !user ? (
            <Stack.Screen name="Auth" component={AuthNavigator} />
          ) : isStudent ? (
            <Stack.Screen name="StudentApp" component={StudentStackNavigator} />
          ) : (
            <Stack.Screen name="AdminApp" component={AdminTabNavigator} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ErrorBoundary>
  );
};
