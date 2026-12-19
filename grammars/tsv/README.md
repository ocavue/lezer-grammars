# @lezer-grammars/tsv

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/tsv)](https://www.npmjs.com/package/@lezer-grammars/tsv)

A [TSV](https://www.iana.org/assignments/media-types/text/tab-separated-values) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/tsv
```

## Usage

```ts
import { parser } from '@lezer-grammars/tsv'

const tree = parser.parse('name\tage\nAda\t36')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/tsv'

const tsv = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as tsv } from '@lezer-grammars/tsv'

const parsers = new Map([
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

## Credits

The `tsv` dialect of [`@lezer-grammars/csv`](https://www.npmjs.com/package/@lezer-grammars/csv).

## License

MIT
