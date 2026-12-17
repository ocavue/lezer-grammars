%let target=120;

data work.orders;
  length store $12;
  input store $ units price;
  revenue = units * price;
  format revenue dollar8.2;
  datalines;
West 7 14.50
North 5 28.00
West 9 12.00
North 6 22.50
;
run;

proc means data=work.orders nway noprint;
  class store;
  var revenue;
  output out=work.totals sum=total;
run;

proc print data=work.totals noobs;
  where total >= &target;
  var store total;
  title "Stores reaching &target";
run;
