import React, {memo} from 'react';
import {TextInput} from 'react-native';
import {useTheme} from '@ds/theme/ThemeProvider';

export interface SearchInputProps {
  readonly value: string;
  readonly onChangeText: (value: string) => void;
  readonly placeholder: string;
  readonly accessibilityLabel: string;
  readonly testID?: string;
}

export const SearchInput = memo<SearchInputProps>(
  ({value, onChangeText, placeholder, accessibilityLabel, testID}) => {
    const theme = useTheme();
    return (
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        accessibilityLabel={accessibilityLabel}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        returnKeyType="search"
        style={{
          minHeight: 48,
          paddingHorizontal: theme.spacing.lg,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
          color: theme.colors.textPrimary,
          fontSize: theme.typography.body.fontSize,
        }}
      />
    );
  },
);

SearchInput.displayName = 'SearchInput';
