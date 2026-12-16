%%
r:X {return yy.return / 2;}; next:Y {return /a/;};
test:X {if (x) /[}]/.test(x);}; end:Y;
check:Z {
  if (ok(x)) /* condition */ /b/.test(x);
  return yy.if(x) / 2;
};
block:X {if(x){foo();} /[}]/.test(x);}; following:Y;
value:X {return {count: 4} / 2;}; pattern:Y {return /b/;};
labelled:X {
label: foo(); /*
%%
*/
text: foo(); const s='%%value';
template: foo(); const t=`first
%%
last`;
}; final:Y;
%%
const message = `first
%%
last`;
