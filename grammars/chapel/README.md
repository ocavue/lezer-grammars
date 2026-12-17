# @lezer-grammars/chapel

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/chapel)](https://www.npmjs.com/package/@lezer-grammars/chapel)

A [Chapel](https://chapel-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/chapel
```

## Usage

```ts
import { parser } from '@lezer-grammars/chapel'

const tree = parser.parse('var count = 2;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/chapel'

const chapel = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as chapel } from '@lezer-grammars/chapel'

const parsers = new Map([
  ['chapel', chapel],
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
