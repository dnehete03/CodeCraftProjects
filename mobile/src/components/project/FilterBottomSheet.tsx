import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import type { Category, ProjectQueryParams } from '../../types/project.types';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../common/Button';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';

interface FilterBottomSheetProps {
  visible: boolean;
  categories: Category[];
  currentFilters: ProjectQueryParams;
  onClose: () => void;
  onApply: (newFilters: ProjectQueryParams) => void;
}

export const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({
  visible,
  categories,
  currentFilters,
  onClose,
  onApply,
}) => {
  const { themeColors } = useTheme();

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    currentFilters.category
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    'Beginner' | 'Intermediate' | 'Advanced' | undefined
  >(currentFilters.difficulty);
  const [selectedSort, setSelectedSort] = useState<
    ProjectQueryParams['sort']
  >(currentFilters.sort || 'newest');

  const handleReset = () => {
    setSelectedCategory(undefined);
    setSelectedDifficulty(undefined);
    setSelectedSort('newest');
  };

  const handleApply = () => {
    onApply({
      ...currentFilters,
      category: selectedCategory,
      difficulty: selectedDifficulty,
      sort: selectedSort,
      page: 1,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity style={styles.dismissOverlay} onPress={onClose} />

        <View style={[styles.sheetContainer, { backgroundColor: themeColors.surface }]}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={[styles.sheetTitle, { color: themeColors.textPrimary }]}>
              Filter & Sort Projects
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.closeText, { color: themeColors.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Sort Options */}
            <Text style={[styles.sectionHeading, { color: themeColors.textPrimary }]}>
              Sort By
            </Text>
            <View style={styles.chipRow}>
              {[
                { label: 'Newest First', value: 'newest' },
                { label: 'Price: Low to High', value: 'price-low' },
                { label: 'Price: High to Low', value: 'price-high' },
                { label: 'Highest Rated', value: 'rating' },
                { label: 'Most Popular', value: 'popular' },
              ].map((opt) => {
                const isSelected = selectedSort === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() => setSelectedSort(opt.value as any)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary[500]
                          : themeColors.inputBg,
                        borderColor: isSelected
                          ? colors.primary[500]
                          : themeColors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: isSelected ? '#ffffff' : themeColors.textSecondary,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Category Filter */}
            <Text style={[styles.sectionHeading, { color: themeColors.textPrimary }]}>
              Category
            </Text>
            <View style={styles.chipRow}>
              <TouchableOpacity
                onPress={() => setSelectedCategory(undefined)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: !selectedCategory
                      ? colors.primary[500]
                      : themeColors.inputBg,
                    borderColor: !selectedCategory
                      ? colors.primary[500]
                      : themeColors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: !selectedCategory ? '#ffffff' : themeColors.textSecondary,
                    },
                  ]}
                >
                  All Categories
                </Text>
              </TouchableOpacity>

              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.slug;
                return (
                  <TouchableOpacity
                    key={cat._id || cat.slug}
                    onPress={() => setSelectedCategory(cat.slug)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary[500]
                          : themeColors.inputBg,
                        borderColor: isSelected
                          ? colors.primary[500]
                          : themeColors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: isSelected ? '#ffffff' : themeColors.textSecondary,
                        },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Difficulty Filter */}
            <Text style={[styles.sectionHeading, { color: themeColors.textPrimary }]}>
              Difficulty
            </Text>
            <View style={styles.chipRow}>
              {['Beginner', 'Intermediate', 'Advanced'].map((diff) => {
                const isSelected = selectedDifficulty === diff;
                return (
                  <TouchableOpacity
                    key={diff}
                    onPress={() =>
                      setSelectedDifficulty(isSelected ? undefined : (diff as any))
                    }
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isSelected
                          ? colors.primary[500]
                          : themeColors.inputBg,
                        borderColor: isSelected
                          ? colors.primary[500]
                          : themeColors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: isSelected ? '#ffffff' : themeColors.textSecondary,
                        },
                      ]}
                    >
                      {diff}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footerRow}>
            <Button
              title="Reset"
              onPress={handleReset}
              variant="secondary"
              style={{ flex: 1, marginRight: spacing.sm }}
            />
            <Button
              title="Apply Filters"
              onPress={handleApply}
              style={{ flex: 2 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  dismissOverlay: {
    flex: 1,
  },
  sheetContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sheetTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  closeText: {
    fontSize: typography.sizes.lg,
    padding: spacing.xs,
  },
  scrollBody: {
    marginBottom: spacing.md,
  },
  sectionHeading: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: spacing.xs,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  footerRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
});
