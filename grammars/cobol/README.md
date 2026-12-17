# @lezer-grammars/cobol

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cobol)](https://www.npmjs.com/package/@lezer-grammars/cobol)

A [COBOL](https://publibfp.dhe.ibm.com/epubs/pdf/igy6lr40.pdf) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cobol
```

## Usage

```ts
import { parser } from '@lezer-grammars/cobol'

const tree = parser.parse('DISPLAY "Ready".')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cobol'

const cobol = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cobol } from '@lezer-grammars/cobol'

const parsers = new Map([
  ['cobol', cobol],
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
