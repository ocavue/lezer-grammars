echo %PATH%
echo %~dp0 %~nx1 %~f2 %~1 %~$PATH:1
echo %1 %2 %9 %*
echo %0
echo %VAR:~0,5% %VAR:~-3% %VAR:a=b% %VAR:*x=%
echo !DELAYED! !list:~1!
echo 100%% done
echo prefix%NAME%suffix
echo "%HOME%\file.txt"
echo Hello world!
copy %SRC%\*.txt "%DEST%\backup"
for %%i in (*) do echo %%i %%~ni %%~dpnxi
echo "100%%" and 50%%.
echo %%"quoted"
