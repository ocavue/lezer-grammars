# @lezer-grammars/ron

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ron)](https://www.npmjs.com/package/@lezer-grammars/ron)

A [RON](https://github.com/ron-rs/ron) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ron
```

## Usage

```ts
import { parser } from '@lezer-grammars/ron'

const tree = parser.parse('Point(x: 3, y: 4)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ron'

const ron = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as ron } from '@lezer-grammars/ron'

const parsers = new Map([
  ['ron', ron],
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
