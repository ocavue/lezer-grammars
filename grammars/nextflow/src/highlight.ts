import type { NodePropSource } from '@lezer/common'
import { styleTags, tags as t } from '@lezer/highlight'

export const nextflowHighlighting: NodePropSource = styleTags({
  'agent process workflow params output include from enum record def SectionName':
    t.definitionKeyword,
  'as in instanceof': t.operatorKeyword,
  'try catch assert if else return throw': t.controlKeyword,
  'Parameters/VariableName!': t.definition(t.variableName),
  'VariableName!': t.variableName,
  Definition: t.definition(t.variableName),
  'CallExpression/VariableName! CommandExpression/VariableName!': t.function(t.variableName),
  'PropertyName!': t.propertyName,
  TypeName: t.typeName,
  Number: t.number,
  Boolean: t.bool,
  Null: t.null,
  String: t.string,
  Escape: t.escape,
  InterpolationStart: t.brace,
  Interpolation: t.special(t.variableName),
  RegExp: t.regexp,
  '"<=>"': t.compareOperator,
  Shebang: t.meta,
  LineComment: t.lineComment,
  BlockComment: t.blockComment,
  'Dot "?." "*."': t.derefOperator,
  '( )': t.paren,
  '[ ]': t.squareBracket,
  '{ }': t.brace,
  '"," ";"': t.separator,
  '":"': t.punctuation,
  '"!" "~" "+" "-" "*" "/" "%" "**" ".." "..<" "<<" ">>" "==" "!=" "<" ">" "<=" ">=" "=~" "==~" "&&" "&" "||" "|" "?" "?:" "=" "+=" "-=" "*=" "/=" "->"':
    t.operator,
})
