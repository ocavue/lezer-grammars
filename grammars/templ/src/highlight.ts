import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const templHighlighting: NodePropSource = styleTags({
  'Templ Css Script Keyword Children': tags.keyword,
  'If For Switch Else Case Default': tags.controlKeyword,
  VariableName: tags.variableName,
  ComponentName: tags.function(tags.variableName),
  Boolean: tags.bool,
  Number: tags.number,
  String: tags.string,
  Operator: tags.operator,
  'Comment HTMLComment': tags.comment,
  TagName: tags.tagName,
  AttributeName: tags.attributeName,
  AttributeValue: tags.attributeValue,
  DocType: tags.meta,
  '"<" ">" "</" "/>"': tags.angleBracket,
  '"=" "?="': tags.definitionOperator,
  '"@" "{!" "{{"': tags.special(tags.brace),
  '"{" "}"': tags.brace,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"," "." ":"': tags.separator,
})
