import React, {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useShallow} from 'zustand/react/shallow';
import {Badge, Button, DataList, Screen, SearchInput, Text} from '@ds/components';
import {useToast} from '@ds/components/Toast';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useDebouncedValue} from '@core/utils/useDebouncedValue';
import {useConnectivity} from '@core/offline/connectivity';
import type {ShopStackParamList} from '@app/navigation/types';
import {ProductCard} from '../components/ProductCard';
import {ProductFilterSheet} from '../components/ProductFilterSheet';
import {useProductFilters} from '../hooks/useProductFilters';
import {useProducts} from '../hooks/useProducts';
import {selectCartItemCount, useCartStore} from '../store/cartStore';
import {useWishlistStore} from '../store/wishlistStore';
import {selectPendingOrderCount, useOrderStore} from '../store/orderStore';
import type {Product} from '../types';

const SKELETON_ROW_HEIGHT = 168;

export const ProductListScreen = () => {
  const theme = useTheme();
  const toast = useToast();
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const {isConnected} = useConnectivity();

  const {filters, actions, activeCount} = useProductFilters();
  const [sheetOpen, setSheetOpen] = useState(false);

  const debouncedQuery = useDebouncedValue(filters.query, 250);
  const effectiveFilters = useMemo(
    () => ({...filters, query: debouncedQuery}),
    [filters, debouncedQuery],
  );

  const {products, total, isLoading, isRefreshing, refresh, loadMore} =
    useProducts(effectiveFilters);

  const addToCart = useCartStore(state => state.add);
  const cartCount = useCartStore(selectCartItemCount);
  const toggleWishlist = useWishlistStore(state => state.toggle);
  // A Set snapshot compared shallowly: rows re-render on wishlist change only.
  const wishlistIds = useWishlistStore(useShallow(state => state.ids));
  const pendingOrders = useOrderStore(selectPendingOrderCount);

  const openProduct = useCallback(
    (productId: string) => navigation.navigate('ProductDetail', {productId}),
    [navigation],
  );

  const handleAddToCart = useCallback(
    (product: Product) => {
      addToCart(product);
      toast.show({
        tone: 'success',
        message: `${product.name} added to cart`,
        action: {label: 'View cart', onPress: () => navigation.navigate('Cart')},
      });
    },
    [addToCart, navigation, toast],
  );

  const renderItem = useCallback<ListRenderItem<Product>>(
    ({item}) => (
      <ProductCard
        product={item}
        onPress={openProduct}
        onAddToCart={handleAddToCart}
        isWishlisted={wishlistIds.has(item.id)}
        onToggleWishlist={toggleWishlist}
      />
    ),
    [openProduct, handleAddToCart, wishlistIds, toggleWishlist],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  return (
    <Screen testID="product-list-screen">
      <View style={{paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md}}>
        <SearchInput
          testID="product-search"
          value={filters.query}
          onChangeText={actions.setQuery}
          placeholder="Search products, brands or concerns"
          accessibilityLabel="Search products"
        />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}>
          <Button
            testID="open-product-filters"
            icon="filter"
            label={activeCount > 0 ? `Filters (${activeCount})` : 'Filters'}
            variant={activeCount > 0 ? 'primary' : 'ghost'}
            onPress={() => setSheetOpen(true)}
            accessibilityHint="Opens category, brand, concern, price and availability filters"
          />
          <Button
            testID="open-cart"
            icon="cart"
            label={cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
            variant="ghost"
            onPress={() => navigation.navigate('Cart')}
          />
          <Button
            testID="open-wishlist"
            icon="heart"
            label="Saved"
            variant="ghost"
            onPress={() => navigation.navigate('Wishlist')}
          />
          <Button
            testID="open-orders"
            icon="receipt"
            label={pendingOrders > 0 ? `Orders (${pendingOrders})` : 'Orders'}
            variant="ghost"
            onPress={() => navigation.navigate('Orders')}
            accessibilityHint="Shows your past orders and their sync status"
          />
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.md,
          }}>
          <Text variant="caption" color="textSecondary">
            {isLoading ? 'Searching…' : `${total.toLocaleString('en-IN')} products`}
          </Text>
          {!isConnected ? <Badge label="Offline · cached" tone="warning" /> : null}
        </View>
      </View>

      <DataList
        testID="product-list"
        data={products}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        skeletonItemHeight={SKELETON_ROW_HEIGHT}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        emptyTitle="No products found"
        emptyDescription="Try a different search or clear your filters."
      />

      <ProductFilterSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        actions={actions}
        resultCount={total}
      />
    </Screen>
  );
};
