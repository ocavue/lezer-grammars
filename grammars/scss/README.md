# @lezer-grammars/scss

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/scss)](https://www.npmjs.com/package/@lezer-grammars/scss)

A [SCSS](https://sass-lang.com/documentation/syntax/#scss) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/scss
```

## Usage

```ts
import { parser } from '@lezer-grammars/scss'

const tree = parser.parse('$primary: #333;\n.a { color: $primary; }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/scss'

const scss = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as scss } from '@lezer-grammars/scss'

const parsers = new Map([
  ['scss', scss],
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

A re-export of [`@lezer/sass`](https://www.npmjs.com/package/@lezer/sass). MIT, © Marijn Haverbeke and others.

## License

MIT
