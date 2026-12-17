$version: "2"
metadata payload = #hex"00FF"
namespace example.index
structure Index {
    1. names: [String]
    2. groups: {String: [Integer]}
}
