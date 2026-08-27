process.env.LOG_LEVEL = 'silent';
process.env.ENABLE_MOCK_SERVER = 'true';

// React Native Testing Library v13 registers its matchers automatically.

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

/**
 * FlashList renders nothing until it has measured a viewport, which never
 * happens under Jest. We stub only its layout-measurement module to report a
 * fixed phone-sized viewport, so lists produce real rows.
 *
 * Note: we deliberately do NOT use `@shopify/flash-list/jestSetup`. As of
 * 2.0.2 that file re-exports `FlashList` from a `RecyclerView` symbol the
 * package no longer ships, which silently makes the component `undefined`.
 */
jest.mock('@shopify/flash-list/dist/recyclerview/utils/measureLayout', () => ({
  ...jest.requireActual('@shopify/flash-list/dist/recyclerview/utils/measureLayout'),
  measureParentSize: jest.fn(() => ({x: 0, y: 0, width: 400, height: 900})),
  measureFirstChildLayout: jest.fn(() => ({x: 0, y: 0, width: 400, height: 900})),
  measureItemLayout: jest.fn(() => ({x: 0, y: 0, width: 400, height: 120})),
}));

// NetInfo is mocked, so no connectivity event ever fires — tell React Query the
// app is online or every query stays paused.
const {onlineManager} = require('@tanstack/react-query');
onlineManager.setOnline(true);
