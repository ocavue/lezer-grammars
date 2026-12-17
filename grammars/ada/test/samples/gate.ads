package Gate is
   protected type Lock is
      entry Take;
      procedure Release;
   private
      Free : Boolean := True;
   end Lock;
   task Worker is
      entry Stop;
   end Worker;
end Gate;
