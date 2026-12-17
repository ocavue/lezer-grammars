# @lezer-grammars/rbs

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/rbs)](https://www.npmjs.com/package/@lezer-grammars/rbs)

A [RBS](https://github.com/ruby/rbs/blob/master/docs/syntax.md) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/rbs
```

## Usage

```ts
import { parser } from '@lezer-grammars/rbs'

const tree = parser.parse('type id = String')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/rbs'

const rbs = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as rbs } from '@lezer-grammars/rbs'

const parsers = new Map([
  ['rbs', rbs],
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
