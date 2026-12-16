import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const daxHighlighting: NodePropSource = styleTags({
  'FunctionKeyword Define Measure Column Table Evaluate Order By Start At Direction Var Return':
    tags.keyword,
  'Not In': tags.operatorKeyword,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'VariableName QueryParameter': tags.variableName,
  'TypeName QuotedName': tags.typeName,
  Property: tags.propertyName,
  FunctionName: tags.function(tags.variableName),
  Number: tags.number,
  Boolean: tags.bool,
  DateTime: tags.literal,
  String: tags.string,
  '"+" "-" "*" "/" "^" "&"': tags.arithmeticOperator,
  '"=" "==" "<>" "<" ">" "<=" ">="': tags.compareOperator,
  '"&&" "||"': tags.logicOperator,
  '( )': tags.paren,
  '{ }': tags.brace,
  '"=>"': tags.definitionOperator,
  '"," ":"': tags.separator,
  '"."': tags.derefOperator,
})
