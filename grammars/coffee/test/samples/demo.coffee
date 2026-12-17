# Summarize the latest readings by station.
class Station
  constructor: (@name, @limit = 80) ->
    @samples = []

  record: (value) ->
    @samples.push value if value?

  report: =>
    high = (n for n in @samples when n > @limit)
    name: @name
    count: high.length
    latest: high[high.length - 1] ? null

stations =
  north: new Station 'North'
  south: new Station 'South', 95

for own key, station of stations
  for value in readings[key] ? []
    station.record value
  result = station.report()
  console.log "#{result.name}: #{result.count} alerts"
