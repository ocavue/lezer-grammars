# @lezer-grammars/tsx

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/tsx)](https://www.npmjs.com/package/@lezer-grammars/tsx)

A [TSX](https://www.typescriptlang.org/docs/handbook/jsx.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/tsx
```

## Usage

```ts
import { parser } from '@lezer-grammars/tsx'

const tree = parser.parse('const title: JSX.Element = <h1>Hello</h1>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/tsx'

const tsx = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as tsx } from '@lezer-grammars/tsx'

const parsers = new Map([
  ['tsx', tsx],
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

The `jsx` and `ts` dialects of [`@lezer/javascript`](https://www.npmjs.com/package/@lezer/javascript). MIT, © Marijn Haverbeke and others.

## License

MIT
