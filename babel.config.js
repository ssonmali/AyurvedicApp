module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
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
};
