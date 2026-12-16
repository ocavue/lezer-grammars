function(f, x=0)
  assert x >= 0;
  if x == 0 then error 'empty' else f(x, next=x-1) tailstrict
