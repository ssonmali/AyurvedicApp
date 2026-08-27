import React, {memo} from 'react';
import {Text as RNText, type TextProps as RNTextProps, type TextStyle} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {TypographyToken} from '@ds/theme/tokens';

type ColorToken = 'textPrimary' | 'textSecondary' | 'textInverse' | 'accent' | 'danger' | 'success';

export interface TextProps extends RNTextProps {
  readonly variant?: TypographyToken;
  readonly color?: ColorToken;
  readonly align?: TextStyle['textAlign'];
}

export const Text = memo<TextProps>(
  ({variant = 'body', color = 'textPrimary', align, style, ...rest}) => {
    const theme = useTheme();
    return (
      <RNText
        // Honours the OS font-size setting up to a bound that keeps layouts intact.
        maxFontSizeMultiplier={1.6}
        style={[
          theme.typography[variant] as TextStyle,
          {color: theme.colors[color], textAlign: align},
          style,
        ]}
        {...rest}
      />
    );
  },
);

Text.displayName = 'Text';
