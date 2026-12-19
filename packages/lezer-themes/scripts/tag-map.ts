import type { LezerTagName } from '../src/types.ts'

export interface TagMappingSpec {
  tag: LezerTagName
  parents: readonly LezerTagName[]
  scopes: readonly string[]
}

export const TAG_MAPPING_SPECS: readonly TagMappingSpec[] = [
  { tag: 'comment', parents: [], scopes: ['comment', 'comment.line', 'comment.block'] },
  { tag: 'lineComment', parents: ['comment'], scopes: ['comment.line', 'comment'] },
  { tag: 'blockComment', parents: ['comment'], scopes: ['comment.block', 'comment'] },
  {
    tag: 'docComment',
    parents: ['comment'],
    scopes: ['comment.block.documentation', 'comment.documentation', 'comment'],
  },

  { tag: 'name', parents: [], scopes: [] },
  { tag: 'variableName', parents: ['name'], scopes: ['variable.other', 'variable'] },
  {
    tag: 'definition(variableName)',
    parents: ['variableName', 'name'],
    scopes: ['variable.parameter', 'variable.other', 'variable'],
  },
  {
    tag: 'local(variableName)',
    parents: ['variableName', 'name'],
    scopes: ['variable.other.local', 'variable.other', 'variable'],
  },
  {
    tag: 'constant(variableName)',
    parents: ['variableName', 'name'],
    scopes: ['variable.other.constant', 'constant.other', 'support.constant', 'constant'],
  },
  {
    tag: 'standard(variableName)',
    parents: ['variableName', 'name'],
    scopes: ['support.variable', 'variable.language', 'variable.other', 'variable'],
  },
  {
    tag: 'special(variableName)',
    parents: ['variableName', 'name'],
    scopes: ['variable.language', 'support.variable', 'variable.other', 'variable'],
  },
  {
    tag: 'function(variableName)',
    parents: ['variableName', 'name'],
    scopes: ['entity.name.function', 'support.function'],
  },
  {
    tag: 'function(definition(variableName))',
    parents: ['function(variableName)', 'definition(variableName)', 'variableName', 'name'],
    scopes: ['entity.name.function', 'support.function'],
  },
  {
    tag: 'standard(function(variableName))',
    parents: ['function(variableName)', 'standard(variableName)', 'variableName', 'name'],
    scopes: ['support.function', 'entity.name.function'],
  },

  {
    tag: 'typeName',
    parents: ['name'],
    scopes: ['entity.name.type', 'support.type', 'storage.type'],
  },
  {
    tag: 'definition(typeName)',
    parents: ['typeName', 'name'],
    scopes: ['entity.name.type', 'support.type'],
  },
  {
    tag: 'standard(typeName)',
    parents: ['typeName', 'name'],
    scopes: ['support.type.primitive', 'support.type.builtin', 'support.type', 'entity.name.type'],
  },
  { tag: 'tagName', parents: ['typeName', 'name'], scopes: ['entity.name.tag'] },

  {
    tag: 'propertyName',
    parents: ['name'],
    scopes: [
      'variable.other.property',
      'meta.object-literal.key',
      'support.type.property-name',
      'entity.name.tag.json',
      'variable.other.object.property',
    ],
  },
  {
    tag: 'definition(propertyName)',
    parents: ['propertyName', 'name'],
    scopes: ['meta.object-literal.key', 'variable.other.property', 'support.type.property-name'],
  },
  {
    tag: 'special(propertyName)',
    parents: ['propertyName', 'name'],
    scopes: ['support.type.property-name', 'variable.other.property'],
  },
  {
    tag: 'function(propertyName)',
    parents: ['propertyName', 'name'],
    scopes: ['entity.name.function.member', 'entity.name.function', 'support.function'],
  },
  {
    tag: 'function(definition(propertyName))',
    parents: ['function(propertyName)', 'definition(propertyName)', 'propertyName', 'name'],
    scopes: ['entity.name.function.member', 'entity.name.function', 'support.function'],
  },
  {
    tag: 'attributeName',
    parents: ['propertyName', 'name'],
    scopes: ['entity.other.attribute-name'],
  },
  {
    tag: 'special(attributeName)',
    parents: ['attributeName', 'propertyName', 'name'],
    scopes: ['entity.other.attribute-name'],
  },

  {
    tag: 'className',
    parents: ['name'],
    scopes: [
      'entity.name.class',
      'entity.name.type.class',
      'entity.other.inherited-class',
      'support.class',
      'entity.name.type',
    ],
  },
  {
    tag: 'definition(className)',
    parents: ['className', 'name'],
    scopes: ['entity.name.class', 'entity.name.type.class', 'entity.name.type'],
  },
  {
    tag: 'labelName',
    parents: ['name'],
    scopes: ['entity.name.label', 'entity.name.tag'],
  },
  {
    tag: 'namespace',
    parents: ['name'],
    scopes: ['entity.name.namespace', 'entity.name.module', 'entity.name.type', 'support.module'],
  },
  {
    tag: 'macroName',
    parents: ['name'],
    scopes: [
      'entity.name.function.macro',
      'entity.name.function.preprocessor',
      'support.function.macro',
      'entity.name.function',
    ],
  },

  { tag: 'literal', parents: [], scopes: ['constant'] },
  { tag: 'string', parents: ['literal'], scopes: ['string.quoted.double', 'string'] },
  {
    tag: 'docString',
    parents: ['string', 'literal'],
    scopes: ['string.quoted.docstring', 'comment.block.documentation', 'string'],
  },
  {
    tag: 'character',
    parents: ['string', 'literal'],
    scopes: ['string.quoted.single', 'constant.character', 'string'],
  },
  {
    tag: 'attributeValue',
    parents: ['string', 'literal'],
    scopes: ['string.quoted.double', 'string'],
  },
  {
    tag: 'special(string)',
    parents: ['string', 'literal'],
    scopes: ['string.template', 'string.interpolated', 'string.other', 'string'],
  },
  { tag: 'number', parents: ['literal'], scopes: ['constant.numeric'] },
  {
    tag: 'integer',
    parents: ['number', 'literal'],
    scopes: ['constant.numeric.integer', 'constant.numeric'],
  },
  {
    tag: 'float',
    parents: ['number', 'literal'],
    scopes: ['constant.numeric.float', 'constant.numeric'],
  },
  {
    tag: 'bool',
    parents: ['literal'],
    scopes: ['constant.language.boolean', 'constant.language'],
  },
  {
    tag: 'regexp',
    parents: ['literal'],
    scopes: ['string.regexp', 'constant.regexp'],
  },
  {
    tag: 'escape',
    parents: ['literal'],
    scopes: ['constant.character.escape'],
  },
  {
    tag: 'color',
    parents: ['literal'],
    scopes: ['support.constant.color', 'constant.other.color', 'constant'],
  },
  {
    tag: 'url',
    parents: ['literal'],
    scopes: ['markup.underline.link', 'string.other.link', 'string'],
  },

  { tag: 'keyword', parents: [], scopes: ['keyword', 'keyword.control', 'keyword.other'] },
  {
    tag: 'self',
    parents: ['keyword'],
    scopes: ['variable.language.this', 'variable.language.self', 'variable.language', 'keyword'],
  },
  {
    tag: 'null',
    parents: ['keyword'],
    scopes: ['constant.language.null', 'constant.language.undefined', 'constant.language'],
  },
  {
    tag: 'atom',
    parents: ['keyword'],
    scopes: ['constant.language', 'support.constant', 'constant'],
  },
  {
    tag: 'unit',
    parents: ['keyword'],
    scopes: ['keyword.other.unit', 'constant.numeric'],
  },
  {
    tag: 'modifier',
    parents: ['keyword'],
    scopes: ['storage.modifier', 'keyword'],
  },
  {
    tag: 'operatorKeyword',
    parents: ['keyword'],
    scopes: ['keyword.operator.word', 'keyword.operator.expression', 'keyword.operator', 'keyword'],
  },
  {
    tag: 'controlKeyword',
    parents: ['keyword'],
    scopes: ['keyword.control', 'keyword'],
  },
  {
    tag: 'definitionKeyword',
    parents: ['keyword'],
    scopes: ['storage.type', 'keyword.declaration', 'keyword'],
  },
  {
    tag: 'moduleKeyword',
    parents: ['keyword'],
    scopes: ['keyword.control.import', 'keyword.control.from', 'keyword.control', 'keyword'],
  },

  { tag: 'operator', parents: [], scopes: ['keyword.operator', 'operator'] },
  {
    tag: 'derefOperator',
    parents: ['operator'],
    scopes: ['punctuation.accessor', 'keyword.operator.accessor', 'keyword.operator'],
  },
  {
    tag: 'arithmeticOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.arithmetic', 'keyword.operator'],
  },
  {
    tag: 'logicOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.logical', 'keyword.operator'],
  },
  {
    tag: 'bitwiseOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.bitwise', 'keyword.operator'],
  },
  {
    tag: 'compareOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.comparison', 'keyword.operator.relational', 'keyword.operator'],
  },
  {
    tag: 'updateOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.assignment', 'keyword.operator'],
  },
  {
    tag: 'definitionOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.assignment', 'keyword.operator'],
  },
  {
    tag: 'typeOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.type', 'keyword.operator'],
  },
  {
    tag: 'controlOperator',
    parents: ['operator'],
    scopes: ['keyword.operator.ternary', 'keyword.operator'],
  },

  { tag: 'punctuation', parents: [], scopes: ['punctuation'] },
  {
    tag: 'separator',
    parents: ['punctuation'],
    scopes: ['punctuation.separator', 'punctuation.terminator', 'punctuation'],
  },
  {
    tag: 'bracket',
    parents: ['punctuation'],
    scopes: ['meta.brace', 'punctuation.section', 'punctuation'],
  },
  {
    tag: 'angleBracket',
    parents: ['bracket', 'punctuation'],
    scopes: ['punctuation.definition.tag', 'punctuation.section.angle', 'punctuation'],
  },
  {
    tag: 'squareBracket',
    parents: ['bracket', 'punctuation'],
    scopes: ['meta.brace.square', 'punctuation.section.brackets', 'punctuation'],
  },
  {
    tag: 'paren',
    parents: ['bracket', 'punctuation'],
    scopes: ['meta.brace.round', 'punctuation.section.parens', 'punctuation'],
  },
  {
    tag: 'brace',
    parents: ['bracket', 'punctuation'],
    scopes: ['meta.brace.curly', 'punctuation.section.braces', 'punctuation'],
  },
  {
    tag: 'special(brace)',
    parents: ['brace', 'bracket', 'punctuation'],
    scopes: [
      'punctuation.definition.template-expression',
      'punctuation.section.embedded',
      'punctuation',
    ],
  },

  { tag: 'content', parents: [], scopes: [] },
  { tag: 'heading', parents: ['content'], scopes: ['markup.heading', 'entity.name.section'] },
  {
    tag: 'heading1',
    parents: ['heading', 'content'],
    scopes: ['markup.heading.1', 'markup.heading'],
  },
  {
    tag: 'heading2',
    parents: ['heading', 'content'],
    scopes: ['markup.heading.2', 'markup.heading'],
  },
  {
    tag: 'heading3',
    parents: ['heading', 'content'],
    scopes: ['markup.heading.3', 'markup.heading'],
  },
  {
    tag: 'heading4',
    parents: ['heading', 'content'],
    scopes: ['markup.heading.4', 'markup.heading'],
  },
  {
    tag: 'heading5',
    parents: ['heading', 'content'],
    scopes: ['markup.heading.5', 'markup.heading'],
  },
  {
    tag: 'heading6',
    parents: ['heading', 'content'],
    scopes: ['markup.heading.6', 'markup.heading'],
  },
  {
    tag: 'contentSeparator',
    parents: ['content'],
    scopes: ['meta.separator', 'punctuation.definition.thematic-break'],
  },
  {
    tag: 'list',
    parents: ['content'],
    scopes: ['markup.list', 'punctuation.definition.list'],
  },
  { tag: 'quote', parents: ['content'], scopes: ['markup.quote'] },
  { tag: 'emphasis', parents: ['content'], scopes: ['markup.italic', 'emphasis'] },
  { tag: 'strong', parents: ['content'], scopes: ['markup.bold', 'strong'] },
  {
    tag: 'link',
    parents: ['content'],
    scopes: ['markup.underline.link', 'string.other.link', 'markup.underline'],
  },
  {
    tag: 'monospace',
    parents: ['content'],
    scopes: ['markup.inline.raw', 'markup.raw', 'markup.fenced_code'],
  },
  { tag: 'strikethrough', parents: ['content'], scopes: ['markup.strikethrough'] },

  { tag: 'inserted', parents: [], scopes: ['markup.inserted'] },
  { tag: 'deleted', parents: [], scopes: ['markup.deleted'] },
  { tag: 'changed', parents: [], scopes: ['markup.changed'] },
  { tag: 'invalid', parents: [], scopes: ['invalid.illegal', 'invalid'] },

  { tag: 'meta', parents: [], scopes: ['meta.preprocessor', 'meta.tag', 'meta'] },
  {
    tag: 'documentMeta',
    parents: ['meta'],
    scopes: ['meta.tag.sgml', 'meta.preprocessor', 'meta'],
  },
  {
    tag: 'annotation',
    parents: ['meta'],
    scopes: [
      'meta.decorator',
      'storage.type.annotation',
      'entity.name.function.decorator',
      'punctuation.decorator',
      'meta.attribute',
    ],
  },
  {
    tag: 'processingInstruction',
    parents: ['meta'],
    scopes: [
      'meta.preprocessor',
      'keyword.control.directive',
      'punctuation.definition.directive',
      'meta',
    ],
  },
]
