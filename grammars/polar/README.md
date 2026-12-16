# @lezer-grammars/polar

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/polar)](https://www.npmjs.com/package/@lezer-grammars/polar)

A [Polar](https://github.com/osohq/oso/tree/main/docs/content/any/reference/polar/polar-syntax) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/polar
```

## Usage

```ts
import { parser } from '@lezer-grammars/polar'

const tree = parser.parse('public("guide");')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/polar'

const polar = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as polar } from '@lezer-grammars/polar'

const parsers = new Map([
  ['polar', polar],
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
