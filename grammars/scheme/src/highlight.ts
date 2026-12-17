import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const schemeHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'BlockComment! DatumComment!': tags.blockComment,
  Symbol: tags.variableName,
  Operator: tags.function(tags.variableName),
  SpecialForm: tags.keyword,
  Number: tags.number,
  Boolean: tags.bool,
  Character: tags.character,
  'String "\\""': tags.string,
  Escape: tags.escape,
  Directive: tags.meta,
  'Label Reference': tags.labelName,
  Dot: tags.punctuation,
  '"\'" "`" "," ",@"': tags.operator,
  '"(" ")" "#(" "#u8(" "#U8("': tags.paren,
})
