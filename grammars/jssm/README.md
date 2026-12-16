# @lezer-grammars/jssm

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/jssm)](https://www.npmjs.com/package/@lezer-grammars/jssm)

A [JSSM](https://github.com/StoneCypher/jssm) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/jssm
```

## Usage

```ts
import { parser } from '@lezer-grammars/jssm'

const tree = parser.parse('Idle -> Running;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/jssm'

const jssm = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as jssm } from '@lezer-grammars/jssm'

const parsers = new Map([
  ['jssm', jssm],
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
