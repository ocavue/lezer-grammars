import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const httpHighlighting: NodePropSource = styleTags({
  Method: tags.keyword,
  RequestTarget: tags.url,
  HttpVersion: tags.meta,
  StatusCode: tags.number,
  ReasonPhrase: tags.string,
  HeaderName: tags.propertyName,
  HeaderValue: tags.string,
  'Comment Separator': tags.lineComment,
  VariableName: tags.definition(tags.variableName),
  VariableValue: tags.string,
  '"@"': tags.meta,
  '"="': tags.definitionOperator,
  '":"': tags.punctuation,
})
