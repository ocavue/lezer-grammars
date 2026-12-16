)
(ok 1)
(a . b c)
(ok 2)
(. x)
(ok 3)
#*10x
(ok 1)
..
(ok 1)
#1*01
(ok 2)
#2*
(ok 3)
(a . ..)
(ok 1)
(a . #*x)
(ok 1)
'..
(ok 1)
'#*10x
(ok 1)
#'..
(ok 1)
#+unix #*x
(ok 1)
,..
(ok 1)
(a .)
(ok 1)
(a . #| tail |#)
(ok 1)
((a . ; missing
  ) b)
(ok 1)
(a . ')
(ok 1)
#| unfinished
(defun f () 3)
