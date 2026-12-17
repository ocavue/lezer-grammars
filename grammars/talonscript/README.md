# @lezer-grammars/talonscript

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/talonscript)](https://www.npmjs.com/package/@lezer-grammars/talonscript)

A [TalonScript](https://talonvoice.com/docs/reference/guide.language.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/talonscript
```

## Usage

```ts
import { parser } from '@lezer-grammars/talonscript'

const tree = parser.parse('next page: key(pagedown)')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/talonscript'

const talonscript = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as talonscript } from '@lezer-grammars/talonscript'

const parsers = new Map([
  ['talonscript', talonscript],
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
