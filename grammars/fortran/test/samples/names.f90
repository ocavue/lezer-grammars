integer :: do, end, c
do = 1; end = 3
c = do + end
call show(c)
contains
subroutine show(n)
integer :: n
select case (n)
case (4)
  print *, n
case default
  stop
end select
end subroutine
end
