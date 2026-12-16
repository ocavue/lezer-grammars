# @lezer-grammars/openscad

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/openscad)](https://www.npmjs.com/package/@lezer-grammars/openscad)

An [OpenSCAD](https://openscad.org/documentation.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/openscad
```

## Usage

```ts
import { parser } from '@lezer-grammars/openscad'

const tree = parser.parse('cube(4);')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/openscad'

const openscad = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as openscad } from '@lezer-grammars/openscad'

const parsers = new Map([
  ['openscad', openscad],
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
