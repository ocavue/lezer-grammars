#NoEnv
Start:
name = blue team
MsgBox, 64, Score, Team: %name%
StringUpper, title, name
MsgBox % title . " ""wins"""
return
FileAppend, % n, C:\out.txt
FileAppend, % Round(n, 2), C:\out.txt
