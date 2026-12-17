internal model M {
  x: @doc("inner") model { y: string };
  z: int32;
}
internal op read(): void;
model A {
  #deprecated "why"
  "old": string;
  #suppress "unused" "legacy"
  "other": string;
  next: int32;
}
