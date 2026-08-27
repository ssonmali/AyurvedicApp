import React, {useCallback} from 'react';
import {ScrollView, View} from 'react-native';
import {useQuery} from '@tanstack/react-query';
import {useRoute, type RouteProp} from '@react-navigation/native';
import {Badge, Button, Card, Chip, Divider, EmptyState, Screen, Skeleton, Text} from '@ds/components';
import {useToast} from '@ds/components/Toast';
import {queryKeys} from '@core/api/queryClient';
import {AppError} from '@core/errors/AppError';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {ShopStackParamList} from '@app/navigation/types';
import {productApi} from '../api/productApi';
import {useCartStore, selectQuantityFor} from '../store/cartStore';
import {useWishlistStore, selectIsWishlisted} from '../store/wishlistStore';

export const ProductDetailScreen = () => {
  const theme = useTheme();
  const toast = useToast();
  const {params} = useRoute<RouteProp<ShopStackParamList, 'ProductDetail'>>();
  const {productId} = params;

  const query = useQuery({
    queryKey: queryKeys.products.detail(productId),
    queryFn: () => productApi.detail(productId),
  });

  const addToCart = useCartStore(state => state.add);
  const quantityInCart = useCartStore(selectQuantityFor(productId));
  const toggleWishlist = useWishlistStore(state => state.toggle);
  const wishlisted = useWishlistStore(selectIsWishlisted(productId));

  const handleAdd = useCallback(() => {
    if (query.data) {
      addToCart(query.data);
      toast.show({tone: 'success', message: `${query.data.name} added to cart`});
    }
  }, [addToCart, query.data, toast]);

  const handleWishlist = useCallback(() => toggleWishlist(productId), [productId, toggleWishlist]);

  if (query.isPending) {
    return (
      <Screen padded testID="product-detail-screen">
        <Skeleton height={28} style={{marginBottom: theme.spacing.md}} />
        <Skeleton height={18} width="50%" style={{marginBottom: theme.spacing.xl}} />
        <Skeleton height={140} />
      </Screen>
    );
  }

  if (query.isError || !query.data) {
    return (
      <Screen testID="product-detail-screen">
        <EmptyState
          title="Could not load this product"
          description={AppError.from(query.error).userMessage}
          actionLabel="Retry"
          onAction={() => {
            void query.refetch();
          }}
        />
      </Screen>
    );
  }

  const product = query.data;
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  return (
    <Screen testID="product-detail-screen">
      <ScrollView contentContainerStyle={{padding: theme.spacing.lg}}>
        <Text variant="display">{product.name}</Text>
        <Text variant="body" color="textSecondary" style={{marginTop: theme.spacing.xs}}>
          {product.brand}
        </Text>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'baseline',
            gap: theme.spacing.md,
            marginTop: theme.spacing.lg,
          }}>
          <Text variant="display" color="accent">
            ₹{product.price}
          </Text>
          {discount > 0 ? (
            <>
              <Text variant="body" color="textSecondary" style={{textDecorationLine: 'line-through'}}>
                ₹{product.mrp}
              </Text>
              <Badge label={`${discount}% off`} tone="success" />
            </>
          ) : null}
        </View>

        <View style={{flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md}}>
          <Badge label={`★ ${product.rating.toFixed(1)} (${product.reviewCount})`} />
          <Badge
            label={product.inStock ? 'In stock' : 'Out of stock'}
            tone={product.inStock ? 'success' : 'danger'}
          />
        </View>

        <Card style={{marginTop: theme.spacing.lg}}>
          <Text variant="label" color="textSecondary">
            CATEGORY
          </Text>
          <Text variant="body">{product.category}</Text>
          <Divider />
          <Text variant="label" color="textSecondary" style={{marginBottom: theme.spacing.sm}}>
            HELPS WITH
          </Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
            {product.concerns.map(concern => (
              <Chip key={concern} label={concern} />
            ))}
          </View>
        </Card>

        {quantityInCart > 0 ? (
          <Text variant="caption" color="accent" style={{marginTop: theme.spacing.lg}}>
            {quantityInCart} already in your cart.
          </Text>
        ) : null}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          gap: theme.spacing.md,
          padding: theme.spacing.lg,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}>
        <Button
          testID="toggle-wishlist"
          label={wishlisted ? '♥ Saved' : '♡ Save'}
          variant="ghost"
          onPress={handleWishlist}
          accessibilityHint={
            wishlisted ? 'Removes this product from your wishlist' : 'Saves this product to your wishlist'
          }
          style={{flex: 1}}
        />
        <Button
          testID="add-to-cart"
          label={product.inStock ? 'Add to cart' : 'Out of stock'}
          onPress={handleAdd}
          disabled={!product.inStock}
          style={{flex: 2}}
        />
      </View>
    </Screen>
  );
};
