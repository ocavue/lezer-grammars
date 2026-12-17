import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const fortranHighlighting: NodePropSource = styleTags({
  'UnitKeyword IOKeyword Keyword Modifier CallKeyword': tags.keyword,
  ControlKeyword: tags.controlKeyword,
  Definition: tags.definition(tags.variableName),
  VariableName: tags.variableName,
  Property: tags.propertyName,
  TypeName: tags.typeName,
  Label: tags.labelName,
  Comment: tags.lineComment,
  Directive: tags.meta,
  LineContinuation: tags.escape,
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Operator: tags.arithmeticOperator,
  AssignOp: tags.definitionOperator,
  CompareOp: tags.compareOperator,
  LogicOp: tags.logicOperator,
  DefinedOp: tags.operator,
  'Selector DoubleColon': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"," ";" ":"': tags.separator,
})
