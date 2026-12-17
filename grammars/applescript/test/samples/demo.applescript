-- Summarize the readings above a threshold.
property threshold : 12

on selectReadings(readings, cutoff)
    set accepted to {}
    repeat with reading in readings
        if reading is greater than or equal to cutoff then
            set end of accepted to contents of reading
        end if
    end repeat
    return accepted
end selectReadings

on run
    set readings to {9, 14, 11, 16, 20}
    set matches to selectReadings(readings, threshold)
    if matches is {} then return "No matches"

    set total to 0
    repeat with reading in matches
        set total to total + reading
    end repeat
    return {sampleCount:count matches, ¬
        average:total / (count matches)}
end run
