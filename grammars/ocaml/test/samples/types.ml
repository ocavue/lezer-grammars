type 'a tree = Leaf | Node of 'a * 'a tree list
let rec count = function
  | Leaf -> 0
  | Node (_, xs) -> 1 + List.fold_left (+) 0 (List.map count xs)
let x = {r.child with x=1}
