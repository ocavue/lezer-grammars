module Signal {
  use Math;
  config const samples = 128;
  config const threshold = 0.75;

  iter peaks(const ref data: [?D] real) {
    for i in D {
      if data[i] > threshold then yield i;
    }
  }

  proc main() {
    const indices = {0..<samples};
    var wave: [indices] real;

    forall i in indices with (ref wave) {
      const angle = 2 * pi * i / samples;
      wave[i] = sin(angle);
    }

    const energy = + reduce (wave ** 2);
    writeln("Energy: ", energy);
    for i in peaks(wave) do writeln(i, ": ", wave[i]);
  }
}
