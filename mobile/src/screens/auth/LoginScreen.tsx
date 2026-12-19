import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/navigation.types';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AuthService } from '../../services/auth/auth.service';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login, sessionError, clearSessionError } = useAuth();
  const { themeColors } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = (): boolean => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return false;
    }
    if (!password) {
      setError('Please enter your password.');
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (sessionError) clearSessionError();
    if (!validate()) return;

    try {
      setLoading(true);
      setError('');
      const res = await AuthService.login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.user) {
        // Enforce Student role protection on mobile client
        if (res.user.role !== 'Student') {
          setError('This account does not have access to the Student App.');
          return;
        }
        await login(res.user, res.token);
      } else {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err: any) {
      const status = err.response?.status;
      const backendMsg = err.response?.data?.message || err.message;

      if (status === 403 || backendMsg?.includes('not a Student account')) {
        setError('This account does not have access to the Student App.');
      } else if (backendMsg?.includes('verify email')) {
        setError('Please verify your email address before logging in.');
        setTimeout(() => {
          navigation.navigate('OTPVerification', { email: email.trim().toLowerCase() });
        }, 1500);
      } else if (err.userMessage) {
        setError(err.userMessage);
      } else {
        setError('Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  const activeError = error || sessionError;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: themeColors.background }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerArea}>
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>Student Login</Text>
          <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
            Sign in to access your CodeCraft Projects, wishlist, and learning workspace
          </Text>
        </View>

        {activeError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{activeError}</Text>
          </View>
        ) : null}

        <Input
          label="Email Address"
          placeholder="student@example.com"
          value={email}
          onChangeText={(val) => {
            setEmail(val);
            if (error) setError('');
            if (sessionError) clearSessionError();
          }}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          placeholder="••••••••"
          value={password}
          onChangeText={(val) => {
            setPassword(val);
            if (error) setError('');
            if (sessionError) clearSessionError();
          }}
          isPasswordToggle
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() })}
          style={styles.forgotBtn}
        >
          <Text style={styles.forgotText}>Forgot password?</Text>
        </TouchableOpacity>

        <Button
          title="Sign In"
          onPress={handleLogin}
          loading={loading}
          style={styles.loginBtn}
        />

        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: themeColors.textSecondary }]}>
            Don't have a student account?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.signUpText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  headerArea: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes.h1,
    fontWeight: typography.weights.extrabold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderColor: 'rgba(244, 63, 94, 0.3)',
    borderWidth: 1,
    padding: spacing.md,
    borderRadius: spacing.borderRadius.md,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.sizes.sm,
    lineHeight: 18,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
  },
  forgotText: {
    color: colors.primary[500],
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  loginBtn: {
    marginTop: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.sm,
  },
  signUpText: {
    color: colors.primary[500],
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
});
