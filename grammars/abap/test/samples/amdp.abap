CLASS lcl_store IMPLEMENTATION.
  METHOD load BY DATABASE PROCEDURE FOR HDB LANGUAGE SQLSCRIPT.
    CALL "P"(
      a => :a, b => :b );
    -- ENDMETHOD.
    /* ignore
       ENDMETHOD. */
    val = 'a''ENDMETHOD.';
    ref = "ENDMETHOD.";
  endmethod.
  METHOD ok.
    RETURN.
  ENDMETHOD.
ENDCLASS.
