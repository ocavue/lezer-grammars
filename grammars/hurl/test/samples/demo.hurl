# List the books on display
GET https://example.invalid/books
Accept: application/json
[Query]
collection: summer
limit: 5

HTTP 200
[Captures]
first: jsonpath "$[0].id"
[Asserts]
header "Content-Type" contains "json"
jsonpath "$" count > 0

# Read the first book
GET https://example.invalid/books/{{first}}
HTTP/2 200
[Asserts]
jsonpath "$.title" isString
jsonpath "$.available" == true
duration < 500
