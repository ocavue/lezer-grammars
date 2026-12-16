local type, continue, export = type, 1, {}
continue += 1
export.type = type(continue)
type function identity(t)
    return t
end
