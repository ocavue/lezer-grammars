'foo
'(a b c)
`(a ,b ,@c)
`(1 ,(+ 1 1) ,@(list 3 4))
#'car
(mapcar #'1+ '(1 2 3))
(funcall #'(lambda (x) x) 1)
`[a ,b]
''nested
(quote x)
(function y)
