PROCEDURE Literals IS
   Mask : constant := 16#FF_F0#;
   Gain : constant := 2#1.01#E+3;
   Rate : constant := 1_000.25E-2;
   Tick : Character := ''';
   Text : String := "Say ""hi"" -- twice";
   Mark : Character := Character'('!');
BEGIN
   null;
END Literals;
