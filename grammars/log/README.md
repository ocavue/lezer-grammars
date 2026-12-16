# @lezer-grammars/log

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/log)](https://www.npmjs.com/package/@lezer-grammars/log)

A [log file](https://en.wikipedia.org/wiki/Log_file) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/log
```

## Usage

```ts
import { parser } from '@lezer-grammars/log'

const tree = parser.parse('INFO worker started')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/log'

const log = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as log } from '@lezer-grammars/log'

const parsers = new Map([
  ['log', log],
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
