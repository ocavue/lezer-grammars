module Basket exposing (Item, total)

import Dict exposing (Dict)


type alias Item =
    { price : Int, count : Int }


subtotal : Item -> Int
subtotal item =
    item.price * item.count


total : Maybe Int -> Dict String Item -> Int
total coupon items =
    let
        amount =
            Dict.values items
                |> List.map subtotal
                |> List.sum

        discount =
            case coupon of
                Just cents ->
                    max 0 cents

                Nothing ->
                    0
    in
    max 0 (amount - discount)
