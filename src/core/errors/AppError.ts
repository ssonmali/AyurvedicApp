/**
 * One error taxonomy for the whole app. Every layer below the UI converts what
 * it catches into an `AppError`, so screens branch on `kind` instead of
 * sniffing status codes or error message strings.
 */
export type AppErrorKind =
  | 'network' // device offline / DNS / socket failure
  | 'timeout' // request exceeded the deadline
  | 'server' // 5xx
  | 'client' // 4xx that is not auth
  | 'unauthorized' // 401/403 — session expired
  | 'parse' // invalid JSON or schema mismatch
  | 'conflict' // 409 — slot already taken
  | 'cancelled'
  | 'unknown';

export interface AppErrorOptions {
  readonly kind: AppErrorKind;
  readonly message: string;
  readonly status?: number;
  readonly cause?: unknown;
  readonly retryable?: boolean;
  readonly context?: Record<string, unknown>;
}

const DEFAULT_RETRYABLE: ReadonlySet<AppErrorKind> = new Set<AppErrorKind>([
  'network',
  'timeout',
  'server',
]);

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status: number | undefined;
  readonly retryable: boolean;
  readonly context: Record<string, unknown> | undefined;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = 'AppError';
    this.kind = options.kind;
    this.status = options.status;
    this.retryable = options.retryable ?? DEFAULT_RETRYABLE.has(options.kind);
    this.context = options.context;
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }
  }

  /** Copy suitable for showing in a toast — never leaks stack or payloads. */
  get userMessage(): string {
    switch (this.kind) {
      case 'network':
        return 'You appear to be offline. We saved your changes and will sync later.';
      case 'timeout':
        return 'That took too long. Please try again.';
      case 'server':
        return 'Something went wrong on our side. Please try again shortly.';
      case 'unauthorized':
        return 'Your session expired. Please sign in again.';
      case 'conflict':
        return 'That slot was just taken. Please pick another.';
      case 'parse':
        return 'We received an unexpected response. Please try again.';
      default:
        return this.message || 'Something went wrong.';
    }
  }

  static from(error: unknown, fallbackKind: AppErrorKind = 'unknown'): AppError {
    if (error instanceof AppError) {
      return error;
    }
    if (error instanceof Error) {
      return new AppError({kind: fallbackKind, message: error.message, cause: error});
    }
    return new AppError({kind: fallbackKind, message: String(error), cause: error});
  }
}

export const isAppError = (value: unknown): value is AppError => value instanceof AppError;
