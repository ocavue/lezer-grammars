import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const wgslHighlighting: NodePropSource = styleTags({
  'fn var let const override alias struct enable requires diagnostic const_assert':
    tags.definitionKeyword,
  'if else switch case default loop continuing for while break continue return discard':
    tags.controlKeyword,
  'true false': tags.bool,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  Number: tags.number,
  Identifier: tags.variableName,
  AttributeName: tags.attributeName,
  'Type/Identifier TemplatedName/Identifier TemplateArgList/Identifier': tags.typeName,
  'StructDeclaration/Identifier TypeAliasDeclaration/Identifier': tags.definition(tags.typeName),
  'FunctionDeclaration/Identifier': tags.function(tags.definition(tags.variableName)),
  'CallExpression/Identifier': tags.function(tags.variableName),
  'VariableDeclaration/Identifier ConstDeclaration/Identifier LetDeclaration/Identifier OverrideDeclaration/Identifier Param/Identifier':
    tags.definition(tags.variableName),
  'StructMember/Identifier': tags.definition(tags.propertyName),
  PropertyName: tags.propertyName,
  'AssignOp "="': tags.updateOperator,
  UpdateOp: tags.updateOperator,
  '"==" "!=" "<" ">" "<=" ">="': tags.compareOperator,
  '"+" "-" "*" "/" "%"': tags.arithmeticOperator,
  '"&" "|" "^" "~" "<<" ">>"': tags.bitwiseOperator,
  '"!" "&&" "||"': tags.logicOperator,
  'TemplateArgList/"<" TemplateArgList/">"': tags.angleBracket,
  '"->"': tags.operator,
  '"."': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
