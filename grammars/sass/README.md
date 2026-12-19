# @lezer-grammars/sass

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/sass)](https://www.npmjs.com/package/@lezer-grammars/sass)

A [Sass](https://sass-lang.com/documentation/syntax/#the-indented-syntax) grammar for [Lezer](https://lezer.codemirror.net/). It parses the indented syntax. For SCSS, use [`@lezer-grammars/scss`](https://www.npmjs.com/package/@lezer-grammars/scss).

## Install

```sh
npm install @lezer-grammars/sass
```

## Usage

```ts
import { parser } from '@lezer-grammars/sass'

const tree = parser.parse('$primary: #333\n.a\n  color: $primary')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sass'

const sass = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as sass } from '@lezer-grammars/sass'

const parsers = new Map([
  ['sass', sass],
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

The `indented` dialect of [`@lezer/sass`](https://www.npmjs.com/package/@lezer/sass). MIT, © Marijn Haverbeke and others.

## License

MIT
