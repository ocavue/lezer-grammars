# @lezer-grammars/logo

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/logo)](https://www.npmjs.com/package/@lezer-grammars/logo)

A [Logo](https://people.eecs.berkeley.edu/~bh/logo.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/logo
```

## Usage

```ts
import { parser } from '@lezer-grammars/logo'

const tree = parser.parse('repeat 6 [fd 12 rt 60]')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/logo'

const logo = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as logo } from '@lezer-grammars/logo'

const parsers = new Map([
  ['logo', logo],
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
