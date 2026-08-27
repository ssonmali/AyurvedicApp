import {palette, radius, spacing, typography} from './tokens';

/** Semantic surface — the only colour vocabulary components are allowed to use. */
export interface ThemeColors {
  readonly background: string;
  readonly surface: string;
  readonly surfaceMuted: string;
  readonly border: string;
  readonly textPrimary: string;
  readonly textSecondary: string;
  readonly textInverse: string;
  readonly accent: string;
  readonly accentMuted: string;
  readonly onAccent: string;
  readonly danger: string;
  readonly warning: string;
  readonly success: string;
  readonly info: string;
  readonly skeleton: string;
}

export interface Theme {
  readonly name: 'light' | 'dark';
  readonly colors: ThemeColors;
  readonly spacing: typeof spacing;
  readonly radius: typeof radius;
  readonly typography: typeof typography;
}

export const lightTheme: Theme = {
  name: 'light',
  spacing,
  radius,
  typography,
  colors: {
    background: palette.neutral50,
    surface: palette.neutral0,
    surfaceMuted: palette.neutral100,
    border: palette.neutral300,
    textPrimary: palette.neutral900,
    textSecondary: palette.neutral700,
    textInverse: palette.neutral0,
    accent: palette.leaf500,
    accentMuted: palette.leaf100,
    onAccent: palette.neutral0,
    danger: palette.danger500,
    warning: palette.warning500,
    success: palette.success500,
    info: palette.info500,
    skeleton: palette.neutral100,
  },
};

export const darkTheme: Theme = {
  name: 'dark',
  spacing,
  radius,
  typography,
  colors: {
    background: palette.neutral950,
    surface: palette.neutral900,
    surfaceMuted: palette.neutral700,
    border: palette.neutral700,
    textPrimary: palette.neutral50,
    textSecondary: palette.neutral300,
    textInverse: palette.neutral900,
    accent: palette.turmeric200,
    accentMuted: palette.leaf700,
    onAccent: palette.neutral950,
    danger: '#E57373',
    warning: '#E5B25D',
    success: '#6BBF8A',
    info: '#7BAEE0',
    skeleton: palette.neutral700,
  },
};

export type ThemeMode = 'light' | 'dark' | 'system';

export const resolveTheme = (mode: ThemeMode, systemIsDark: boolean): Theme => {
  if (mode === 'system') {
    return systemIsDark ? darkTheme : lightTheme;
  }
  return mode === 'dark' ? darkTheme : lightTheme;
};
