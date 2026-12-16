import type { Parser } from '@lezer/common'

const modules = import.meta.glob<{ parser: Parser }>('../../packages/lezer-grammars/src/*.ts')

export function getLoader(id: string) {
  const load = modules[`../../packages/lezer-grammars/src/${id}.ts`]
  if (!load) throw new Error(`Missing parser entry for ${id}`)
  return load
}
