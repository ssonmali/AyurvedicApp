module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'react-hooks/exhaustive-deps': 'error',
    // Styles are composed from theme tokens at render time, so they cannot all
    // live in a static StyleSheet.
    'react-native/no-inline-styles': 'off',
    // `void promise` is the deliberate marker for an intentionally unawaited
    // fire-and-forget call.
    'no-void': ['error', {allowAsStatement: true}],
  },
  overrides: [
    {
      // The seeded PRNG is bit-twiddling by definition.
      files: ['src/mocks/random.ts'],
      rules: {'no-bitwise': 'off'},
    },
  ],
};
