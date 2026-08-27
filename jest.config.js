module.exports = {
  preset: 'jest-expo',
  // React Query and NetInfo keep listeners alive past the last assertion, which
  // stalls Jest's teardown rather than failing anything. Force the exit.
  forceExit: true,
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@app/(.*)$': '<rootDir>/src/app/$1',
    '^@core/(.*)$': '<rootDir>/src/core/$1',
    '^@ds/(.*)$': '<rootDir>/src/design-system/$1',
    '^@features/(.*)$': '<rootDir>/src/features/$1',
    '^@mocks/(.*)$': '<rootDir>/src/mocks/$1',
    '^@test/(.*)$': '<rootDir>/src/test/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(?:jest-)?react-native|@react-native|@react-navigation|@shopify/flash-list|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-clone-referenced-element|@sentry/.*)',
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/mocks/**', '!src/**/index.ts'],
};
