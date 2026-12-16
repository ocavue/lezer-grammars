import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const cmakeHighlighting: NodePropSource = styleTags({
  'if elseif else endif foreach endforeach while endwhile break continue return':
    tags.controlKeyword,
  'function endfunction macro endmacro block endblock': tags.definitionKeyword,
  CommandName: tags.function(tags.variableName),
  'ArgumentKeyword GeneratorName': tags.keyword,
  Boolean: tags.bool,
  VariableName: tags.variableName,
  '"${" "$ENV{" "$CACHE{" "}"': tags.special(tags.variableName),
  '"$<" ">"': tags.meta,
  '"\\""': tags.string,
  'String StringContent': tags.string,
  BracketArgument: tags.string,
  Escape: tags.escape,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  '"(" ")"': tags.paren,
})
