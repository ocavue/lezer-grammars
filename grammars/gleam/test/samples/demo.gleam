//// A small todo list service.

import gleam/int
import gleam/io
import gleam/list.{type List as L, map}
import gleam/string as str

/// A single task.
pub type Task {
  Task(id: Int, title: String, done: Bool)
}

pub opaque type Store {
  Store(tasks: List(Task), next_id: Int)
}

const greeting = "Hello, \u{1F600}!\n"

pub fn add(store: Store, titled title: String) -> Store {
  let task = Task(id: store.next_id, title:, done: False)
  Store(tasks: [task, ..store.tasks], next_id: store.next_id + 1)
}

pub fn describe(task: Task) -> String {
  case task {
    Task(done: True, ..) -> "[x] " <> task.title
    Task(id:, title: "urgent" <> rest, ..) if id > 10 -> "!" <> rest
    _ -> "[ ] " <> str.trim(task.title)
  }
}

@external(erlang, "os", "timestamp")
fn timestamp() -> #(Int, Int, Int)

pub fn main() {
  let store = Store(tasks: [], next_id: 1)
  use title <- list.each(["Write code", "Test it"])
  let pair = #(1, 2.5e3)
  store
  |> add(titled: title)
  |> fn(s) { s.tasks }
  |> map(describe)
  |> list.each(io.println)
  io.println(greeting <> int.to_string(pair.0))
}
