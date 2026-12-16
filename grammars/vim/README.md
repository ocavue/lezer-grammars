# @lezer-grammars/vim

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/vim)](https://www.npmjs.com/package/@lezer-grammars/vim)

A [Vim script](https://vimhelp.org/eval.txt.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/vim
```

## Usage

```ts
import { parser } from '@lezer-grammars/vim'

const tree = parser.parse('let g:answer = 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/vim'

const vim = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as vim } from '@lezer-grammars/vim'

const parsers = new Map([
  ['vim', vim],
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
