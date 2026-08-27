import React, {memo, useCallback} from 'react';
import {Pressable, View} from 'react-native';
import {Badge, Button, Card, Text} from '@ds/components';
import {useFeatureFlag} from '@core/config/useFeatureFlag';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {Product} from '../types';

export interface ProductCardProps {
  readonly product: Product;
  readonly onPress: (productId: string) => void;
  readonly onAddToCart: (product: Product) => void;
  readonly isWishlisted: boolean;
  readonly onToggleWishlist: (productId: string) => void;
  /** Quantity already in the cart, shown as a badge. */
  readonly quantityInCart?: number;
}

const ProductCardComponent = ({
  product,
  onPress,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
  quantityInCart = 0,
}: ProductCardProps) => {
  const theme = useTheme();
  const wishlistEnabled = useFeatureFlag('shopWishlist');
  const handleAdd = useCallback(() => onAddToCart(product), [onAddToCart, product]);
  const handleWishlist = useCallback(
    () => onToggleWishlist(product.id),
    [onToggleWishlist, product.id],
  );
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  return (
    <Card
      testID={`product-card-${product.id}`}
      onPress={() => onPress(product.id)}
      accessibilityLabel={`${product.name} by ${product.brand}, ₹${product.price}`}
      style={{marginBottom: theme.spacing.md}}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <View style={{flex: 1, paddingRight: theme.spacing.md}}>
          <Text variant="subtitle" numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="caption" color="textSecondary">
            {product.brand}
          </Text>
        </View>
        {wishlistEnabled ? (
          <Pressable
            testID={`wishlist-${product.id}`}
            accessibilityRole="button"
            accessibilityState={{selected: isWishlisted}}
            accessibilityLabel={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            onPress={handleWishlist}
            hitSlop={12}
            style={{width: 40, height: 40, alignItems: 'center', justifyContent: 'center'}}>
            <Text variant="subtitle" color={isWishlisted ? 'danger' : 'textSecondary'}>
              {isWishlisted ? '♥' : '♡'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.sm,
          marginTop: theme.spacing.sm,
        }}>
        <Text variant="label" color="textSecondary">
          ★ {product.rating.toFixed(1)}
        </Text>
        {discount > 0 ? <Badge label={`${discount}% off`} tone="success" /> : null}
        {quantityInCart > 0 ? <Badge label={`${quantityInCart} in cart`} tone="accent" /> : null}
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: theme.spacing.md,
        }}>
        <Text variant="subtitle" color="accent">
          ₹{product.price}
        </Text>
        <Button
          testID={`add-${product.id}`}
          label={product.inStock ? 'Add' : 'Out of stock'}
          variant={product.inStock ? 'primary' : 'ghost'}
          disabled={!product.inStock}
          onPress={handleAdd}
          accessibilityHint={`Adds ${product.name} to your cart`}
        />
      </View>
    </Card>
  );
};

export const ProductCard = memo(
  ProductCardComponent,
  (prev, next) =>
    prev.product.id === next.product.id &&
    prev.product.price === next.product.price &&
    prev.product.inStock === next.product.inStock &&
    prev.isWishlisted === next.isWishlisted &&
    prev.quantityInCart === next.quantityInCart &&
    prev.onPress === next.onPress &&
    prev.onAddToCart === next.onAddToCart &&
    prev.onToggleWishlist === next.onToggleWishlist,
);

ProductCard.displayName = 'ProductCard';
