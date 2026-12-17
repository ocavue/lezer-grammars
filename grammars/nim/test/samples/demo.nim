import std/[strutils, tables]

type Reading = object
  station: string
  value: int

proc parseReading(line: string): Reading =
  let parts = line.split(',')
  if parts.len != 2:
    raise newException(ValueError, "Expected station,value")
  result.station = parts[0].strip()
  result.value = parseInt(parts[1])

proc totals(lines: openArray[string]): Table[string, int] =
  ## Ignore empty rows in the sensor log.
  for line in lines:
    if line.len == 0:
      continue
    let reading = parseReading(line)
    result.mgetOrPut(reading.station, 0) += reading.value

when isMainModule:
  let rows = ["hill,3", "lake,2", "", "hill,4"]
  for station, total in totals(rows):
    echo station, ": ", total
