import {env} from '@core/config/env';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogContext {
  readonly [key: string]: unknown;
}

export interface LogTransport {
  readonly name: string;
  write(level: LogLevel, scope: string, message: string, context?: LogContext): void;
}

const LEVEL_WEIGHT: Record<LogLevel | 'silent', number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
};

const consoleTransport: LogTransport = {
  name: 'console',
  write(level, scope, message, context) {
    const line = `[${level.toUpperCase()}] ${scope}: ${message}`;
    if (level === 'error') {
      console.error(line, context ?? '');
    } else if (level === 'warn') {
      console.warn(line, context ?? '');
    } else {
      console.log(line, context ?? '');
    }
  },
};

const transports: LogTransport[] = [consoleTransport];

/** Register a crash-reporting / analytics sink without coupling to a vendor. */
export const addLogTransport = (transport: LogTransport): (() => void) => {
  transports.push(transport);
  return () => {
    const index = transports.indexOf(transport);
    if (index >= 0) {
      transports.splice(index, 1);
    }
  };
};

const shouldLog = (level: LogLevel): boolean =>
  LEVEL_WEIGHT[level] >= LEVEL_WEIGHT[env.logLevel];

export interface Logger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
  child(childScope: string): Logger;
}

export const createLogger = (scope: string): Logger => {
  const emit = (level: LogLevel) => (message: string, context?: LogContext) => {
    if (!shouldLog(level)) {
      return;
    }
    for (const transport of transports) {
      transport.write(level, scope, message, context);
    }
  };

  return {
    debug: emit('debug'),
    info: emit('info'),
    warn: emit('warn'),
    error: emit('error'),
    child: childScope => createLogger(`${scope}/${childScope}`),
  };
};

export const logger = createLogger('app');
