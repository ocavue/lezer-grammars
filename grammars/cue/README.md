# @lezer-grammars/cue

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/cue)](https://www.npmjs.com/package/@lezer-grammars/cue)

A [CUE](https://cuelang.org/docs/reference/spec/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/cue
```

## Usage

```ts
import { parser } from '@lezer-grammars/cue'

const tree = parser.parse('port: 8080')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/cue'

const cue = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as cue } from '@lezer-grammars/cue'

const parsers = new Map([
  ['cue', cue],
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
