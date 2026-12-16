GET https://example.invalid/news
HTTP 200
[Asserts]
body matches /news/
status >= 200
