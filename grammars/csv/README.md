# @lezer-grammars/csv

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/csv)](https://www.npmjs.com/package/@lezer-grammars/csv)

A [CSV](https://www.rfc-editor.org/rfc/rfc4180) and TSV grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/csv
```

## Usage

```ts
import { parser } from '@lezer-grammars/csv'

const tree = parser.parse('name,age\nAda,36')
```

For TSV, use `tsvParser`, which is `parser.configure({ dialect: 'tsv' })`.

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/csv'

const csv = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as csv, tsvParser as tsv } from '@lezer-grammars/csv'

const parsers = new Map([
  ['csv', csv],
  ['tsv', tsv],
  // ... more languages
])

const highlightPlugin = createHighlightPlugin({
  parser: createParser({
    highlighter: classHighlighter,
    parse: ({ content, language }) => {
      const parser = language ? parsers.get(language) : null
      return parser?.parse(content)
    },
  }),
})
```

## License

MIT
