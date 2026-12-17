# @lezer-grammars/smalltalk

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/smalltalk)](https://www.npmjs.com/package/@lezer-grammars/smalltalk)

A [Smalltalk](https://en.wikipedia.org/wiki/Smalltalk) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/smalltalk
```

## Usage

```ts
import { parser } from '@lezer-grammars/smalltalk'

const tree = parser.parse('3 factorial')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/smalltalk'

const smalltalk = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as smalltalk } from '@lezer-grammars/smalltalk'

const parsers = new Map([
  ['smalltalk', smalltalk],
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
