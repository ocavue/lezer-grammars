import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const prologHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  Atom: tags.atom,
  Functor: tags.function(tags.variableName),
  Variable: tags.variableName,
  Number: tags.number,
  'QuotedAtom String': tags.string,
  'Operator Cut "|" ":-" "?-" "-->"': tags.operator,
  'End ","': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
