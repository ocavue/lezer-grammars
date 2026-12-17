#Requires AutoHotkey v2.0

class ScoreBoard {
    static scores := Map()

    static Add(name, points) {
        previous := this.scores.Get(name, 0)
        this.scores[name] := previous + points
    }

    static Summary() {
        rows := ""
        for name, points in this.scores {
            rows .= name ": " points "`n"
        }
        return rows
    }
}

; Practice round
F6::ScoreBoard.Add("Blue", 1)
F7::ScoreBoard.Add("Red", 1)
F8::MsgBox ScoreBoard.Summary()
::brnd::Bonus round
