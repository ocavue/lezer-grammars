import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const highlighting: NodePropSource = styleTags({
  'EchoOpen EchoClose RawOpen RawClose': tags.meta,
  'BlockStart BlockEnd DirectiveName VerbatimStart VerbatimEnd PhpStart PhpEnd': tags.keyword,
  'OpenParen CloseParen': tags.paren,
  Escape: tags.escape,
  Comment: tags.comment,
})
