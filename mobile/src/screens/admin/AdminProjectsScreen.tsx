import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import apiClient from '../../services/api/client';
import type { Project } from '../../types/project.types';

export const AdminProjectsScreen: React.FC = () => {
  const { themeColors } = useTheme();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminProjects = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/projects');
      if (res.data?.projects) {
        setProjects(res.data.projects);
      }
    } catch (e) {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminProjects();
  }, []);

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="Project Management" subtitle="Manage marketplace projects" />

      {loading ? (
        <ActivityIndicator size="large" color="#f43f5e" style={styles.loader} />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item._id || item.slug}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Card>
              <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                No projects found in database.
              </Text>
            </Card>
          }
          renderItem={({ item }) => (
            <Card>
              <View style={styles.cardHeader}>
                <Badge
                  label={typeof item.category === 'object' ? item.category.name : 'Category'}
                  variant="purple"
                />
                <Text style={styles.price}>₹{item.price}</Text>
              </View>
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>{item.title}</Text>
              <Text style={[styles.desc, { color: themeColors.textSecondary }]} numberOfLines={2}>
                {item.shortDescription || item.description}
              </Text>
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
  price: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.extrabold,
    color: '#c084fc',
  },
  title: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  desc: {
    fontSize: typography.sizes.xs,
    lineHeight: 16,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: typography.sizes.sm,
  },
});
