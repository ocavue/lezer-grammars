type entry = { path : string; bytes : int }

let total entries =
  List.fold_left (fun sum e -> sum + e.bytes) 0 entries

let rec largest = function
  | [] -> None
  | first :: rest ->
      match largest rest with
      | Some e when e.bytes > first.bytes -> Some e
      | _ -> Some first

let report entries =
  let size = total entries in
  Printf.printf "%d bytes\n" size;
  match largest entries with
  | None -> ()
  | Some e -> print_endline e.path

let () =
  report [{ path = "index"; bytes = 128 }]
