import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const ballerinaHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  DocComment: tags.docComment,
  VariableName: tags.variableName,
  'VariableDeclaration/VariableName': tags.definition(tags.variableName),
  'RemoteMethod/VariableName FunctionDefinition/VariableName ResourceFunction/VariableName':
    tags.function(tags.definition(tags.variableName)),
  'TypeName BuiltinType/...': tags.typeName,
  'ObjectField/key': tags.keyword,
  'Keyword/... else foreach while lock transaction retry fork ActionKeyword/... QueryKeyword/... Modifier/... remote let if do natural select collect match from import function resource service on returns type class enum worker return record':
    tags.keyword,
  'Boolean/...': tags.bool,
  Number: tags.number,
  'String PromptText Backtick TemplateText': tags.string,
  Escape: tags.escape,
  InterpolationStart: tags.special(tags.brace),
  'Operator Arrow Slash UnionOp =': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ } "{|" "|}"': tags.brace,
  ', . : ; @': tags.punctuation,
})
