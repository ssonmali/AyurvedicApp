import React, {useCallback} from 'react';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {DataList, EmptyState, Screen} from '@ds/components';
import {useToast} from '@ds/components/Toast';
import type {ShopStackParamList} from '@app/navigation/types';
import {ProductCard} from '../components/ProductCard';
import {useWishlistProducts} from '../hooks/useWishlistProducts';
import {useCartStore} from '../store/cartStore';
import {useWishlistStore} from '../store/wishlistStore';
import type {Product} from '../types';

const SKELETON_ROW_HEIGHT = 148;

export const WishlistScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const toast = useToast();
  const {products, isLoading, total} = useWishlistProducts();
  const addToCart = useCartStore(state => state.add);
  const toggleWishlist = useWishlistStore(state => state.toggle);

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
      <ProductCard
        product={item}
        onPress={openProduct}
        onAddToCart={handleAddToCart}
        isWishlisted
        onToggleWishlist={toggleWishlist}
      />
    ),
    [openProduct, handleAddToCart, toggleWishlist],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  if (total === 0) {
    return (
      <Screen testID="wishlist-screen">
        <EmptyState
          title="Nothing saved yet"
          description="Tap the heart on a product to keep it here."
          actionLabel="Browse products"
          onAction={() => navigation.navigate('ProductList')}
        />
      </Screen>
    );
  }

  return (
    <Screen testID="wishlist-screen">
      <DataList
        testID="wishlist-list"
        data={products}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        skeletonItemHeight={SKELETON_ROW_HEIGHT}
        isLoading={isLoading}
        emptyTitle="Saved products could not be loaded"
        emptyDescription="Check your connection and pull to refresh."
      />
    </Screen>
  );
};
