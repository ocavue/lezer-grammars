∇ r←F n
;⎕IO;i
 r←n
∇

∇ r←Column data;col
  ⍝ Use zero-based indexing.

  ;⎕IO;rows ⍝ dimensions
  ;i
  ⍝ Accumulate the column.

  ;total
  ⎕IO←0 ⋄ col←1
  rows←≢data
  total←0
  :For i :In ⍳rows
      total+←data[i;col]
  :EndFor
  r←total
∇
