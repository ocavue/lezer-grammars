procedure Update (N : in out Integer)
   with Pre => N >= 0
is
begin
   case N is
      when 0 | 1 => N := 2;
      when others => N := @ ** 2;
   end case;
   N := (if N mod 2 = 0 then N / 2 else N + 1);
end Update;
