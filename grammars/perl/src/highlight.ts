import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const perlHighlighting: NodePropSource = styleTags({
  'Sub Package Import Declaration Do Eval Modifier If While For Keyword': tags.keyword,
  'SubDeclaration/Identifier': tags.definition(tags.function(tags.variableName)),
  'PackageDeclaration/Identifier ImportDeclaration/Identifier': tags.namespace,
  'VariableDeclaration/VariableName VariableDeclaration/ParenthesizedExpression/VariableName':
    tags.definition(tags.variableName),
  'Identifier VariableName': tags.variableName,
  Label: tags.labelName,
  PropertyName: tags.propertyName,
  Builtin: tags.standard(tags.variableName),
  Number: tags.number,
  'String HeredocMarker HeredocBody Command': tags.string,
  RegExp: tags.regexp,
  Readline: tags.special(tags.string),
  Comment: tags.lineComment,
  'Pod Data': tags.blockComment,
  'Operator Arrow UpdateOp': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"," ";"': tags.separator,
})
