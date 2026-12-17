import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const cobolHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Constant: tags.constant(tags.variableName),
  Identifier: tags.variableName,
  'Paragraph/Identifier NumericLabel Section/Identifier': tags.labelName,
  'Number LevelNumber': tags.number,
  String: tags.string,
  Picture: tags.typeName,
  'Delimiter Operator': tags.operator,
  Period: tags.separator,
  'OpenParen CloseParen': tags.paren,
  Comment: tags.lineComment,
  'SequenceNumber IdentificationArea DebugIndicator Directive': tags.meta,
  Continuation: tags.escape,
})
