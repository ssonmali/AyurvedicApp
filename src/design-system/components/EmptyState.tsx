import React, {memo} from 'react';
import {StyleSheet, View} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Button} from './Button';
import {Text} from './Text';

export interface EmptyStateProps {
  readonly title: string;
  readonly description?: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly testID?: string;
}

/** One component for empty, error and offline states — keeps copy consistent. */
export const EmptyState = memo<EmptyStateProps>(
  ({title, description, actionLabel, onAction, testID}) => {
    const theme = useTheme();
    return (
      <View testID={testID} style={[styles.container, {padding: theme.spacing.xl}]}>
        <Text variant="subtitle" align="center">
          {title}
        </Text>
        {description ? (
          <Text
            variant="caption"
            color="textSecondary"
            align="center"
            style={{marginTop: theme.spacing.sm}}>
            {description}
          </Text>
        ) : null}
        {actionLabel && onAction ? (
          <Button
            label={actionLabel}
            onPress={onAction}
            variant="secondary"
            style={{marginTop: theme.spacing.lg}}
          />
        ) : null}
      </View>
    );
  },
);

EmptyState.displayName = 'EmptyState';

const styles = StyleSheet.create({
  container: {flex: 1, alignItems: 'center', justifyContent: 'center'},
});
