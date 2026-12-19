import type { LezerTheme } from 'lezer-themes'

const modules = import.meta.glob<LezerTheme>('../../../packages/lezer-themes/src/themes/*.ts', {
  import: 'theme',
})

export const themes: Record<string, () => Promise<LezerTheme>> = Object.fromEntries(
  Object.entries(modules).map(([path, load]) => [path.split('/')[7].slice(0, -3), load]),
)
