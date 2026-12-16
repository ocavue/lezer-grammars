import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const nginxHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  DirectiveName: tags.keyword,
  if: tags.controlKeyword,
  Variable: tags.variableName,
  String: tags.string,
  Escape: tags.escape,
  Regex: tags.regexp,
  Number: tags.number,
  Boolean: tags.bool,
  Operator: tags.operator,
  ';': tags.separator,
  '{ }': tags.brace,
  '( )': tags.paren,
})
