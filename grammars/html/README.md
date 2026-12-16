# @lezer-grammars/html

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/html)](https://www.npmjs.com/package/@lezer-grammars/html)

An [HTML](https://developer.mozilla.org/docs/Web/HTML) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/html
```

## Usage

```ts
import { parser } from '@lezer-grammars/html'

const tree = parser.parse('<p>Hello</p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/html'

const html = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as html } from '@lezer-grammars/html'

const parsers = new Map([
  ['html', html],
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

- A re-export of [`@lezer/html`](https://www.npmjs.com/package/@lezer/html). MIT, © Marijn Haverbeke and others.
- [@codemirror/lang-html](https://code.haverbeke.berlin/codemirror/lang-html) by Marijn Haverbeke (MIT): the default `<script>`, `<style>`, and event attribute nesting is copied from it.

## License

MIT
