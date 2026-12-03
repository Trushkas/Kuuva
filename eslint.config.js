const { defineConfig } = require('eslint/config');
const tsParser = require('@typescript-eslint/parser');

module.exports = defineConfig([
  {
    ignores: ['node_modules/**', '.expo/**', 'ios/**', 'android/**'],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    rules: {
      'no-console': 'warn',
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
]);
