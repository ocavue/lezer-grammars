alias A = @doc("d") model Inner { y: string };
alias B = model<T> { y: T };
alias C = model is { y: string };
alias Derived = model<T> extends A & B { x: T };
alias D = enum Choice { yes, no };
alias E = union U<T> extends Base { item: T };
alias F = scalar Id extends string { init from(x: string); };

model M {
  x: @doc("d") enum { yes, no };
  z: int32;
  choice: @doc("kind") union { ok: string, void };
  code: @doc("id") scalar extends string;
  inner: model Named<T> { value: T };
  copy: model is { value: string };
}
op ok(): void;

interface I {
  internal op read(): void;
  next(): string;
  internal write(): void;
}
