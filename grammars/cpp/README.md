# @lezer-grammars/cpp

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cpp)](https://www.npmjs.com/package/@lezer-grammars/cpp)

A [C and C++](https://isocpp.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cpp
```

## Usage

```ts
import { parser } from '@lezer-grammars/cpp'

const tree = parser.parse('int port = 3306;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cpp'

const cpp = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cpp } from '@lezer-grammars/cpp'

const parsers = new Map([
  ['cpp', cpp],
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

A re-export of [`@lezer/cpp`](https://www.npmjs.com/package/@lezer/cpp). MIT, © Marijn Haverbeke and others.

## License

MIT
