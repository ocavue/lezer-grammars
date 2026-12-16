// Copied from https://github.com/codemirror/lang-wast/blob/3739cffcc59c4c0a443ef78329a2b281fe71ab7c/src/wast.ts#L16-L25

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const wastHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Type: tags.typeName,
  Number: tags.number,
  String: tags.string,
  Identifier: tags.variableName,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  '( )': tags.paren,
})
