# @lezer-grammars/haxe

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/haxe)](https://www.npmjs.com/package/@lezer-grammars/haxe)

A [Haxe](https://haxe.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/haxe
```

## Usage

```ts
import { parser } from '@lezer-grammars/haxe'

const tree = parser.parse('class Main {}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/haxe'

const haxe = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as haxe } from '@lezer-grammars/haxe'

const parsers = new Map([
  ['haxe', haxe],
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
