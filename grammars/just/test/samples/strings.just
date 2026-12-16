raw := 'no \escapes here'
cooked := "tab\tnewline\n quote\" backslash\\ unicode\u{1F600}"
indented_raw := '''
    first line
    second 'quoted' line
'''
indented := """
    keeps "quotes"
    and \t escapes
"""
shell_expanded := x'~/$HOME/${USER}'
format := f'{{ raw }} and {{ cooked }}'
format_double := f"value: {{ raw }}"
cmd := `date +%s`
block := ```
    echo one
    echo two
```
hash_in_string := "# not a comment"  # a comment
