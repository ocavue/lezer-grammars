#derive(Eq)
pub(all) enum Reply[T] {
  Value(T)
  Empty
}

pub fn[T] unwrap(reply : Reply[T], fallback~ : T) -> T {
  match reply {
    Value(x) => x
    Empty => fallback
  }
}
