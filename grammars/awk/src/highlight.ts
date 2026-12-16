import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const awkHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  String: tags.string,
  Number: tags.number,
  RegExp: tags.regexp,
  BuiltinName: tags.standard(tags.function(tags.variableName)),
  VariableName: tags.variableName,
  FunctionName: tags.definition(tags.function(tags.variableName)),
  'CallExpression/VariableName': tags.function(tags.variableName),
  'ParameterList/VariableName': tags.definition(tags.variableName),
  'DirectiveName @ BEGIN END BEGINFILE ENDFILE function func print printf delete getline':
    tags.keyword,
  'if else switch case default for while do next nextfile break continue return exit':
    tags.controlKeyword,
  in: tags.operatorKeyword,
  '"+" "-" "*" "/" "%" "^" "**" "++" "--"': tags.arithmeticOperator,
  '"==" "!=" "<" "<=" ">" ">=" "~" "!~"': tags.compareOperator,
  '"=" "+=" "-=" "*=" "/=" "%=" "^=" "**="': tags.definitionOperator,
  '"&&" "||" "!"': tags.logicOperator,
  '"?" ":" "$" "|" "|&" ">>"': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  ', ;': tags.separator,
})
