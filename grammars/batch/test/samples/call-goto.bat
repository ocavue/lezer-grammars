@echo off
call :sub arg1 "arg 2"
call other.bat %*
call "%~dp0\helper.cmd" --flag
call set X=%%Y%%
call echo %%PATH%%
goto :eof
goto end
goto:eof
call:sub
goto %target%
:sub
echo in sub %~1
exit /b 0
:end
setlocal enabledelayedexpansion
endlocal
pushd C:\temp
popd
start "" "C:\Program Files\app.exe" /wait
cd /d "%~dp0"
title My Script
color 0a
cls
shift
pause
exit 1
goto my label
