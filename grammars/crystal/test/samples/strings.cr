pattern = /([a-z]+)\s+\d+/i
puts $1 if "row 42" =~ pattern
text = "total\t#{[1, 2].join(", ")}"
raw = %q{a {nested} value}
line = <<-TEXT
  Here is #{text}
  TEXT
puts text if text.matches? /total/
