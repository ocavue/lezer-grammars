@echo off
:: Build the project and copy the output
setlocal enabledelayedexpansion

set "ROOT=%~dp0"
set CONFIG=Release
if /i "%~1"=="debug" set CONFIG=Debug

where cmake >nul 2>&1 || (
    echo CMake is not installed. 1>&2
    exit /b 1
)

pushd "%ROOT%"
if not exist build mkdir build

set /a count=0
for %%f in (src\*.c) do (
    set /a count+=1
    echo Found %%~nxf
)
echo !count! source files

for /f "tokens=1,2 delims==" %%a in ('type version.txt') do set %%a=%%b

call :build "%CONFIG%" || goto :fail
echo Done ^& ready.
popd
goto :eof

:build
cmake --build build --config %~1
if %errorlevel% NEQ 0 (
    echo Build failed with code %errorlevel%
) else (
    echo Build succeeded: %VERSION:~0,5%
)
exit /b %errorlevel%

:fail
rem Restore the directory and stop
popd & exit /b 1
