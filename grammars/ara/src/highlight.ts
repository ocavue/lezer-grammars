import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const araHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'String UnclosedString': tags.string,
  RightShift: tags.operator,
  Number: tags.number,
  'true false': tags.bool,
  null: tags.null,
  'namespace use as class interface function enum type const fn where extends implements':
    tags.definitionKeyword,
  'if elseif else while do for foreach break continue return throw try catch finally match case yield using':
    tags.controlKeyword,
  'async await concurrently static readonly final abstract Abstract public protected private':
    tags.modifier,
  'new in into instanceof is isset unset': tags.keyword,
  'TypeName CollectionName': tags.typeName,
  NamespaceName: tags.namespace,
  FunctionName: tags.function(tags.definition(tags.variableName)),
  Annotation: tags.annotation,
  'VariableName Identifier': tags.variableName,
  'CallExpression/Identifier': tags.function(tags.variableName),
  ConstantName: tags.constant(tags.variableName),
  'Property ArgumentName': tags.propertyName,
  '( )': tags.paren,
  '[ ] "#["': tags.squareBracket,
  '{ }': tags.brace,
  '"," ";" ":"': tags.separator,
  '"." "+" "-" "*" "/" "%" "**" "!" "~" "++" "--" "<<" "%=" "&=" "|=" "^=" "<<=" ">>=" "**=" "<" ">" "<=" ">=" "==" "!=" "===" "!==" "<=>" "&" "|" "^" "&&" "||" "??" "|>" ".." "..=" "?" "=" "+=" "-=" "*=" "/=" ".=" "??=" "=>" "::" "::<" "->" "?->" "..."':
    tags.operator,
})
