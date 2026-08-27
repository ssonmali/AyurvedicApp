import React, {memo, useCallback} from 'react';
import {View} from 'react-native';
import {Button, Chip, FilterSection, SegmentedControl, Sheet, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {ProductCategory, ProductFilters, SortOption} from '../types';
import type {useProductFilters} from '../hooks/useProductFilters';

const CATEGORIES: readonly ProductCategory[] = [
  'churna',
  'oils',
  'tablets',
  'juices',
  'skincare',
  'haircare',
  'supplements',
];

const BRANDS = ['Amrutam', 'Kerala Ayurveda', 'Vedic Roots', 'Himalaya', 'Baidyanath'] as const;
const CONCERNS = ['stress', 'digestion', 'immunity', 'sleep', 'skin', 'hair-fall', 'joints'] as const;

const PRICE_BANDS: readonly {label: string; range: readonly [number, number]}[] = [
  {label: 'Under ₹300', range: [0, 300]},
  {label: '₹300 – ₹700', range: [300, 700]},
  {label: '₹700 – ₹1200', range: [700, 1200]},
  {label: 'Over ₹1200', range: [1200, Number.MAX_SAFE_INTEGER]},
];

const SORT_OPTIONS: readonly {value: SortOption; label: string}[] = [
  {value: 'relevance', label: 'Relevance'},
  {value: 'price-asc', label: 'Price ↑'},
  {value: 'price-desc', label: 'Price ↓'},
  {value: 'rating', label: 'Rating'},
];

const titleCase = (value: string): string =>
  value.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase());

export interface ProductFilterSheetProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly filters: ProductFilters;
  readonly actions: ReturnType<typeof useProductFilters>['actions'];
  readonly resultCount: number;
}

export const ProductFilterSheet = memo<ProductFilterSheetProps>(
  ({visible, onClose, filters, actions, resultCount}) => {
    const theme = useTheme();

    const isBandSelected = useCallback(
      (range: readonly [number, number]) =>
        filters.priceRange?.[0] === range[0] && filters.priceRange?.[1] === range[1],
      [filters.priceRange],
    );

    return (
      <Sheet
        visible={visible}
        onClose={onClose}
        title="Filter products"
        testID="product-filter-sheet"
        footer={
          <>
            <Button
              label="Reset"
              variant="ghost"
              onPress={actions.reset}
              style={{flex: 1}}
              testID="product-filter-reset"
            />
            <Button
              label={`Show ${resultCount.toLocaleString('en-IN')}`}
              onPress={onClose}
              style={{flex: 2}}
              testID="product-filter-apply"
            />
          </>
        }>
        <View style={{marginBottom: theme.spacing.lg}}>
          <Text
            variant="label"
            color="textSecondary"
            accessibilityRole="header"
            style={{marginBottom: theme.spacing.sm}}>
            SORT BY
          </Text>
          <SegmentedControl
            options={SORT_OPTIONS}
            value={filters.sortBy}
            onChange={actions.setSort}
            accessibilityLabel="Sort products by"
            testID="product-sort"
          />
        </View>

        <FilterSection
          title="Category"
          options={CATEGORIES}
          selected={filters.categories}
          onToggle={actions.toggleCategory}
          labelFor={titleCase}
        />

        <FilterSection
          title="Brand"
          options={BRANDS}
          selected={filters.brands}
          onToggle={actions.toggleBrand}
        />

        <FilterSection
          title="Concern"
          options={CONCERNS}
          selected={filters.concerns}
          onToggle={actions.toggleConcern}
          labelFor={titleCase}
        />

        <View style={{marginBottom: theme.spacing.lg}}>
          <Text
            variant="label"
            color="textSecondary"
            accessibilityRole="header"
            style={{marginBottom: theme.spacing.sm}}>
            PRICE
          </Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
            {PRICE_BANDS.map(band => (
              <Chip
                key={band.label}
                label={band.label}
                selected={isBandSelected(band.range)}
                onPress={() =>
                  actions.setPriceRange(isBandSelected(band.range) ? null : band.range)
                }
                testID={`price-band-${band.range[0]}`}
              />
            ))}
          </View>
        </View>

        <View style={{marginBottom: theme.spacing.lg}}>
          <Text
            variant="label"
            color="textSecondary"
            accessibilityRole="header"
            style={{marginBottom: theme.spacing.sm}}>
            AVAILABILITY
          </Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
            <Chip
              label="In stock only"
              selected={filters.inStockOnly}
              onPress={actions.toggleInStock}
              testID="filter-in-stock"
            />
            <Chip
              label="4★ and above"
              selected={filters.minRating >= 4}
              onPress={() => actions.setMinRating(filters.minRating >= 4 ? 0 : 4)}
              testID="filter-min-rating"
            />
          </View>
        </View>
      </Sheet>
    );
  },
);

ProductFilterSheet.displayName = 'ProductFilterSheet';
