# @lezer-grammars/asm

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/asm)](https://www.npmjs.com/package/@lezer-grammars/asm)

An [assembly language](https://en.wikipedia.org/wiki/Assembly_language) grammar (GAS, NASM, and MASM syntax) for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/asm
```

## Usage

```ts
import { parser } from '@lezer-grammars/asm'

const tree = parser.parse('mov rax, 1')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/asm'

const asm = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as asm } from '@lezer-grammars/asm'

const parsers = new Map([
  ['asm', asm],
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
