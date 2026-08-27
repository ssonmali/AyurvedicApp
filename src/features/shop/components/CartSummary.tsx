import React, {memo} from 'react';
import {View} from 'react-native';
import {Divider, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {CartTotals} from '../types';

const Row = ({
  label,
  value,
  emphasis = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly emphasis?: boolean;
}) => (
  <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6}}>
    <Text variant={emphasis ? 'subtitle' : 'body'} color={emphasis ? 'textPrimary' : 'textSecondary'}>
      {label}
    </Text>
    <Text variant={emphasis ? 'subtitle' : 'body'} color={emphasis ? 'accent' : 'textPrimary'}>
      {value}
    </Text>
  </View>
);

export const CartSummary = memo<{readonly totals: CartTotals}>(({totals}) => {
  const theme = useTheme();
  return (
    <View testID="cart-summary" style={{paddingVertical: theme.spacing.sm}}>
      <Row label={`Subtotal (${totals.itemCount} items)`} value={`₹${totals.subtotal}`} />
      <Row label="Discount" value={totals.discount > 0 ? `−₹${totals.discount}` : '₹0'} />
      <Row
        label="Delivery"
        value={totals.deliveryFee === 0 ? 'Free' : `₹${totals.deliveryFee}`}
      />
      <Divider spacing={theme.spacing.sm} />
      <Row label="Total" value={`₹${totals.total}`} emphasis />
    </View>
  );
});

CartSummary.displayName = 'CartSummary';
