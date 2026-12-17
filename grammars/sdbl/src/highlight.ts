import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const sdblHighlighting: NodePropSource = styleTags({
  'Select Allowed Distinct Top As Into From Where Group By Having Order Autoorder Asc Desc TotalsKeyword Overall Only Hierarchy Periods Index Drop Union All For Update Of Join Inner Left Right Full Outer On And Or Not Like Escape Between Refs Is In InHierarchy Cast Case When Then Else End Append To Unique Grouping Sets':
    tags.keyword,
  Comment: tags.lineComment,
  String: tags.string,
  Date: tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  'Null Undefined': tags.null,
  Name: tags.variableName,
  'Alias/Name': tags.definition(tags.variableName),
  Property: tags.propertyName,
  Parameter: tags.special(tags.variableName),
  FunctionName: tags.function(tags.variableName),
  'AddOp "*" "/"': tags.arithmeticOperator,
  CompareOp: tags.compareOperator,
  '( )': tags.paren,
  '.': tags.derefOperator,
  ', ;': tags.separator,
})
