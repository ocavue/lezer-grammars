/// A tally of completed jobs.
struct Tally {
  mut done : Int
  total : Int
}

fn Tally::record(self : Tally, ok : Bool) -> Unit {
  if ok {
    self.done += 1
  }
}

fn summarize(results : Array[Bool]) -> String {
  let tally : Tally = { done: 0, total: results.length() }
  for ok in results {
    tally.record(ok)
  }
  "\{tally.done} of \{tally.total} jobs passed"
}

test "mixed results" {
  inspect(summarize([true, false, true]), content="2 of 3 jobs passed")
}
