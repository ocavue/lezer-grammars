%%
r:X {return yy.return / 2;}; next:Y {return /a/;};
test:X {if (x) /[}]/.test(x);}; end:Y;
check:Z {
  if (ok(x)) /* condition */ /b/.test(x);
  return yy.if(x) / 2;
};
