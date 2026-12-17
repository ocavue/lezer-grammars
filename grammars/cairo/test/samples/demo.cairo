use core::array::ArrayTrait;

#[derive(Copy, Drop)]
struct Reading {
    time: u64,
    value: u32,
}

/// Find the first reading above the limit.
fn first_high(readings: Span<Reading>, limit: u32) -> Option<u64> {
    for reading in readings {
        if *reading.value > limit {
            return Option::Some(*reading.time);
        }
    }
    Option::None
}

#[test]
fn finds_spike() {
    let readings = array![
        Reading { time: 10, value: 2 },
        Reading { time: 20, value: 9 },
    ];
    match first_high(readings.span(), 5) {
        Option::Some(time) => assert_eq!(time, 20),
        Option::None => panic!("missing spike"),
    }
}
