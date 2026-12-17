package Types is
   type Kind is (Leaf, Pair);
   type Node;
   type Link is access Node;
   type Node (K : Kind := Leaf) is record
      case K is
         when Leaf => Value : Integer;
         when Pair => Left, Right : Link := null;
      end case;
   end record;
   subtype Byte is Integer range 0 .. 255;
end Types;
