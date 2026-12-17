let
    r = [First name = "Jo", #"a""b" = true, if = null],
    subset = r[[First name], [if]]?
in
    {subset[if]?, r[#"a""b"], {1..4}{2}?}
