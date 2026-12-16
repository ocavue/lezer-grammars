import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const hamlHighlighting: NodePropSource = styleTags({
  TagName: tags.tagName,
  ClassName: tags.className,
  Id: tags.labelName,
  AttributeName: tags.attributeName,
  'DoubleQuote SingleQuote StringContent': tags.string,
  'VariableName Ruby Expression RubyAttributes ObjectReference': tags.variableName,
  'Trim SelfClose Output Interpolated Dash "="': tags.operator,
  'FilterName Doctype': tags.meta,
  'Comment CommentStart CommentText': tags.comment,
  Escape: tags.escape,
  'InterpolationStart InterpolationEnd': tags.special(tags.brace),
  '"(" ")"': tags.paren,
  Text: tags.string,
})
