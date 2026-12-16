import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const rHighlighting: NodePropSource = styleTags({
  'if else for in while repeat break next': tags.controlKeyword,
  function: tags.definitionKeyword,
  '"\\\\"': tags.definitionKeyword,
  'TRUE FALSE': tags.bool,
  NULL: tags.null,
  'NA NA_integer_ NA_real_ NA_character_ Inf NaN': tags.atom,
  VariableName: tags.variableName,
  'CallExpression/VariableName CallExpression/NamespaceExpression/VariableName': tags.function(
    tags.variableName,
  ),
  FunctionName: tags.function(tags.definition(tags.variableName)),
  'Parameter/VariableName': tags.definition(tags.variableName),
  'ForStatement/VariableName': tags.definition(tags.variableName),
  Dots: tags.special(tags.variableName),
  ArgumentName: tags.attributeName,
  PropertyName: tags.propertyName,
  Namespace: tags.namespace,
  Number: tags.number,
  'String RawString': tags.string,
  Comment: tags.lineComment,
  '"<-" "<<-" "->" "->>" "=" ":="': tags.definitionOperator,
  '"+" "-" "*" "/" "^" "**" "!" "~" "?" ":" "|>" "<" ">" "<=" ">=" "==" "!=" "&" "&&" "|" "||"':
    tags.operator,
  SpecialOperator: tags.operator,
  '"$" "@" "::" ":::"': tags.derefOperator,
  '"," ";"': tags.separator,
  '( )': tags.paren,
  '[ [[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
