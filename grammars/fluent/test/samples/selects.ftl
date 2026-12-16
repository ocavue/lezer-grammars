emails = { $count ->
    [one] One email
   *[other] { $count } emails
}
numbered = { $n ->
    [0] zero
    [1.5] one and a half
   *[-1] minus one
}
block-variant = { $n ->
   *[other]
        Text on the next line
        and another line
}
nested-select = { $a ->
   *[x] { $b ->
       *[y] deep
    }
}
default-in-middle = { $k ->
    [a] A
   *[b] B
    [c] C
}
