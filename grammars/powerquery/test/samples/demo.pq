let
    // Summarize a practice round
    Scores = {8, 12, 6, 10},
    Bonus = 2,
    Target = 10,
    Adjust = (score as number) as number =>
        score + Bonus,
    Results = List.Transform(
        Scores,
        each [
            Original = _,
            Final Score = Adjust(_)
        ]
    ),
    Winners = List.Select(
        Results,
        each [Final Score] >= Target
    ),
    #"Round summary" = [
        Played = List.Count(Results),
        Passed = List.Count(Winners),
        Best = List.Max(List.Transform(Results, each [Final Score]))
    ]
in
    #"Round summary"
