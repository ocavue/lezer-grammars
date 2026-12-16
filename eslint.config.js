import { defineESLintConfig } from '@ocavue/eslint-config'

export default defineESLintConfig(
  {},
  { ignores: ['**/test/samples/**', '**/test/snapshots/**', '**/.astro/**'] },
  {
    files: ['**/src/parser.gen.terms.ts'],
    rules: { '@typescript-eslint/no-unused-vars': 'off' },
  },
  {
    files: ['**/*.md/**'],
    rules: { 'perfectionist/sort-imports': 'off' },
  },
)
