module readings;
import std::io;

struct Meter
{
    int sum;
    uint count;
}

fn void Meter.record(&self, int value)
{
    self.sum += value;
    self.count++;
}

fn void main()
{
    Meter meter = {};
    int[] samples = { 12, 9, 14 };
    foreach (value : samples)
    {
        meter.record(value);
    }
    io::printfn("%d readings", meter.count);
}
