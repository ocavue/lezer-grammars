// Copied from https://code.haverbeke.berlin/codemirror/lang-sql/src/commit/62abf00f18da6146b8de63f654a48b0faabd9f7a/src/sql.ts#L19-L39

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const sqlHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Type: tags.typeName,
  Builtin: tags.standard(tags.name),
  Bits: tags.number,
  Bytes: tags.string,
  Bool: tags.bool,
  Null: tags.null,
  Number: tags.number,
  String: tags.string,
  Identifier: tags.name,
  QuotedIdentifier: tags.special(tags.string),
  SpecialVar: tags.special(tags.name),
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  Operator: tags.operator,
  'Semi Punctuation': tags.punctuation,
  '( )': tags.paren,
  '{ }': tags.brace,
  '[ ]': tags.squareBracket,
})
