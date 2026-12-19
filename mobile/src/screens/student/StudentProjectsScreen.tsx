import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StudentTabParamList } from '../../types/navigation.types';
import type { Project, Category, ProjectQueryParams } from '../../types/project.types';
import { ProjectService } from '../../services/project/project.service';
import { useTheme } from '../../context/ThemeContext';
import { useNetwork } from '../../context/NetworkContext';
import { Header } from '../../components/common/Header';
import { ProjectCard } from '../../components/project/ProjectCard';
import { FilterBottomSheet } from '../../components/project/FilterBottomSheet';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = BottomTabScreenProps<StudentTabParamList, 'StudentProjects'>;

export const StudentProjectsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { themeColors } = useTheme();
  const { isOnline } = useNetwork();

  const initialCategory = route.params?.category;
  const initialQuery = route.params?.query;
  const initialTech = route.params?.tech;

  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery || '');

  const [categories, setCategories] = useState<Category[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const [filters, setFilters] = useState<ProjectQueryParams>({
    q: initialQuery,
    category: initialCategory,
    tech: initialTech,
    sort: 'newest',
    page: 1,
    limit: 10,
  });

  // Debounce search input
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(text.trim());
    }, 400);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setDebouncedQuery('');
  };

  // Sync route params when navigation passes new query/category
  useEffect(() => {
    if (route.params?.category !== undefined || route.params?.query !== undefined) {
      setSearchQuery(route.params?.query || '');
      setDebouncedQuery(route.params?.query || '');
      setFilters((prev) => ({
        ...prev,
        category: route.params?.category,
        q: route.params?.query,
        tech: route.params?.tech,
        page: 1,
      }));
    }
  }, [route.params]);

  // Sync debouncedQuery to filters.q
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      q: debouncedQuery || undefined,
      page: 1,
    }));
  }, [debouncedQuery]);

  // Load categories once
  useEffect(() => {
    ProjectService.getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Fetch projects from backend
  const loadProjects = async (pageToLoad = 1, append = false) => {
    try {
      if (pageToLoad === 1 && !refreshing) {
        setLoading(true);
      } else if (pageToLoad > 1) {
        setLoadingMore(true);
      }
      setError('');

      const res = await ProjectService.getProjects({
        ...filters,
        page: pageToLoad,
      });

      if (append) {
        setProjects((prev) => [...prev, ...res.projects]);
      } else {
        setProjects(res.projects);
      }

      setCurrentPage(res.currentPage);
      setTotalPages(res.pages);
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Unable to load projects right now. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProjects(1, false);
  }, [filters]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProjects(1, false);
  };

  const handleLoadMore = () => {
    if (!loadingMore && currentPage < totalPages) {
      loadProjects(currentPage + 1, true);
    }
  };

  const handleSelectCategory = (catSlug?: string) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === catSlug ? undefined : catSlug,
      page: 1,
    }));
  };

  const activeFilterCount =
    (filters.category ? 1 : 0) +
    (filters.difficulty ? 1 : 0) +
    (filters.sort && filters.sort !== 'newest' ? 1 : 0);

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header title="Project Marketplace" subtitle="Browse verified source code" />

      {/* Search Bar & Filter Button Bar */}
      <View style={styles.searchBarRow}>
        <View style={[styles.searchInputWrapper, { backgroundColor: themeColors.inputBg }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: themeColors.textPrimary }]}
            placeholder="Search title, tech, or keywords..."
            placeholderTextColor={themeColors.textMuted}
            value={searchQuery}
            onChangeText={handleSearchChange}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={handleClearSearch} style={styles.clearBtn}>
              <Text style={[styles.clearIcon, { color: themeColors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={() => setFilterModalVisible(true)}
          style={[styles.filterBtn, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}
        >
          <Text style={styles.filterIcon}>⚙️</Text>
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Horizontal Category Selector */}
      {categories.length > 0 && (
        <View style={styles.categoryBar}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={[{ name: 'All', slug: undefined } as any, ...categories]}
            keyExtractor={(item, index) => item._id || item.slug || String(index)}
            contentContainerStyle={styles.categoryListContainer}
            renderItem={({ item }) => {
              const isSelected =
                (!filters.category && !item.slug) || filters.category === item.slug;
              return (
                <TouchableOpacity
                  onPress={() => handleSelectCategory(item.slug)}
                  style={[
                    styles.catPill,
                    {
                      backgroundColor: isSelected
                        ? colors.primary[500]
                        : themeColors.surface,
                      borderColor: isSelected
                        ? colors.primary[500]
                        : themeColors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catPillText,
                      { color: isSelected ? '#ffffff' : themeColors.textSecondary },
                    ]}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}

      {/* Main Project List */}
      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
          <Text style={[styles.statusText, { color: themeColors.textSecondary }]}>
            Loading marketplace projects...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={[styles.errorTitle, { color: themeColors.textPrimary }]}>
            Connection Error
          </Text>
          <Text style={[styles.errorSubtitle, { color: themeColors.textSecondary }]}>
            {error}
          </Text>
          <Button
            title="Retry"
            onPress={() => loadProjects(1, false)}
            style={styles.retryBtn}
          />
        </View>
      ) : projects.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>{!isOnline ? '📴' : '🔍'}</Text>
          <Text style={[styles.errorTitle, { color: themeColors.textPrimary }]}>
            {!isOnline ? 'No Saved Projects Offline' : 'No Projects Found'}
          </Text>
          <Text style={[styles.errorSubtitle, { color: themeColors.textSecondary }]}>
            {!isOnline
              ? "You're offline. Only previously viewed projects are available without an internet connection."
              : "We couldn't find any projects matching your search criteria. Try a different search term or reset filters."}
          </Text>
          <Button
            title={!isOnline ? 'Refresh When Online' : 'Reset Filters'}
            onPress={() => {
              handleClearSearch();
              setFilters({ sort: 'newest', page: 1, limit: 10 });
            }}
            variant="secondary"
            style={styles.resetBtn}
          />
        </View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item._id || item.slug}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            !isOnline ? (
              <View style={[styles.offlineBannerRow, { backgroundColor: themeColors.card, borderColor: themeColors.border }]}>
                <Text style={{ fontSize: 12 }}>💾</Text>
                <Text style={[styles.offlineBannerText, { color: themeColors.textMuted }]}>
                  Showing {projects.length} saved offline projects
                </Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <ProjectCard
              project={item}
              onPress={() =>
                navigation.navigate('ProjectDetails', {
                  slug: item.slug,
                  title: item.title,
                })
              }
            />
          )}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={colors.primary[500]} />
              </View>
            ) : null
          }
        />
      )}

      {/* Filter Bottom Sheet Modal */}
      <FilterBottomSheet
        visible={filterModalVisible}
        categories={categories}
        currentFilters={filters}
        onClose={() => setFilterModalVisible(false)}
        onApply={(newFilters) => setFilters(newFilters)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    gap: spacing.xs,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: spacing.borderRadius.md,
    paddingHorizontal: spacing.sm,
    height: 44,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.sm,
    height: '100%',
  },
  clearBtn: {
    padding: 6,
  },
  clearIcon: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterIcon: {
    fontSize: 18,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary[500],
    borderRadius: 9,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  categoryBar: {
    marginVertical: spacing.xs,
  },
  categoryListContainer: {
    paddingHorizontal: spacing.md,
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  catPillText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  listContent: {
    padding: spacing.md,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  statusText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.sm,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  errorTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  errorSubtitle: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryBtn: {
    width: 140,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  resetBtn: {
    width: 160,
  },
  footerLoader: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  offlineBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: spacing.sm,
    gap: 6,
  },
  offlineBannerText: {
    fontSize: typography.sizes.xs,
    fontWeight: '600',
  },
});
