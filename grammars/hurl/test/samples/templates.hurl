POST https://example.invalid/b
{{x replace ":" "-"}}
GET https://example.invalid/a
X-{{x replace "\":}}" "-"}}: one:two
[Query]
a{{x replace ":" "-"}}: v
POST https://example.invalid/array
[{{key}}, {"label": "a:b"}]
GET https://example.invalid/next
