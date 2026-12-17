c Scale an array
      SUBROUTINE SCALE(A,N)
      INTEGER N,I
      DOUBLE PRECISION A(N)
      DO 10 I=1,N
      A(I)=2.D0*
     1 A(I)
   10 CONTINUE
      RETURN
      END
