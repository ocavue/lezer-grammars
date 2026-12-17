# @lezer-grammars/abap

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/abap)](https://www.npmjs.com/package/@lezer-grammars/abap)

An [ABAP](https://help.sap.com/docs/abap-cloud/abap-keywords/abap-programming-language) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/abap
```

## Usage

```ts
import { parser } from '@lezer-grammars/abap'

const tree = parser.parse('DATA count TYPE i.')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/abap'

const abap = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as abap } from '@lezer-grammars/abap'

const parsers = new Map([
  ['abap', abap],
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
