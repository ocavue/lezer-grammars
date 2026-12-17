# @lezer-grammars/tcl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/tcl)](https://www.npmjs.com/package/@lezer-grammars/tcl)

A [Tcl](https://www.tcl-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/tcl
```

## Usage

```ts
import { parser } from '@lezer-grammars/tcl'

const tree = parser.parse('set count 3')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/tcl'

const tcl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as tcl } from '@lezer-grammars/tcl'

const parsers = new Map([
  ['tcl', tcl],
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
