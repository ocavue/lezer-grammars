# @lezer-grammars/coffee

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/coffee)](https://www.npmjs.com/package/@lezer-grammars/coffee)

A [CoffeeScript](https://coffeescript.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/coffee
```

## Usage

```ts
import { parser } from '@lezer-grammars/coffee'

const tree = parser.parse('square = (x) -> x * x')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/coffee'

const coffee = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as coffee } from '@lezer-grammars/coffee'

const parsers = new Map([
  ['coffee', coffee],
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
