import type { NodePropSource } from '@lezer/common'
import { styleTags, tags as t } from '@lezer/highlight'

export const highlighting: NodePropSource = styleTags({
  'def event struct flag enum interface': t.definitionKeyword,
  'if elif else for return log assert raise break continue pass extcall staticcall':
    t.controlKeyword,
  'import from as uses initializes implements exports': t.moduleKeyword,
  'not and or in': t.operatorKeyword,
  Comment: t.lineComment,
  String: t.string,
  Boolean: t.bool,
  Number: t.number,
  TypeName: t.typeName,
  Definition: t.definition(t.variableName),
  'FunctionDef/Definition': t.function(t.definition(t.variableName)),
  VariableName: t.variableName,
  'Call/VariableName': t.function(t.variableName),
  Property: t.propertyName,
  'Call/Attribute/Property': t.function(t.propertyName),
  'Decorator/VariableName "@"': t.annotation,
  'AssignOp BindOp UpdateOp': t.definitionOperator,
  'AddOp MulOp PowerOp': t.arithmeticOperator,
  'ShiftOp BitNot "&" "|" "^"': t.bitwiseOperator,
  CompareOp: t.compareOperator,
  'Arrow Ellipsis': t.punctuation,
  '"." "," ":"': t.separator,
  '"(" ")"': t.paren,
  '"[" "]"': t.squareBracket,
  '"{" "}"': t.brace,
})
