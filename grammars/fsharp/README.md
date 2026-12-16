# @lezer-grammars/fsharp

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/fsharp)](https://www.npmjs.com/package/@lezer-grammars/fsharp)

An [F#](https://fsharp.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/fsharp
```

## Usage

```ts
import { parser } from '@lezer-grammars/fsharp'

const tree = parser.parse('let square x = x * x')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/fsharp'

const fsharp = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as fsharp } from '@lezer-grammars/fsharp'

const parsers = new Map([
  ['fsharp', fsharp],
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
