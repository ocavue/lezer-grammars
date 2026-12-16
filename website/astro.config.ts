import stylex from '@stylexjs/unplugin'
import { defineConfig } from 'astro/config'

export default defineConfig({
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [stylex.vite()],
  },
})
