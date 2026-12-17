<?hh
type Simple = int;
type Nullable = ?string;
type Like = ~\Foo\Bar;
type Maybe = Awaitable<?int>;
type Nested = dict<string, vec<vec<int>>>;
type Pair = (int, optional string, float...);
type Either = (int | string);
type Both = (Countable & Traversable<mixed>);
type Callback = (function(int, inout string, bool...)[defaults]: ?Awaitable<void>);
type Generic = (readonly function<T as arraykey>(T): readonly T);
type User = shape(
  'id' => int,
  ?'name' => string,
  self::KEY => num,
  Config::AGE => nothing,
  ...
);
type Open = shape(...);
type Member = this::TValue::TItem;
type Refined = Box with { type T = int; ctx C = [io] };
type Element = :my-app:header;
newtype Id<+T> as arraykey = int;
internal newtype Secret super int = num;
module newtype Shared = string;
newctx logging as [io, rx] = [io];

case type Value<T> as arraykey, mixed =
  | int where T = int
  | string where T super string, T as arraykey
  | vec<T>;

function bounds<reify T as num super int, -Tin, +Tout, <<__Enforceable>> reify Te>(
  T $x,
  class<T> $c,
  classname<T> $n,
)[rx, ctx $f, $c::C, T::Cdefer]: noreturn where T as Comparable<T>, Tin = Tout {}
