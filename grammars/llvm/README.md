# @lezer-grammars/llvm

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/llvm)](https://www.npmjs.com/package/@lezer-grammars/llvm)

An [LLVM IR](https://llvm.org/docs/LangRef.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/llvm
```

## Usage

```ts
import { parser } from '@lezer-grammars/llvm'

const tree = parser.parse('@answer = constant i32 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/llvm'

const llvm = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as llvm } from '@lezer-grammars/llvm'

const parsers = new Map([
  ['llvm', llvm],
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
