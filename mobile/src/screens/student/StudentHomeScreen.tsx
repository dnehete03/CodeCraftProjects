import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StudentTabParamList } from '../../types/navigation.types';
import type { Project, Category } from '../../types/project.types';
import { ProjectService } from '../../services/project/project.service';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { useNetwork } from '../../context/NetworkContext';
import { Header } from '../../components/common/Header';
import { ProjectCard } from '../../components/project/ProjectCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = BottomTabScreenProps<StudentTabParamList, 'StudentHome'>;

export const StudentHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { themeColors } = useTheme();
  const { unreadCount } = useNotifications();
  const { isOnline } = useNetwork();

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [trendingProjects, setTrendingProjects] = useState<Project[]>([]);
  const [latestProjects, setLatestProjects] = useState<Project[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      setError('');

      const [cats, feat, trend, latestRes] = await Promise.all([
        ProjectService.getCategories().catch(() => []),
        ProjectService.getFeaturedProjects(4).catch(() => []),
        ProjectService.getTrendingProjects(4).catch(() => []),
        ProjectService.getLatestProjects(5).catch(() => []),
      ]);

      setCategories(cats);
      setFeaturedProjects(feat);
      setTrendingProjects(trend);
      setLatestProjects(latestRes);
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Unable to load marketplace right now. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  // Sync when coming back online
  useEffect(() => {
    if (isOnline) {
      fetchHomeData();
    }
  }, [isOnline]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHomeData();
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      navigation.navigate('StudentProjects', { query: searchQuery.trim() });
    }
  };

  const handleCategoryPress = (categorySlug: string) => {
    navigation.navigate('StudentProjects', { category: categorySlug });
  };

  const handleProjectPress = (slug: string, title: string) => {
    navigation.navigate('ProjectDetails', { slug, title });
  };

  const studentName = user?.fullName ? user.fullName.split(' ')[0] : 'Student';

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header
        title="CodeCraft Projects"
        subtitle={`Welcome back, ${studentName}`}
        rightAction={
          <View style={styles.headerRightRow}>
            <TouchableOpacity
              onPress={() => (navigation as any).navigate('Notifications')}
              style={[styles.bellBtn, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}
              activeOpacity={0.7}
            >
              <Text style={styles.bellIcon}>🔔</Text>
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <Badge label="Student" variant="blue" />
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact App Greeting & Search Trigger */}
        <Card style={styles.searchBannerCard}>
          <Text style={[styles.greetingTitle, { color: themeColors.textPrimary }]}>
            Find Your Next Academic Project ⚡
          </Text>
          <Text style={[styles.greetingSubtitle, { color: themeColors.textSecondary }]}>
            Search thousands of production-ready fullstack software templates
          </Text>

          <TouchableOpacity
            style={[styles.searchBoxTrigger, { backgroundColor: themeColors.inputBg }]}
            onPress={() => navigation.navigate('StudentProjects')}
            activeOpacity={0.85}
          >
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInputText, { color: themeColors.textPrimary }]}
              placeholder="Search React, Node, Python, AI..."
              placeholderTextColor={themeColors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
            />
            <View style={styles.searchActionBtn}>
              <Text style={styles.searchActionBtnText}>Search</Text>
            </View>
          </TouchableOpacity>
        </Card>

        {/* Categories Section */}
        {categories.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                Browse Categories
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('StudentProjects')}>
                <Text style={[styles.viewAllText, { color: colors.primary[500] }]}>View All →</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat._id || cat.slug}
                  onPress={() => handleCategoryPress(cat.slug)}
                  style={[
                    styles.catCard,
                    { backgroundColor: themeColors.surface, borderColor: themeColors.border },
                  ]}
                >
                  <Text style={styles.catIcon}>{cat.icon || '🚀'}</Text>
                  <Text style={[styles.catName, { color: themeColors.textPrimary }]}>
                    {cat.name}
                  </Text>
                  {cat.projectCount !== undefined && (
                    <Text style={[styles.catCount, { color: themeColors.textMuted }]}>
                      {cat.projectCount} {cat.projectCount === 1 ? 'project' : 'projects'}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Loading Indicator */}
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
              Fetching marketplace projects...
            </Text>
          </View>
        ) : null}

        {/* Featured Projects Section */}
        {!loading && featuredProjects.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithBadge}>
                <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                  Featured Projects
                </Text>
                <Badge label="Hand-picked" variant="amber" />
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('StudentProjects')}>
                <Text style={[styles.viewAllText, { color: colors.primary[500] }]}>View All →</Text>
              </TouchableOpacity>
            </View>

            {featuredProjects.map((proj) => (
              <ProjectCard
                key={proj._id || proj.slug}
                project={proj}
                onPress={() => handleProjectPress(proj.slug, proj.title)}
              />
            ))}
          </View>
        )}

        {/* Trending Projects Section */}
        {!loading && trendingProjects.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithBadge}>
                <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                  Trending Now 🔥
                </Text>
                <Badge label="Popular" variant="emerald" />
              </View>
            </View>

            {trendingProjects.map((proj) => (
              <ProjectCard
                key={proj._id || proj.slug}
                project={proj}
                onPress={() => handleProjectPress(proj.slug, proj.title)}
              />
            ))}
          </View>
        )}

        {/* Latest Marketplace Additions */}
        {!loading && latestProjects.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
                Latest Additions
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('StudentProjects')}>
                <Text style={[styles.viewAllText, { color: colors.primary[500] }]}>Explore All →</Text>
              </TouchableOpacity>
            </View>

            {latestProjects.map((proj) => (
              <ProjectCard
                key={proj._id || proj.slug}
                project={proj}
                onPress={() => handleProjectPress(proj.slug, proj.title)}
              />
            ))}
          </View>
        )}

        {/* Empty Marketplace State */}
        {!loading &&
          featuredProjects.length === 0 &&
          trendingProjects.length === 0 &&
          latestProjects.length === 0 && (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={[styles.emptyTitle, { color: themeColors.textPrimary }]}>
                No Projects Available
              </Text>
              <Text style={[styles.emptySubtitle, { color: themeColors.textSecondary }]}>
                Check back soon or pull down to refresh the database.
              </Text>
            </Card>
          )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bellBtn: {
    position: 'relative',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIcon: {
    fontSize: 16,
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.accent.rose,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  unreadBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  container: {
    padding: spacing.md,
  },
  searchBannerCard: {
    marginBottom: spacing.md,
  },
  greetingTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  greetingSubtitle: {
    fontSize: typography.sizes.xs,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  searchBoxTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: spacing.borderRadius.md,
    paddingLeft: spacing.sm,
    paddingRight: 4,
    paddingVertical: 4,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  searchInputText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    paddingVertical: 6,
  },
  searchActionBtn: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: spacing.borderRadius.sm,
  },
  searchActionBtnText: {
    color: '#ffffff',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  sectionContainer: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  viewAllText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  catScroll: {
    marginHorizontal: -spacing.md,
    paddingHorizontal: spacing.md,
  },
  catCard: {
    width: 120,
    padding: spacing.sm,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    marginRight: spacing.xs,
    alignItems: 'center',
  },
  catIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  catName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: 2,
  },
  catCount: {
    fontSize: 10,
  },
  loadingContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: typography.sizes.xs,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyIcon: {
    fontSize: 44,
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
});
