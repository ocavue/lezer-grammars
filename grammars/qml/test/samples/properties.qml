import QtQuick

Item {
    required property string title
    readonly property int limit: 0x20
    default property alias pages: host.data
    property list<QtObject> entries: [
        QtObject { objectName: "first" },
        QtObject { objectName: "last" }
    ]
    Item { id: host }
}
