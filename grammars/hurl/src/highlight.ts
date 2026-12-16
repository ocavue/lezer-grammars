import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const hurlHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Method HttpVersion Query Filter Not PredicateName': tags.keyword,
  'SectionName AssertSection CaptureSection': tags.heading,
  Property: tags.propertyName,
  'Text String Literal MultilineString XML Bytes': tags.string,
  Escape: tags.escape,
  VariableName: tags.variableName,
  'StatusCode Number': tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  Operator: tags.compareOperator,
  RegExp: tags.regexp,
  'OpenTemplate CloseTemplate': tags.special(tags.variableName),
  '"{" "}"': tags.brace,
  '"[" "]"': tags.squareBracket,
  '":" ","': tags.separator,
})
