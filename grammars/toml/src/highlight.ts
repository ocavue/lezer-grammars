import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const tomlHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'BareKey QuotedKey': tags.propertyName,
  'TableHeader/Key/BareKey TableHeader/Key/QuotedKey': tags.heading,
  String: tags.string,
  Escape: tags.escape,
  Integer: tags.integer,
  Float: tags.float,
  Boolean: tags.bool,
  'OffsetDateTime LocalDateTime LocalDate LocalTime': tags.literal,
  '=': tags.definitionOperator,
  '.': tags.derefOperator,
  ',': tags.separator,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
