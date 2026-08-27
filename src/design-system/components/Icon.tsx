import React, {memo} from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useTheme} from '@ds/theme/ThemeProvider';
import type {ThemeColors} from '@ds/theme/themes';

/**
 * Semantic icon names. Screens ask for `cart`, not `cart-outline` — so the
 * icon set can be swapped, or a glyph corrected, in this file alone.
 */
const GLYPHS = {
  consult: 'medkit-outline',
  consultActive: 'medkit',
  shop: 'leaf-outline',
  shopActive: 'leaf',
  records: 'document-text-outline',
  recordsActive: 'document-text',
  settings: 'settings-outline',
  settingsActive: 'settings',
  cart: 'cart-outline',
  heart: 'heart-outline',
  heartFilled: 'heart',
  filter: 'options-outline',
  search: 'search-outline',
  calendar: 'calendar-outline',
  receipt: 'receipt-outline',
  close: 'close',
  chevronRight: 'chevron-forward',
} as const;

export type IconName = keyof typeof GLYPHS;

export interface IconProps {
  readonly name: IconName;
  readonly size?: number;
  /** Theme colour token. Defaults to the primary text colour. */
  readonly color?: keyof ThemeColors;
  /** Overrides the token — used where a parent already resolved a colour. */
  readonly rawColor?: string;
  readonly testID?: string;
}

export const Icon = memo<IconProps>(
  ({name, size = 22, color = 'textPrimary', rawColor, testID}) => {
    const theme = useTheme();
    return (
      <Ionicons
        testID={testID}
        name={GLYPHS[name]}
        size={size}
        color={rawColor ?? theme.colors[color]}
        // The adjacent label carries the meaning; the glyph is decorative.
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    );
  },
);

Icon.displayName = 'Icon';
