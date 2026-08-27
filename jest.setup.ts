process.env.LOG_LEVEL = 'silent';
process.env.ENABLE_MOCK_SERVER = 'true';

import '@testing-library/react-native/extend-expect';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => () => {}),
  fetch: jest.fn(async () => ({isConnected: true, isInternetReachable: true})),
}));

// Timers stay real by default: the mock server and React Query both rely on
// them. Suites that need fake timers opt in locally.

// Safe-area insets resolve from native measurement, which never happens under
// Jest — without this the provider renders an empty tree.
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

// FlashList needs a measured layout to render rows; its own jest setup stands
// in a fixed viewport so lists produce children under test.
require('@shopify/flash-list/jestSetup');

// NetInfo is mocked, so no connectivity event ever fires — tell React Query the
// app is online or every query stays paused.
const {onlineManager} = require('@tanstack/react-query');
onlineManager.setOnline(true);
