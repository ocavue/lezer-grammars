# @lezer-grammars/templ

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/templ)](https://www.npmjs.com/package/@lezer-grammars/templ)

A [templ](https://templ.guide/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/templ
```

## Usage

```ts
import { parser } from '@lezer-grammars/templ'

const tree = parser.parse('templ Hello() { <p>Hello</p> }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/templ'

const templ = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as templ } from '@lezer-grammars/templ'

const parsers = new Map([
  ['templ', templ],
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
