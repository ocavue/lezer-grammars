# @lezer-grammars/vyper

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/vyper)](https://www.npmjs.com/package/@lezer-grammars/vyper)

A [Vyper](https://docs.vyperlang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/vyper
```

## Usage

```ts
import { parser } from '@lezer-grammars/vyper'

const tree = parser.parse('owner: public(address)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/vyper'

const vyper = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as vyper } from '@lezer-grammars/vyper'

const parsers = new Map([
  ['vyper', vyper],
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
