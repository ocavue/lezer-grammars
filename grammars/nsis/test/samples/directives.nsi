!macro Show value
  DetailPrint "${value}"
!macroend
!ifdef SCORE
  !insertmacro Show ${SCORE}
!endif
