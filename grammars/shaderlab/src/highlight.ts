import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const shaderlabHighlighting: NodePropSource = styleTags({
  'ShaderKeyword PropertiesKeyword SubShaderKeyword CategoryKeyword PassKeyword GrabPassKeyword UsePassKeyword TagsKeyword RequirementsKeyword FallbackKeyword DependencyKeyword EditorKeyword PipelineEditorKeyword StencilKeyword CommandName BlockName BindKeyword CombineKeyword':
    tags.keyword,
  'HLSLStart HLSLEnd CGStart CGEnd GLSLStart GLSLEnd': tags.meta,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  PropertyName: tags.propertyName,
  AttributeName: tags.attributeName,
  TypeName: tags.typeName,
  'Identifier Argument Channel': tags.constant(tags.variableName),
  Number: tags.number,
  String: tags.string,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"," ":" "."': tags.separator,
  '"=" "*" "+" "-"': tags.operator,
})
