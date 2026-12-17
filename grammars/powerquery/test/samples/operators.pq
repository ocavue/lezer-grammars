/* Check the adjusted value */
each if not false and -_ + 2 * 3 >= 0 or _ is null
    then (_ as nullable number) ?? 0
    else try error "low" otherwise 1
