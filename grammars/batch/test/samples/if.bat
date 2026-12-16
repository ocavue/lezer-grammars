if "%1"=="" goto usage
if /i "%MODE%"=="debug" echo Debug mode
if not "%1"=="" echo Has argument
if exist file.txt del file.txt
if not exist "%TEMP%\out" mkdir "%TEMP%\out"
if defined JAVA_HOME echo %JAVA_HOME%
if not defined VAR set VAR=1
if errorlevel 1 goto error
if not errorlevel 2 echo OK
if cmdextversion 2 echo Extensions on
if %x% EQU 1 (echo one) else (echo other)
if %x% NEQ 0 echo nonzero
if %x% LSS 10 if %x% GEQ 5 echo between
if %x% LEQ 3 echo small
if %x% GTR 3 echo large
if [%1]==[] echo empty
if %1.==. echo empty
if "%a%"=="%b%" (
    echo same
) else if "%a%"=="x" (
    echo x
) else (
    echo different
)
