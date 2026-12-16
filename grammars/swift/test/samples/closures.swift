let doubled = numbers.map { $0 * 2 }
let sorted = names.sorted { a, b in a < b }
let typed = numbers.filter { (n: Int) -> Bool in n > 0 }
let short = numbers.map({ x in x + 1 })
let captured = { [weak self, unowned delegate, count = items.count] in
    self?.update(count)
}
let asyncClosure = { () async throws -> Int in
    try await load()
}
let ignored = { _ in }
let attributes = { @MainActor in update() }
UIView.animate(withDuration: 0.3) {
    view.alpha = 0
} completion: { finished in
    view.removeFromSuperview()
}
Task { @MainActor in
    await refresh()
}
DispatchQueue.main.async { [weak self] in
    guard let self else { return }
    self.reload()
}
let nested = outer { inner in
    inner.map { value in value * 2 }
}
let immediate = {
    return 42
}()
items.forEach {
    print($0)
}
let chained = items
    .filter { $0.isValid }
    .map(\.name)
    .joined(separator: ", ")
