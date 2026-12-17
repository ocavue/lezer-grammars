# @lezer-grammars/ada

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ada)](https://www.npmjs.com/package/@lezer-grammars/ada)

An [Ada](https://www.adaic.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ada
```

## Usage

```ts
import { parser } from '@lezer-grammars/ada'

const tree = parser.parse('procedure Start is begin null; end Start;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ada'

const ada = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as ada } from '@lezer-grammars/ada'

const parsers = new Map([
  ['ada', ada],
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
