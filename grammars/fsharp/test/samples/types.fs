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
