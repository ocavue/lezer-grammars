%%
bad : VALUE %prec ;
good : NUMBER ;
missing : = ;
next : WORD ;
r:X {return 1;
after:Y;
last:Z;
other:X {return 1;
second:Y {return 2;};
third:Z {return 3;};
%%
const settings = { debug: true };
