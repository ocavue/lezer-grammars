module measurements
  use iso_fortran_env, only: real64
  implicit none
contains
  pure function rms(values) result(level)
    real(real64), intent(in) :: values(:)
    real(real64) :: level

    level = sqrt(sum(values**2) / size(values))
  end function rms
end module measurements

program monitor
  use measurements
  implicit none
  real(real64) :: samples(4)
  integer :: status

  do
    read (*, *, iostat=status) samples
    if (status /= 0) exit
    print '(a,f8.3)', 'RMS: ', rms(samples)
  end do
end program monitor
