import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const solidityHighlighting: NodePropSource = styleTags({
  'pragma import as from contract interface library abstract is layout at using global constructor function modifier fallback receive returns event error struct enum mapping type let':
    tags.definitionKeyword,
  'if else for while do break continue return try catch emit revert switch case default leave':
    tags.controlKeyword,
  'public private internal external pure view payable constant immutable transient virtual override indexed anonymous memory storage calldata unchecked assembly':
    tags.modifier,
  'new delete': tags.operatorKeyword,
  'true false': tags.bool,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  DocComment: tags.docComment,
  PragmaValue: tags.meta,
  Number: tags.number,
  NumberUnit: tags.unit,
  'String HexString': tags.string,
  ElementaryTypeName: tags.standard(tags.typeName),
  TypeName: tags.typeName,
  IdentifierPath: tags.typeName,
  'ModifierInvocation/IdentifierPath UsingAlias/IdentifierPath RevertStatement/IdentifierPath':
    tags.function(tags.variableName),
  VariableName: tags.variableName,
  PropertyName: tags.propertyName,
  Identifier: tags.definition(tags.variableName),
  'ContractDefinition/Identifier InterfaceDefinition/Identifier LibraryDefinition/Identifier StructDefinition/Identifier EnumDefinition/Identifier UserDefinedValueTypeDefinition/Identifier':
    tags.definition(tags.typeName),
  'FunctionDefinition/Identifier ModifierDefinition/Identifier EventDefinition/Identifier ErrorDefinition/Identifier YulFunctionDefinition/Identifier':
    tags.function(tags.definition(tags.variableName)),
  'StructMember/Identifier': tags.definition(tags.propertyName),
  'CallExpression/VariableName CallExpression/MemberExpression/PropertyName CallOptionsExpression/VariableName CallOptionsExpression/MemberExpression/PropertyName YulFunctionName':
    tags.function(tags.variableName),
  YulPath: tags.variableName,
  'AssignOp "="': tags.updateOperator,
  '":="': tags.definitionOperator,
  '"==" "!=" "<" ">" "<=" ">="': tags.compareOperator,
  '"+" "-" "*" "/" "%" "**" "++" "--"': tags.arithmeticOperator,
  '"&" "|" "^" "~" "<<" ">>" ">>>"': tags.bitwiseOperator,
  '"!" "&&" "||"': tags.logicOperator,
  '"?" "=>" "->"': tags.operator,
  '"."': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
