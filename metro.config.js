/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable unicorn/prefer-module */

const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const { addLiveStoreDevtoolsMiddleware } = require('@livestore/devtools-expo');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);


addLiveStoreDevtoolsMiddleware(config, {
  schemaPath: 'livestore/schema.ts',
});


module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
});