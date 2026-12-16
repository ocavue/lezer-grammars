# @lezer-grammars/jison

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/jison)](https://www.npmjs.com/package/@lezer-grammars/jison)

A [Jison](https://gerhobbelt.github.io/jison/docs/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/jison
```

## Usage

```ts
import { parser } from '@lezer-grammars/jison'

const tree = parser.parse('%% root : NAME ;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/jison'

const jison = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as jison } from '@lezer-grammars/jison'

const parsers = new Map([
  ['jison', jison],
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
