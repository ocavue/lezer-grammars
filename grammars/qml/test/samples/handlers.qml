import QtQuick

Item {
    id: panel
    signal changed(value: int)
    onChanged: (value) => {
        if (value > 0) {
            console.log("}", value)
        }
    }
    /* Center the square. */
    Rectangle {
        anchors.centerIn: parent
        width: parent.width
            / 2
        height: width
    }
    property int clicks: 0
    onClicksChanged: if (clicks > 9) {
        console.log("Full")
    }
    else {
        console.log(clicks)
    }
    TapHandler {
        onTapped: panel.clicks++
        enabled: panel.clicks < 10
    }
}
