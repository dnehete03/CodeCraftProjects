import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: { email?: string } | undefined;
  OTPVerification: { email: string; autoSend?: boolean } | undefined;
};

export type StudentTabParamList = {
  StudentHome: undefined;
  StudentProjects: { category?: string; query?: string; tech?: string } | undefined;
  StudentWishlist: undefined;
  StudentPurchases: undefined;
  StudentProfile: undefined;
  EditProfile: undefined;
  MyPurchases: undefined;
  Downloads: undefined;
  Orders: undefined;
  PaymentHistory: undefined;
  Notifications: undefined;
  Preferences: undefined;
  Security: undefined;
  Settings: undefined;
  Support: undefined;
  ProjectDetails: { slug: string; title?: string };
  StudentCart: undefined;
  Checkout: undefined;
  PaymentSuccess: { orderId: string } | undefined;
  PaymentFailure: { error: string } | undefined;
};



export type AdminTabParamList = {
  AdminHome: undefined;
  AdminProjects: undefined;
  AdminStudents: undefined;
  AdminProfile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  StudentApp: NavigatorScreenParams<StudentTabParamList>;
  AdminApp: NavigatorScreenParams<AdminTabParamList>;
};
