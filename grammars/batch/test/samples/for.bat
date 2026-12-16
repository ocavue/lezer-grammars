for %%i in (*.txt) do echo %%i
for %%i in (a b c) do (
    echo %%i
)
for /f "tokens=1,2 delims=," %%a in ('dir /b') do echo %%a %%b
for /f "usebackq tokens=*" %%l in (`type "file name.txt"`) do echo %%l
for /f "delims=" %%x in (list.txt) do echo %%x
for /l %%n in (1,1,10) do echo %%n
for /d %%d in (*) do echo %%d
for /r "C:\src" %%f in (*.c *.h) do echo %%~ff
for /r %%f in (.) do echo %%f
for %%x in (
    one
    two
) do echo %%x
for /f "tokens=*" %%a in ('git rev-parse HEAD 2^>nul') do set SHA=%%a
for %%a in (1 2) do echo %%a
