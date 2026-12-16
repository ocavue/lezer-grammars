import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'lezer-grammars',
    compatibilityDate: '2026-12-08',
    assets: {
      notFoundHandling: '404-page',
    },
  },
})
