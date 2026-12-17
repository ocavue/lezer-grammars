use scripting additions
script Counter
    property total : 0
    on bump()
        set total to total + 1
    end bump
end script
considering case
    with timeout of 5 seconds
        return "A" is equal to "a"
    end timeout
end considering
