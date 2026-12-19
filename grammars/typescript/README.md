# @lezer-grammars/typescript

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/typescript)](https://www.npmjs.com/package/@lezer-grammars/typescript)

A [TypeScript](https://www.typescriptlang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/typescript
```

## Usage

```ts
import { parser } from '@lezer-grammars/typescript'

const tree = parser.parse('const port: number = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/typescript'

const typescript = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as typescript } from '@lezer-grammars/typescript'

const parsers = new Map([
  ['typescript', typescript],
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

The `ts` dialect of [`@lezer/javascript`](https://www.npmjs.com/package/@lezer/javascript). MIT, © Marijn Haverbeke and others.

## License

MIT
