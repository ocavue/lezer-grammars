#if os(iOS)
import UIKit
#elseif canImport(AppKit)
import AppKit
#else
import Foundation
#endif

@main
struct App {
    @available(iOS 15.0, *)
    @available(*, deprecated, renamed: "newName", message: "Use newName")
    static func main() async throws {
        #if DEBUG
        print("debug")
        #endif
    }
}

@propertyWrapper
struct Clamped<Value: Comparable> {
    var wrappedValue: Value
    var projectedValue: Self { self }
}

struct Config {
    @Clamped(wrappedValue: 5) var level: Int
    @Argument(help: "The input file.") var input: String
    @Environment(\.dismiss) private var dismiss
    @objc(doThing:) dynamic func doThing(_ x: Int) {}
}

@resultBuilder
enum Builder {
    static func buildBlock(_ parts: String...) -> String { parts.joined() }
}

func run(_ body: @escaping @Sendable () async -> Void) {}

let stringified = #stringify(1 + 2)
#warning("Remove this")
