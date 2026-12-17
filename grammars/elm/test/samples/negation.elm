subtract a b = a -{- hi -} b

apply f = f{- c -}-1

field f x = f -x.y

accessor f x = f -x .y

chain f x = f -x.y.z

group f g x = f -(g x).y

leading x = -x.y

qualified f = f -Config.point.y
