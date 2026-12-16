#let f(x, scale: 2) = {
  let y = x * scale
  if y > 0 { y } else { none }
}
#show heading: it => emph(it.body)
#f(4)
