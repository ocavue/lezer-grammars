fn greeting(名字 : String) -> String {
  let lines =
    #|Welcome!
    $|Hello, \{名字}
  "\{lines}\n\{名字.length()} letters"
}

test {
  println((b'\x61', '\u{1f331}', b"ok\x00", re"[a-z]+"))
}
