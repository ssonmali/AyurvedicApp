import React, {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {DataList, Screen, SearchInput} from '@ds/components';
import {useToast} from '@ds/components/Toast';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useDebouncedValue} from '@core/utils/useDebouncedValue';
import type {ShopStackParamList} from '@app/navigation/types';
import {ProductCard} from '../components/ProductCard';
import {useProducts} from '../hooks/useProducts';
import {useCartStore} from '../store/cartStore';
import {DEFAULT_PRODUCT_FILTERS, type Product} from '../types';

const ESTIMATED_ROW_HEIGHT = 148;

export const ProductListScreen = () => {
  const theme = useTheme();
  const toast = useToast();
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const addToCart = useCartStore(state => state.add);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 250);

  const filters = useMemo(
    () => ({...DEFAULT_PRODUCT_FILTERS, query: debouncedQuery}),
    [debouncedQuery],
  );

  const {products, isLoading, isRefreshing, refresh, loadMore} = useProducts(filters);

  const openProduct = useCallback(
    (productId: string) => navigation.navigate('ProductDetail', {productId}),
    [navigation],
  );

  const handleAddToCart = useCallback(
    (product: Product) => {
      addToCart(product);
      toast.show({tone: 'success', message: `${product.name} added to cart`});
    },
    [addToCart, toast],
  );

  const renderItem = useCallback<ListRenderItem<Product>>(
    ({item}) => (
      <ProductCard product={item} onPress={openProduct} onAddToCart={handleAddToCart} />
    ),
    [openProduct, handleAddToCart],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  return (
    <Screen testID="product-list-screen">
      <View style={{paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md}}>
        <SearchInput
          testID="product-search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search products"
          accessibilityLabel="Search products"
        />
      </View>
      <DataList
        testID="product-list"
        data={products}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        estimatedItemSize={ESTIMATED_ROW_HEIGHT}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={loadMore}
        emptyTitle="No products found"
        emptyDescription="Try a different search or clear your filters."
      />
    </Screen>
  );
};
