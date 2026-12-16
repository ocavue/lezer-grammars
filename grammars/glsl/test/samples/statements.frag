[[inline]] int helper() { return 1; }

void main() {
  int total = 0;
  if (total > 1) total = 1;
  if (total == 0) {
    total = 2;
  } else if (total < 0) {
    total = 3;
  } else {
    total = 4;
  }
  for (int i = 0; i < 10; i++) {
    if (i == 5) continue;
    if (i == 8) break;
    total += i;
  }
  for (;;) break;
  [[unroll]] for (int k = 0; k < 4; k++) total += k;
  [[dont_flatten, loop]] while (bool more = total < 8) total++;
  int j = 0;
  for (j = 0, total = 1; j < 3; ++j, --total) {}
  while (total > 0) total--;
  do {
    total++;
  } while (total < 5);
  switch (total) {
    case 0:
    case 1:
      total = 10;
      break;
    default:
      total = 20;
  }
  { int nested = 1; }
  ;
  if (total < 0) discard;
  return;
}
