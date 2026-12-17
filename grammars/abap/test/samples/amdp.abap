CLASS lcl_store IMPLEMENTATION.
  METHOD load BY DATABASE PROCEDURE FOR HDB LANGUAGE SQLSCRIPT. " load rows
    CALL "P"(
      a => :a, b => :b );
    -- ENDMETHOD.
    /* ignore
       ENDMETHOD. */
    val = 'a''ENDMETHOD.';
    ref = "ENDMETHOD.";
  endmethod " end of load
* note
  .
  METHOD ok.
    RETURN.
  ENDMETHOD.
ENDCLASS.
