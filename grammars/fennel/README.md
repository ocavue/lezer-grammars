# @lezer-grammars/fennel

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/fennel)](https://www.npmjs.com/package/@lezer-grammars/fennel)

A [Fennel](https://fennel-lang.org/reference) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/fennel
```

## Usage

```ts
import { parser } from '@lezer-grammars/fennel'

const tree = parser.parse('(fn square [x] (* x x))')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/fennel'

const fennel = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as fennel } from '@lezer-grammars/fennel'

const parsers = new Map([
  ['fennel', fennel],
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
