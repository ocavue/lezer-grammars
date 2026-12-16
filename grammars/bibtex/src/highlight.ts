import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const bibtexHighlighting: NodePropSource = styleTags({
  'Comment LineComment CommentBody/...': tags.comment,
  EntryType: tags.keyword,
  Key: tags.labelName,
  FieldName: tags.propertyName,
  VariableName: tags.variableName,
  Number: tags.number,
  'BracedString/... QuotedString/...': tags.string,
  Command: tags.macroName,
  Math: tags.special(tags.string),
  '=': tags.definitionOperator,
  '#': tags.operator,
  '","': tags.separator,
  '"{" "}"': tags.brace,
  '"(" ")"': tags.paren,
})
