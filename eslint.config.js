import { defineESLintConfig } from '@ocavue/eslint-config'

export default defineESLintConfig(
  {},
  { ignores: ['**/test/samples/**', '**/test/snapshots/**', '**/.astro/**'] },
)
