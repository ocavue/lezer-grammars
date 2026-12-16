import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

const functionName = tags.function(tags.definition(tags.variableName))
const definedType = tags.definition(tags.typeName)

export const juliaHighlighting: NodePropSource = styleTags({
  'if elseif else for while do try catch finally return break continue end begin let quote outer':
    tags.controlKeyword,
  'function macro struct mutable abstract primitive type module baremodule const global local':
    tags.definitionKeyword,
  'import using export public as': tags.moduleKeyword,
  'in isa where': tags.operatorKeyword,
  'true false': tags.bool,
  Nothing: tags.null,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  VariableName: tags.variableName,
  PropertyName: tags.propertyName,
  'TypeName TypeArguments/VariableName ParametrizedExpression/VariableName SubtypeExpression/VariableName':
    tags.typeName,
  'Signature/VariableName Signature/CallExpression/VariableName Signature/CallExpression/FieldExpression/PropertyName Signature/TypedExpression/CallExpression/VariableName Signature/WhereExpression/CallExpression/VariableName Signature/WhereExpression/TypedExpression/CallExpression/VariableName':
    functionName,
  'AssignTarget/CallExpression/VariableName AssignTarget/CallExpression/FieldExpression/PropertyName AssignTarget/TypedExpression/CallExpression/VariableName AssignTarget/WhereExpression/CallExpression/VariableName AssignTarget/WhereExpression/TypedExpression/CallExpression/VariableName':
    functionName,
  'TypeHead/VariableName TypeHead/TypeName TypeHead/ParametrizedExpression/VariableName TypeHead/SubtypeExpression/VariableName TypeHead/SubtypeExpression/ParametrizedExpression/VariableName':
    definedType,
  ModuleName: tags.namespace,
  'ImportPath/VariableName': tags.namespace,
  MacroName: tags.macroName,
  Symbol: tags.atom,
  'String Command PrefixedString PrefixedCommand': tags.string,
  Character: tags.character,
  Escape: tags.escape,
  InterpolationVariable: tags.special(tags.variableName),
  '"$("': tags.special(tags.brace),
  Number: tags.number,
  'PlusOp TimesOp PowerOp': tags.arithmeticOperator,
  ShiftOp: tags.bitwiseOperator,
  'CompareOp SubtypeOp': tags.compareOperator,
  '"&&" "||" "!"': tags.logicOperator,
  '"=" UpdateOp': tags.definitionOperator,
  'ArrowOp PipeOp UnaryOp "=>" "->" "?" ":" "::" "..." ".." "~" "&" "$" "\'" "<|"': tags.operator,
  '"."': tags.derefOperator,
  '"," ";" ";;"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
