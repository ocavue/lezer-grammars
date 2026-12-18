import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const systemVerilogHighlighting: NodePropSource = styleTags({
  'module macromodule endmodule interface endinterface program endprogram package endpackage class endclass checker endchecker config endconfig primitive endprimitive covergroup endgroup property endproperty sequence endsequence function endfunction task endtask clocking endclocking generate endgenerate specify endspecify table endtable':
    tags.definitionKeyword,
  'begin end fork join join_any join_none case casex casez randcase endcase randsequence ControlKeyword':
    tags.controlKeyword,
  Keyword: tags.keyword,
  PrimitiveType: tags.standard(tags.typeName),
  Null: tags.null,
  Self: tags.self,
  VariableName: tags.variableName,
  'CallExpression/VariableName': tags.function(tags.variableName),
  SystemName: tags.special(tags.variableName),
  PropertyName: tags.propertyName,
  Definition: tags.definition(tags.variableName),
  LabelName: tags.labelName,
  'MacroRef MacroName': tags.macroName,
  'define Directive': tags.processingInstruction,
  MacroString: tags.string,
  'MacroQuote MacroPaste': tags.special(tags.string),
  Attribute: tags.annotation,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  Number: tags.number,
  String: tags.string,
  Operator: tags.operator,
  '"#" "@" "\'" "$"': tags.operator,
  '"," ";" ":" "::" "."': tags.punctuation,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
