message("hello world")
message("tab\there\nnewline \"quoted\" \\ back")
message("multi
line
string")
message("continued \
line")
message("var ${name} env $ENV{HOME} cache $CACHE{X}")
message("genex $<CONFIG:Debug> # not a comment")
message("")
message("[[ not a bracket ]]")
