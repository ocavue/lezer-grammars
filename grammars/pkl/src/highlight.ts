import type { NodePropSource } from '@lezer/common'
import { styleTags, tags as t } from '@lezer/highlight'
export const pklHighlighting: NodePropSource = styleTags({
  Comment: t.lineComment,
  BlockComment: t.blockComment,
  'StringStart StringEnd StringContent': t.string,
  Escape: t.escape,
  InterpolationStart: t.special(t.brace),
  'abstract open external fixed hidden local const module extends amends import as class typealias function in out unknown nothing for when else new if let read throw trace is':
    t.keyword,
  'true false': t.bool,
  null: t.null,
  'this outer super': t.self,
  TypeName: t.typeName,
  PropertyName: t.propertyName,
  VariableDefinition: t.definition(t.variableName),
  VariableName: t.variableName,
  Number: t.number,
  '"@"': t.meta,
  '"(" ")"': t.paren,
  '"[" "]"': t.squareBracket,
  '"{" "}"': t.brace,
  '"," ";" ":" "."': t.punctuation,
  '"+" "-" "*" "/" "~/" "%" "**" "!" "!!" "?" "?." "??" "=" "==" "!=" ">" "<" ">=" "<=" "&&" "||" "|" "|>" "->" "..." "...?"':
    t.operator,
})
