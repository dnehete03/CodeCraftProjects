import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  isPasswordToggle?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  isPasswordToggle,
  secureTextEntry,
  style,
  ...rest
}) => {
  const { themeColors } = useTheme();
  const [hidePassword, setHidePassword] = useState(secureTextEntry ?? isPasswordToggle ?? false);

  const togglePasswordVisibility = () => {
    setHidePassword((prev) => !prev);
  };

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: themeColors.textSecondary }]}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: themeColors.inputBg,
            borderColor: error ? colors.error : themeColors.border,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={themeColors.textMuted}
          secureTextEntry={isPasswordToggle ? hidePassword : secureTextEntry}
          style={[
            styles.input,
            {
              color: themeColors.textPrimary,
            },
            style,
          ]}
          {...rest}
        />
        {isPasswordToggle && (
          <TouchableOpacity
            onPress={togglePasswordVisibility}
            style={styles.toggleBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={hidePassword ? 'Show password' : 'Hide password'}
          >
            <Text style={[styles.toggleText, { color: colors.primary[500] }]}>
              {hidePassword ? 'Show' : 'Hide'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: themeColors.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: typography.sizes.md,
  },
  toggleBtn: {
    paddingLeft: spacing.sm,
    paddingVertical: 8,
  },
  toggleText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.sizes.xs,
    marginTop: 4,
  },
  helperText: {
    fontSize: typography.sizes.xs,
    marginTop: 4,
  },
});
