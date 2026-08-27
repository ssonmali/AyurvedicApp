import React, {useCallback, useState} from 'react';
import {ScrollView, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Badge, Button, Card, Divider, EmptyState, Screen, Text} from '@ds/components';
import {useToast} from '@ds/components/Toast';
import {useTheme} from '@ds/theme/ThemeProvider';
import {useConnectivity} from '@core/offline/connectivity';
import type {ShopStackParamList} from '@app/navigation/types';
import {CartSummary} from '../components/CartSummary';
import {useCart} from '../hooks/useCart';
import {useCartStore} from '../store/cartStore';
import {useOrderStore} from '../store/orderStore';

export const CheckoutSummaryScreen = () => {
  const theme = useTheme();
  const toast = useToast();
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  const {lines, totals, isEmpty} = useCart();
  const clear = useCartStore(state => state.clear);
  const place = useOrderStore(state => state.place);
  const {isConnected} = useConnectivity();
  const [placing, setPlacing] = useState(false);

  const placeOrder = useCallback(async () => {
    setPlacing(true);
    try {
      const order = await place(lines);
      clear();
      toast.show({
        tone: 'success',
        message:
          order.status === 'pending-sync'
            ? 'Order saved. It will be sent once you are back online.'
            : 'Order placed.',
        action: {label: 'View orders', onPress: () => navigation.navigate('Orders')},
      });
      navigation.navigate('Orders');
    } catch (error) {
      toast.showError(error);
    } finally {
      setPlacing(false);
    }
  }, [clear, lines, navigation, place, toast]);

  if (isEmpty) {
    return (
      <Screen testID="checkout-summary-screen">
        <EmptyState title="Nothing to check out" description="Your cart is empty." />
      </Screen>
    );
  }

  return (
    <Screen testID="checkout-summary-screen">
      <ScrollView contentContainerStyle={{padding: theme.spacing.lg}}>
        <Text variant="title" accessibilityRole="header">
          Order summary
        </Text>

        <Card style={{marginTop: theme.spacing.lg}}>
          {lines.map((line, index) => (
            <View key={line.productId}>
              {index > 0 ? <Divider spacing={theme.spacing.sm} /> : null}
              <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <Text variant="body" style={{flex: 1, paddingRight: theme.spacing.md}} numberOfLines={2}>
                  {line.name} × {line.quantity}
                </Text>
                <Text variant="body">₹{line.price * line.quantity}</Text>
              </View>
            </View>
          ))}
        </Card>

        <Card style={{marginTop: theme.spacing.lg}}>
          <CartSummary totals={totals} />
        </Card>

        {!isConnected ? (
          <View style={{marginTop: theme.spacing.lg}}>
            <Badge label="Offline" tone="warning" />
            <Text variant="caption" color="textSecondary" style={{marginTop: theme.spacing.sm}}>
              You can still place this order. It is saved on your device and sent
              automatically once you reconnect.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <View
        style={{
          padding: theme.spacing.lg,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}>
        <Button
          testID="place-order"
          label={`Place order · ₹${totals.total}`}
          onPress={placeOrder}
          loading={placing}
        />
      </View>
    </Screen>
  );
};
