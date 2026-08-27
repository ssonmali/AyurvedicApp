module.exports = {
  presets: ['@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['./'],
        alias: {
          '@app': './src/app',
          '@core': './src/core',
          '@ds': './src/design-system',
          '@features': './src/features',
          '@mocks': './src/mocks',
          '@test': './src/test',
        },
      },
    ],
  ],
};
