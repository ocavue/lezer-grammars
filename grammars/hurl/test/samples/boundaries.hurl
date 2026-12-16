POST https://example.invalid/xml
<r>
GET https://example.invalid/x
<r attr=">"><leaf/></r>
<!-- </r> -->
<![CDATA[</r>]]>
</r>
HTTP 200

POST https://example.invalid/blob
base64,SGVs
bG8=;
POST https://example.invalid/file
file,a\;b;
GET https://example.invalid/next
