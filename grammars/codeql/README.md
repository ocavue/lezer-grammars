# @lezer-grammars/codeql

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/codeql)](https://www.npmjs.com/package/@lezer-grammars/codeql)

A [CodeQL](https://codeql.github.com/docs/ql-language-reference/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/codeql
```

## Usage

```ts
import { parser } from '@lezer-grammars/codeql'

const tree = parser.parse('select 2 + 3')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/codeql'

const codeql = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as codeql } from '@lezer-grammars/codeql'

const parsers = new Map([
  ['codeql', codeql],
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
