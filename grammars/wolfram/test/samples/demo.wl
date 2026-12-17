(* Summarize daily bicycle counts by station. *)
rides = <|
  "Lake" -> {18, 27, 22, 34, 25},
  "Hill" -> {9, 12, 17, 11, 16},
  "Park" -> {30, 35, 41, 37, 46}
|>;

summary[counts_List] := Module[
  {peak = Max[counts]},
  <|
    "Total" -> Total[counts],
    "Mean" -> N[Mean[counts]],
    "PeakDay" -> FirstPosition[counts, peak][[1]]
  |>
];

report = Map[summary, rides];
busy = Select[report, #Total > 100 &];

BarChart[
  Values[busy][[All, "Mean"]],
  ChartLabels -> Keys[busy],
  PlotLabel -> "Average rides per day"
]
