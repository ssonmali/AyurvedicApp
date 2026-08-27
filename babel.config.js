const ALIASES = {
  '@app': './src/app',
  '@core': './src/core',
  '@ds': './src/design-system',
  '@features': './src/features',
  '@mocks': './src/mocks',
  '@test': './src/test',
};

module.exports = function (api) {
  const isTest = api.env('test');
  api.cache.using(() => process.env.NODE_ENV);

  return {
    // Under Jest we use React Native's own Babel preset rather than
    // babel-preset-expo. RN 0.81 writes its core components in Flow component
    // syntax, which babel-preset-expo lowers to arrow functions; RN's Jest
    // mocks then read `.prototype.constructor` off them and crash. The RN
    // preset emits function declarations, which the mocks can subclass.
    // Metro and device builds are unaffected — they still use the Expo preset.
    presets: [isTest ? '@react-native/babel-preset' : 'babel-preset-expo'],
    plugins: [['module-resolver', {root: ['./'], alias: ALIASES}]],
  };
};
