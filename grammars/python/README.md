# @lezer-grammars/python

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/python)](https://www.npmjs.com/package/@lezer-grammars/python)

A [Python](https://www.python.org) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/python
```

## Usage

```ts
import { parser } from '@lezer-grammars/python'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/python'

const python = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as python } from '@lezer-grammars/python'

const parsers = new Map([
  ['python', python],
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

A re-export of [`@lezer/python`](https://www.npmjs.com/package/@lezer/python). MIT, © Marijn Haverbeke and others.

## License

MIT
