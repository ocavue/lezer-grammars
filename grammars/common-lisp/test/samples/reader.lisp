`(a ,b ,@cs ,.ds . ,tail)
#'cl:mapcar
#+(and unix (not debug)) (start)
#-unix (fallback)
#.(+ 1 2)
#1=(a . #1#)
#P"tmp/file"
#S(point :x 1 :y 0)
#2A((1 2) (3 4))
#(a b) #4(0) #*101 #8*10
#8@(1 2)
#* #0* #6*101
