# @lezer-grammars/scala

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/scala)](https://www.npmjs.com/package/@lezer-grammars/scala)

A [Scala](https://www.scala-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/scala
```

## Usage

```ts
import { parser } from '@lezer-grammars/scala'

const tree = parser.parse('val answer = 42')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/scala'

const scala = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as scala } from '@lezer-grammars/scala'

const parsers = new Map([
  ['scala', scala],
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
