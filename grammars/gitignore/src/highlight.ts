import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gitignoreHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  Negation: tags.logicOperator,
  'Wildcard Globstar': tags.special(tags.string),
  CharacterClass: tags.regexp,
  Escape: tags.escape,
  Slash: tags.separator,
})
