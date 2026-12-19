import { tags, type Tag } from '@lezer/highlight'

import type { LezerTagName } from '../src/themes.gen.ts'

export const TAG_SCOPES: Record<LezerTagName, readonly string[]> = {
  comment: ['comment', 'comment.line', 'comment.block'],

  variableName: ['variable.other', 'variable'],
  'definition(variableName)': ['variable.parameter'],
  'constant(variableName)': [
    'variable.other.constant',
    'constant.other',
    'support.constant',
    'constant',
  ],
  'standard(variableName)': ['support.variable', 'variable.language'],
  'special(variableName)': ['variable.language', 'support.variable'],
  'function(variableName)': ['entity.name.function', 'support.function'],
  'standard(function(variableName))': ['support.function'],

  typeName: ['entity.name.type', 'support.type', 'storage.type'],
  'standard(typeName)': ['support.type.primitive', 'support.type.builtin', 'support.type'],
  tagName: ['entity.name.tag'],

  propertyName: [
    'variable.other.property',
    'meta.object-literal.key',
    'support.type.property-name',
    'entity.name.tag.json',
    'variable.other.object.property',
  ],
  'definition(propertyName)': ['meta.object-literal.key'],
  'special(propertyName)': ['support.type.property-name'],
  'function(propertyName)': [
    'entity.name.function.member',
    'entity.name.function',
    'support.function',
  ],
  attributeName: ['entity.other.attribute-name'],

  className: [
    'entity.name.class',
    'entity.name.type.class',
    'entity.other.inherited-class',
    'support.class',
    'entity.name.type',
  ],
  labelName: ['entity.name.label', 'entity.name.tag'],
  namespace: ['entity.name.namespace', 'entity.name.module', 'entity.name.type', 'support.module'],
  macroName: [
    'entity.name.function.macro',
    'entity.name.function.preprocessor',
    'support.function.macro',
    'entity.name.function',
  ],

  literal: ['constant'],
  string: ['string.quoted.double', 'string'],
  docString: ['string.quoted.docstring', 'comment.block.documentation'],
  number: ['constant.numeric'],
  bool: ['constant.language.boolean', 'constant.language'],
  regexp: ['string.regexp', 'constant.regexp'],
  escape: ['constant.character.escape'],
  color: ['support.constant.color', 'constant.other.color'],
  url: ['markup.underline.link', 'string.other.link', 'string'],

  keyword: ['keyword', 'keyword.control', 'keyword.other'],
  self: ['variable.language.this', 'variable.language.self', 'variable.language'],
  null: ['constant.language.null', 'constant.language.undefined', 'constant.language'],
  atom: ['constant.language', 'support.constant', 'constant'],
  unit: ['keyword.other.unit', 'constant.numeric'],
  modifier: ['storage.modifier'],
  operatorKeyword: ['keyword.operator.word', 'keyword.operator.expression', 'keyword.operator'],
  definitionKeyword: ['storage.type', 'keyword.declaration'],
  moduleKeyword: ['keyword.control.import', 'keyword.control.from', 'keyword.control'],

  operator: ['keyword.operator', 'operator'],
  derefOperator: ['punctuation.accessor', 'keyword.operator.accessor'],
  logicOperator: ['keyword.operator.logical'],
  updateOperator: ['keyword.operator.assignment'],
  definitionOperator: ['keyword.operator.assignment'],

  punctuation: ['punctuation'],
  separator: ['punctuation.separator', 'punctuation.terminator'],
  angleBracket: ['punctuation.definition.tag', 'punctuation.section.angle'],
  'special(brace)': ['punctuation.definition.template-expression', 'punctuation.section.embedded'],

  heading: ['markup.heading', 'entity.name.section'],
  contentSeparator: ['meta.separator', 'punctuation.definition.thematic-break'],
  list: ['markup.list', 'punctuation.definition.list'],
  quote: ['markup.quote'],
  emphasis: ['markup.italic', 'emphasis'],
  strong: ['markup.bold', 'strong'],
  link: ['markup.underline.link', 'string.other.link', 'markup.underline'],
  monospace: ['markup.inline.raw', 'markup.raw', 'markup.fenced_code'],
  strikethrough: ['markup.strikethrough'],

  inserted: ['markup.inserted'],
  deleted: ['markup.deleted'],
  changed: ['markup.changed'],
  invalid: ['invalid.illegal', 'invalid'],

  meta: ['meta.preprocessor', 'meta.tag', 'meta'],
  documentMeta: ['meta.tag.sgml', 'meta.preprocessor'],
  annotation: [
    'meta.decorator',
    'storage.type.annotation',
    'entity.name.function.decorator',
    'punctuation.decorator',
    'meta.attribute',
  ],
  processingInstruction: [
    'meta.preprocessor',
    'keyword.control.directive',
    'punctuation.definition.directive',
  ],
}

const MODIFIERS: Record<string, (tag: Tag) => Tag> = {
  definition: tags.definition,
  constant: tags.constant,
  function: tags.function,
  standard: tags.standard,
  local: tags.local,
  special: tags.special,
}

function parseTag(name: string): Tag {
  const match = /^([a-z]+)\((.+)\)$/.exec(name)
  if (match) {
    const modifier = MODIFIERS[match[1]]
    if (!modifier) {
      throw new Error(`Unknown Lezer tag modifier: ${match[1]}`)
    }
    return modifier(parseTag(match[2]))
  }
  const value = (tags as Record<string, unknown>)[name]
  if (!value || typeof value === 'function') {
    throw new Error(`Unknown Lezer base tag: ${name}`)
  }
  return value as Tag
}

export const TAG_BY_NAME: ReadonlyMap<LezerTagName, Tag> = new Map(
  (Object.keys(TAG_SCOPES) as LezerTagName[]).map((name) => [name, parseTag(name)]),
)

const NAME_BY_TAG = new Map<Tag, LezerTagName>([...TAG_BY_NAME].map(([name, tag]) => [tag, name]))

export const ORDERED_TAG_NAMES: readonly LezerTagName[] = (
  Object.keys(TAG_SCOPES) as LezerTagName[]
).toSorted((a, b) => TAG_BY_NAME.get(a)!.set.length - TAG_BY_NAME.get(b)!.set.length)

export function getParentTagNames(name: LezerTagName): LezerTagName[] {
  const tag = TAG_BY_NAME.get(name)
  if (!tag) {
    return []
  }
  const parents: LezerTagName[] = []
  for (const ancestor of tag.set.slice(1)) {
    const ancestorName = NAME_BY_TAG.get(ancestor)
    if (ancestorName) {
      parents.push(ancestorName)
    }
  }
  return parents
}
