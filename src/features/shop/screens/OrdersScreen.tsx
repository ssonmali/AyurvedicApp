import React, {useCallback} from 'react';
import type {ListRenderItem} from '@shopify/flash-list';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useShallow} from 'zustand/react/shallow';
import {DataList, EmptyState, Screen} from '@ds/components';
import type {ShopStackParamList} from '@app/navigation/types';
import {OrderCard} from '../components/OrderCard';
import {selectOrders, useOrderStore} from '../store/orderStore';
import type {Order} from '../types';

const SKELETON_ROW_HEIGHT = 190;

export const OrdersScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ShopStackParamList>>();
  // The store already keeps orders newest-first; useShallow guards against the
  // selector identity trap even though this one returns the array as-is.
  const orders = useOrderStore(useShallow(selectOrders));

  const renderItem = useCallback<ListRenderItem<Order>>(
    ({item}) => <OrderCard order={item} />,
    [],
  );

  const keyExtractor = useCallback((item: Order) => item.id, []);

  if (orders.length === 0) {
    return (
      <Screen testID="orders-screen">
        <EmptyState
          title="No orders yet"
          description="Once you check out, your orders and their sync status show up here."
          actionLabel="Browse products"
          onAction={() => navigation.navigate('ProductList')}
        />
      </Screen>
    );
  }

  return (
    <Screen testID="orders-screen">
      <DataList
        testID="orders-list"
        data={orders}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        skeletonItemHeight={SKELETON_ROW_HEIGHT}
        emptyTitle="No orders yet"
      />
    </Screen>
  );
};
