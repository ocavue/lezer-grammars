import QtQuick

Item {
    function f(x = 1) { return x }
    function g(...xs) { return xs.length }
    function measure(size = Math.max(2, 3), ...extra) {
        return size + extra.length
    }

    width: Math.max
        (2, 3)
    opacity: 0.5
}
