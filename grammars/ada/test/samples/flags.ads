package Flags is
   type Flag is (Off, On);
   for Flag use (Off => 0, On => 1);
   type Bits is array (1 .. 4) of Flag with Pack;
   Default : constant Bits := [others => Off];
   function Active (B : Bits) return Boolean is
     (for some F of B => F = On);
end Flags;
