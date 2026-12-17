import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const pugHighlighting: NodePropSource = styleTags({
  TagName: tags.tagName,
  Class: tags.className,
  Id: tags.labelName,
  'Control Otherwise If Else Each In While When CaseKeyword Default MixinKeyword IncludeKeyword BlockKeyword Yield AttributesKeyword':
    tags.keyword,
  'DoctypeKeyword TypeName FilterName': tags.meta,
  'MixinName BlockName': tags.function(tags.variableName),
  AttributeName: tags.attributeName,
  'Assign Plus Buffer Dash': tags.operator,
  '"," Bar Angle Dot Slash Colon': tags.punctuation,
  'Open Close TagOpen TagClose': tags.special(tags.brace),
  'ArgOpen "(" ")"': tags.paren,
  'Text Path RawBody': tags.string,
  'CommentLine CommentBody': tags.comment,
  'ArgumentText Binding': tags.variableName,
})
