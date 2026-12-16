# @lezer-grammars/kotlin

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/kotlin)](https://www.npmjs.com/package/@lezer-grammars/kotlin)

A [Kotlin](https://kotlinlang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/kotlin
```

## Usage

```ts
import { parser } from '@lezer-grammars/kotlin'

const tree = parser.parse('val greeting = "Hello, $name"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/kotlin'

const kotlin = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as kotlin } from '@lezer-grammars/kotlin'

const parsers = new Map([
  ['kotlin', kotlin],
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
