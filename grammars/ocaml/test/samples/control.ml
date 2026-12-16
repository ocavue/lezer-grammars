let fill a =
  for i = 0 to Array.length a - 1 do
    a.(i) <- i
  done
let read ?(limit = 4) ~src () =
  try Some (Bytes.sub src 0 limit) with Invalid_argument _ -> None
