# @lezer-grammars/clarity

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/clarity)](https://www.npmjs.com/package/@lezer-grammars/clarity)

A [Clarity](https://docs.stacks.co/reference/clarity) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/clarity
```

## Usage

```ts
import { parser } from '@lezer-grammars/clarity'

const tree = parser.parse('(define-constant owner tx-sender)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/clarity'

const clarity = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as clarity } from '@lezer-grammars/clarity'

const parsers = new Map([
  ['clarity', clarity],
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
