import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gitRebaseHighlighting: NodePropSource = styleTags({
  Command: tags.keyword,
  Option: tags.modifier,
  Commit: tags.atom,
  'Label Ref': tags.variableName,
  NewRoot: tags.special(tags.variableName),
  'ShellCommand Subject': tags.string,
  Comment: tags.lineComment,
})
