integer :: i, x(4)
x = [(i**2, i=1,4)]
where (x > 3) x = &
  & x - 1 ! adjust
print *, x(1:4:2)
end
