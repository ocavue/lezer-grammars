C Sum the odd numbers
      PROGRAM ODDS
      INTEGER I, N
      N = 0
      DO 20 I = 1, 9, 2
      N = N
     +    + I
   20 CONTINUE
* Print the result
      WRITE (*, 30) N
   30 FORMAT ('TOTAL ', I4)
      END
