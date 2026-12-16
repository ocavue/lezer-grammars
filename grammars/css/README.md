# @lezer-grammars/css

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/css)](https://www.npmjs.com/package/@lezer-grammars/css)

A [CSS](https://developer.mozilla.org/docs/Web/CSS) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/css
```

## Usage

```ts
import { parser } from '@lezer-grammars/css'

const tree = parser.parse('a { color: red }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/css'

const css = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as css } from '@lezer-grammars/css'

const parsers = new Map([
  ['css', css],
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

A re-export of [`@lezer/css`](https://www.npmjs.com/package/@lezer/css). MIT, © Marijn Haverbeke and others.

## License

MIT
