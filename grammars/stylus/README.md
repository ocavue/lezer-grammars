# @lezer-grammars/stylus

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/stylus)](https://www.npmjs.com/package/@lezer-grammars/stylus)

A [Stylus](https://stylus-lang.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/stylus
```

## Usage

```ts
import { parser } from '@lezer-grammars/stylus'

const tree = parser.parse('.card { padding: 1rem }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/stylus'

const stylus = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as stylus } from '@lezer-grammars/stylus'

const parsers = new Map([
  ['stylus', stylus],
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
