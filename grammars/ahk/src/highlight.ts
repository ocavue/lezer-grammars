import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const ahkHighlighting: NodePropSource = styleTags({
  'Key Trigger ExecuteTrigger Label': tags.labelName,
  'DirectiveName DirectiveValue': tags.meta,
  'Definition CallName CommandName FunctionName': tags.function(tags.variableName),
  'Target LegacyName VariableName Dereference': tags.variableName,
  'MethodName PropertyName': tags.propertyName,
  'ClassKeyword ClauseKeyword StaticModifier ControlKeyword Keyword': tags.keyword,
  Boolean: tags.bool,
  Number: tags.number,
  'String ContinuationSection Text Replacement': tags.string,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  ':= = Operator Percent': tags.operator,
  ', .': tags.punctuation,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
