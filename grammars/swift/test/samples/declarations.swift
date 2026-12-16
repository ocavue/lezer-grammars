import Foundation
@testable import MyModule
import struct Swift.Array

public protocol Shape: AnyObject, Sendable {
    associatedtype Unit: Numeric = Double
    var area: Double { get }
    var name: String { get set }
    func scaled(by factor: Double) -> Self
    init(size: Double)
    static func == (lhs: Self, rhs: Self) -> Bool
}

open class Base<T: Equatable>: NSObject, Codable where T: Hashable {
    open var value: T
    public private(set) var count = 0
    lazy var cache: [String: T] = [:]
    weak var delegate: Delegate?
    static let shared = Base(value: 0)
    class var kind: String { "base" }

    required init(value: T) {
        self.value = value
        super.init()
    }

    convenience init?(string: String) throws {
        guard let v = T(string) else { return nil }
        self.init(value: v)
    }

    deinit {
        print("bye")
    }

    subscript(index: Int) -> T {
        get { value }
        set(newValue) { value = newValue }
    }

    var observed: Int = 0 {
        willSet { print(newValue) }
        didSet(old) { print(old) }
    }

    override func copy() -> Any { self }
    @discardableResult
    mutating func update<U>(_ x: U, with y: inout Int) async throws -> U? where U: Codable {
        return nil
    }
}

enum Direction: String, CaseIterable {
    case north = "N", south = "S"
    case east, west
    indirect case nested(Direction, label: String = "")
}

extension Array: Shape where Element == Int {
    func sum() -> Int { reduce(0, +) }
}

actor Counter {
    nonisolated let id: Int
    private var value = 0
    func increment() -> Int { value += 1; return value }
}

typealias Handler<T> = (Result<T, Error>) -> Void
infix operator <>: AdditionPrecedence
prefix operator √
precedencegroup PowerPrecedence {
    higherThan: MultiplicationPrecedence
    associativity: right
}

func <> (a: String, b: String) -> String { a + b }
prefix func √ (x: Double) -> Double { x.squareRoot() }

@freestanding(expression)
public macro stringify<T>(_ value: T) -> (T, String) = #externalMacro(module: "Macros", type: "StringifyMacro")

let (a, b): (Int, Int) = (1, 2)
var x = 1, y: String
