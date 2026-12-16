# @lezer-grammars/luau

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/luau)](https://www.npmjs.com/package/@lezer-grammars/luau)

A [Luau](https://luau.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/luau
```

## Usage

```ts
import { parser } from '@lezer-grammars/luau'

const tree = parser.parse('local score: number = 0')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/luau'

const luau = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as luau } from '@lezer-grammars/luau'

const parsers = new Map([
  ['luau', luau],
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

## Credits

Adapted the grammar and tokenizers from [@lezer-grammars/lua](https://github.com/prosekit/lezer-grammars/tree/master/grammars/lua). MIT, © ocavue.

## License

MIT
