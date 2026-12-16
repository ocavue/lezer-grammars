# @lezer-grammars/groovy

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/groovy)](https://www.npmjs.com/package/@lezer-grammars/groovy)

A [Groovy](https://groovy-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/groovy
```

## Usage

```ts
import { parser } from '@lezer-grammars/groovy'

const tree = parser.parse('apply plugin: "java"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/groovy'

const groovy = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as groovy } from '@lezer-grammars/groovy'

const parsers = new Map([
  ['groovy', groovy],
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
