# @lezer-grammars/javascript

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/javascript)](https://www.npmjs.com/package/@lezer-grammars/javascript)

A [JavaScript](https://developer.mozilla.org/docs/Web/JavaScript) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/javascript
```

## Usage

```ts
import { parser } from '@lezer-grammars/javascript'

const tree = parser.parse('const port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/javascript'

const javascript = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as javascript } from '@lezer-grammars/javascript'

const parsers = new Map([
  ['javascript', javascript],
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

A re-export of [`@lezer/javascript`](https://www.npmjs.com/package/@lezer/javascript). MIT, © Marijn Haverbeke and others.

## License

MIT
