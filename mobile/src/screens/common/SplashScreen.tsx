import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

export const SplashScreen: React.FC = () => {
  const { themeColors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <View style={styles.brandContainer}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoSymbol}>&lt;/&gt;</Text>
        </View>
        <Text style={[styles.title, { color: themeColors.textPrimary }]}>
          CodeCraft <Text style={styles.highlight}>Mobile</Text>
        </Text>
        <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
          Academic Projects Marketplace
        </Text>
      </View>

      <ActivityIndicator size="large" color={colors.primary[500]} style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandContainer: {
    alignItems: 'center',
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoSymbol: {
    fontSize: 26,
    color: '#3b82f6',
    fontWeight: 'bold',
  },
  title: {
    fontSize: typography.sizes.h1,
    fontWeight: typography.weights.extrabold,
    letterSpacing: -0.5,
  },
  highlight: {
    color: colors.primary[500],
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    marginTop: 6,
  },
  loader: {
    marginTop: 48,
  },
});
