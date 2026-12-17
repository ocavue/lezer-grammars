let
    Repeat = (s as text, optional n as nullable number) as text =>
        if (n ?? 1) <= 1 then s else s & @Repeat(s, n - 1),
    Word = try Repeat("ha", 3) catch (e) => ""
in
    Word meta [1st label = "Laugh"]
