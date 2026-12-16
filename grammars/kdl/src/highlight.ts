import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const kdlHighlighting: NodePropSource = styleTags({
  NodeName: tags.tagName,
  TypeName: tags.typeName,
  PropertyName: tags.propertyName,
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  'CommentedNode! CommentedEntry! CommentedChildren! BlockComment': tags.blockComment,
  LineComment: tags.lineComment,
  LineContinuation: tags.escape,
  '"="': tags.definitionOperator,
  '"(" ")"': tags.paren,
  '"{" "}"': tags.brace,
  '";"': tags.separator,
})
