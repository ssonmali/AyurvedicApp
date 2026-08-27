import React, {createContext, useCallback, useContext, useMemo, useRef, useState} from 'react';
import {Animated, Pressable, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {isAppError} from '@core/errors/AppError';
import {createId} from '@core/utils/id';
import {useTheme} from '@ds/theme/ThemeProvider';
import {Text} from './Text';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastOptions {
  readonly message: string;
  readonly tone?: ToastTone;
  readonly durationMs?: number;
  readonly action?: {readonly label: string; readonly onPress: () => void};
}

interface Toast extends ToastOptions {
  readonly id: string;
}

interface ToastApi {
  show(options: ToastOptions): void;
  /** Convenience path: renders an AppError's user-safe copy. */
  showError(error: unknown): void;
  dismiss(id: string): void;
}

const ToastContext = createContext<ToastApi>({
  show: () => undefined,
  showError: () => undefined,
  dismiss: () => undefined,
});

const DEFAULT_DURATION_MS = 3_500;
const MAX_VISIBLE = 3;

export const ToastProvider = ({children}: {children: React.ReactNode}) => {
  const [toasts, setToasts] = useState<readonly Toast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts(current => current.filter(toast => toast.id !== id));
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      const toast: Toast = {...options, id: createId('toast')};
      setToasts(current => [...current, toast].slice(-MAX_VISIBLE));
      timers.current.set(
        toast.id,
        setTimeout(() => dismiss(toast.id), options.durationMs ?? DEFAULT_DURATION_MS),
      );
    },
    [dismiss],
  );

  const showError = useCallback(
    (error: unknown) => {
      show({
        tone: 'danger',
        message: isAppError(error) ? error.userMessage : 'Something went wrong.',
      });
    },
    [show],
  );

  const api = useMemo<ToastApi>(() => ({show, showError, dismiss}), [show, showError, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
};

const ToastViewport = ({
  toasts,
  onDismiss,
}: {
  readonly toasts: readonly Toast[];
  readonly onDismiss: (id: string) => void;
}) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) {
    return null;
  }

  const toneColor: Record<ToastTone, string> = {
    info: theme.colors.info,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
  };

  return (
    <View pointerEvents="box-none" style={[styles.viewport, {bottom: insets.bottom + 16}]}>
      {toasts.map(toast => (
        <Animated.View
          key={toast.id}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          style={[
            styles.toast,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.md,
              borderLeftWidth: 4,
              borderLeftColor: toneColor[toast.tone ?? 'info'],
              padding: theme.spacing.lg,
              marginTop: theme.spacing.sm,
            },
          ]}>
          <Text variant="caption" style={styles.message}>
            {toast.message}
          </Text>
          {toast.action ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                toast.action?.onPress();
                onDismiss(toast.id);
              }}>
              <Text variant="label" color="accent">
                {toast.action.label}
              </Text>
            </Pressable>
          ) : null}
        </Animated.View>
      ))}
    </View>
  );
};

export const useToast = (): ToastApi => useContext(ToastContext);

const styles = StyleSheet.create({
  viewport: {position: 'absolute', left: 16, right: 16},
  toast: {flexDirection: 'row', alignItems: 'center', elevation: 4},
  message: {flex: 1},
});
