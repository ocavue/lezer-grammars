import QtQuick

Rectangle {
    id: meter
    property int level: 3
    signal adjusted(int value)

    width: 200
    height: 32
    radius: 6
    color: "#242933"

    Rectangle {
        width: meter.width * meter.level / 10
        height: parent.height
        radius: parent.radius
        color: meter.level > 7 ? "orange" : "teal"
        Behavior on width {
            NumberAnimation { duration: 120 }
        }
    }

    TapHandler {
        onTapped: {
            meter.level = (meter.level + 1) % 11
            meter.adjusted(meter.level)
        }
    }
}
