# @lezer-grammars/ahk

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ahk)](https://www.npmjs.com/package/@lezer-grammars/ahk)

An [AutoHotkey](https://www.autohotkey.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ahk
```

## Usage

```ts
import { parser } from '@lezer-grammars/ahk'

const tree = parser.parse('total := 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ahk'

const ahk = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as ahk } from '@lezer-grammars/ahk'

const parsers = new Map([
  ['ahk', ahk],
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
