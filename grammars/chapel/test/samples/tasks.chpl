var count: atomic int;
sync {
  begin count.add(1);
  cobegin {
    count.add(2);
    count.add(3);
  }
}
coforall loc in Locales do on loc {
  writeln(here.id);
}
var total = 0;
forall i in 1..10 with (+ reduce total) do total reduce= i;
