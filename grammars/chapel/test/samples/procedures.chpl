proc checked(x: int) throws {
  if x < 0 then throw new Error("negative");
  return x;
}
try {
  const n = checked(4);
  writeln(n);
} catch e {
  writeln(e.message());
}
