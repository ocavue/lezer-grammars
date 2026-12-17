# @lezer-grammars/actionscript-3

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/actionscript-3)](https://www.npmjs.com/package/@lezer-grammars/actionscript-3)

An [ActionScript 3](https://airsdk.dev/reference/actionscript/3.0/overview.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/actionscript-3
```

## Usage

```ts
import { parser } from '@lezer-grammars/actionscript-3'

const tree = parser.parse('var count:int = 1;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/actionscript-3'

const actionScript = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as actionScript } from '@lezer-grammars/actionscript-3'

const parsers = new Map([
  ['actionscript-3', actionScript],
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
