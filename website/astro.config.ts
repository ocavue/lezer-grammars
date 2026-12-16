import stylex from '@stylexjs/unplugin/vite'
import { defineConfig } from 'astro/config'

export default defineConfig({
  vite: { plugins: [stylex()] },
})
