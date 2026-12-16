import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const qssHighlighting: NodePropSource = styleTags({
  Comment: tags.blockComment,
  TypeSelector: tags.typeName,
  UniversalSelector: tags.operator,
  ClassSelector: tags.className,
  IdSelector: tags.labelName,
  AttributeName: tags.attributeName,
  SubControl: tags.propertyName,
  PseudoState: tags.keyword,
  'Combinator MatchOp Slash': tags.operator,
  'PropertyName ParameterName': tags.propertyName,
  Important: tags.modifier,
  ValueName: tags.atom,
  Callee: tags.function(tags.variableName),
  NumberLiteral: tags.number,
  ColorLiteral: tags.color,
  'String Url': tags.string,
  '{ }': tags.brace,
  '[ ]': tags.squareBracket,
  '( )': tags.paren,
  ': ; ,': tags.separator,
})
