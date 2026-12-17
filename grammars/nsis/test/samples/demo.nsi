; Running total
Name "Score board"
Var total
!define BONUS 5

Function AddBonus
  IntOp $total $total + ${BONUS}
FunctionEnd

SectionGroup "Scores"
  Section "First round"
    StrCpy $total 12
    Call AddBonus
    DetailPrint "Round one: $total"
  SectionEnd

  Section /o "Double points"
    IntOp $total $total * 2
    DetailPrint "Final score: $total"
  SectionEnd
SectionGroupEnd
