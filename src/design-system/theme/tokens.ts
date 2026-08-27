/**
 * Primitive design tokens. Components never hardcode a hex or a magic number —
 * they read semantic values off the theme, which is composed from these.
 */
export const palette = {
  turmeric50: '#FBF6E9',
  turmeric200: '#F0D89B',
  turmeric500: '#C8952A',
  turmeric700: '#8C6414',
  leaf100: '#E4F0E2',
  leaf500: '#3F7D46',
  leaf700: '#265030',
  clay500: '#B4553C',
  neutral0: '#FFFFFF',
  neutral50: '#F7F6F3',
  neutral100: '#EEEDE8',
  neutral300: '#CFCDC5',
  neutral500: '#8A877D',
  neutral700: '#4A4842',
  neutral900: '#1C1B18',
  neutral950: '#111110',
  danger500: '#C0392B',
  warning500: '#D68910',
  success500: '#2E7D4F',
  info500: '#2B6CB0',
} as const;

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: {fontSize: 28, lineHeight: 34, fontWeight: '700'},
  title: {fontSize: 20, lineHeight: 26, fontWeight: '700'},
  subtitle: {fontSize: 16, lineHeight: 22, fontWeight: '600'},
  body: {fontSize: 15, lineHeight: 21, fontWeight: '400'},
  caption: {fontSize: 13, lineHeight: 18, fontWeight: '400'},
  label: {fontSize: 12, lineHeight: 16, fontWeight: '600'},
} as const;

export type SpacingToken = keyof typeof spacing;
export type RadiusToken = keyof typeof radius;
export type TypographyToken = keyof typeof typography;
