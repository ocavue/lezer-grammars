# Summarize temperatures from a sensor.
class Sensor
  var readings

  def init()
    self.readings = []
  end

  def record(value)
    if value != nil
      self.readings.push(value)
    end
  end

  def average()
    var total = 0
    for value : self.readings
      total += value
    end
    var count = size(self.readings)
    return count ? total / count : nil
  end
end

var room = Sensor()
for sample : [19.5, nil, 21, 22]
  room.record(sample)
end
print(room.average())
