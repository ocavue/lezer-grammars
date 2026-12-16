import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const dockerfileHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Comment: tags.lineComment,
  'Directive! DirectiveName DirectiveValue': tags.meta,
  LineContinuation: tags.escape,
  FlagName: tags.attributeName,
  'Flag/Value': tags.attributeValue,
  PropertyName: tags.propertyName,
  'ImageName ImageTag ImageDigest Value String': tags.string,
  StageName: tags.labelName,
  Variable: tags.special(tags.variableName),
  'HeredocMarker HeredocEnd': tags.labelName,
  HeredocContent: tags.string,
  '=': tags.definitionOperator,
  ': @': tags.punctuation,
  ',': tags.separator,
  '[ ]': tags.squareBracket,
})
