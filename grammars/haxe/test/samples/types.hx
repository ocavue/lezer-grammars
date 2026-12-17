interface Source<T> {
  function read():T;
}

typedef Entry<T> = {
  final name:String;
  var value:T;
}

enum Result<T> {
  Ok(value:T);
  Failed(reason:String);
}

enum abstract Level(Int) from Int to Int {
  var Low = 0;
  var High = 1;
}
