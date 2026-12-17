program Steps;
var I, N: Integer;
begin
  N := 0;
  for I := 10 downto 1 do
    case I mod 5 of
      0, 1: Inc(N);
      2..3: N := N + I * 2
    else
      Dec(N)
    end;
  while N > 9 do N := N div 2;
  repeat Dec(N) until (N <= 1) or not Odd(N);
  if N <> 0 then if N > 0 then WriteLn(N) else WriteLn(-N)
end.
