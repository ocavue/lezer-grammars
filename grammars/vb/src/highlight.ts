import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const vbHighlighting: NodePropSource = styleTags({
  'class module structure interface enum delegate event namespace operator property sub function dim const declare lib alias custom of':
    tags.definitionKeyword,
  'public private protected friend shared shadows overloads overrides overridable notoverridable mustinherit mustoverride notinheritable partial readonly writeonly withevents default widening narrowing static async iterator byval byref optional paramarray ansi unicode auto key preserve in out assembly':
    tags.modifier,
  'imports inherits implements handles option explicit strict infer compare binary text off on':
    tags.moduleKeyword,
  'as new addressof typeof is isnot like mod not and andalso or orelse xor await ctype directcast trycast gettype nameof getxmlnamespace istrue isfalse cbool cbyte cchar cdate cdbl cdec cint clng cobj csbyte cshort csng cstr cuint culng cushort':
    tags.operatorKeyword,
  'if then else elseif end select case for each to step next do loop while until wend try catch when finally throw return exit continue goto gosub resume error stop using synclock with call set let get raiseevent addhandler removehandler redim erase yield from where distinct order by ascending descending group join equals into aggregate skip take':
    tags.controlKeyword,
  'me mybase myclass global': tags.self,
  'true false': tags.bool,
  nothing: tags.null,
  'boolean byte char date decimal double integer long object sbyte short single string uinteger ulong ushort':
    tags.standard(tags.typeName),
  Comment: tags.lineComment,
  DocComment: tags.docComment,
  PreprocessorDirective: tags.processingInstruction,
  DisabledText: tags.comment,
  'String StringStart StringContent StringEnd': tags.string,
  Character: tags.character,
  Date: tags.literal,
  FormatSpecifier: tags.special(tags.string),
  XmlLiteral: tags.special(tags.string),
  XmlMember: tags.special(tags.propertyName),
  Number: tags.number,
  'Identifier ArgumentName': tags.variableName,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  TypeName: tags.typeName,
  TypeDefinition: tags.definition(tags.typeName),
  PropertyName: tags.propertyName,
  PropertyDefinition: tags.definition(tags.propertyName),
  FunctionDefinition: tags.function(tags.definition(tags.variableName)),
  'CallExpression/VariableName': tags.function(tags.variableName),
  'CallExpression/MemberExpression/PropertyName': tags.function(tags.propertyName),
  LabelName: tags.labelName,
  'Attribute/TypeName': tags.annotation,
  LineContinuation: tags.special(tags.separator),
  '"+=" "-=" "*=" "/=" "\\\\=" "^=" "&=" "<<=" ">>=" ":="': tags.updateOperator,
  '"=" "<>" "<" ">" "<=" ">="': tags.compareOperator,
  '"+" "-" "*" "/" "\\\\" "^"': tags.arithmeticOperator,
  '"&"': tags.operator,
  '"<<" ">>"': tags.bitwiseOperator,
  '"." "?." "!"': tags.derefOperator,
  '"?"': tags.operator,
  '"," ":" ";"': tags.separator,
  '"(" ")"': tags.paren,
  '"{" "}"': tags.brace,
})
