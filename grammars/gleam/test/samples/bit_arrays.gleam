pub fn bits() {
  let empty = <<>>
  let a = <<1, 2, 3>>
  let b = <<1:8, 2:size(16), 3:little-int-size(32)>>
  let c = <<"hello":utf8, 1.5:float, a:bits, rest:bytes>>
  let d = <<x:unit(8)-size(2), y:signed-big>>
  case b {
    <<header:bytes-size(2), body:bits>> -> body
    <<_, rest:bytes>> -> rest
    _ -> <<>>
  }
}
