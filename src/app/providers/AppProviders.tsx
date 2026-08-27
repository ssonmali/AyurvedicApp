import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {type AppError} from '@core/errors/AppError';
import {ErrorBoundary} from '@core/errors/ErrorBoundary';
import {EmptyState} from '@ds/components/EmptyState';
import {ToastProvider} from '@ds/components/Toast';
import {ThemeProvider} from '@ds/theme/ThemeProvider';
import {QueryProvider} from './QueryProvider';
import {SessionGate} from './SessionGate';

/** Hoisted so the boundary does not get a new fallback identity every render. */
const renderRootFallback = (error: AppError) => (
  <EmptyState title="The app hit an unexpected error" description={error.userMessage} />
);

/**
 * Provider order matters: theme wraps everything visual, the root error
 * boundary sits inside it so its fallback is themed, and toasts sit above the
 * navigator so any screen can raise one.
 */
export const AppProviders = ({children}: {children: React.ReactNode}) => (
  <SafeAreaProvider>
    <ThemeProvider>
      <ErrorBoundary fallback={renderRootFallback}>
        <QueryProvider>
          <ToastProvider>
            <SessionGate>{children}</SessionGate>
          </ToastProvider>
        </QueryProvider>
      </ErrorBoundary>
    </ThemeProvider>
  </SafeAreaProvider>
);
