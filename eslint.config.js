import { defineESLintConfig } from '@ocavue/eslint-config'

export default defineESLintConfig(
  {},
  {
    files: ['**/*.test.ts', 'packages/test-utils/src/**/*.ts'],
    rules: {
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            {
              from: 'package',
              package: 'node:test',
              name: ['describe', 'it', 'suite', 'test'],
            },
          ],
        },
      ],
    },
  },
)
