# @lezer-grammars/beancount

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/beancount)](https://www.npmjs.com/package/@lezer-grammars/beancount)

A [Beancount](https://beancount.github.io/docs/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/beancount
```

## Usage

```ts
import { parser } from '@lezer-grammars/beancount'

const tree = parser.parse('2026-01-01 open Assets:Bank USD')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/beancount'

const beancount = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as beancount } from '@lezer-grammars/beancount'

const parsers = new Map([
  ['beancount', beancount],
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
