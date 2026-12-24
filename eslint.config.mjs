import js from '@eslint/js'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import docusaurus from '@docusaurus/eslint-plugin'
import prettier from 'eslint-plugin-prettier/recommended'
import react from 'eslint-plugin-react'
import globals from 'globals'

export default [
  {
    ignores: [
      '**/.now/**',
      '**/*.css',
      '.changeset/**',
      '**/dist/**',
      'esm/**',
      '**/public/**',
      'tests/**',
      'scripts/**',
      '**/*.config.js',
      '**/coverage/**',
      '**/.next/**',
      '**/build/**',
      '**/node_modules/**',
      '**/.docusaurus/**',
      'packages/docs/docs/**',
      'packages/docs/build/**'
    ]
  },
  js.configs.recommended,
  ...tsPlugin.configs['flat/recommended'],
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  {
    // @docusaurus/eslint-plugin only ships legacy configs; wire its
    // recommended rules up in flat format.
    plugins: { '@docusaurus': docusaurus },
    rules: docusaurus.configs.recommended.rules
  },
  prettier,
  {
    files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest
      },
      parserOptions: {
        ecmaFeatures: { jsx: true }
      }
    },
    settings: {
      react: { version: 'detect' }
    },
    rules: {
      'prettier/prettier': 'warn',
      'react/jsx-max-props-per-line': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_.*?$'
        }
      ]
    }
  }
  {
    // Docusaurus config/sidebar/plugin files are CommonJS.
    files: ['packages/docs/*.js'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' }
  }
]
