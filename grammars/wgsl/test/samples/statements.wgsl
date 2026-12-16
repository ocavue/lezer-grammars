fn statements(n: i32) -> i32 {
  var total = 0;
  let half = n / 2;
  const limit = 10;
  total += half;
  total -= 1;
  total *= 2;
  total <<= 1u;
  total >>= 1u;
  total++;
  total--;
  _ = n;
  ;
  if n < 0 {
    return -1;
  } else if n == 0 {
    return 0;
  } else {
    total = 1;
  }
  for (var i = 0; i < n; i++) {
    if i % 2 == 0 { continue; }
    total += i;
  }
  for (;;) { break; }
  while total > 100 {
    total = total / 2;
  }
  loop {
    total -= 1;
    continuing {
      break if total <= 0;
    }
  }
  loop {
    if total > 3 { break; }
    total++;
  }
  switch n {
    case 0, 1: { total = 1; }
    case 2, default { total = 2; }
    case 3,: {}
  }
  switch (n) {
    default: {}
  }
  {
    let inner = total;
    storageBarrier();
  }
  return total;
}
