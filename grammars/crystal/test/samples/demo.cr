require "json"

# Count requests by endpoint.
class Traffic
  getter hits = Hash(String, Int32).new(0)

  def record(line : String)
    event = JSON.parse(line)
    return unless event["status"].as_i < 400
    @hits[event["path"].as_s] += 1
  rescue JSON::ParseException
    STDERR.puts "Ignored invalid event"
  end

  def report(io : IO)
    @hits.to_a.sort_by { |_, count| -count }.each do |path, count|
      io.puts "#{path}: #{count}"
    end
  end
end

traffic = Traffic.new
STDIN.each_line { |line| traffic.record(line) }
traffic.report(STDOUT)
