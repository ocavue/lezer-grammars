import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const codeownersHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Text Slash Escape': tags.string,
  'Wildcard Globstar CharacterClass': tags.url,
  'User Email': tags.variableName,
  'Team Role': tags.special(tags.variableName),
  'Optional SectionName "[" "]"': tags.heading,
  ApprovalCount: tags.number,
})
