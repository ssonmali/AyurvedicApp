import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {useColorScheme} from 'react-native';
import {STORAGE_KEYS, createTypedStore} from '@core/storage/storage';
import {type Theme, type ThemeMode, lightTheme, resolveTheme} from './themes';

const modeStore = createTypedStore<ThemeMode>(STORAGE_KEYS.themeMode, raw =>
  raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system',
);

interface ThemeContextValue {
  readonly theme: Theme;
  readonly mode: ThemeMode;
  setMode(mode: ThemeMode): void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  mode: 'system',
  setMode: () => undefined,
});

export const ThemeProvider = ({children}: {children: React.ReactNode}) => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    void modeStore.read().then(stored => stored && setModeState(stored));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      theme: resolveTheme(mode, systemScheme === 'dark'),
      setMode: next => {
        setModeState(next);
        void modeStore.write(next);
      },
    }),
    [mode, systemScheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): Theme => useContext(ThemeContext).theme;
export const useThemeMode = (): Omit<ThemeContextValue, 'theme'> => {
  const {mode, setMode} = useContext(ThemeContext);
  return {mode, setMode};
};
