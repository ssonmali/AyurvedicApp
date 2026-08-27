import React from 'react';
import {StyleSheet, View} from 'react-native';
import {createLogger} from '@core/logging/logger';
import {AppError} from './AppError';

const log = createLogger('error-boundary');

interface Props {
  readonly children: React.ReactNode;
  /** Rendered instead of the crashed subtree. Receives a reset callback. */
  readonly fallback: (error: AppError, reset: () => void) => React.ReactNode;
  /** Changing this value remounts the subtree — e.g. reset on navigation. */
  readonly resetKey?: unknown;
}

interface State {
  readonly error: AppError | null;
}

/**
 * Boundaries are placed per feature root (not only at the app root) so one
 * module crashing does not blank the whole app.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  override state: State = {error: null};

  static getDerivedStateFromError(error: unknown): State {
    return {error: AppError.from(error)};
  }

  override componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    log.error('Render tree crashed', {
      message: AppError.from(error).message,
      componentStack: info.componentStack,
    });
  }

  override componentDidUpdate(prev: Props): void {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.reset();
    }
  }

  private readonly reset = (): void => this.setState({error: null});

  override render(): React.ReactNode {
    const {error} = this.state;
    if (error) {
      return <View style={styles.fill}>{this.props.fallback(error, this.reset)}</View>;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({fill: {flex: 1}});
