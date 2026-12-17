package body Gate is
   protected body Lock is
      entry Take when Free is
      begin
         Free := False;
      end Take;
      procedure Release is
      begin
         Free := True;
      end Release;
   end Lock;

   task body Worker is
   begin
      select
         when True => accept Stop;
      or
         delay 0.01;
      end select;
   end Worker;
end Gate;
