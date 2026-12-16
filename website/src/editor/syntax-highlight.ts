import { type Highlighter, tagHighlighter, tags } from '@lezer/highlight'
import * as stylex from '@stylexjs/stylex'

import { colors } from '../tokens/colors.stylex.ts'
import { typography } from '../tokens/typography.stylex.ts'

export const syntaxStyles = stylex.create({
  keyword: {
    color: colors.syntaxKeyword,
    fontWeight: typography.weightMedium,
  },
  control: {
    color: colors.syntaxControl,
    fontWeight: typography.weightMedium,
  },
  operator: {
    color: colors.syntaxOperator,
  },
  string: {
    color: colors.syntaxString,
  },
  number: {
    color: colors.syntaxNumber,
  },
  bool: {
    color: colors.syntaxBool,
    fontWeight: typography.weightMedium,
  },
  comment: {
    color: colors.syntaxComment,
    fontStyle: 'italic',
  },
  variable: {
    color: colors.syntaxVariable,
  },
  variableSpecial: {
    color: colors.syntaxVariableSpecial,
  },
  property: {
    color: colors.syntaxProperty,
  },
  functionName: {
    color: colors.syntaxFunction,
  },
  typeName: {
    color: colors.syntaxType,
  },
  tagName: {
    color: colors.syntaxTag,
  },
  attributeName: {
    color: colors.syntaxAttribute,
  },
  punctuation: {
    color: colors.syntaxPunctuation,
  },
  regexp: {
    color: colors.syntaxRegexp,
  },
  heading: {
    color: colors.syntaxHeading,
    fontWeight: typography.weightBold,
  },
  emphasis: {
    fontStyle: 'italic',
  },
  strong: {
    fontWeight: typography.weightBold,
  },
  strikethrough: {
    textDecoration: 'line-through',
  },
  link: {
    color: colors.syntaxLink,
    textDecoration: 'underline',
  },
  meta: {
    color: colors.syntaxMeta,
  },
  invalid: {
    color: colors.syntaxInvalid,
    textDecoration: 'underline wavy',
  },
  inserted: {
    color: colors.syntaxInserted,
  },
  deleted: {
    color: colors.syntaxDeleted,
  },
})

export type SyntaxStyleKey = keyof typeof syntaxStyles

function cls(style: stylex.StyleXStyles): string {
  return stylex.props(style).className ?? ''
}

export function createStylexHighlighter(): Highlighter {
  return tagHighlighter([
    {
      tag: [
        tags.keyword,
        tags.definitionKeyword,
        tags.modifier,
        tags.moduleKeyword,
        tags.operatorKeyword,
      ],
      class: cls(syntaxStyles.keyword),
    },
    { tag: [tags.controlKeyword], class: cls(syntaxStyles.control) },
    {
      tag: [
        tags.operator,
        tags.derefOperator,
        tags.arithmeticOperator,
        tags.logicOperator,
        tags.bitwiseOperator,
        tags.compareOperator,
        tags.updateOperator,
        tags.definitionOperator,
        tags.typeOperator,
        tags.controlOperator,
      ],
      class: cls(syntaxStyles.operator),
    },
    {
      tag: [tags.string, tags.docString, tags.character, tags.special(tags.string)],
      class: cls(syntaxStyles.string),
    },
    { tag: [tags.number, tags.integer, tags.float, tags.unit], class: cls(syntaxStyles.number) },
    { tag: [tags.bool, tags.null, tags.atom], class: cls(syntaxStyles.bool) },
    {
      tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
      class: cls(syntaxStyles.comment),
    },
    {
      tag: [tags.variableName, tags.local(tags.variableName)],
      class: cls(syntaxStyles.variable),
    },
    {
      tag: [tags.self, tags.special(tags.variableName)],
      class: cls(syntaxStyles.variableSpecial),
    },
    {
      tag: [tags.propertyName, tags.attributeValue, tags.labelName],
      class: cls(syntaxStyles.property),
    },
    {
      tag: [
        tags.function(tags.variableName),
        tags.function(tags.propertyName),
        tags.definition(tags.variableName),
      ],
      class: cls(syntaxStyles.functionName),
    },
    {
      tag: [
        tags.typeName,
        tags.className,
        tags.namespace,
        tags.macroName,
        tags.standard(tags.typeName),
      ],
      class: cls(syntaxStyles.typeName),
    },
    { tag: [tags.tagName, tags.angleBracket], class: cls(syntaxStyles.tagName) },
    { tag: [tags.attributeName], class: cls(syntaxStyles.attributeName) },
    {
      tag: [
        tags.punctuation,
        tags.separator,
        tags.bracket,
        tags.paren,
        tags.squareBracket,
        tags.brace,
        tags.contentSeparator,
      ],
      class: cls(syntaxStyles.punctuation),
    },
    { tag: [tags.regexp, tags.escape], class: cls(syntaxStyles.regexp) },
    {
      tag: [
        tags.heading,
        tags.heading1,
        tags.heading2,
        tags.heading3,
        tags.heading4,
        tags.heading5,
        tags.heading6,
      ],
      class: cls(syntaxStyles.heading),
    },
    { tag: [tags.emphasis, tags.quote], class: cls(syntaxStyles.emphasis) },
    { tag: [tags.strong], class: cls(syntaxStyles.strong) },
    { tag: [tags.strikethrough], class: cls(syntaxStyles.strikethrough) },
    { tag: [tags.link, tags.url], class: cls(syntaxStyles.link) },
    {
      tag: [tags.meta, tags.processingInstruction, tags.annotation, tags.monospace],
      class: cls(syntaxStyles.meta),
    },
    { tag: [tags.invalid], class: cls(syntaxStyles.invalid) },
    { tag: [tags.inserted], class: cls(syntaxStyles.inserted) },
    { tag: [tags.deleted], class: cls(syntaxStyles.deleted) },
  ])
}

