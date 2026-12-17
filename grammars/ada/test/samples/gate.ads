package Gate is
   protected type Lock is
      entry Take;
      procedure Release;
   private
      Free : Boolean := True;
   end Lock;
   task Worker;
end Gate;
