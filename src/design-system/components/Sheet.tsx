import React, {memo} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Button} from './Button';
import {Text} from './Text';

export interface SheetProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly children: React.ReactNode;
  /** Rendered pinned to the bottom — typically Reset / Apply. */
  readonly footer?: React.ReactNode;
  readonly testID?: string;
}

/**
 * Bottom sheet built on the platform Modal rather than a gesture library: the
 * app only needs a modal surface for filters and confirmations, and this keeps
 * the dependency list (and the Expo Go compatibility surface) small.
 */
export const Sheet = memo<SheetProps>(
  ({visible, onClose, title, children, footer, testID}) => {
    const theme = useTheme();
    const insets = useSafeAreaInsets();

    return (
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
        accessibilityViewIsModal
        statusBarTranslucent>
        <View style={styles.backdrop}>
          <Pressable
            style={styles.backdropTouchable}
            accessibilityRole="button"
            accessibilityLabel={`Close ${title}`}
            onPress={onClose}
          />
          <View
            testID={testID}
            style={{
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radius.lg,
              borderTopRightRadius: theme.radius.lg,
              paddingBottom: insets.bottom + theme.spacing.lg,
              maxHeight: '85%',
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: theme.spacing.lg,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
              }}>
              <Text variant="subtitle" accessibilityRole="header">
                {title}
              </Text>
              <Button label="Close" variant="ghost" onPress={onClose} testID="sheet-close" />
            </View>

            <ScrollView
              contentContainerStyle={{padding: theme.spacing.lg}}
              keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>

            {footer ? (
              <View
                style={{
                  flexDirection: 'row',
                  gap: theme.spacing.md,
                  paddingHorizontal: theme.spacing.lg,
                  paddingTop: theme.spacing.md,
                  borderTopWidth: 1,
                  borderTopColor: theme.colors.border,
                }}>
                {footer}
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    );
  },
);

Sheet.displayName = 'Sheet';

const styles = StyleSheet.create({
  backdrop: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)'},
  backdropTouchable: {...StyleSheet.absoluteFillObject},
});
