import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    isolate: false,
    css: { include: [/\/test\/samples\//] },
    exclude: [...configDefaults.exclude, '**/test/samples/**', '**/test/snapshots/**'],
  },
})
