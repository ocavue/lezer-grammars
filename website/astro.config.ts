import path from 'node:path'

import react from '@astrojs/react'
import stylex from '@stylexjs/unplugin'
import { defineConfig } from 'astro/config'

import { grammarsPlugin } from './src/plugins/grammars-plugin.ts'

const repoRoot = path.resolve(import.meta.dirname, '..')

export default defineConfig({
  integrations: [react()],
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [
      grammarsPlugin(repoRoot),
      stylex.vite({
        useCSSLayers: true,
        cssInjectionTarget: (fileName) => fileName.endsWith('.css'),
      }),
    ],
  },
})
