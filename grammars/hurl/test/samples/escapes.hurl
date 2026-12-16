GET https://example.invalid/a
[Query]
a\:b: v
[key]: v
[{{key}}]: v
HTTP 200
[Asserts]
body not contains "a"
status not == 404

POST https://example.invalid/b
```
\```
x
```
GET https://example.invalid/after
