unit Counters;
{$mode objfpc}
interface
type
  TCounter = class(TObject)
  private
    FCount: Integer;
  public
    procedure Add(N: Integer = 1);
    property Count: Integer read FCount;
  end;
implementation
procedure TCounter.Add(N: Integer);
begin
  FCount := FCount + N
end;
initialization
  WriteLn('start')
finalization
  WriteLn('stop')
end.
