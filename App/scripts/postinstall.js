#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Fix react-native-worklets to use the compiled lib/module entry point
// instead of the TypeScript src files, which can cause resolution issues with Metro
const pkgPath = path.join(__dirname, '..', 'node_modules', 'react-native-worklets', 'package.json');

try {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  
  let modified = false;
  
  // Ensure react-native field points to lib/module instead of src
  if (pkg['react-native'] !== './lib/module/index') {
    pkg['react-native'] = './lib/module/index';
    modified = true;
    console.log('✓ Fixed react-native-worklets entry point to use compiled lib/module');
  }
  
  if (modified) {
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  }
} catch (e) {
  console.warn('⚠ Could not apply postinstall fix for react-native-worklets:', e.message);
  process.exit(0); // Don't fail the build
}
