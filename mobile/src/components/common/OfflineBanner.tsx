import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetwork } from '../../context/NetworkContext';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

export const OfflineBanner: React.FC = () => {
  const { isOnline } = useNetwork();
  const insets = useSafeAreaInsets();
  const [showOnlineToast, setShowOnlineToast] = useState(false);
  const [prevOnline, setPrevOnline] = useState(true);

  useEffect(() => {
    if (!prevOnline && isOnline) {
      // Reconnected -> Show back online toast for 3s
      setShowOnlineToast(true);
      const timer = setTimeout(() => {
        setShowOnlineToast(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
    setPrevOnline(isOnline);
  }, [isOnline, prevOnline]);

  if (isOnline && !showOnlineToast) {
    return null;
  }

  const isOffline = !isOnline;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 6),
          backgroundColor: isOffline ? '#854d0e' : '#065f46', // warm amber-800 or deep emerald-800
        },
      ]}
    >
      <View style={styles.contentRow}>
        <Text style={styles.icon}>{isOffline ? '⚡' : '✓'}</Text>
        <Text style={styles.text}>
          {isOffline
            ? "You're offline • Showing saved data"
            : 'Back online • Data synced'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingBottom: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    fontSize: 12,
    color: '#ffffff',
  },
  text: {
    color: '#ffffff',
    fontSize: typography.sizes.xs,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
