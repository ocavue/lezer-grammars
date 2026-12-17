# @lezer-grammars/imba

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/imba)](https://www.npmjs.com/package/@lezer-grammars/imba)

An [Imba](https://imba.io/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/imba
```

## Usage

```ts
import { parser } from '@lezer-grammars/imba'

const tree = parser.parse('<h1.title> "Hello"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/imba'

const imba = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as imba } from '@lezer-grammars/imba'

const parsers = new Map([
  ['imba', imba],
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

Adapted the operator and line continuation patterns from [Imba](https://github.com/imba/imba) by Sindre Aarsaether (MIT).

## License

MIT
