import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/navigation.types';
import { useTheme } from '../../context/ThemeContext';
import { AuthService } from '../../services/auth/auth.service';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'OTPVerification'>;

export const OTPVerificationScreen: React.FC<Props> = ({ route, navigation }) => {
  const { themeColors } = useTheme();
  const email = route.params?.email || '';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(30);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }
    if (otp.trim().length !== 6) {
      setError('OTP code must be exactly 6 digits.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccessMessage('');
      const res = await AuthService.verifyEmail({
        email: email.toLowerCase().trim(),
        otp: otp.trim(),
      });

      if (res.success) {
        setSuccessMessage('Email verified successfully! You can now log in.');
        setTimeout(() => {
          navigation.navigate('Login');
        }, 1500);
      } else {
        setError(res.message || 'Verification failed. Please check the code.');
      }
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Verification failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0 || resending) return;

    try {
      setResending(true);
      setError('');
      setSuccessMessage('');
      const res = await AuthService.sendOtp({ email: email.toLowerCase().trim() });
      if (res.success) {
        setSuccessMessage('A new OTP code has been sent to your email.');
        setResendCooldown(60);
      } else {
        setError(res.message || 'Failed to resend OTP.');
      }
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Failed to resend OTP. Please try again.';
      setError(msg);
    } finally {
      setResending(false);
    }
  };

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
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>Verify Email</Text>
          <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
            Enter the 6-digit verification code sent to:{'\n'}
            <Text style={{ fontWeight: '700', color: colors.primary[500] }}>{email}</Text>
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {successMessage ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        <Input
          label="Verification Code (OTP)"
          placeholder="123456"
          value={otp}
          onChangeText={(val) => {
            setOtp(val.replace(/[^0-9]/g, ''));
            if (error) setError('');
          }}
          keyboardType="number-pad"
          maxLength={6}
        />

        <Button
          title="Verify Email"
          onPress={handleVerifyOTP}
          loading={loading}
          style={styles.verifyBtn}
        />

        <View style={styles.resendRow}>
          <Text style={[styles.resendText, { color: themeColors.textSecondary }]}>
            Didn't receive the code?{' '}
          </Text>
          <TouchableOpacity
            onPress={handleResendOTP}
            disabled={resendCooldown > 0 || resending}
          >
            <Text
              style={[
                styles.resendLink,
                {
                  color: resendCooldown > 0 ? themeColors.textMuted : colors.primary[500],
                },
              ]}
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={styles.backToLoginBtn}
        >
          <Text style={[styles.backToLoginText, { color: themeColors.textSecondary }]}>
            ← Back to Login
          </Text>
        </TouchableOpacity>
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
    lineHeight: 22,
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
  },
  successBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderWidth: 1,
    padding: spacing.md,
    borderRadius: spacing.borderRadius.md,
    marginBottom: spacing.md,
  },
  successText: {
    color: '#10b981',
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
  verifyBtn: {
    marginTop: spacing.sm,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  resendText: {
    fontSize: typography.sizes.sm,
  },
  resendLink: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  backToLoginBtn: {
    alignSelf: 'center',
    marginTop: spacing.lg,
  },
  backToLoginText: {
    fontSize: typography.sizes.sm,
  },
});
