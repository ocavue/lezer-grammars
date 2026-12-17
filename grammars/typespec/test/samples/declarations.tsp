namespace Tools {
  scalar Id extends string;
  extern dec tag(target: unknown, text: valueof string);
  op clear(id: Id): void;
}
