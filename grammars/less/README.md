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

A re-export of [`@codemirror/lang-less`](https://www.npmjs.com/package/@codemirror/lang-less). MIT, © Marijn Haverbeke and others.

## License

MIT
