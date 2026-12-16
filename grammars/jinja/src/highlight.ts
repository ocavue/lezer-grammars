// Copied from https://code.haverbeke.berlin/codemirror/lang-jinja/src/commit/e317d9b9da2ab0e04ad8f181348870ca44c18e1c/src/jinja.ts#L22-L47

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const jinjaHighlighting: NodePropSource = styleTags({
  'TagName raw endraw filter endfilter as trans pluralize endtrans with endwith autoescape endautoescape':
    tags.keyword,
  'required scoped recursive with without context ignore missing': tags.modifier,
  self: tags.self,
  'loop super': tags.standard(tags.variableName),
  'if elif else endif for endfor call endcall': tags.controlKeyword,
  'block endblock set endset macro endmacro import from include': tags.definitionKeyword,
  'Comment/...': tags.blockComment,
  VariableName: tags.variableName,
  Definition: tags.definition(tags.variableName),
  PropertyName: tags.propertyName,
  FilterName: tags.special(tags.variableName),
  ArithOp: tags.arithmeticOperator,
  AssignOp: tags.definitionOperator,
  'not and or': tags.logicOperator,
  CompareOp: tags.compareOperator,
  'in is': tags.operatorKeyword,
  'FilterOp ConcatOp': tags.operator,
  StringLiteral: tags.string,
  NumberLiteral: tags.number,
  BooleanLiteral: tags.bool,
  '{% %} {# #} {{ }} { }': tags.brace,
  '( )': tags.paren,
  '.': tags.derefOperator,
  ': , .': tags.punctuation,
})
