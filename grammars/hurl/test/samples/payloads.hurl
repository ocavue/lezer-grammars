POST https://example.invalid/books
<book>
  <title>Winter</title>
</book>
HTTP 201

POST https://example.invalid/bytes
base64,SGk=;
HTTP 200
hex,4869;
