--!strict
export type Entry = {
    name: string,
    points: number,
    active: boolean?,
}

local function leaderboard(entries: {Entry}): {string}
    local rows = {}
    local total = 0

    for _, entry in entries do
        if not entry.active then
            continue
        end
        total += entry.points
        local rank = if entry.points >= 100 then "gold" else "silver"
        table.insert(rows, `{entry.name}: {rank}`)
    end

    table.insert(rows, `Total: {total}`)
    return rows
end

return leaderboard
