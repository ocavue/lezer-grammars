let a: Int? = nil
let b: String! = "x"
let c: [Int] = []
let d: [String: [Int]] = [:]
let e: (Int, String) = (1, "a")
let f: (Int) -> Void = { _ in }
let g: (inout Int, Int...) throws -> Bool
let h: some Collection = [1]
let i: any Error & Sendable
let j: Dictionary<String, Array<Int>>
let k: Int.Type = Int.self
let l: ((Int) -> Int)? = nil
let m: () async throws -> Void
let n: (_ value: Int, _ label: String) -> Void
let o: Result<[String: Any], Error>
let p: Foo.Bar<Baz>.Qux
func generic<T: Collection, U>(_ t: T, u: U) -> T.Element? where T.Element: Equatable, U == Int {
    nil
}
func opaque() -> some View { EmptyView() }
func typedThrows() throws(MyError) -> Int { 0 }
func pack<each T>(_ value: repeat each T) {}
