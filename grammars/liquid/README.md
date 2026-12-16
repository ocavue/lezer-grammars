# @lezer-grammars/liquid

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/liquid)](https://www.npmjs.com/package/@lezer-grammars/liquid)

A [Liquid](https://shopify.github.io/liquid/) template grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/liquid
```

## Usage

```ts
import { parser } from '@lezer-grammars/liquid'

const tree = parser.parse('Hello {{ user.name | capitalize }}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/liquid'

const liquid = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as liquid } from '@lezer-grammars/liquid'

const parsers = new Map([
  ['liquid', liquid],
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

- [@codemirror/lang-liquid](https://code.haverbeke.berlin/codemirror/lang-liquid) by Marijn Haverbeke (MIT): the grammar, the external tokenizers, the highlight tags, and the HTML overlay are copied or ported from it.
- [@codemirror/lang-html](https://code.haverbeke.berlin/codemirror/lang-html) by Marijn Haverbeke (MIT): the default `<script>`, `<style>`, and event attribute nesting is copied from it.

## License

MIT
