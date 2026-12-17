with Ada.Text_IO; use Ada.Text_IO;

procedure Demo is
   type Readings is array (Positive range <>) of Integer;
   Samples : constant Readings := (12, -4, 8, 0, 15);

   function Peak (Values : Readings) return Integer is
      Best : Integer := Values (Values'First);
   begin
      for Value of Values loop
         if Value > Best then
            Best := Value;
         end if;
      end loop;
      return Best;
   end Peak;
begin
   -- Report the highest reading.
   Put_Line ("Peak:" & Integer'Image (Peak (Samples)));
exception
   when Constraint_Error =>
      Put_Line ("No readings");
end Demo;
