GET
GET https://example.invalid/
HTTP bad
GET https://example.invalid/books
POST https://example.invalid/b
hex,41
GET https://example.invalid/a
hex,42;
POST https://example.invalid/file
file,a\;
GET https://example.invalid/recovered
POST https://example.invalid/blob
base64,QQ==
GET https://example.invalid/end
base64,Qg==;
POST https://example.invalid/partial
{{x replace ":" "-"
GET https://example.invalid/after
