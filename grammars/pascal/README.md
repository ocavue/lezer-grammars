# @lezer-grammars/pascal

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/pascal)](https://www.npmjs.com/package/@lezer-grammars/pascal)

A [Pascal](https://www.freepascal.org/docs-html/current/ref/ref.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/pascal
```

## Usage

```ts
import { parser } from '@lezer-grammars/pascal'

const tree = parser.parse('begin WriteLn(42) end.')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/pascal'

const pascal = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as pascal } from '@lezer-grammars/pascal'

const parsers = new Map([
  ['pascal', pascal],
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

## License

MIT
