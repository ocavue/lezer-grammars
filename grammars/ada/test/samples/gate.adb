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
      delay 0.01;
   end Worker;
end Gate;
