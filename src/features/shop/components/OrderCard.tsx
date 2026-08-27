import React, {memo} from 'react';
import {View} from 'react-native';
import {Badge, Card, Divider, Text} from '@ds/components';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {BadgeTone} from '@ds/components/Badge';
import type {Order, OrderStatus} from '../types';

const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  'pending-sync': 'warning',
  confirmed: 'success',
  failed: 'danger',
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  'pending-sync': 'Awaiting sync',
  confirmed: 'Confirmed',
  failed: 'Failed',
};

const formatPlacedAt = (epochMs: number): string =>
  new Date(epochMs).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const MAX_VISIBLE_LINES = 3;

export interface OrderCardProps {
  readonly order: Order;
}

const OrderCardComponent = ({order}: OrderCardProps) => {
  const theme = useTheme();
  const hidden = order.lines.length - MAX_VISIBLE_LINES;

  return (
    <Card testID={`order-${order.id}`} style={{marginBottom: theme.spacing.md}}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
        <View style={{flex: 1, paddingRight: theme.spacing.md}}>
          <Text variant="subtitle">
            {order.totals.itemCount} {order.totals.itemCount === 1 ? 'item' : 'items'}
          </Text>
          <Text variant="caption" color="textSecondary">
            {formatPlacedAt(order.placedAt)}
          </Text>
        </View>
        <Badge label={STATUS_LABEL[order.status]} tone={STATUS_TONE[order.status]} />
      </View>

      <Divider spacing={theme.spacing.md} />

      {order.lines.slice(0, MAX_VISIBLE_LINES).map(line => (
        <View
          key={line.productId}
          style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4}}>
          <Text
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            style={{flex: 1, paddingRight: theme.spacing.md}}>
            {line.name} × {line.quantity}
          </Text>
          <Text variant="caption" color="textSecondary">
            ₹{line.price * line.quantity}
          </Text>
        </View>
      ))}

      {hidden > 0 ? (
        <Text variant="caption" color="textSecondary">
          + {hidden} more
        </Text>
      ) : null}

      <Divider spacing={theme.spacing.md} />

      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <Text variant="subtitle">Total paid</Text>
        <Text variant="subtitle" color="accent">
          ₹{order.totals.total}
        </Text>
      </View>
    </Card>
  );
};

export const OrderCard = memo(
  OrderCardComponent,
  (prev, next) => prev.order.id === next.order.id && prev.order.status === next.order.status,
);

OrderCard.displayName = 'OrderCard';
