# @lezer-grammars/jsx

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/jsx)](https://www.npmjs.com/package/@lezer-grammars/jsx)

A [JSX](https://react.dev/learn/writing-markup-with-jsx) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/jsx
```

## Usage

```ts
import { parser } from '@lezer-grammars/jsx'

const tree = parser.parse('const title = <h1>Hello</h1>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/jsx'

const jsx = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as jsx } from '@lezer-grammars/jsx'

const parsers = new Map([
  ['jsx', jsx],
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

The `jsx` dialect of [`@lezer/javascript`](https://www.npmjs.com/package/@lezer/javascript). MIT, © Marijn Haverbeke and others.

## License

MIT
