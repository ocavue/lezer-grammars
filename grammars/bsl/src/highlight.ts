import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const bslHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Directive: tags.processingInstruction,
  AnnotationName: tags.annotation,
  'Procedure EndProcedure Function EndFunction Async Export Val Var': tags.definitionKeyword,
  'If Then ElsIf Else EndIf For Each In To Do EndDo While Try Except EndTry Return Raise Goto Break Continue Await':
    tags.controlKeyword,
  'AddHandler RemoveHandler New': tags.keyword,
  'And Or Not': tags.logicOperator,
  Definition: tags.definition(tags.variableName),
  VariableName: tags.variableName,
  Property: tags.propertyName,
  TypeName: tags.typeName,
  LabelName: tags.labelName,
  String: tags.string,
  Date: tags.literal,
  Number: tags.number,
  Boolean: tags.bool,
  'Null Undefined': tags.null,
  'AddOp MulOp': tags.arithmeticOperator,
  'CompareOp "="': tags.compareOperator,
  '"?" "~"': tags.operator,
  '"&"': tags.annotation,
  '"."': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
})
