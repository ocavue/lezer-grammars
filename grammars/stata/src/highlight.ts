import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const stataHighlighting: NodePropSource = styleTags({
  'Comment StarComment Continuation': tags.lineComment,
  BlockComment: tags.blockComment,
  'Delimit Reset': tags.meta,
  'CommandName Keyword Prefix': tags.keyword,
  VariableName: tags.variableName,
  'Quote StringContent Dollar EscapedMacro': tags.string,
  Escape: tags.escape,
  'LocalMacro GlobalMacro MacroContent': tags.special(tags.variableName),
  'Number Missing': tags.number,
  Operator: tags.operator,
  FunctionName: tags.function(tags.variableName),
  'Other Dot': tags.punctuation,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  ', ; :': tags.separator,
})
