var x = true
  // yes
  ? 1
  /* no */
  : 2
type T = 'a'
  // other
  | 'b'
var y = false
  ? 3
  : 4
var nested = true ? 1 : false
  /* before */?/* after */ 2
  // fallback
  : 3
