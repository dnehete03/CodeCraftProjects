import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import type { Project } from '../../types/project.types';
import { useTheme } from '../../context/ThemeContext';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

interface ProjectCardProps {
  project: Project;
  onPress: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onPress }) => {
  const { themeColors } = useTheme();
  const [imageError, setImageError] = useState(false);

  const categoryName =
    typeof project.category === 'object' && project.category?.name
      ? project.category.name
      : 'Software';

  const hasDiscount =
    project.discountPrice !== null &&
    project.discountPrice !== undefined &&
    project.discountPrice < project.price;

  const displayPrice = hasDiscount ? project.discountPrice : project.price;
  const originalPrice = hasDiscount ? project.price : null;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.touchable}>
      <Card style={styles.card}>
        {/* Thumbnail Image Section */}
        <View style={[styles.imageContainer, { backgroundColor: themeColors.card }]}>
          {project.thumbnail && !imageError ? (
            <Image
              source={{ uri: project.thumbnail }}
              style={styles.thumbnail}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderIcon}>⚡</Text>
              <Text style={[styles.placeholderText, { color: themeColors.textMuted }]}>
                {categoryName}
              </Text>
            </View>
          )}

          {/* Badges Overlay */}
          <View style={styles.badgeOverlay}>
            {project.featured && <Badge label="Featured" variant="amber" />}
            {project.isTrending && <Badge label="Trending" variant="emerald" />}
          </View>
        </View>

        {/* Content Section */}
        <View style={styles.content}>
          <View style={styles.metaRow}>
            <Badge label={categoryName} variant="blue" />
            {project.difficulty && (
              <Text style={[styles.difficultyText, { color: themeColors.textSecondary }]}>
                {project.difficulty}
              </Text>
            )}
          </View>

          <Text style={[styles.title, { color: themeColors.textPrimary }]} numberOfLines={2}>
            {project.title}
          </Text>

          {project.shortDescription ? (
            <Text
              style={[styles.description, { color: themeColors.textSecondary }]}
              numberOfLines={2}
            >
              {project.shortDescription}
            </Text>
          ) : null}

          {/* Tech Stack Chips */}
          {project.technologies && project.technologies.length > 0 && (
            <View style={styles.techContainer}>
              {project.technologies.slice(0, 3).map((tech, i) => (
                <View
                  key={i}
                  style={[styles.techChip, { backgroundColor: themeColors.inputBg }]}
                >
                  <Text style={[styles.techText, { color: themeColors.textSecondary }]}>
                    {tech}
                  </Text>
                </View>
              ))}
              {project.technologies.length > 3 && (
                <Text style={[styles.techMore, { color: themeColors.textMuted }]}>
                  +{project.technologies.length - 3}
                </Text>
              )}
            </View>
          )}

          {/* Footer: Rating & Pricing */}
          <View style={styles.footerRow}>
            <View style={styles.ratingRow}>
              {project.rating ? (
                <>
                  <Text style={styles.starText}>⭐</Text>
                  <Text style={[styles.ratingVal, { color: themeColors.textPrimary }]}>
                    {project.rating.toFixed(1)}
                  </Text>
                  {project.reviewCount ? (
                    <Text style={[styles.reviewCount, { color: themeColors.textMuted }]}>
                      ({project.reviewCount})
                    </Text>
                  ) : null}
                </>
              ) : null}
            </View>

            <View style={styles.priceContainer}>
              {originalPrice !== null && (
                <Text style={styles.originalPrice}>₹{originalPrice}</Text>
              )}
              <Text style={[styles.finalPrice, { color: colors.primary[500] }]}>
                {displayPrice === 0 ? 'FREE' : `₹${displayPrice}`}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: {
    marginBottom: spacing.md,
  },
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 140,
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  placeholderBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  placeholderText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  badgeOverlay: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    flexDirection: 'row',
    gap: 4,
  },
  content: {
    padding: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  difficultyText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  title: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    lineHeight: 20,
    marginBottom: 4,
  },
  description: {
    fontSize: typography.sizes.xs,
    lineHeight: 16,
    marginBottom: spacing.xs,
  },
  techContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    marginVertical: spacing.xs,
  },
  techChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.sm,
  },
  techText: {
    fontSize: 10,
    fontWeight: typography.weights.medium,
  },
  techMore: {
    fontSize: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.15)',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  starText: {
    fontSize: 12,
  },
  ratingVal: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  reviewCount: {
    fontSize: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  originalPrice: {
    fontSize: typography.sizes.xs,
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  finalPrice: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.extrabold,
  },
});
