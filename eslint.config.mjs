// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** One config for the whole repository. Formatting is Prettier's job, so style rules are switched off at the end. */
export default defineConfig([
  {
    ignores: ['**/dist/', '**/.angular/', '**/test-results/', '**/playwright-report/', 'design-system/'],
  },

  // Everything: JavaScript and TypeScript.
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended, tseslint.configs.stylistic],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },

  // Rules that need types: forgotten promises, values that are `any` without saying so, needless conditions.
  {
    files: ['packages/*/src/**/*.{ts,tsx}', 'apps/playground-*/src/**/*.{ts,tsx}', 'tests/**/*.ts'],
    // Installed and type-checked outside this workspace, by scripts/test-packages.mjs.
    ignores: ['tests/consumer/**'],
    extends: [tseslint.configs.recommendedTypeCheckedOnly],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
  },

  // Angular components and templates.
  {
    files: ['packages/angular/**/*.ts', 'apps/playground-angular/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      // ff-select, and attribute selectors on native elements: button[ff-button].
      '@angular-eslint/component-selector': [
        'error',
        { type: ['element', 'attribute'], prefix: ['ff', 'app'], style: 'kebab-case' },
      ],
      // An input for a native attribute keeps the attribute's name.
      '@angular-eslint/no-input-rename': [
        'error',
        { allowedNames: ['class', 'aria-label', 'aria-describedby', 'aria-invalid'] },
      ],
      // Same style for directives, so every selector reads alike: input[ff-input].
      '@angular-eslint/directive-selector': [
        'error',
        { type: ['element', 'attribute'], prefix: ['ff', 'app'], style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['packages/angular/**/*.html', 'apps/playground-angular/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },

  // React components.
  {
    files: ['packages/react/**/*.tsx', 'apps/playground-react/**/*.tsx'],
    extends: [reactHooks.configs.flat.recommended, jsxA11y.flatConfigs.recommended],
    rules: {
      // `autoFocus` on our own components (a menu, a calendar in a popover) is a prop, not the HTML attribute.
      'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
      // Focusable by the WAI-ARIA patterns: a window splitter, a feed's articles and a tab panel.
      'jsx-a11y/no-noninteractive-tabindex': ['error', { tags: ['article'], roles: ['separator', 'tabpanel'] }],
    },
  },

  prettier,
]);
