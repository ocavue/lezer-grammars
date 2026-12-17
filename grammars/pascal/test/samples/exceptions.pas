program Parse;
{$mode objfpc}
uses SysUtils;
begin
  try
    try
      WriteLn(StrToInt(ParamStr(1)))
    except
      on E: EConvertError do WriteLn(E.Message)
    end
  finally
    Flush(Output)
  end
end.
