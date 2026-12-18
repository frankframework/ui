// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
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
    extends: [reactHooks.configs.flat.recommended],
  },

  prettier,
]);
