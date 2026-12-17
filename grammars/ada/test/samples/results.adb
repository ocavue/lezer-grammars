procedure Results is
   function Next (Value : Integer) return Integer is
   begin
      return Result : Integer := Value do
         Result := Result + 1;
      end return;
   end Next;

   function Zero return Integer is
   begin
      return Result : constant Integer := 0;
   end Zero;

   X : Integer := Zero;
begin
   X := (if X >= 0 then Next (X) else raise Program_Error);
   X := (if X < 10 then X else raise Constraint_Error with "too large");
   X := 2;
end Results;
