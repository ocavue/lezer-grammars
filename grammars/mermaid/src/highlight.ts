import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const mermaidHighlighting: NodePropSource = styleTags({
  'Keyword Position Direction Status Key PrimaryKey': tags.keyword,
  Comment: tags.lineComment,
  'Identifier EdgeId': tags.variableName,
  'TypeName/Identifier QuotedName AttributeType Entity/Identifier': tags.typeName,
  'String Square Round Diamond Asymmetric EdgeLabel EdgeText StateNote/Content Text TaskName':
    tags.string,
  'Value Dependency': tags.literal,
  'Date Duration': tags.number,
  'PropertyName MemberText Attribute/Identifier StyleClass/Identifier': tags.propertyName,
  'Arrow LinkStart MessageArrow Activation Relation Cardinality! Visibility Divider "&" ":::"':
    tags.operator,
  'Annotation Boundary FrontMatter!': tags.meta,
  '"." ":" "," ";"': tags.separator,
  '"@{" "{" "}"': tags.brace,
})
