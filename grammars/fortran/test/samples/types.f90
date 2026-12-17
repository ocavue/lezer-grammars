type :: point
  real :: x, y
end type
type(point) :: p
p = point(.5, 1.e-3)
print *, p%x, p%y
end
