# @lezer-grammars/wit

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/wit)](https://www.npmjs.com/package/@lezer-grammars/wit)

A [WIT](https://github.com/WebAssembly/component-model/blob/main/design/mvp/WIT.md) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/wit
```

## Usage

```ts
import { parser } from '@lezer-grammars/wit'

const tree = parser.parse('world app {}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/wit'

const wit = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as wit } from '@lezer-grammars/wit'

const parsers = new Map([
  ['wit', wit],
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
