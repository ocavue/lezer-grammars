program Bits;
procedure Show(X: Integer);
  function Mask(N: Integer): Integer;
  begin
    Mask := (1 shl N) - 1
  end;
begin
  WriteLn((X shr 2) and Mask(4))
end;
begin
  Show(255)
end.
