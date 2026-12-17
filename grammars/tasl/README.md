# @lezer-grammars/tasl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/tasl)](https://www.npmjs.com/package/@lezer-grammars/tasl)

A [tasl](https://tasl.io/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/tasl
```

## Usage

```ts
import { parser } from '@lezer-grammars/tasl'

const tree = parser.parse('type Link <>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/tasl'

const tasl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as tasl } from '@lezer-grammars/tasl'

const parsers = new Map([
  ['tasl', tasl],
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

Adapted the legacy class and optional type syntax from [tree-sitter-tasl](https://github.com/underlay/tree-sitter-tasl). MIT, © 2021 underlay.

## License

MIT
