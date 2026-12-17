import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const racketHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'BlockComment UnclosedComment DatumComment!': tags.blockComment,
  Symbol: tags.variableName,
  Operator: tags.function(tags.variableName),
  SpecialForm: tags.keyword,
  Keyword: tags.atom,
  Number: tags.number,
  Boolean: tags.bool,
  Character: tags.character,
  'String ByteString HereString UnclosedHereString bytes "\\""': tags.string,
  'RegExp!': tags.regexp,
  Escape: tags.escape,
  'Language CasePrefix HashPrefix PrefabPrefix VectorPrefix "#reader"': tags.meta,
  'Label Reference': tags.labelName,
  Dot: tags.punctuation,
  '"\'" "`" "," ",@" "#\'" "#`" "#," "#,@" "#&"': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
