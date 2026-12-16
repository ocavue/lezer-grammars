# @lezer-grammars/kdl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/kdl)](https://www.npmjs.com/package/@lezer-grammars/kdl)

A [KDL](https://kdl.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/kdl
```

## Usage

```ts
import { parser } from '@lezer-grammars/kdl'

const tree = parser.parse('server port=8080')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/kdl'

const kdl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as kdl } from '@lezer-grammars/kdl'

const parsers = new Map([
  ['kdl', kdl],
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
