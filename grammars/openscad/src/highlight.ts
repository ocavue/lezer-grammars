import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const openscadHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'use include': tags.moduleKeyword,
  'module function let': tags.definitionKeyword,
  'for intersection_for if else each assert echo': tags.controlKeyword,
  Definition: tags.definition(tags.variableName),
  'ModuleDeclaration/Definition FunctionDeclaration/Definition': tags.definition(
    tags.function(tags.variableName),
  ),
  'ModuleName CallExpression/VariableName': tags.function(tags.variableName),
  VariableName: tags.variableName,
  Property: tags.propertyName,
  Number: tags.number,
  'String Path': tags.string,
  Boolean: tags.bool,
  Undefined: tags.null,
  '"#" "!"': tags.operator,
  '"+" "-" "*" "/" "%" "^"': tags.arithmeticOperator,
  '"<" ">" "<=" ">=" "==" "!="': tags.compareOperator,
  '"&&" "||"': tags.logicOperator,
  '"="': tags.definitionOperator,
  '"?" ":"': tags.operator,
  '"," ";"': tags.separator,
  '"."': tags.derefOperator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
