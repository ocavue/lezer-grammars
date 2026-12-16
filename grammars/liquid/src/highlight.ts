// Copied from https://code.haverbeke.berlin/codemirror/lang-liquid/src/commit/2afa0e21101505fdf5f433c14c5f757f90115179/src/liquid.ts#L21-L46

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const liquidHighlighting: NodePropSource = styleTags({
  'cycle comment endcomment raw endraw echo increment decrement liquid in with as': tags.keyword,
  'empty forloop tablerowloop': tags.atom,
  'if elsif else endif unless endunless case endcase for endfor tablerow endtablerow break continue':
    tags.controlKeyword,
  'assign capture endcapture': tags.definitionKeyword,
  contains: tags.operatorKeyword,
  'render include': tags.moduleKeyword,
  VariableName: tags.variableName,
  TagName: tags.keyword,
  FilterName: tags.function(tags.variableName),
  PropertyName: tags.propertyName,
  ParameterName: tags.attributeName,
  CompareOp: tags.compareOperator,
  AssignOp: tags.definitionOperator,
  LogicOp: tags.logicOperator,
  NumberLiteral: tags.number,
  StringLiteral: tags.string,
  BooleanLiteral: tags.bool,
  InlineComment: tags.lineComment,
  CommentText: tags.blockComment,
  '"{%" "%}" "{{" "}}"': tags.brace,
  '"[" "]"': tags.bracket,
  '"(" ")"': tags.paren,
  '"."': tags.derefOperator,
  '"," ".." ":" "|"': tags.punctuation,
})
