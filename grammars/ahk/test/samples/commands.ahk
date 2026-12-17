#NoEnv
Start:
name = blue team
MsgBox, 64, Score, Team: %name%
StringUpper, title, name
MsgBox % title . " ""wins"""
return
