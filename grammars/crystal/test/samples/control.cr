queue = Channel(Int32).new
spawn do
  3.times { |n| queue.send(n) }
  queue.close
end
while item = queue.receive?
  case item
  when 0
    next
  else
    puts item
  end
end
queue.close unless queue.closed?
