try
    repeat with i from 1 to 10 by 2
        if i = 3 then
            log "third"
        else if i ≥ 7 then
            exit repeat
        else
            log i
        end if
    end repeat
on error msg number code
    return {msg, code}
end try

try
    return 1
on ¬
    error e
    return e
end try
