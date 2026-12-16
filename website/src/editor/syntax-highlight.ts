import { type Highlighter, type Tag, tagHighlighter, tags } from '@lezer/highlight'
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
  constant: {
    color: colors.syntaxConstant,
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
    textDecorationLine: 'line-through',
  },
  link: {
    color: colors.syntaxLink,
    textDecorationLine: 'underline',
  },
  meta: {
    color: colors.syntaxMeta,
  },
  invalid: {
    color: colors.syntaxInvalid,
    textDecorationLine: 'underline',
    textDecorationStyle: 'wavy',
  },
  inserted: {
    color: colors.syntaxInserted,
  },
  deleted: {
    color: colors.syntaxDeleted,
  },
  changed: {
    color: colors.syntaxChanged,
  },
})

export type SyntaxStyleKey = keyof typeof syntaxStyles

interface SyntaxTagRule {
  tag: Tag | readonly Tag[]
  key: SyntaxStyleKey
}

const SYNTAX_TAG_RULES: readonly SyntaxTagRule[] = [
  {
    tag: [
      tags.keyword,
      tags.definitionKeyword,
      tags.modifier,
      tags.moduleKeyword,
      tags.operatorKeyword,
    ],
    key: 'keyword',
  },
  { tag: [tags.controlKeyword], key: 'control' },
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
    key: 'operator',
  },
  {
    tag: [tags.string, tags.docString, tags.character, tags.special(tags.string)],
    key: 'string',
  },
  {
    tag: [tags.number, tags.integer, tags.float, tags.unit, tags.color, tags.literal],
    key: 'number',
  },
  { tag: [tags.bool, tags.null, tags.atom], key: 'bool' },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
    key: 'comment',
  },
  {
    tag: [
      tags.self,
      tags.special(tags.variableName),
      tags.special(tags.name),
      tags.standard(tags.variableName),
      tags.standard(tags.name),
    ],
    key: 'variableSpecial',
  },
  {
    tag: [tags.constant(tags.variableName), tags.constant(tags.name)],
    key: 'constant',
  },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.definition(tags.variableName),
    ],
    key: 'functionName',
  },
  {
    tag: [tags.propertyName, tags.attributeValue, tags.labelName],
    key: 'property',
  },
  {
    tag: [
      tags.typeName,
      tags.className,
      tags.namespace,
      tags.macroName,
      tags.standard(tags.typeName),
    ],
    key: 'typeName',
  },
  { tag: [tags.tagName, tags.angleBracket], key: 'tagName' },
  { tag: [tags.attributeName], key: 'attributeName' },
  {
    tag: [tags.variableName, tags.local(tags.variableName), tags.name],
    key: 'variable',
  },
  {
    tag: [
      tags.punctuation,
      tags.separator,
      tags.bracket,
      tags.paren,
      tags.squareBracket,
      tags.brace,
      tags.contentSeparator,
      tags.list,
    ],
    key: 'punctuation',
  },
  { tag: [tags.regexp, tags.escape], key: 'regexp' },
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
    key: 'heading',
  },
  { tag: [tags.emphasis, tags.quote], key: 'emphasis' },
  { tag: [tags.strong], key: 'strong' },
  { tag: [tags.strikethrough], key: 'strikethrough' },
  { tag: [tags.link, tags.url], key: 'link' },
  {
    tag: [tags.meta, tags.processingInstruction, tags.annotation, tags.monospace],
    key: 'meta',
  },
  { tag: [tags.invalid], key: 'invalid' },
  { tag: [tags.inserted], key: 'inserted' },
  { tag: [tags.deleted], key: 'deleted' },
  { tag: [tags.changed], key: 'changed' },
]

