import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const jisonHighlighting: NodePropSource = styleTags({
  Comment: tags.comment,
  'Directive Keyword "%lex" "/lex" "%prec"': tags.keyword,
  '"%%" "%{" "%}"': tags.meta,
  PropertyName: tags.propertyName,
  Definition: tags.definition(tags.variableName),
  'Name VariableName': tags.variableName,
  Reference: tags.special(tags.variableName),
  Type: tags.typeName,
  Number: tags.number,
  'String Template': tags.string,
  'Pattern RegExp': tags.regexp,
  'Operator Quantifier "|" "->"': tags.operator,
  'Punctuation ":" ";"': tags.punctuation,
  '"{" "}"': tags.brace,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
})
