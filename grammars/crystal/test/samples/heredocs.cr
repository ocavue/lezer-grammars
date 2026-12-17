def usage(name : String)
  puts(<<-HELP)
    Usage: #{name} [options]\tfiles
    It's "quoted" here
    HELP
  banner = <<-TEXT.strip
      padded
    TEXT
  banner
end

assert_same(<<-LEFT, <<-RIGHT)
  left's #{[1, 2].join(", ")}
  LEFT
  right's LEFT
  RIGHT

raw = <<-'RAW TEXT'
  #{kept} \n
  RAW TEXT
puts raw
