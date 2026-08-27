import React, {memo} from 'react';
import {Pressable, View, type ViewStyle} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';

export interface CardProps {
  readonly children: React.ReactNode;
  readonly onPress?: () => void;
  readonly accessibilityLabel?: string;
  readonly style?: ViewStyle;
  readonly testID?: string;
}

export const Card = memo<CardProps>(({children, onPress, accessibilityLabel, style, testID}) => {
  const theme = useTheme();
  const surface: ViewStyle = {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  };

  if (!onPress) {
    return (
      <View testID={testID} style={[surface, style]}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({pressed}) => [surface, {opacity: pressed ? 0.9 : 1}, style]}>
      {children}
    </Pressable>
  );
});

Card.displayName = 'Card';
