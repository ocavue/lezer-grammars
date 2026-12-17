# @lezer-grammars/elm

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/elm)](https://www.npmjs.com/package/@lezer-grammars/elm)

An [Elm](https://elm-lang.org/docs/syntax) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/elm
```

## Usage

```ts
import { parser } from '@lezer-grammars/elm'

const tree = parser.parse('double x = x * 2')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/elm'

const elm = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as elm } from '@lezer-grammars/elm'

const parsers = new Map([
  ['elm', elm],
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
