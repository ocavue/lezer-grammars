// Copied from https://github.com/codemirror/lang-wast/blob/6.0.2/src/wast.ts#L16-L25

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
