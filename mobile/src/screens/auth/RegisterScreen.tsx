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
import { useTheme } from '../../context/ThemeContext';
import { AuthService } from '../../services/auth/auth.service';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { themeColors } = useTheme();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = (): boolean => {
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return false;
    }
    if (fullName.trim().length < 3) {
      setError('Full name must be at least 3 characters.');
      return false;
    }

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

    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      setError('Please enter your phone number.');
      return false;
    }
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      setError('Please enter a valid 10-digit mobile number starting with 6-9.');
      return false;
    }

    if (!password) {
      setError('Please enter your password.');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your passwords.');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    try {
      setLoading(true);
      setError('');
      const res = await AuthService.register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        college: college.trim() || undefined,
        password,
        role: 'Student',
      });

      if (res.success || res.message) {
        // Backend creates account and sends OTP. Navigate to OTP Verification Screen.
        navigation.navigate('OTPVerification', { email: email.trim().toLowerCase() });
      } else {
        setError(res.message || 'Registration failed.');
      }
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? err.response.data.errors.map((e: any) => e.message).join(', ')
          : null) ||
        err.message ||
        'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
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
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>Student Registration</Text>
          <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
            Create your student account to access CodeCraft Projects
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Input
          label="Full Name *"
          placeholder="Alex Rivera"
          value={fullName}
          onChangeText={(val) => {
            setFullName(val);
            if (error) setError('');
          }}
        />

        <Input
          label="Email Address *"
          placeholder="student@example.com"
          value={email}
          onChangeText={(val) => {
            setEmail(val);
            if (error) setError('');
          }}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Mobile Phone *"
          placeholder="9876543210"
          value={phone}
          onChangeText={(val) => {
            setPhone(val.replace(/[^0-9]/g, ''));
            if (error) setError('');
          }}
          keyboardType="phone-pad"
          maxLength={10}
        />

        <Input
          label="College / Institution (Optional)"
          placeholder="Institute of Technology"
          value={college}
          onChangeText={(val) => setCollege(val)}
        />

        <Input
          label="Password *"
          placeholder="••••••••"
          value={password}
          onChangeText={(val) => {
            setPassword(val);
            if (error) setError('');
          }}
          isPasswordToggle
        />

        <Input
          label="Confirm Password *"
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={(val) => {
            setConfirmPassword(val);
            if (error) setError('');
          }}
          isPasswordToggle
        />

        <Button
          title="Register & Verify Email"
          onPress={handleRegister}
          loading={loading}
          style={styles.registerBtn}
        />

        <View style={styles.footerRow}>
          <Text style={[styles.footerText, { color: themeColors.textSecondary }]}>
            Already registered?{' '}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.signInText}>Sign In</Text>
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
    marginBottom: spacing.lg,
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
  registerBtn: {
    marginTop: spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: typography.sizes.sm,
  },
  signInText: {
    color: colors.primary[500],
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
});
