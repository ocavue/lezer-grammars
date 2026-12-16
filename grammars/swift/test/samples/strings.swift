let simple = "Hello, world!"
let escaped = "Tab:\t Newline:\n Quote:\" Backslash:\\ Unicode:\u{1F600}"
let interpolated = "Name: \(user.name), age: \(user.age + 1)"
let nested = "Outer \("inner \(value)") done"
let formatted = "Price: \(price, format: .currency(code: "USD"))"
let empty = ""
let multi = """
    First line
    Second line with \(value)
    Escaped \""" quotes
    Line continuation \
    still the same line
    """
let raw = #"Raw \n string with "quotes" and \#(value)"#
let rawMulti = #"""
    Raw multi-line \n
    with \#(interpolation)
    """#
let doubleHash = ##"Contains "# inside"##
let unicode = "日本語 🎉"
