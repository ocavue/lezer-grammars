import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const tclHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'CommandName/Text': tags.function(tags.variableName),
  'Word/Text Variable/Text String BracedWord String/Text': tags.string,
  'Scalar ArrayName Variable': tags.variableName,
  'LineContinuation Escape': tags.escape,
  Expansion: tags.operator,
  'OpenBracket CloseBracket': tags.squareBracket,
  Semicolon: tags.separator,
})
