# @lezer-grammars/gnuplot

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gnuplot)](https://www.npmjs.com/package/@lezer-grammars/gnuplot)

A [Gnuplot](https://www.gnuplot.info/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/gnuplot
```

## Usage

```ts
import { parser } from '@lezer-grammars/gnuplot'

const tree = parser.parse('plot sin(x)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gnuplot'

const gnuplot = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gnuplot } from '@lezer-grammars/gnuplot'

const parsers = new Map([
  ['gnuplot', gnuplot],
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
