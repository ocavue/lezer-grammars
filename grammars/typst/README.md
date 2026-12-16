# @lezer-grammars/typst

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/typst)](https://www.npmjs.com/package/@lezer-grammars/typst)

A [Typst](https://typst.app/docs/reference/syntax/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/typst
```

## Usage

```ts
import { parser } from '@lezer-grammars/typst'

const tree = parser.parse('= Hello, *world*!')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/typst'

const typst = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as typst } from '@lezer-grammars/typst'

const parsers = new Map([
  ['typst', typst],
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
