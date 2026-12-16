# @lezer-grammars/angular

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/angular)](https://www.npmjs.com/package/@lezer-grammars/angular)

An [Angular template](https://angular.dev/guide/templates) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/angular
```

## Usage

```ts
import { parser } from '@lezer-grammars/angular'

const tree = parser.parse('<p>{{ title }}</p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/angular'

const angular = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as angular } from '@lezer-grammars/angular'

const parsers = new Map([
  ['angular', angular],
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

- [@codemirror/lang-angular](https://github.com/codemirror/lang-angular) by Marijn Haverbeke (MIT): the grammar, the external tokenizers, the highlight tags, and the HTML and JavaScript nesting are copied or ported from it.
- [@codemirror/lang-html](https://code.haverbeke.berlin/codemirror/lang-html) by Marijn Haverbeke (MIT): the default `<script>`, `<style>`, and event attribute nesting is copied from it.

## License

MIT
