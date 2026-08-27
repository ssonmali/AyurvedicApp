import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer, type Theme as NavTheme} from '@react-navigation/native';
import {useTheme} from '@ds/theme/ThemeProvider';
import {RootNavigator} from './navigation/RootNavigator';
import {linking} from './navigation/linking';
import {AppProviders} from './providers/AppProviders';
import {bootstrap} from './bootstrap';

const NavigationRoot = () => {
  const theme = useTheme();

  const navTheme: NavTheme = {
    dark: theme.name === 'dark',
    colors: {
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.textPrimary,
      border: theme.colors.border,
      notification: theme.colors.danger,
    },
    fonts: {
      regular: {fontFamily: 'System', fontWeight: '400'},
      medium: {fontFamily: 'System', fontWeight: '500'},
      bold: {fontFamily: 'System', fontWeight: '700'},
      heavy: {fontFamily: 'System', fontWeight: '800'},
    },
  };

  return (
    <>
      <StatusBar barStyle={theme.name === 'dark' ? 'light-content' : 'dark-content'} />
      <NavigationContainer theme={navTheme} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
};

const App = () => {
  useEffect(() => {
    let teardown: (() => void) | undefined;
    void bootstrap().then(stop => {
      teardown = stop;
    });
    return () => teardown?.();
  }, []);

  return (
    <AppProviders>
      <NavigationRoot />
    </AppProviders>
  );
};

export default App;
