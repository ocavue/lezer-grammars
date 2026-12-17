generic
   type Element is private;
   with function Equal (A, B : Element) return Boolean is <>;
package Generic_Stack is
   procedure Push (Item : in Element);
   function Empty return Boolean;
end Generic_Stack;
