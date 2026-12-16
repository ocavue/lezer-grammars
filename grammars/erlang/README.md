# @lezer-grammars/erlang

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/erlang)](https://www.npmjs.com/package/@lezer-grammars/erlang)

An [Erlang](https://www.erlang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/erlang
```

## Usage

```ts
import { parser } from '@lezer-grammars/erlang'

const tree = parser.parse('hello() -> io:format("Hello").')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/erlang'

const erlang = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as erlang } from '@lezer-grammars/erlang'

const parsers = new Map([
  ['erlang', erlang],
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
