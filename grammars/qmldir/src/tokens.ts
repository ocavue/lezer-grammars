import * as terms from './parser.gen.terms.ts'

const keywords = new Map([
  ['module', terms.moduleKeyword],
  ['optional', terms.optionalKeyword],
  ['plugin', terms.pluginKeyword],
  ['classname', terms.classnameKeyword],
  ['typeinfo', terms.typeinfoKeyword],
  ['linktarget', terms.linktargetKeyword],
  ['prefer', terms.preferKeyword],
  ['default', terms.defaultKeyword],
  ['import', terms.importKeyword],
  ['depends', terms.dependsKeyword],
  ['export', terms.exportKeyword],
  ['designersupported', terms.designersupportedKeyword],
  ['static', terms.staticKeyword],
  ['system', terms.systemKeyword],
  ['singleton', terms.singletonKeyword],
  ['internal', terms.internalKeyword],
])

function unquote(value: string): string {
  return value.startsWith('"') ? value.slice(1, -1) : value
}

export function classifyHead(value: unknown, _stack: unknown): number {
  return typeof value === 'string' ? (keywords.get(unquote(value)) ?? -1) : -1
}

export function classifyArgument(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  const text = unquote(value)
  if (text === 'auto') return terms.automatic
  if (/^\d+\.\d+$/.test(text)) return terms.versionNumber
  if (/^\d+$/.test(text)) return terms.major
  return -1
}
