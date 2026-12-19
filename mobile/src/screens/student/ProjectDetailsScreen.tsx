import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { StudentTabParamList } from '../../types/navigation.types';
import type { Project } from '../../types/project.types';
import { ProjectService } from '../../services/project/project.service';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useNetwork } from '../../context/NetworkContext';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

type Props = BottomTabScreenProps<StudentTabParamList, 'ProjectDetails'>;

export const ProjectDetailsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { themeColors } = useTheme();
  const { isOnline } = useNetwork();
  const { slug } = route.params;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await ProjectService.getProjectBySlug(slug);
      if (data) {
        setProject(data);
      } else {
        setError('Project details could not be found.');
      }
    } catch (err: any) {
      const msg =
        err.userMessage ||
        err.response?.data?.message ||
        err.message ||
        'Unable to load project details. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [slug]);

  if (loading) {
    return (
      <View style={[styles.centerScreen, { backgroundColor: themeColors.background }]}>
        <Header title="Project Details" onBackPress={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
          <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>
            Loading project details...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !project) {
    return (
      <View style={[styles.centerScreen, { backgroundColor: themeColors.background }]}>
        <Header title="Project Details" onBackPress={() => navigation.goBack()} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>{!isOnline ? '📴' : '⚠️'}</Text>
          <Text style={[styles.errorTitle, { color: themeColors.textPrimary }]}>
            {!isOnline ? 'Project Not Saved Offline' : 'Error Loading Project'}
          </Text>
          <Text style={[styles.errorSubtitle, { color: themeColors.textSecondary }]}>
            {!isOnline
              ? "This project isn't available offline. Please reconnect to the internet to view its details."
              : error || 'Project not found.'}
          </Text>
          <Button title="Retry" onPress={fetchDetails} style={styles.retryBtn} />
        </View>
      </View>
    );
  }

  const categoryName =
    typeof project.category === 'object' && project.category?.name
      ? project.category.name
      : 'Software';

  const authorName =
    typeof project.createdBy === 'object' &&
    (project.createdBy?.fullName || project.createdBy?.name)
      ? project.createdBy.fullName || project.createdBy.name
      : 'CodeCraft Engineer';

  const hasDiscount =
    project.discountPrice !== null &&
    project.discountPrice !== undefined &&
    project.discountPrice < project.price;

  const displayPrice = hasDiscount ? project.discountPrice : project.price;
  const originalPrice = hasDiscount ? project.price : null;

  const galleryImages = [
    project.thumbnail,
    ...(project.images || []),
  ].filter(Boolean) as string[];

  const { addToCart } = useCart();

  const handleAddToCart = async () => {
    try {
      await addToCart(project._id);
      Alert.alert(
        'Cart',
        !isOnline
          ? 'Project queued for offline sync. It will synchronize with the server once connected.'
          : 'Project added to cart.'
      );
    } catch (e: any) {
      Alert.alert('Error', e.userMessage || e.message || 'Failed to add to cart');
    }
  };

  const handleBuyNow = async () => {
    if (!isOnline) {
      Alert.alert(
        'Internet Connection Required',
        'An active internet connection is required to make a purchase or continue to checkout.',
        [{ text: 'OK' }]
      );
      return;
    }
    try {
      await addToCart(project._id);
      navigation.navigate('Checkout');
    } catch (e: any) {
      Alert.alert('Error', e.userMessage || e.message || 'Failed to proceed to checkout');
    }
  };

  const handleWishlistPlaceholder = () => {
    Alert.alert(
      'Wishlist Action',
      `"${project.title}" saved to your student wishlist.`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: themeColors.background }]}>
      <Header
        title={project.title}
        subtitle={categoryName}
        onBackPress={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Offline details notice if offline */}
        {!isOnline && (
          <Card style={{ ...styles.offlineCardNotice, backgroundColor: themeColors.card, borderColor: themeColors.border }}>
            <Text style={styles.offlineNoticeIcon}>💾</Text>
            <Text style={[styles.offlineNoticeText, { color: themeColors.textSecondary }]}>
              Showing saved project details. Payments and checkouts require an internet connection.
            </Text>
          </Card>
        )}
        {/* Main Banner Image / Gallery */}
        <View style={[styles.mediaContainer, { backgroundColor: themeColors.card }]}>
          {galleryImages.length > 0 && !imageError ? (
            <Image
              source={{ uri: galleryImages[selectedImageIndex] || project.thumbnail }}
              style={styles.mainImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.mediaPlaceholder}>
              <Text style={styles.mediaIcon}>💻</Text>
              <Text style={[styles.mediaText, { color: themeColors.textMuted }]}>
                {project.title}
              </Text>
            </View>
          )}

          {/* Gallery Thumbnails */}
          {galleryImages.length > 1 && (
            <ScrollView horizontal style={styles.thumbScroll} showsHorizontalScrollIndicator={false}>
              {galleryImages.map((img, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => setSelectedImageIndex(idx)}
                  style={[
                    styles.thumbBox,
                    {
                      borderColor:
                        selectedImageIndex === idx ? colors.primary[500] : 'transparent',
                    },
                  ]}
                >
                  <Image source={{ uri: img }} style={styles.thumbImg} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Header Info Card */}
        <Card style={styles.infoCard}>
          <View style={styles.badgeRow}>
            <Badge label={categoryName} variant="blue" />
            {project.difficulty && (
              <Badge label={project.difficulty} variant="purple" />
            )}
            {project.featured && <Badge label="Featured" variant="amber" />}
          </View>

          <Text style={[styles.title, { color: themeColors.textPrimary }]}>
            {project.title}
          </Text>

          {project.shortDescription ? (
            <Text style={[styles.shortDesc, { color: themeColors.textSecondary }]}>
              {project.shortDescription}
            </Text>
          ) : null}

          {/* Pricing Box */}
          <View style={styles.priceBox}>
            <View>
              <Text style={[styles.priceLabel, { color: themeColors.textMuted }]}>
                Project Price
              </Text>
              <View style={styles.priceRow}>
                <Text style={[styles.finalPrice, { color: colors.primary[500] }]}>
                  {displayPrice === 0 ? 'FREE' : `₹${displayPrice}`}
                </Text>
                {originalPrice !== null && (
                  <Text style={styles.originalPrice}>₹{originalPrice}</Text>
                )}
              </View>
            </View>

            {project.rating ? (
              <View style={styles.ratingBox}>
                <Text style={styles.ratingStar}>⭐ {project.rating.toFixed(1)}</Text>
                {project.reviewCount ? (
                  <Text style={[styles.reviewText, { color: themeColors.textMuted }]}>
                    {project.reviewCount} reviews
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <Button
              title="Add to Wishlist ❤️"
              onPress={handleWishlistPlaceholder}
              variant="secondary"
              style={{ flex: 1, marginRight: spacing.xs }}
            />
            <Button
              title="Get Source Code 🚀"
              onPress={handleBuyNow}
              style={{ flex: 1, marginLeft: spacing.xs }}
            />
          </View>
        </Card>

        {/* Technology Stack Card */}
        {project.technologies && project.technologies.length > 0 && (
          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
              Technology Stack
            </Text>
            <View style={styles.techGrid}>
              {project.technologies.map((tech, idx) => (
                <View
                  key={idx}
                  style={[styles.techChip, { backgroundColor: themeColors.inputBg }]}
                >
                  <Text style={[styles.techChipText, { color: themeColors.textPrimary }]}>
                    ⚡ {tech}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Description Card */}
        {project.description ? (
          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
              Project Description
            </Text>
            <Text style={[styles.bodyText, { color: themeColors.textSecondary }]}>
              {project.description}
            </Text>
          </Card>
        ) : null}

        {/* Key Features */}
        {project.features && project.features.length > 0 && (
          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
              Key Features
            </Text>
            {project.features.map((feat, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <Text style={styles.bulletCheck}>✓</Text>
                <Text style={[styles.bulletText, { color: themeColors.textSecondary }]}>
                  {feat}
                </Text>
              </View>
            ))}
          </Card>
        )}

        {/* Requirements */}
        {project.requirements && project.requirements.length > 0 && (
          <Card style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
              System Requirements
            </Text>
            {project.requirements.map((req, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={[styles.bulletText, { color: themeColors.textSecondary }]}>
                  {req}
                </Text>
              </View>
            ))}
          </Card>
        )}

        {/* Author / Metadata Card */}
        <Card style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: themeColors.textPrimary }]}>
            Project Details
          </Text>
          <View style={styles.metaDetailRow}>
            <Text style={[styles.metaLabel, { color: themeColors.textMuted }]}>Publisher</Text>
            <Text style={[styles.metaValue, { color: themeColors.textPrimary }]}>
              {authorName}
            </Text>
          </View>
          {project.version && (
            <View style={styles.metaDetailRow}>
              <Text style={[styles.metaLabel, { color: themeColors.textMuted }]}>Version</Text>
              <Text style={[styles.metaValue, { color: themeColors.textPrimary }]}>
                v{project.version}
              </Text>
            </View>
          )}
          {project.downloads !== undefined && (
            <View style={styles.metaDetailRow}>
              <Text style={[styles.metaLabel, { color: themeColors.textMuted }]}>Downloads</Text>
              <Text style={[styles.metaValue, { color: themeColors.textPrimary }]}>
                {project.downloads} students
              </Text>
            </View>
          )}
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centerScreen: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.sm,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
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
  container: {
    padding: spacing.md,
  },
  mediaContainer: {
    borderRadius: spacing.borderRadius.md,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  mainImage: {
    width: '100%',
    height: 220,
  },
  mediaPlaceholder: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaIcon: {
    fontSize: 48,
    marginBottom: spacing.xs,
  },
  mediaText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  thumbScroll: {
    padding: spacing.xs,
  },
  thumbBox: {
    width: 54,
    height: 54,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 8,
    overflow: 'hidden',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  infoCard: {
    marginBottom: spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.extrabold,
    lineHeight: 28,
    marginBottom: spacing.xs,
  },
  shortDesc: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
    marginBottom: spacing.md,
  },
  priceLabel: {
    fontSize: typography.sizes.xs,
    textTransform: 'uppercase',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  finalPrice: {
    fontSize: 24,
    fontWeight: typography.weights.extrabold,
  },
  originalPrice: {
    fontSize: typography.sizes.sm,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  ratingBox: {
    alignItems: 'flex-end',
  },
  ratingStar: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  reviewText: {
    fontSize: typography.sizes.xs,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },
  bodyText: {
    fontSize: typography.sizes.sm,
    lineHeight: 22,
  },
  techGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  techChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.md,
  },
  techChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 4,
  },
  bulletCheck: {
    color: '#10b981',
    fontWeight: 'bold',
    marginRight: 8,
    fontSize: 14,
  },
  bulletDot: {
    color: colors.primary[500],
    fontWeight: 'bold',
    marginRight: 8,
    fontSize: 16,
  },
  bulletText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    lineHeight: 20,
  },
  metaDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  metaLabel: {
    fontSize: typography.sizes.xs,
  },
  metaValue: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  offlineCardNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    marginBottom: spacing.md,
    gap: 8,
    borderWidth: 1,
  },
  offlineNoticeIcon: {
    fontSize: 16,
  },
  offlineNoticeText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    lineHeight: 16,
  },
});
