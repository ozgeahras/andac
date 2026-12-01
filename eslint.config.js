// Lint for this package's own code: core rules only, so linting needs nothing
// beyond ESLint itself. The package's tests are ordinary tests with a few
// andaçlar among them, so story-first is not applied to them; dated-skip is.
import andac from './src/eslint/index.js';

const node = Object.fromEntries(
  ['process', 'console', 'URL', 'TextDecoder', 'TextEncoder', 'structuredClone'].map((name) => [name, 'readonly']),
);

export default [
  {
    files: ['**/*.js'],
    ignores: ['node_modules/**'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: node },
    plugins: { andac },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: 'error',
      'no-shadow': 'error',
      'andac/dated-skip': 'error',
    },
  },
];
