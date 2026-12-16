# @lezer-grammars/objective-c

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/objective-c)](https://www.npmjs.com/package/@lezer-grammars/objective-c)

An [Objective-C and Objective-C++](https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/Introduction/Introduction.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/objective-c
```

## Usage

```ts
import { parser } from '@lezer-grammars/objective-c'

const tree = parser.parse('[queue cancelAllOperations];')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/objective-c'

const objectiveC = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as objectiveC } from '@lezer-grammars/objective-c'

const parsers = new Map([
  ['objective-c', objectiveC],
  ['objective-cpp', objectiveC],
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
