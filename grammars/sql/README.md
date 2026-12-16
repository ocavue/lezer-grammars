# @lezer-grammars/sql

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/sql)](https://www.npmjs.com/package/@lezer-grammars/sql)

A [SQL](https://en.wikipedia.org/wiki/SQL) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/sql
```

## Usage

```ts
import { parser } from '@lezer-grammars/sql'

const tree = parser.parse('SELECT id, name FROM users WHERE id = 1;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sql'

const sql = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as sql } from '@lezer-grammars/sql'

const parsers = new Map([
  ['sql', sql],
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

- [@codemirror/lang-sql](https://code.haverbeke.berlin/codemirror/lang-sql) by Marijn Haverbeke (MIT): the grammar, the external tokenizer with the `StandardSQL` dialect settings, and the highlight tags are copied or ported from it. Only the `StandardSQL` dialect is included.

## License

MIT
