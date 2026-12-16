# @lezer-grammars/elixir

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/elixir)](https://www.npmjs.com/package/@lezer-grammars/elixir)

An [Elixir](https://elixir-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/elixir
```

## Usage

```ts
import { parser } from '@lezer-grammars/elixir'

const tree = parser.parse('IO.puts("hello")')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/elixir'

const elixir = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as elixir } from '@lezer-grammars/elixir'

const parsers = new Map([
  ['elixir', elixir],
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
