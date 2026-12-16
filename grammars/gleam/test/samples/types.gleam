pub type Colour {
  Red
  Green
  Rgb(r: Int, g: Int, b: Int)
  @deprecated("Use Rgb")
  Hex(String)
}

pub opaque type Counter(a) {
  Counter(value: Int, tag: a)
}

pub type Id =
  Int

type Callback(a, b) =
  fn(a, Int) -> #(b, List(a))

pub type Pid

@target(erlang)
type Wrapped =
  dict.Dict(String, option.Option(Int))

pub const default_colour: Colour = Rgb(0, 0, 0)

const holes: List(_) = []

const names = ["a", "b"]

const pair = #(1, "one")
