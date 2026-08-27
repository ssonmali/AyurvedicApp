import React from 'react';
import {StyleSheet, View} from 'react-native';
import {SafeAreaView, type Edge} from 'react-native-safe-area-context';
import {useTheme} from '@ds/theme/ThemeProvider';

export interface ScreenProps {
  readonly children: React.ReactNode;
  readonly edges?: readonly Edge[];
  readonly padded?: boolean;
  readonly testID?: string;
}

/** Every screen root. Owns safe-area insets and the themed background. */
export const Screen = ({
  children,
  edges = ['top', 'left', 'right'],
  padded = false,
  testID,
}: ScreenProps) => {
  const theme = useTheme();
  return (
    <SafeAreaView
      testID={testID}
      edges={edges}
      style={[styles.fill, {backgroundColor: theme.colors.background}]}>
      <View style={[styles.fill, padded && {padding: theme.spacing.lg}]}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({fill: {flex: 1}});
