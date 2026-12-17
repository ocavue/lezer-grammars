# @lezer-grammars/pug

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/pug)](https://www.npmjs.com/package/@lezer-grammars/pug)

A [Pug](https://pugjs.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/pug
```

## Usage

```ts
import { parser } from '@lezer-grammars/pug'

const tree = parser.parse('p Hello #{name}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/pug'

const pug = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as pug } from '@lezer-grammars/pug'

const parsers = new Map([
  ['pug', pug],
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
