import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const emacsLispHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  AutoloadCookie: tags.meta,
  Symbol: tags.variableName,
  Operator: tags.function(tags.variableName),
  DefName: tags.definition(tags.variableName),
  'SpecialKeyword DefKeyword': tags.keyword,
  Keyword: tags.atom,
  Number: tags.number,
  T: tags.bool,
  Nil: tags.null,
  Character: tags.character,
  'String "\\""': tags.string,
  'DocString DocString/"\\""': tags.docString,
  'BoolVector BoolVectorStart BoolVector/"\\""': tags.special(tags.string),
  Escape: tags.escape,
  'LabelStart LabelReference': tags.labelName,
  Dot: tags.punctuation,
  '"\'" "`" "," ",@" "#\'"': tags.operator,
  '"(" ")" "#s(" "#("': tags.paren,
  '"[" "]" "#[" "#^[" "#^^["': tags.squareBracket,
})
