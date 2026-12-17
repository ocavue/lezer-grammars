# @lezer-grammars/raku

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/raku)](https://www.npmjs.com/package/@lezer-grammars/raku)

A [Raku](https://raku.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/raku
```

## Usage

```ts
import { parser } from '@lezer-grammars/raku'

const tree = parser.parse('say "Hello, {$name}!"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/raku'

const raku = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as raku } from '@lezer-grammars/raku'

const parsers = new Map([
  ['raku', raku],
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
