// Ported from https://code.haverbeke.berlin/codemirror/lang-jinja/src/commit/e317d9b9da2ab0e04ad8f181348870ca44c18e1c/src/jinja.ts#L22-L47

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const twigHighlighting: NodePropSource = styleTags({
  'TagName verbatim endverbatim apply endapply endwith autoescape endautoescape sandbox endsandbox cache endcache guard endguard embed endembed include from':
    tags.keyword,
  'only ignore missing function filter test import as': tags.modifier,
  'if elseif else endif for endfor': tags.controlKeyword,
  'block endblock set endset macro endmacro': tags.definitionKeyword,
  'Comment/...': tags.blockComment,
  LineComment: tags.lineComment,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  PropertyName: tags.propertyName,
  'FilterName TestName/...': tags.special(tags.variableName),
  ArithOp: tags.arithmeticOperator,
  AssignOp: tags.definitionOperator,
  'not and or xor b-and b-or b-xor LogicOp': tags.logicOperator,
  CompareOp: tags.compareOperator,
  'in is matches starts ends with has some every': tags.operatorKeyword,
  'FilterOp ConcatOp RangeOp "=>" "?" "..."': tags.operator,
  'StringLiteral "\\""': tags.string,
  Escape: tags.escape,
  NumberLiteral: tags.number,
  BooleanLiteral: tags.bool,
  NullLiteral: tags.null,
  '"{%" "%}" "{#" "#}" "{{" "}}" "#{" "{" "}"': tags.brace,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.bracket,
  '"." "?."': tags.derefOperator,
  '":" ","': tags.punctuation,
})
