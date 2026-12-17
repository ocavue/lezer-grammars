CLASS lcl_log DEFINITION.
  PUBLIC SECTION.
    METHODS show IMPORTING text TYPE string.
ENDCLASS.
CLASS lcl_log IMPLEMENTATION.
  METHOD show.
    cl_demo_output=>write( text ).
  ENDMETHOD.
ENDCLASS.
