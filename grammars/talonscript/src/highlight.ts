import type { NodePropSource } from '@lezer/common'
import { styleTags, tags as t } from '@lezer/highlight'
export const talonscriptHighlighting: NodePropSource = styleTags({
  Comment: t.lineComment,
  'If For In Or Modifier SettingsName TagName': t.keyword,
  PropertyName: t.propertyName,
  Word: t.labelName,
  'Key ActionName BindingName': t.function(t.variableName),
  'Interpolation VariableName': t.variableName,
  Boolean: t.bool,
  Number: t.number,
  RegExp: t.regexp,
  'String MatchValue KeySequence': t.string,
  Escape: t.escape,
  'Operator "=" "+" "-" "*" "|" "^" "$"': t.operator,
  '( )': t.paren,
  '[ ]': t.squareBracket,
  '{ }': t.brace,
  '< >': t.angleBracket,
  ': ,': t.separator,
})
