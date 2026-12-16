# @lezer-grammars/less

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/less)](https://www.npmjs.com/package/@lezer-grammars/less)

A [Less](https://lesscss.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/less
```

## Usage

```ts
import { parser } from '@lezer-grammars/less'

const tree = parser.parse('@color: #4d926f;\n.box { color: @color; }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/less'

const less = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as less } from '@lezer-grammars/less'

const parsers = new Map([
  ['less', less],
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

## Credits

- [@codemirror/lang-less](https://github.com/codemirror/lang-less) by Marijn Haverbeke (MIT): the grammar, the external tokenizers, and the highlight tags are copied or ported from it.

## License

MIT
