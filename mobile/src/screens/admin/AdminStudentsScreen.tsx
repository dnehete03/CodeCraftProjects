import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import apiClient from '../../services/api/client';
import type { User } from '../../types/auth.types';

export const AdminStudentsScreen: React.FC = () => {
  const { themeColors } = useTheme();

  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/students');
      if (res.data?.students) {
        setStudents(res.data.students);
      }
    } catch (e) {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="Student Accounts" subtitle="Manage registered student accounts" />

      {loading ? (
        <ActivityIndicator size="large" color="#f43f5e" style={styles.loader} />
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item._id || item.id || item.email}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Card>
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                No student accounts found.
              </Text>
            </Card>
          }
          renderItem={({ item }) => (
            <Card>
              <View style={styles.cardHeader}>
                <Badge label={item.role || 'Student'} variant="blue" />
                <Text style={styles.emailText}>{item.email}</Text>
              </View>
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>{item.fullName}</Text>
            </Card>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContainer: {
    padding: spacing.md,
  },
  loader: {
    marginTop: spacing.xl,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  emailText: {
    fontSize: typography.sizes.xs,
    color: '#94a3b8',
  },
  title: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: typography.sizes.sm,
  },
});
