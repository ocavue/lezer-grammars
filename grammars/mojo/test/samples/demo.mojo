struct Counter:
    var total: Int

    def __init__(out self):
        self.total = 0

    def record(mut self, value: Int):
        if value > 0:
            self.total += value

    def report(self):
        print("Total:", self.total)


def main():
    var counter = Counter()
    for i in range(10):
        # Count only the odd numbers.
        if i % 2 == 0:
            continue
        counter.record(i)
    counter.report()
