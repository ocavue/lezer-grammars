# @lezer-grammars/hurl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/hurl)](https://www.npmjs.com/package/@lezer-grammars/hurl)

A [Hurl](https://hurl.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/hurl
```

## Usage

```ts
import { parser } from '@lezer-grammars/hurl'

const tree = parser.parse('GET https://example.invalid/books')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/hurl'

const hurl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as hurl } from '@lezer-grammars/hurl'

const parsers = new Map([
  ['hurl', hurl],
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
