// @ts-check
import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const REACT_PACKAGES = ['react', 'react-dom', 'react-dom/*', 'react-router', 'motion', 'motion/*', '@dnd-kit/*'];

/**
 * Builds a no-restricted-imports rule for a layer. `forbiddenLayers` are `@/` aliases this layer
 * must not import (research R4). tests/architecture/layers.test.ts enforces the same rules for
 * relative imports.
 */
function layerRule(forbiddenLayers, { noReact = false } = {}) {
  const patterns = forbiddenLayers.map((layer) => ({
    group: [`@/${layer}`, `@/${layer}/*`],
    message: `This layer must not import from src/${layer} (research R4).`,
  }));
  if (noReact) {
    patterns.push({
      group: REACT_PACKAGES,
      message: 'Pure layers must not import React or UI libraries (constitution VI.2).',
    });
  }
  return ['error', { patterns }];
}

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      '.specify/**',
      '.claude/**',
      'specs/**',
      '**/*.min.js',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { project: ['./tsconfig.app.json', './tsconfig.node.json'], tsconfigRootDir: import.meta.dirname },
      globals: { ...globals.browser },
    },
  },
  {
    files: ['**/*.{js,mjs}'],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: {
      ...tseslint.configs.disableTypeChecked.languageOptions,
      globals: { ...globals.node },
    },
  },
  {
    files: ['src/**/*.tsx'],
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.strict.rules,
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  // ── Layer boundaries (research R4) ──
  { files: ['src/domain/**'], rules: { 'no-restricted-imports': layerRule(['engine', 'coach', 'learning', 'persistence', 'ui', 'app'], { noReact: true }) } },
  { files: ['src/engine/**'], rules: { 'no-restricted-imports': layerRule(['coach', 'learning', 'persistence', 'ui', 'app'], { noReact: true }) } },
  { files: ['src/coach/**'], rules: { 'no-restricted-imports': layerRule(['learning', 'persistence', 'ui', 'app'], { noReact: true }) } },
  { files: ['src/learning/**'], rules: { 'no-restricted-imports': layerRule(['persistence', 'ui', 'app'], { noReact: true }) } },
  { files: ['src/persistence/**'], rules: { 'no-restricted-imports': layerRule(['ui', 'app'], { noReact: true }) } },
  { files: ['src/ui/**'], rules: { 'no-restricted-imports': layerRule(['persistence', 'app']) } },
  {
    files: ['**/*.test.{ts,tsx}', 'tests/**'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/unbound-method': 'off',
      // typescript-eslint cannot resolve Vitest's matcher types (tsc can), so these rules only
      // produce false positives in test files.
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-floating-promises': 'off',
    },
  },
);