export const styleKeyHighlighter: Highlighter = tagHighlighter([
  {
    tag: [
      tags.keyword,
      tags.definitionKeyword,
      tags.modifier,
      tags.moduleKeyword,
      tags.operatorKeyword,
    ],
    class: 'keyword',
  },
  { tag: [tags.controlKeyword], class: 'control' },
  {
    tag: [
      tags.operator,
      tags.derefOperator,
      tags.arithmeticOperator,
      tags.logicOperator,
      tags.bitwiseOperator,
      tags.compareOperator,
      tags.updateOperator,
      tags.definitionOperator,
      tags.typeOperator,
      tags.controlOperator,
    ],
    class: 'operator',
  },
  {
    tag: [tags.string, tags.docString, tags.character, tags.special(tags.string)],
    class: 'string',
  },
  { tag: [tags.number, tags.integer, tags.float, tags.unit], class: 'number' },
  { tag: [tags.bool, tags.null, tags.atom], class: 'bool' },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
    class: 'comment',
  },
  { tag: [tags.self, tags.special(tags.variableName)], class: 'variableSpecial' },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.definition(tags.variableName),
    ],
    class: 'functionName',
  },
  {
    tag: [tags.propertyName, tags.attributeValue, tags.labelName],
    class: 'property',
  },
  {
    tag: [
      tags.typeName,
      tags.className,
      tags.namespace,
      tags.macroName,
      tags.standard(tags.typeName),
    ],
    class: 'typeName',
  },
  { tag: [tags.tagName, tags.angleBracket], class: 'tagName' },
  { tag: [tags.attributeName], class: 'attributeName' },
  { tag: [tags.variableName, tags.local(tags.variableName)], class: 'variable' },
  {
    tag: [
      tags.punctuation,
      tags.separator,
      tags.bracket,
      tags.paren,
      tags.squareBracket,
      tags.brace,
      tags.contentSeparator,
    ],
    class: 'punctuation',
  },
  { tag: [tags.regexp, tags.escape], class: 'regexp' },
  {
    tag: [
      tags.heading,
      tags.heading1,
      tags.heading2,
      tags.heading3,
      tags.heading4,
      tags.heading5,
      tags.heading6,
    ],
    class: 'heading',
  },
  { tag: [tags.emphasis, tags.quote], class: 'emphasis' },
  { tag: [tags.strong], class: 'strong' },
  { tag: [tags.strikethrough], class: 'strikethrough' },
  { tag: [tags.link, tags.url], class: 'link' },
  {
    tag: [tags.meta, tags.processingInstruction, tags.annotation, tags.monospace],
    class: 'meta',
  },
  { tag: [tags.invalid], class: 'invalid' },
  { tag: [tags.inserted], class: 'inserted' },
  { tag: [tags.deleted], class: 'deleted' },
])

export const tagNameHighlighter: Highlighter = tagHighlighter([
  { tag: tags.controlKeyword, class: 'controlKeyword' },
  { tag: tags.keyword, class: 'keyword' },
  { tag: tags.operator, class: 'operator' },
  { tag: tags.string, class: 'string' },
  { tag: tags.number, class: 'number' },
  { tag: tags.bool, class: 'bool' },
  { tag: tags.null, class: 'null' },
  { tag: tags.atom, class: 'atom' },
  { tag: tags.comment, class: 'comment' },
  { tag: tags.function(tags.variableName), class: 'function' },
  { tag: tags.function(tags.propertyName), class: 'function' },
  { tag: tags.propertyName, class: 'propertyName' },
  { tag: tags.attributeName, class: 'attributeName' },
  { tag: tags.tagName, class: 'tagName' },
  { tag: tags.typeName, class: 'typeName' },
  { tag: tags.className, class: 'className' },
  { tag: tags.variableName, class: 'variableName' },
  { tag: tags.regexp, class: 'regexp' },
  { tag: tags.escape, class: 'escape' },
  { tag: tags.heading, class: 'heading' },
  { tag: tags.emphasis, class: 'emphasis' },
  { tag: tags.strong, class: 'strong' },
  { tag: tags.link, class: 'link' },
  { tag: tags.url, class: 'url' },
  { tag: tags.meta, class: 'meta' },
  { tag: tags.punctuation, class: 'punctuation' },
  { tag: tags.invalid, class: 'invalid' },
])
