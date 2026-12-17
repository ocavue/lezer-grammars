CLASS lcl_names IMPLEMENTATION.
METHOD m.
  DATA: begin TYPE i, end TYPE i, if TYPE i.
  if " counter
* Keep the assignment together
    = 1.
  WRITE if.
  begin = end.
  if( ).
  WRITE 1.
  if->m( ). WRITE 2.
  if=>m( ). WRITE 3.
  IF ( if = 1 ).
    <r>-x = 1.
    <r> = 2.
  ENDIF.
ENDMETHOD.
ENDCLASS.