export const syntaxClassMap: Readonly<Record<SyntaxStyleKey, string>> = {
  keyword: stylex.props(syntaxStyles.keyword).className ?? '',
  control: stylex.props(syntaxStyles.control).className ?? '',
  operator: stylex.props(syntaxStyles.operator).className ?? '',
  string: stylex.props(syntaxStyles.string).className ?? '',
  number: stylex.props(syntaxStyles.number).className ?? '',
  bool: stylex.props(syntaxStyles.bool).className ?? '',
  comment: stylex.props(syntaxStyles.comment).className ?? '',
  variable: stylex.props(syntaxStyles.variable).className ?? '',
  variableSpecial: stylex.props(syntaxStyles.variableSpecial).className ?? '',
  constant: stylex.props(syntaxStyles.constant).className ?? '',
  property: stylex.props(syntaxStyles.property).className ?? '',
  functionName: stylex.props(syntaxStyles.functionName).className ?? '',
  typeName: stylex.props(syntaxStyles.typeName).className ?? '',
  tagName: stylex.props(syntaxStyles.tagName).className ?? '',
  attributeName: stylex.props(syntaxStyles.attributeName).className ?? '',
  punctuation: stylex.props(syntaxStyles.punctuation).className ?? '',
  regexp: stylex.props(syntaxStyles.regexp).className ?? '',
  heading: stylex.props(syntaxStyles.heading).className ?? '',
  emphasis: stylex.props(syntaxStyles.emphasis).className ?? '',
  strong: stylex.props(syntaxStyles.strong).className ?? '',
  strikethrough: stylex.props(syntaxStyles.strikethrough).className ?? '',
  link: stylex.props(syntaxStyles.link).className ?? '',
  meta: stylex.props(syntaxStyles.meta).className ?? '',
  invalid: stylex.props(syntaxStyles.invalid).className ?? '',
  inserted: stylex.props(syntaxStyles.inserted).className ?? '',
  deleted: stylex.props(syntaxStyles.deleted).className ?? '',
  changed: stylex.props(syntaxStyles.changed).className ?? '',
}

export function createStylexHighlighter(): Highlighter {
  return tagHighlighter(
    SYNTAX_TAG_RULES.map((rule) => ({
      tag: rule.tag,
      class: syntaxClassMap[rule.key],
    })),
  )
}

export const styleKeyHighlighter: Highlighter = tagHighlighter(
  SYNTAX_TAG_RULES.map((rule) => ({
    tag: rule.tag,
    class: rule.key,
  })),
)

export const tagNameHighlighter: Highlighter = tagHighlighter([
  { tag: tags.controlKeyword, class: 'controlKeyword' },
  { tag: tags.keyword, class: 'keyword' },
  { tag: tags.operator, class: 'operator' },
  { tag: tags.string, class: 'string' },
  { tag: tags.color, class: 'color' },
  { tag: tags.literal, class: 'literal' },
  { tag: tags.number, class: 'number' },
  { tag: tags.bool, class: 'bool' },
  { tag: tags.null, class: 'null' },
  { tag: tags.atom, class: 'atom' },
  { tag: tags.comment, class: 'comment' },
  { tag: tags.constant(tags.variableName), class: 'constant' },
  { tag: tags.constant(tags.name), class: 'constant' },
  { tag: tags.function(tags.variableName), class: 'function' },
  { tag: tags.function(tags.propertyName), class: 'function' },
  { tag: tags.propertyName, class: 'propertyName' },
  { tag: tags.attributeName, class: 'attributeName' },
  { tag: tags.tagName, class: 'tagName' },
  { tag: tags.typeName, class: 'typeName' },
  { tag: tags.className, class: 'className' },
  { tag: tags.variableName, class: 'variableName' },
  { tag: tags.name, class: 'name' },
  { tag: tags.regexp, class: 'regexp' },
  { tag: tags.escape, class: 'escape' },
  { tag: tags.heading, class: 'heading' },
  { tag: tags.emphasis, class: 'emphasis' },
  { tag: tags.strong, class: 'strong' },
  { tag: tags.link, class: 'link' },
  { tag: tags.url, class: 'url' },
  { tag: tags.meta, class: 'meta' },
  { tag: tags.inserted, class: 'inserted' },
  { tag: tags.deleted, class: 'deleted' },
  { tag: tags.changed, class: 'changed' },
  { tag: tags.punctuation, class: 'punctuation' },
  { tag: tags.invalid, class: 'invalid' },
])
