# @lezer-grammars/genie

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/genie)](https://www.npmjs.com/package/@lezer-grammars/genie)

A [Genie](https://docs.vala.dev/genie/introduction) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/genie
```

## Usage

```ts
import { parser } from '@lezer-grammars/genie'

const tree = parser.parse('using GLib')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/genie'

const genie = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as genie } from '@lezer-grammars/genie'

const parsers = new Map([
  ['genie', genie],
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
