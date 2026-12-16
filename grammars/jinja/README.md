# @lezer-grammars/jinja

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/jinja)](https://www.npmjs.com/package/@lezer-grammars/jinja)

A [Jinja](https://jinja.palletsprojects.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/jinja
```

## Usage

```ts
import { parser } from '@lezer-grammars/jinja'

const tree = parser.parse('Hello {{ name }}!')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/jinja'

const jinja = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as jinja } from '@lezer-grammars/jinja'

const parsers = new Map([
  ['jinja', jinja],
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

- [@codemirror/lang-jinja](https://code.haverbeke.berlin/codemirror/lang-jinja) by Marijn Haverbeke (MIT): the grammar, the external tokenizers, the highlight tags, and the HTML overlay are copied or ported from it.
- [@codemirror/lang-html](https://code.haverbeke.berlin/codemirror/lang-html) by Marijn Haverbeke (MIT): the default `<script>`, `<style>`, and event attribute nesting is copied from it.

## License

MIT
