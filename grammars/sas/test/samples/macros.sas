%macro report(ds,limit=5);
  %local label;
  %let label=%upcase(&ds.);
  %if &limit gt 0 %then %do;
    proc print data=&ds(obs=&limit);
      title "Top &limit in &label.";
    run;
  %end;
%mend report;
%report(sashelp.class)
