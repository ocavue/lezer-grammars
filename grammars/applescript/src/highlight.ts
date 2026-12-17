import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const applescriptHighlighting: NodePropSource = styleTags({
  'On To Tell If Then Else Repeat Try ErrorKeyword End Return Exit': tags.controlKeyword,
  'ScriptKeyword Attribute With Using Set Copy PropertyKeyword Scope Keyword': tags.keyword,
  'HandlerName!': tags.function(tags.definition(tags.variableName)),
  'CallExpression/VariableName CallExpression/QuotedIdentifier': tags.function(tags.variableName),
  VariableName: tags.variableName,
  'Property FieldName!': tags.propertyName,
  Builtin: tags.standard(tags.variableName),
  QuotedIdentifier: tags.variableName,
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  'Constant MissingValue': tags.null,
  RawCode: tags.special(tags.string),
  Operator: tags.operator,
  WordOperator: tags.operatorKeyword,
  Possessive: tags.derefOperator,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  LineContinuation: tags.escape,
  '( )': tags.paren,
  '{ }': tags.brace,
  ',': tags.separator,
  ':': tags.punctuation,
})
