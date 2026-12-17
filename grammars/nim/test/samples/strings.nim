import std/strformat
let path = r"C:\data\new"
let label = fmt"{path}: ""ready"""
let text = """first
"second" """
echo label, '\t', text, "\n\x41\u0042"
echo r"x""y"
echo R"\folder"
