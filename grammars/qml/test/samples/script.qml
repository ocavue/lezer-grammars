import QtQml

QtObject {
    // Keep only matching names.
    property var names: ["a", "b2"]
    function label(prefix: string): string {
        const result = names.filter(n => /\d/.test(n))
        return `${prefix}: ${result.join(", ")}`
    }
    property var options: ({
        size: names.length,
        enabled: true
    })
    Component.onCompleted: console.log(label("IDs"))
}
