import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const razorHighlighting: NodePropSource = styleTags({
  '"@" "@:" TextTag': tags.meta,
  Comment: tags.blockComment,
  Escape: tags.escape,
  DirectiveName: tags.keyword,
  SectionName: tags.labelName,
  DirectiveText: tags.string,
  String: tags.string,
  Boolean: tags.bool,
  AttributeName: tags.attributeName,
  Is: tags.definitionOperator,
  Quote: tags.string,
  '( )': tags.paren,
  ';': tags.separator,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
