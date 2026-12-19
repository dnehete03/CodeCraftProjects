import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/navigation.types';
import { useTheme } from '../../context/ThemeContext';
import { AuthService } from '../../services/auth/auth.service';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Header } from '../../components/common/Header';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation, route }) => {
  const { themeColors } = useTheme();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState(route.params?.email || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await AuthService.forgotPassword(trimmed.toLowerCase());
      setStep(2);
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Failed to send reset code.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!otp.trim() || otp.trim().length !== 6) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }
    if (!newPassword) {
      setError('Please enter your new password.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await AuthService.resetPassword({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword,
        confirmPassword,
      });

      if (res.success || res.message) {
        setStep(3);
      } else {
        setError(res.message || 'Password reset failed.');
      }
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Failed to reset password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: themeColors.background }}>
      <Header title="Reset Password" onBackPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {step === 1 && (
          <>
            <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
              Enter your registered email address and we will send you a 6-digit OTP code to reset your password.
            </Text>

            <Input
              label="Email Address"
              placeholder="student@example.com"
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                if (error) setError('');
              }}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Button
              title="Send OTP Code"
              onPress={handleSendOtp}
              loading={loading}
              style={{ marginTop: spacing.md }}
            />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
              An OTP code has been sent to <Text style={{ fontWeight: '700', color: colors.primary[500] }}>{email}</Text>. Enter the code and your new password.
            </Text>

            <Input
              label="6-Digit OTP Code"
              placeholder="123456"
              value={otp}
              onChangeText={(val) => {
                setOtp(val.replace(/[^0-9]/g, ''));
                if (error) setError('');
              }}
              keyboardType="number-pad"
              maxLength={6}
            />

            <Input
              label="New Password"
              placeholder="••••••••"
              value={newPassword}
              onChangeText={(val) => {
                setNewPassword(val);
                if (error) setError('');
              }}
              isPasswordToggle
            />

            <Input
              label="Confirm New Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={(val) => {
                setConfirmPassword(val);
                if (error) setError('');
              }}
              isPasswordToggle
            />

            <Button
              title="Reset Password"
              onPress={handleResetPassword}
              loading={loading}
              style={{ marginTop: spacing.md }}
            />

            <TouchableOpacity onPress={() => setStep(1)} style={styles.changeEmailBtn}>
              <Text style={[styles.changeEmailText, { color: themeColors.textSecondary }]}>
                Change email address
              </Text>
            </TouchableOpacity>
          </>
        )}

        {step === 3 && (
          <View style={styles.successBox}>
            <Text style={[styles.successTitle, { color: themeColors.textPrimary }]}>
              Password Reset Complete!
            </Text>
            <Text style={[styles.successDesc, { color: themeColors.textSecondary }]}>
              Your password has been successfully updated. You can now sign in with your new password.
            </Text>
            <Button
              title="Return to Sign In"
              onPress={() => navigation.navigate('Login')}
              style={{ marginTop: spacing.lg, width: '100%' }}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
    marginBottom: spacing.lg,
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
  changeEmailBtn: {
    alignSelf: 'center',
    marginTop: spacing.lg,
  },
  changeEmailText: {
    fontSize: typography.sizes.sm,
  },
  successBox: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  successTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  successDesc: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    lineHeight: 22,
  },
});
