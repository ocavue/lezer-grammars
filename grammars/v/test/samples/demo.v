module main

struct Reading {
	station string
	temp    f64
}

fn category(temp f64) string {
	return match true {
		temp < 0 { 'freezing' }
		temp < 25 { 'mild' }
		else { 'hot' }
	}
}

fn main() {
	readings := [
		Reading{ station: 'Hill', temp: -1.5 },
		Reading{ station: 'Bay', temp: 28.0 },
	]
	for reading in readings {
		label := category(reading.temp)
		println('${reading.station}: ${reading.temp:.1f} C (${label})')
	}
}
