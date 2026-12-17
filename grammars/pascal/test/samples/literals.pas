PrOgRaM Codes;
(*$mode objfpc*)
{ outer (* inner *) }
const
  &begin = $2A + &17 + %101;
  MessageText = 'It''s'#32'ready'#$21;
  Ratio = 1.25e-3;
BeGiN
  // Keep the numeric bases visible
  WriteLn(&begin, MessageText, Ratio)
EnD.
