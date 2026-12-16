module Warehouse

type Stock = { Code: string; Count: int }

type Change =
    | Receive of int
    | Ship of int

let apply item change =
    match change with
    | Receive n -> { item with Count = item.Count + n }
    | Ship n when n <= item.Count ->
        { item with Count = item.Count - n }
    | Ship _ -> item

let report changes =
    let initial = { Code = "A17"; Count = 0 }
    let stock = List.fold apply initial changes
    $"{stock.Code}: {stock.Count} left"

let today =
    [ Receive 12; Ship 3; Ship 5 ]
    |> report
