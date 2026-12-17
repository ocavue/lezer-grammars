type alias Named a = { a | name : String }

rename : String -> Named a -> Named a
rename name row =
    { row | name = name }

names = List.map .name [ { name = "Mia" } ]
