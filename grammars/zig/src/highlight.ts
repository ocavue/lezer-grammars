import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const zigHighlighting: NodePropSource = styleTags({
  'pub export extern inline noinline threadlocal fn const var test comptime usingnamespace align addrspace linksection callconv noalias struct opaque enum union packed error volatile allowzero anyframe asm':
    tags.definitionKeyword,
  'if else for while switch break continue return defer errdefer try catch orelse unreachable nosuspend suspend resume':
    tags.controlKeyword,
  'and or': tags.operatorKeyword,
  'true false': tags.bool,
  'null undefined': tags.null,
  LineComment: tags.lineComment,
  DocComment: tags.docComment,
  'String "\\""': tags.string,
  MultilineString: tags.string,
  Char: tags.character,
  Escape: tags.escape,
  Number: tags.number,
  Identifier: tags.variableName,
  PrimitiveType: tags.standard(tags.typeName),
  Builtin: tags.macroName,
  'FunctionDeclaration/Identifier': tags.function(tags.definition(tags.variableName)),
  'VariableDeclaration/Identifier': tags.definition(tags.variableName),
  'Param/Identifier': tags.definition(tags.variableName),
  'FieldName/Identifier': tags.definition(tags.propertyName),
  'MemberExpression/Identifier FieldInit/Identifier EnumLiteral/Identifier': tags.propertyName,
  'ErrorValue/Identifier ErrorSetDeclaration/Identifier': tags.constant(tags.variableName),
  'Payload/Identifier': tags.definition(tags.variableName),
  'Label BreakLabel/Identifier': tags.labelName,
  'TestDeclaration/Identifier': tags.variableName,
  '"=" "*=" "*%=" "*|=" "/=" "%=" "+=" "+%=" "+|=" "-=" "-%=" "-|=" "<<=" "<<|=" ">>=" "&=" "^=" "|="':
    tags.updateOperator,
  '"==" "!=" "<" ">" "<=" ">="': tags.compareOperator,
  '"+" "-" "++" "+%" "-%" "+|" "-|" "*" "**" "/" "%" "*%" "*|" "||"': tags.arithmeticOperator,
  '"&" "^" "|" "~" "<<" ">>" "<<|"': tags.bitwiseOperator,
  '"!"': tags.logicOperator,
  '"?" "[*c]" "->" "=>" ".." "..." ".*" ".?"': tags.operator,
  '"."': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
