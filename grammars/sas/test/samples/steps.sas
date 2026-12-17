DaTa one; x=3;
data two; set one; data=x**2;
proc sort data=two; by descending x;
PROC SQL;
  select x, count(*) as n from two group by x;
quit;
data _null_; put 'done'; run cancel;
