to joinParts(leftPart, rightPart)
    local separator
    set separator to ":"
    return leftPart & separator & rightPart
end joinParts

on describePair of aPair given prefix:aLabel
    return aLabel & my joinParts(item 1 of aPair, item 2 of aPair)
end describePair

on |if|(v)
    return v
end |if|
return |if|(3)
