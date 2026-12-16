class counter start = object
  val mutable n = start
  method step = n <- n + 1
  method value = n
end

let read () =
  let c = new counter 0 in
  c#step;
  c#value
# 42 "example.ml"
let x = o#user + 1
let x = o
#use + 1
let y = o
#require "abc"
