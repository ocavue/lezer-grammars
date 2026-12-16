# @lezer-grammars/bird2

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/bird2)](https://www.npmjs.com/package/@lezer-grammars/bird2)

A [BIRD 2](https://bird.nic.cz/doc/bird-2.20.0.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/bird2
```

## Usage

```ts
import { parser } from '@lezer-grammars/bird2'

const tree = parser.parse('router id 192.0.2.1;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/bird2'

const bird2 = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as bird2 } from '@lezer-grammars/bird2'

const parsers = new Map([
  ['bird2', bird2],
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
