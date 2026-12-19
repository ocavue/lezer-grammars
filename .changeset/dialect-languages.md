---
'@lezer-grammars/typescript': patch
'@lezer-grammars/jsx': patch
'@lezer-grammars/tsx': patch
'@lezer-grammars/scss': patch
'@lezer-grammars/tsv': patch
'@lezer-grammars/sass': patch
'@lezer-grammars/csv': patch
'@lezer-grammars/markdown': patch
'lezer-grammars': patch
---

Add `typescript`, `jsx`, `tsx`, `scss`, and `tsv`. `sass` now parses the indented syntax; use `scss` for SCSS. `csv` no longer exports `tsvParser`; use `tsv`. `markdown` now enables the GFM extensions.
