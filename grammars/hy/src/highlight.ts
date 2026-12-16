import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const hyHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Discard!': tags.comment,
  Symbol: tags.variableName,
  Keyword: tags.atom,
  Number: tags.number,
  Boolean: tags.bool,
  None: tags.null,
  Operator: tags.function(tags.variableName),
  DefName: tags.definition(tags.variableName),
  'DefKeyword SpecialKeyword': tags.keyword,
  'String BracketString': tags.string,
  ReaderMacro: tags.typeName,
  '"(" ")" "#("': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}" "#{"': tags.brace,
  '"\'" "`" "~" "~@" "#*" "#**" "#^"': tags.operator,
})
