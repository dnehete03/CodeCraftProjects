import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

interface BadgeProps {
  label: string;
  variant?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'blue' }) => {
  const getBadgeColors = () => {
    switch (variant) {
      case 'blue':
        return { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.3)' };
      case 'emerald':
        return { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' };
      case 'amber':
        return { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' };
      case 'rose':
        return { bg: 'rgba(244, 63, 94, 0.15)', text: '#f87171', border: 'rgba(244, 63, 94, 0.3)' };
      case 'purple':
        return { bg: 'rgba(168, 85, 247, 0.15)', text: '#c084fc', border: 'rgba(168, 85, 247, 0.3)' };
    }
  };

  const themeConfig = getBadgeColors();

  return (
    <View style={[styles.badge, { backgroundColor: themeConfig.bg, borderColor: themeConfig.border }]}>
      <Text style={[styles.text, { color: themeConfig.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.sm,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
  },
});
