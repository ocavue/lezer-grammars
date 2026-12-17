module Errors where
bad =
good = 1
missing ::
fine = true
badArray = [1
afterArray = true
nextArray = 2
badRecord = { x: 1
afterRecord = true
nextRecord = 2
badParen = (1
afterParen = true
nextParen = 2
emptyRecord = {
afterEmpty = true
nextEmpty = 2
unfinished = [1
foo x = x
bar :: Int
bar = 1
brokenParen = (1
idInt :: Int -> Int
idInt x = x
brokenRecord = { n: 1
choose x y = x
result :: Int
result = 42
numberPattern = [1
isZero 0 = true
isZero _ = false
constructorPattern = (1
unwrap (Just x) = x
unwrap Nothing = 0
recordPattern = { n: 1
getX { x } = x
getX _ = 0
arrayPattern = [1
single [x] = x
single _ = 0
