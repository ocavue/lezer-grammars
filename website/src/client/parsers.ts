import type { Parser } from '@lezer/common'

const modules = import.meta.glob<Parser>('../../../grammars/*/src/index.ts', { import: 'parser' })

export const parsers: Record<string, () => Promise<Parser>> = Object.fromEntries(
  Object.entries(modules).map(([path, load]) => [path.split('/')[4], load]),
)
