# @lezer-grammars/cadence

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cadence)](https://www.npmjs.com/package/@lezer-grammars/cadence)

A [Cadence](https://cadence-lang.org/docs/language) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cadence
```

## Usage

```ts
import { parser } from '@lezer-grammars/cadence'

const tree = parser.parse('let score = 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cadence'

const cadence = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cadence } from '@lezer-grammars/cadence'

const parsers = new Map([
  ['cadence', cadence],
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
