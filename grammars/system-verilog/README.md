# @lezer-grammars/system-verilog

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/system-verilog)](https://www.npmjs.com/package/@lezer-grammars/system-verilog)

A [SystemVerilog](https://ieeexplore.ieee.org/document/8299595) and [Verilog](https://ieeexplore.ieee.org/document/1620780) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/system-verilog
```

## Usage

```ts
import { parser } from '@lezer-grammars/system-verilog'

const tree = parser.parse('assign y = a & b;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/system-verilog'

const systemVerilog = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as systemVerilog } from '@lezer-grammars/system-verilog'

const parsers = new Map([
  ['system-verilog', systemVerilog],
  ['verilog', systemVerilog],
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
