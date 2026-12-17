import QtQuick

Item {
    enum Phase { Idle, Running = 3, Done }
    component Badge: Text {
        required property int count
        text: count.toString()
    }
    Badge { count: 2 }
    property Item buffer: Item { visible: false }
}
