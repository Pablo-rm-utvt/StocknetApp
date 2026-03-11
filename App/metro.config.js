const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Force Metro to resolve "main" field before "react-native".
// This avoids loading TypeScript sources from react-native-worklets (react-native field)
// and uses the built JS bundle under lib/module instead.
config.resolver.resolverMainFields = ['main', 'module', 'react-native'];

module.exports = config;
