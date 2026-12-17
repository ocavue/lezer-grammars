program Inventory;
type
  Color = (Red, Green, Blue);
  Palette = set of Color;
  PItem = ^Item;
  Item = packed record
    Name: String[20];
    Next: PItem;
    Shades: Palette
  end;
var
  Head: Item;
  Ptr: PItem;
begin
  Ptr := @Head;
  with Ptr^ do begin
    Next := nil;
    Shades := [Red..Green] + [Blue]
  end;
  if Blue in Head.Shades then WriteLn('blue')
end.
