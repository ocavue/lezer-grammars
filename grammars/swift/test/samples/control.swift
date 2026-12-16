if x > 0 {
    print("positive")
} else if x < 0 {
    print("negative")
} else {
    print("zero")
}

if let value = optional, var other = another, value > 0 {
    other += value
}

if let value {
    use(value)
}

if case .some(let inner) = optional, inner.isEmpty {
}

if #available(iOS 15, macOS 12, *) {
    useNewAPI()
}

guard let url = URL(string: path) else {
    throw URLError(.badURL)
}

guard case let .success(data) = result else { return }

switch value {
case 0:
    break
case 1, 2, 3:
    fallthrough
case let x where x > 100:
    print(x)
case .some(let y), .other(let y):
    print(y)
case (let a, _) as (Int, Int):
    print(a)
case is String:
    break
case 4...10:
    print("range")
@unknown default:
    fatalError()
}

for i in 0..<10 where i % 2 == 0 {
    continue
}

for (index, item) in items.enumerated() {
    print(index, item)
}

for case let x? in optionals {
    print(x)
}

for try await line in url.lines {
    print(line)
}

while let next = iterator.next() {
    process(next)
}

repeat {
    count -= 1
} while count > 0

outer: for row in grid {
    for cell in row {
        if cell == 0 { continue outer }
        if cell < 0 { break outer }
    }
}

do {
    try risky()
} catch let error as NetworkError where error.code == 404 {
    print(error)
} catch {
    print(error)
}

defer { cleanup() }

func f() -> Int {
    return 1
}

for yield in yields {}

switch result {
case .failure(is CancellationError):
  break
default:
  break
}
