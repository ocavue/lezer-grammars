# @lezer-grammars/handlebars

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/handlebars)](https://www.npmjs.com/package/@lezer-grammars/handlebars)

A [Handlebars](https://handlebarsjs.com/) template grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/handlebars
```

## Usage

```ts
import { parser } from '@lezer-grammars/handlebars'

const tree = parser.parse('<p>{{#if user}}Hello {{user.name}}{{/if}}</p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/handlebars'

const handlebars = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as handlebars } from '@lezer-grammars/handlebars'

const parsers = new Map([
  ['handlebars', handlebars],
  ['hbs', handlebars],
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

- [@codemirror/lang-html](https://code.haverbeke.berlin/codemirror/lang-html) by Marijn Haverbeke (MIT): the default `<script>`, `<style>`, and event attribute nesting is copied from it.

## License

MIT
