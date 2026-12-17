DO 3 TIMES.
  CASE sy-index.
    WHEN 1. WRITE 'First'.
    WHEN OTHERS. EXIT.
  ENDCASE.
ENDDO.
TRY.
  DATA(row) = rows[ id = 1 ].
CATCH cx_sy_itab_line_not_found INTO DATA(error).
  WRITE error->get_text( ).
ENDTRY.
