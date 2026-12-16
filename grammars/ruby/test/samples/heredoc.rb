text = <<~EOS
  Hello #{name}
    indented line
EOS
raw = <<-'RAW'
  No #{interpolation} here
  RAW
plain = <<SQL
SELECT * FROM users WHERE id = #{id}
SQL
both = [<<~ONE, <<~TWO]
  first
ONE
  second
TWO
method_call(<<~BODY.strip, 1)
  content
BODY
puts "after"
