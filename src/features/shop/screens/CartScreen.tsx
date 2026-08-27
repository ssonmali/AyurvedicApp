import React, {useCallback} from 'react';
import {ScrollView, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Button, EmptyState, Screen, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {ShopStackParamList} from '@app/navigation/types';
import {CartLineRow} from '../components/CartLineRow';
import {CartSummary} from '../components/CartSummary';
import {useCart} from '../hooks/useCart';
import {useCartStore} from '../store/cartStore';

export const CartScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const {lines, totals, isEmpty} = useCart();

  const setQuantity = useCartStore(state => state.setQuantity);
  const remove = useCartStore(state => state.remove);

  const goToCheckout = useCallback(() => navigation.navigate('CheckoutSummary'), [navigation]);
  const goToShop = useCallback(() => navigation.navigate('ProductList'), [navigation]);

  if (isEmpty) {
    return (
      <Screen testID="cart-screen">
        <EmptyState
          title="Your cart is empty"
          description="Products you add will be saved here, even offline."
          actionLabel="Browse products"
          onAction={goToShop}
        />
      </Screen>
    );
  }

  return (
    <Screen testID="cart-screen">
      <ScrollView contentContainerStyle={{padding: theme.spacing.lg}}>
        {lines.map(line => (
          <CartLineRow
            key={line.productId}
            line={line}
            onQuantityChange={setQuantity}
            onRemove={remove}
          />
        ))}
        <CartSummary totals={totals} />
        <Text variant="caption" color="textSecondary" style={{marginTop: theme.spacing.sm}}>
          Your cart is stored on this device and survives going offline.
        </Text>
      </ScrollView>

      <View
        style={{
          padding: theme.spacing.lg,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}>
        <Button
          testID="go-to-checkout"
          label={`Checkout · ₹${totals.total}`}
          onPress={goToCheckout}
        />
      </View>
    </Screen>
  );
};
