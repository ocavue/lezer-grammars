import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const moonbitHighlighting: NodePropSource = styleTags({
  'pub priv readonly mut async extern nocancel noraise': tags.modifier,
  'fn let const type struct enum extenum enumview suberror trait impl extend using with derive test import declare letrec and proof_let proof_assert':
    tags.definitionKeyword,
  'if else for while match in guard loop break continue return raise throw try catch defer nobreak lexmatch lexscan where':
    tags.controlKeyword,
  'as is': tags.operatorKeyword,
  Comment: tags.lineComment,
  Attribute: tags.meta,
  Boolean: tags.bool,
  Number: tags.number,
  Char: tags.character,
  'Quote String RawLine InterpolatedLine': tags.string,
  'Escape InterpolationStart InterpolationEnd': tags.escape,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  'FunctionName/VariableDefinition': tags.definition(tags.function(tags.variableName)),
  'CallExpression/VariableName': tags.function(tags.variableName),
  TypeName: tags.typeName,
  TypeDefinition: tags.definition(tags.typeName),
  Property: tags.propertyName,
  PackageName: tags.namespace,
  '"_"': tags.variableName,
  '"+" "-" "*" "/" "%"': tags.arithmeticOperator,
  '"|" "&" "^" "<<" ">>"': tags.bitwiseOperator,
  '"==" "!=" "<" ">" "<=" ">=" "=~"': tags.compareOperator,
  '"&&" "||" "!"': tags.logicOperator,
  '"=" "+=" "-=" "*=" "/=" "%="': tags.definitionOperator,
  '".." "..=" "..<" "..<=" ">.." ">=.." "..." "?" "~" "|>" "<|" "=>" "->"': tags.operator,
  '"." "::"': tags.derefOperator,
  '"," ":" ";"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]" "[|" "|]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
