/**
 * Single source of truth for environment configuration.
 *
 * Native builds inject these via `react-native-config` (or Xcode/Gradle build
 * variants). We read through one typed accessor so no feature module ever
 * touches `process.env` directly — that keeps env swaps to a single file and
 * makes the values trivially mockable in tests.
 */
export type AppEnvName = 'development' | 'staging' | 'production' | 'test';

export interface AppEnv {
  readonly name: AppEnvName;
  readonly apiBaseUrl: string;
  readonly apiTimeoutMs: number;
  readonly logLevel: 'debug' | 'info' | 'warn' | 'error' | 'silent';
  readonly enableMockServer: boolean;
}

const raw = process.env as Record<string, string | undefined>;

const asInt = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const asBool = (value: string | undefined, fallback: boolean): boolean =>
  value == null ? fallback : value === 'true' || value === '1';

export const env: AppEnv = {
  name: (raw.APP_ENV as AppEnvName) ?? (__DEV__ ? 'development' : 'production'),
  apiBaseUrl: raw.API_BASE_URL ?? 'https://api.amrutam.local/v1',
  apiTimeoutMs: asInt(raw.API_TIMEOUT_MS, 8_000),
  logLevel: (raw.LOG_LEVEL as AppEnv['logLevel']) ?? (__DEV__ ? 'debug' : 'warn'),
  enableMockServer: asBool(raw.ENABLE_MOCK_SERVER, true),
};

export const isProd = env.name === 'production';
