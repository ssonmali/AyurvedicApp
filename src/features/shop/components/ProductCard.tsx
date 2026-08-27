import React, {memo, useCallback} from 'react';
import {View} from 'react-native';
import {Button, Card, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {Product} from '../types';

export interface ProductCardProps {
  readonly product: Product;
  readonly onPress: (productId: string) => void;
  readonly onAddToCart: (product: Product) => void;
}

const ProductCardComponent = ({product, onPress, onAddToCart}: ProductCardProps) => {
  const theme = useTheme();
  const handleAdd = useCallback(() => onAddToCart(product), [onAddToCart, product]);

  return (
    <Card
      testID={`product-card-${product.id}`}
      onPress={() => onPress(product.id)}
      accessibilityLabel={`${product.name} by ${product.brand}, ₹${product.price}`}
      style={{marginBottom: theme.spacing.md}}>
      <Text variant="subtitle" numberOfLines={2}>
        {product.name}
      </Text>
      <Text variant="caption" color="textSecondary">
        {product.brand}
      </Text>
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
          label={product.inStock ? 'Add' : 'Notify me'}
          variant={product.inStock ? 'primary' : 'ghost'}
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
    prev.onPress === next.onPress &&
    prev.onAddToCart === next.onAddToCart,
);

ProductCard.displayName = 'ProductCard';
