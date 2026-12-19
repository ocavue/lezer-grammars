import { tags as t } from '@lezer/highlight'

import type { LezerThemeRule } from '../types.ts'

interface KanagawaPalette {
  fg: string
  gray: string
  purple: string
  moduleKeyword: string
  yellow: string
  self: string
  punctuation: string
  green: string
  regexp: string
  escape: string
  pink: string
  func: string
  cyan: string
  macro: string
  lightGreen: string
  deleted: string
  changed: string
  invalid: string
}

export function createKanagawaRules(palette: KanagawaPalette): LezerThemeRule[] {
  const {
    fg,
    gray,
    purple,
    moduleKeyword,
    yellow,
    self,
    punctuation,
    green,
    regexp,
    escape,
    pink,
    func,
    cyan,
    macro,
    lightGreen,
    deleted,
    changed,
    invalid,
  } = palette
  return [
    { tag: t.comment, color: gray },
    {
      tag: [
        t.keyword,
        t.function(t.operator),
        t.function(t.punctuation),
        t.attributeName,
        t.constant(t.className),
        t.meta,
      ],
      color: purple,
    },
    { tag: [t.moduleKeyword, t.null, t.atom, t.bool, t.color], color: moduleKeyword },
    {
      tag: [
        t.operatorKeyword,
        t.unit,
        t.operator,
        t.propertyName,
        t.namespace,
        t.tagName,
        t.documentMeta,
      ],
      color: yellow,
    },
    { tag: [t.self, t.standard(t.variableName), t.special(t.variableName)], color: self },
    { tag: [t.derefOperator, t.punctuation, t.list], color: punctuation },
    { tag: [t.string, t.monospace], color: green },
    { tag: t.regexp, color: regexp },
    { tag: t.escape, color: escape },
    { tag: t.number, color: pink },
    { tag: [t.url, t.link], color: escape, textDecoration: 'underline' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.heading], color: func },
    { tag: [t.definition(t.propertyName), t.special(t.propertyName)], color: fg },
    { tag: [t.typeName, t.className, t.labelName], color: cyan },
    { tag: t.macroName, color: macro },
    { tag: t.emphasis, color: macro, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.quote, fontStyle: 'italic' },
    { tag: t.contentSeparator, color: punctuation, fontWeight: 'bold' },
    { tag: t.inserted, color: lightGreen },
    { tag: t.deleted, color: deleted },
    { tag: t.changed, color: changed },
    { tag: t.invalid, color: invalid },
  ]
}
