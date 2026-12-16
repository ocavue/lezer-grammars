set VAR=value
set "QUOTED=value with spaces"
set "EMPTY="
set PATH=%PATH%;C:\tools
set /a x=1+2*(3)
set /a "y=x << 2"
set /a count+=1
set /p name=Enter your name: 
set /p "answer=Continue? [y/n] "
set
set PATH
set x=a & set y=b
set X=%A% b c
set X=a%B%c d
set /a "x+=1"
set /a y*=2
<nul set /p =abc
set msg=done %%
set X=%A% 2>nul
set X=%A% 1>&2
set X=a 2>nul
