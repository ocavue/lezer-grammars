# @lezer-grammars/dream-maker

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/dream-maker)](https://www.npmjs.com/package/@lezer-grammars/dream-maker)

A [Dream Maker](https://www.byond.com/docs/ref/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/dream-maker
```

## Usage

```ts
import { parser } from '@lezer-grammars/dream-maker'

const tree = parser.parse('var/score = 10')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dream-maker'

const dreamMaker = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as dreamMaker } from '@lezer-grammars/dream-maker'

const parsers = new Map([
  ['dream-maker', dreamMaker],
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
