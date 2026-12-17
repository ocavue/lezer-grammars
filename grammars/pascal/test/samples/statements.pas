program Statements;
{$mode objfpc}
type
  T = class(TObject)
    destructor Destroy; override;
  end;

destructor T.Destroy;
begin
  inherited
end;

procedure Load; external;
procedure Show; forward;
procedure Show;
var
  Forward: Integer;
var
  External: Integer;
begin
  Forward := 1;
  External := 1;
  while False do ;
  WriteLn(1);
  if True then else WriteLn;
  if True then
    if False then else WriteLn(Forward)
  else WriteLn(External);
  WriteLn(1.e2, 1.E-2)
end;

begin
  Show
end.
