%let p=%str(%(); proc print; run;
%let q=%str(%'); data a; x='ok'; run;
%let hidden=%nrstr(%mend);
%let close=%str(%));
%let text=%nrstr(a(b;c)%"d);
proc print data=a; run;
%let note=%nrstr(a /* ) */ b);
