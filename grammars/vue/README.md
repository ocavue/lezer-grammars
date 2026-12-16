# @lezer-grammars/vue

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/vue)](https://www.npmjs.com/package/@lezer-grammars/vue)

A [Vue](https://vuejs.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/vue
```

## Usage

```ts
import { parser } from '@lezer-grammars/vue'

const tree = parser.parse('<template><p>{{ message }}</p></template>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/vue'

const vue = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as vue } from '@lezer-grammars/vue'

const parsers = new Map([
  ['vue', vue],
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

- [@codemirror/lang-vue](https://code.haverbeke.berlin/codemirror/lang-vue) by Marijn Haverbeke (MIT): the grammar, the highlight tags, and the template expression nesting are copied or ported from it.
- [@codemirror/lang-html](https://code.haverbeke.berlin/codemirror/lang-html) by Marijn Haverbeke (MIT): the default `<script>`, `<style>`, and event attribute nesting is copied from it.

## License

MIT
