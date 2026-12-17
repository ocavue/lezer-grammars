count = 0
case line
when /^[^"]+=/
  key, value = line.split /,/, 2
when /it's (\d+)\/#{unit}/i then count += $1.to_i
end
puts "skip" unless /"done"/ =~ line
valid = count > 0 ? true : false
raise "Empty #{valid ? "yes" : "no"}" \
  if line.empty?
io << if valid
  count / 2
else
  %(none (#{%w[a b].join(")")}))
end
