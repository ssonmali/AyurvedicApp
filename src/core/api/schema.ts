import type {ZodType} from 'zod';
import {AppError} from '@core/errors/AppError';
import {createLogger} from '@core/logging/logger';

const log = createLogger('api/schema');

/**
 * Every response is validated at the boundary. A partial or reshaped payload
 * becomes a `parse` AppError here instead of an undefined-property crash three
 * screens deep.
 */
export const parseResponse = <T>(schema: ZodType<T>, data: unknown, source: string): T => {
  const result = schema.safeParse(data);
  if (result.success) {
    return result.data;
  }
  log.warn('Response failed schema validation', {
    source,
    issues: result.error.issues.slice(0, 3),
  });
  throw new AppError({
    kind: 'parse',
    message: `Unexpected response shape from ${source}`,
    context: {issues: result.error.issues.slice(0, 3)},
  });
};

/**
 * Lenient variant for list endpoints: drops the rows that fail validation and
 * keeps the rest, so one bad record does not empty the screen.
 */
export const parseList = <T>(schema: ZodType<T>, data: unknown, source: string): T[] => {
  if (!Array.isArray(data)) {
    throw new AppError({kind: 'parse', message: `Expected a list from ${source}`});
  }
  const valid: T[] = [];
  let dropped = 0;
  for (const item of data) {
    const result = schema.safeParse(item);
    if (result.success) {
      valid.push(result.data);
    } else {
      dropped += 1;
    }
  }
  if (dropped > 0) {
    log.warn('Dropped invalid rows from list response', {source, dropped});
  }
  return valid;
};
