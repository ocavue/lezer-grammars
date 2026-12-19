import { tags, type Tag } from '@lezer/highlight'

import type { LezerTagName } from '../src/types.ts'

export const TAG_SCOPES: Record<LezerTagName, readonly string[]> = {
  comment: ['comment', 'comment.line', 'comment.block'],
  lineComment: ['comment.line', 'comment'],
  blockComment: ['comment.block', 'comment'],
  docComment: ['comment.block.documentation', 'comment.documentation', 'comment'],

  name: [],
  variableName: ['variable.other', 'variable'],
  'definition(variableName)': ['variable.parameter', 'variable.other', 'variable'],
  'local(variableName)': ['variable.other.local', 'variable.other', 'variable'],
  'constant(variableName)': [
    'variable.other.constant',
    'constant.other',
    'support.constant',
    'constant',
  ],
  'standard(variableName)': ['support.variable', 'variable.language', 'variable.other', 'variable'],
  'special(variableName)': ['variable.language', 'support.variable', 'variable.other', 'variable'],
  'function(variableName)': ['entity.name.function', 'support.function'],
  'function(definition(variableName))': ['entity.name.function', 'support.function'],
  'standard(function(variableName))': ['support.function', 'entity.name.function'],

  typeName: ['entity.name.type', 'support.type', 'storage.type'],
  'definition(typeName)': ['entity.name.type', 'support.type'],
  'standard(typeName)': [
    'support.type.primitive',
    'support.type.builtin',
    'support.type',
    'entity.name.type',
  ],
  tagName: ['entity.name.tag'],

  propertyName: [
    'variable.other.property',
    'meta.object-literal.key',
    'support.type.property-name',
    'entity.name.tag.json',
    'variable.other.object.property',
  ],
  'definition(propertyName)': [
    'meta.object-literal.key',
    'variable.other.property',
    'support.type.property-name',
  ],
  'special(propertyName)': ['support.type.property-name', 'variable.other.property'],
  'function(propertyName)': [
    'entity.name.function.member',
    'entity.name.function',
    'support.function',
  ],
  'function(definition(propertyName))': [
    'entity.name.function.member',
    'entity.name.function',
    'support.function',
  ],
  attributeName: ['entity.other.attribute-name'],
  'special(attributeName)': ['entity.other.attribute-name'],

  className: [
    'entity.name.class',
    'entity.name.type.class',
    'entity.other.inherited-class',
    'support.class',
    'entity.name.type',
  ],
  'definition(className)': ['entity.name.class', 'entity.name.type.class', 'entity.name.type'],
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
  docString: ['string.quoted.docstring', 'comment.block.documentation', 'string'],
  character: ['string.quoted.single', 'constant.character', 'string'],
  attributeValue: ['string.quoted.double', 'string'],
  'special(string)': ['string.template', 'string.interpolated', 'string.other', 'string'],
  number: ['constant.numeric'],
  integer: ['constant.numeric.integer', 'constant.numeric'],
  float: ['constant.numeric.float', 'constant.numeric'],
  bool: ['constant.language.boolean', 'constant.language'],
  regexp: ['string.regexp', 'constant.regexp'],
  escape: ['constant.character.escape'],
  color: ['support.constant.color', 'constant.other.color', 'constant'],
  url: ['markup.underline.link', 'string.other.link', 'string'],

  keyword: ['keyword', 'keyword.control', 'keyword.other'],
  self: ['variable.language.this', 'variable.language.self', 'variable.language', 'keyword'],
  null: ['constant.language.null', 'constant.language.undefined', 'constant.language'],
  atom: ['constant.language', 'support.constant', 'constant'],
  unit: ['keyword.other.unit', 'constant.numeric'],
  modifier: ['storage.modifier', 'keyword'],
  operatorKeyword: [
    'keyword.operator.word',
    'keyword.operator.expression',
    'keyword.operator',
    'keyword',
  ],
  controlKeyword: ['keyword.control', 'keyword'],
  definitionKeyword: ['storage.type', 'keyword.declaration', 'keyword'],
  moduleKeyword: ['keyword.control.import', 'keyword.control.from', 'keyword.control', 'keyword'],

  operator: ['keyword.operator', 'operator'],
  derefOperator: ['punctuation.accessor', 'keyword.operator.accessor', 'keyword.operator'],
  arithmeticOperator: ['keyword.operator.arithmetic', 'keyword.operator'],
  logicOperator: ['keyword.operator.logical', 'keyword.operator'],
  bitwiseOperator: ['keyword.operator.bitwise', 'keyword.operator'],
  compareOperator: [
    'keyword.operator.comparison',
    'keyword.operator.relational',
    'keyword.operator',
  ],
  updateOperator: ['keyword.operator.assignment', 'keyword.operator'],
  definitionOperator: ['keyword.operator.assignment', 'keyword.operator'],
  typeOperator: ['keyword.operator.type', 'keyword.operator'],
  controlOperator: ['keyword.operator.ternary', 'keyword.operator'],

  punctuation: ['punctuation'],
  separator: ['punctuation.separator', 'punctuation.terminator', 'punctuation'],
  bracket: ['meta.brace', 'punctuation.section', 'punctuation'],
  angleBracket: ['punctuation.definition.tag', 'punctuation.section.angle', 'punctuation'],
  squareBracket: ['meta.brace.square', 'punctuation.section.brackets', 'punctuation'],
  paren: ['meta.brace.round', 'punctuation.section.parens', 'punctuation'],
  brace: ['meta.brace.curly', 'punctuation.section.braces', 'punctuation'],
  'special(brace)': [
    'punctuation.definition.template-expression',
    'punctuation.section.embedded',
    'punctuation',
  ],

  content: [],
  heading: ['markup.heading', 'entity.name.section'],
  heading1: ['markup.heading.1', 'markup.heading'],
  heading2: ['markup.heading.2', 'markup.heading'],
  heading3: ['markup.heading.3', 'markup.heading'],
  heading4: ['markup.heading.4', 'markup.heading'],
  heading5: ['markup.heading.5', 'markup.heading'],
  heading6: ['markup.heading.6', 'markup.heading'],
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
  documentMeta: ['meta.tag.sgml', 'meta.preprocessor', 'meta'],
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
    'meta',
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

const tagByName = new Map<LezerTagName, Tag>()
const nameByTag = new Map<Tag, LezerTagName>()

for (const name of Object.keys(TAG_SCOPES) as LezerTagName[]) {
  const tag = parseTag(name)
  tagByName.set(name, tag)
  nameByTag.set(tag, name)
}

export const ORDERED_TAG_NAMES: readonly LezerTagName[] = (
  Object.keys(TAG_SCOPES) as LezerTagName[]
).toSorted((a, b) => tagByName.get(a)!.set.length - tagByName.get(b)!.set.length)

export function getParentTagNames(name: LezerTagName): LezerTagName[] {
  const tag = tagByName.get(name)
  if (!tag) {
    return []
  }
  const parents: LezerTagName[] = []
  for (const ancestor of tag.set.slice(1)) {
    const ancestorName = nameByTag.get(ancestor)
    if (ancestorName) {
      parents.push(ancestorName)
    }
  }
  return parents
}
