import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const orgHighlighting: NodePropSource = styleTags({
  'Stars Headline/Text': tags.heading,
  'TodoKeyword PlanningKey PlanningLabel ClockKey Key': tags.keyword,
  'Priority Tags DrawerMarker Target FootnoteLabel': tags.labelName,
  PropertyName: tags.propertyName,
  'Bullet Pipe TableRule HorizontalRule LineBreak': tags.punctuation,
  'Checkbox Counter StatisticsCookie Timestamp Entity': tags.atom,
  'Comment CommentBody': tags.comment,
  'SrcBegin ExampleBegin CommentBegin ExportBegin BlockMarker BlockEnd': tags.meta,
  'FixedWidth SrcBody ExampleBody ExportBody Code Verbatim InlineSrcBlock ExportSnippet Keyword/Text NodeProperty/Text':
    tags.string,
  'Link FootnoteReference Citation': tags.link,
  Macro: tags.macroName,
  Bold: tags.strong,
  'Italic Underline': tags.emphasis,
  StrikeThrough: tags.deleted,
})
