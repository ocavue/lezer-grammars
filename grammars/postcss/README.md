# @lezer-grammars/postcss

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/postcss)](https://www.npmjs.com/package/@lezer-grammars/postcss)

A [PostCSS](https://postcss.org/api/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/postcss
```

## Usage

```ts
import { parser } from '@lezer-grammars/postcss'

const tree = parser.parse('@custom-media --wide (width >= 40rem);')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/postcss'

const postcss = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as postcss } from '@lezer-grammars/postcss'

const parsers = new Map([
  ['postcss', postcss],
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

Adapted the grammar, tokenizers, and highlight tags from [`@lezer/css`](https://www.npmjs.com/package/@lezer/css) by Marijn Haverbeke and others (MIT).

## License

MIT
