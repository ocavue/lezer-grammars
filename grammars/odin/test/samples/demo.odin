package main

import "core:fmt"

Reading :: struct {
    station: string,
    temperature: f64,
}

warmest :: proc(data: []Reading) -> Reading {
    best := data[0]
    start := 1
    for reading in data[start:] {
        if reading.temperature > best.temperature {
            best = reading
        }
    }
    return best
}

main :: proc() {
    readings := [?]Reading{
        {"Harbour", 18.5},
        {"Airport", 20.1},
        {"Forest", 15.0},
    }
    result := warmest(readings[:])
    fmt.printf("%s: %.1f C\n", result.station, result.temperature)
}
