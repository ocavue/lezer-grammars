# @lezer-grammars/lua

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/lua)](https://www.npmjs.com/package/@lezer-grammars/lua)

A [Lua](https://www.lua.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/lua
```

## Usage

```ts
import { parser } from '@lezer-grammars/lua'

const tree = parser.parse('local x <const> = 1')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/lua'

const lua = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as lua } from '@lezer-grammars/lua'

const parsers = new Map([
  ['lua', lua],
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
