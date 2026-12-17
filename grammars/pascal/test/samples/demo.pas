program Rainfall;
{$mode objfpc}

const
  Days = 5;
  Readings: array[0..Days - 1] of Integer = (4, 0, 12, 8, 1);

function Average(const Values: array of Integer): Double;
var
  Total, Value: Integer;
begin
  Total := 0;
  for Value in Values do
    Inc(Total, Value);
  Result := Total / Length(Values)
end;

var
  Day: Integer;
  Mean: Double;
begin
  Mean := Average(Readings);
  WriteLn('Daily mean: ', Mean:0:2);
  for Day := 0 to Days - 1 do
    if Readings[Day] > Mean then
      WriteLn('Wet day ', Day + 1)
end.
