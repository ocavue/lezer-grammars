namespace Storage
open System

[<Struct>]
type Box<'a> = { Value: 'a }

type Counter(start: int) =
    let mutable count = start
    member _.Next() =
        count <- count + 1
        count
    interface IDisposable with
        member _.Dispose() = ()

module Constraints =
    let close (x: #IDisposable) = x
    let items (x: #IEnumerable<int>) = x
    let resultOf (x: #result) = x
    let many (x: #I list) = x
    let ok = 4
    let multiline (x:
                       #I list) = x
    let after = 4
