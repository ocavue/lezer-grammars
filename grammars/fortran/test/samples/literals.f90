implicit none
integer, parameter :: mask = int(z'FF')
logical :: ready = .TrUe.
character(*), parameter :: msg = 'it''s &
  &ready!'
if (ready.and.mask.gt.0) print *, msg // " ""ok"""
end
