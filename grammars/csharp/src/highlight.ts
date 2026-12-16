import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const csharpHighlighting: NodePropSource = styleTags({
  'class struct interface enum record delegate event namespace operator implicit explicit var const where allows':
    tags.definitionKeyword,
  'public private protected internal static readonly volatile virtual override abstract sealed extern unsafe async partial required file fixed ref scoped params out get set init add remove alias global':
    tags.modifier,
  using: tags.moduleKeyword,
  dynamic: tags.standard(tags.typeName),
  'as is in new typeof sizeof nameof stackalloc await with and or not __makeref __reftype __refvalue __arglist':
    tags.operatorKeyword,
  'if else switch case default when for foreach while do break continue goto return yield throw try catch finally checked unchecked lock from let join on equals into orderby ascending descending select group by':
    tags.controlKeyword,
  'this base': tags.self,
  _: tags.special(tags.variableName),
  'true false': tags.bool,
  null: tags.null,
  'bool byte sbyte char decimal double float int uint long ulong short ushort object string void':
    tags.standard(tags.typeName),
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  DocComment: tags.docComment,
  PreprocessorDirective: tags.processingInstruction,
  DisabledText: tags.comment,
  'String RawString': tags.string,
  Character: tags.character,
  Escape: tags.escape,
  FormatSpecifier: tags.special(tags.string),
  Number: tags.number,
  Identifier: tags.namespace,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  TypeName: tags.typeName,
  TypeDefinition: tags.definition(tags.typeName),
  PropertyName: tags.propertyName,
  PropertyDefinition: tags.definition(tags.propertyName),
  FunctionDefinition: tags.function(tags.definition(tags.variableName)),
  'CallExpression/VariableName CallExpression/GenericName/VariableName': tags.function(
    tags.variableName,
  ),
  'CallExpression/MemberExpression/PropertyName CallExpression/MemberExpression/GenericName/PropertyName':
    tags.function(tags.propertyName),
  'Label LabelName': tags.labelName,
  'Attribute/TypeName Attribute/QualifiedType/TypeName Attribute/GenericType/TypeName':
    tags.annotation,
  AttributeTarget: tags.annotation,
  '"=" "+=" "-=" "*=" "/=" "%=" "&=" "|=" "^=" "<<=" ">>=" ">>>=" "??="': tags.updateOperator,
  '"==" "!=" "<" ">" "<=" ">="': tags.compareOperator,
  '"+" "-" "*" "/" "%" "++" "--"': tags.arithmeticOperator,
  '"&" "|" "^" "~" "<<"': tags.bitwiseOperator,
  '"&&" "||" "!"': tags.logicOperator,
  '"??" "?" ".." "=>" "->"': tags.operator,
  '"." "?." "::"': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "?[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
