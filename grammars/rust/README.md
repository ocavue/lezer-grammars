# @lezer-grammars/rust

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/rust)](https://www.npmjs.com/package/@lezer-grammars/rust)

A [Rust](https://www.rust-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/rust
```

## Usage

```ts
import { parser } from '@lezer-grammars/rust'

const tree = parser.parse('const PORT: u16 = 3306;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/rust'

const rust = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as rust } from '@lezer-grammars/rust'

const parsers = new Map([
  ['rust', rust],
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

A re-export of [`@lezer/rust`](https://www.npmjs.com/package/@lezer/rust). MIT, © Marijn Haverbeke and others.

## License

MIT
