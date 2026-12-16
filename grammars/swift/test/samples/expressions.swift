let sum = 1 + 2 * 3 - 4 / 5 % 6
let shifted = 1 << 4 >> 2 & 0xFF | 0b1010 ^ 0o17
let range = 0..<10, closed = 1...5, from = 5..., upTo = ...5
let flag = !done && (a == b || c != d) && e >= f && g <= h
let value = optional ?? fallback
let name = user?.profile?.name ?? "anonymous"
let forced = dict["key"]!.count
let cast = any as? String, sure = any as! Int, check = any is Double
let neg = -x, pos = +y, inv = ~mask
let ternary = score > 50 ? "pass" : "fail"
let tuple = (x: 1, y: 2), first = tuple.0
let array = [1, 2, 3], empty: [Int] = [], dict = ["a": 1, "b": 2], none: [String: Int] = [:]
let path = \Person.name, short = \.count, nested = \User.address?.city
let instance = Array<Int>(), set = Set<String>(), meta = Int.self
let big = 1_000_000, pi = 3.14_15, exp = 1e-10, hex = 0x1p-2
var total = 0
total += 1
total -= 2
total *= 3
total = total &+ 1
(a, b) = (b, a)
_ = compute()
let result = try compute()
let maybe = try? compute()
let surely = try! compute()
let fetched = await fetch()
let both = try await fetch(id: 1, retries: 3)
let sorted = items.sorted(by: <)
let reduced = items.reduce(0, +)
let wrapper = $text
let generic = makeArray<Int>
foo(&value)
let regex = /[a-z]+\d+/
let extended = #/(?<year>\d{4})-(?<month>\d{2})/#
let ratio = width / height / 2
let call = object.method(1, label: "x").other[0]?.last
let initValue = Foo.init(x: 1), implicit: Color = .init(red: 1)
let selector = #selector(Foo.bar(_:with:))
let file = #file, line = #line
let flagged = !isEnabled
let x = a.b.c?.d!.e
let ifValue = if x > 0 { "positive" } else { "negative" }
let switchValue = switch x {
case 0: "zero"
default: "other"
}

f(x = 1)
print((x = 2))
XCTAssertNoThrow(channel = try makeChannel())
XCTAssertNoThrow(_ = try f())
a = b = c
let path = \Self.member
