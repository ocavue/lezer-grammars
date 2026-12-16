import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const logHighlighting: NodePropSource = styleTags({
  Timestamp: tags.comment,
  Level: tags.keyword,
  Warning: tags.strong,
  ErrorLevel: tags.invalid,
  Exception: tags.typeName,
  StackFrame: tags.meta,
  Property: tags.propertyName,
  Address: tags.literal,
  URL: tags.link,
  String: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Null: tags.null,
})
