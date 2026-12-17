options validvarname=any;
data dates;
  'Start day'n='12dec2025'd;
  stamp="12dec2025:10:30:00"dt;
  label='they''re here';
  array costs[2] a b;
  if a ne .A and b > .5 then costs[1]=sum(a,b)*1.2e-3;
run;
