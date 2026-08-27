import React, {memo, useCallback} from 'react';
import {View} from 'react-native';
import {Button, Card, Stepper, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {CartLine} from '../types';

export interface CartLineRowProps {
  readonly line: CartLine;
  readonly onQuantityChange: (productId: string, quantity: number) => void;
  readonly onRemove: (productId: string) => void;
}

const CartLineRowComponent = ({line, onQuantityChange, onRemove}: CartLineRowProps) => {
  const theme = useTheme();

  const handleQuantity = useCallback(
    (quantity: number) => onQuantityChange(line.productId, quantity),
    [line.productId, onQuantityChange],
  );
  const handleRemove = useCallback(() => onRemove(line.productId), [line.productId, onRemove]);

  return (
    <Card testID={`cart-line-${line.productId}`} style={{marginBottom: theme.spacing.md}}>
      <Text variant="subtitle" numberOfLines={2}>
        {line.name}
      </Text>
      <Text variant="caption" color="textSecondary" style={{marginTop: theme.spacing.xs}}>
        ₹{line.price} each
      </Text>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: theme.spacing.md,
        }}>
        <Stepper
          testID={`cart-qty-${line.productId}`}
          value={line.quantity}
          onChange={handleQuantity}
          min={1}
          label={line.name}
        />
        <Text variant="subtitle" color="accent">
          ₹{line.price * line.quantity}
        </Text>
      </View>

      <Button
        testID={`cart-remove-${line.productId}`}
        label="Remove"
        variant="ghost"
        onPress={handleRemove}
        accessibilityHint={`Removes ${line.name} from your cart`}
        style={{marginTop: theme.spacing.sm}}
      />
    </Card>
  );
};

export const CartLineRow = memo(
  CartLineRowComponent,
  (prev, next) =>
    prev.line.productId === next.line.productId &&
    prev.line.quantity === next.line.quantity &&
    prev.line.price === next.line.price &&
    prev.onQuantityChange === next.onQuantityChange &&
    prev.onRemove === next.onRemove,
);

CartLineRow.displayName = 'CartLineRow';
